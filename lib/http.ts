// Cliente HTTP con sesión. Decisiones:
// - El accessToken vive SOLO en memoria (nunca localStorage): un XSS no puede leerlo después.
// - La renovación usa la cookie HttpOnly que pone la API en /api/auth (viaja sola con credentials: 'include').
// - Ante un 401 se renueva UNA vez y se reintenta; varias peticiones a la vez comparten la misma renovación.
// Se arma con fábrica e inyección de fetch para poder probarlo sin navegador (lib/http.test.ts).

export interface Usuario {
  id: number;
  nombre: string;
  email?: string;
  rol: Rol;
  sede_id?: number | null;
}

export type Rol = 'admin' | 'gerente' | 'asesor' | 'tecnico' | 'almacen';

export interface Sesion {
  accessToken: string;
  expiraEn?: string | number;
  usuario: Usuario;
}

export class ErrorApi extends Error {
  readonly status: number;
  readonly detalles: string[];

  constructor(mensaje: string, status: number, detalles: string[] = []) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
    this.detalles = detalles;
  }
}

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

interface CuerpoError {
  mensaje?: string;
  errores?: Array<string | { mensaje?: string; msg?: string }>;
}

/** Convierte la respuesta de error de la API ({ mensaje, errores }) en un texto legible. */
export function mensajeDeError(cuerpo: unknown, status: number): { mensaje: string; detalles: string[] } {
  const datos = (cuerpo && typeof cuerpo === 'object' ? cuerpo : {}) as CuerpoError;
  const detalles = (datos.errores ?? [])
    .map((e) => (typeof e === 'string' ? e : e?.mensaje ?? e?.msg ?? ''))
    .filter(Boolean);
  const porDefecto =
    status === 401 ? 'Tu sesión terminó. Vuelve a ingresar.'
    : status === 403 ? 'Tu rol no tiene permiso para esta acción.'
    : status === 429 ? 'Demasiados intentos. Espera unos minutos.'
    : status >= 500 ? 'El servidor tuvo un problema. Intenta de nuevo.'
    : 'No se pudo completar la operación.';
  return { mensaje: detalles.length ? detalles.join(' · ') : datos.mensaje || porDefecto, detalles };
}

const RUTAS_SIN_REINTENTO = ['/api/auth/login', '/api/auth/renovar', '/api/auth/salir'];

export function crearClienteHttp({ base = '', fetchFn }: { base?: string; fetchFn: Fetch }) {
  let sesion: Sesion | null = null;
  let renovando: Promise<Sesion | null> | null = null;
  const oyentes = new Set<(s: Sesion | null) => void>();

  const fijarSesion = (nueva: Sesion | null) => {
    sesion = nueva;
    oyentes.forEach((o) => o(nueva));
  };

  async function llamar(endpoint: string, init: RequestInit): Promise<Response> {
    const headers = new Headers(init.headers);
    if (init.body !== undefined && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    if (sesion) headers.set('Authorization', `Bearer ${sesion.accessToken}`);
    return fetchFn(`${base}${endpoint}`, { ...init, headers, credentials: 'include', cache: 'no-store' });
  }

  async function leer<T>(respuesta: Response): Promise<T> {
    if (respuesta.status === 204) return undefined as T;
    const cuerpo: unknown = await respuesta.json().catch(() => null);
    if (!respuesta.ok) {
      const { mensaje, detalles } = mensajeDeError(cuerpo, respuesta.status);
      throw new ErrorApi(mensaje, respuesta.status, detalles);
    }
    return cuerpo as T;
  }

  /** Pide un token nuevo con la cookie. Si falla, la sesión se cierra. Una sola renovación a la vez. */
  function renovar(): Promise<Sesion | null> {
    renovando ??= (async () => {
      try {
        const nueva = await leer<Sesion>(await llamar('/api/auth/renovar', { method: 'POST' }));
        fijarSesion(nueva);
        return nueva;
      } catch {
        fijarSesion(null);
        return null;
      } finally {
        renovando = null;
      }
    })();
    return renovando;
  }

  async function pedir<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
    const ruta = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    let respuesta = await llamar(ruta, init);
    if (respuesta.status === 401 && !RUTAS_SIN_REINTENTO.includes(ruta)) {
      if (await renovar()) respuesta = await llamar(ruta, init);
    }
    return leer<T>(respuesta);
  }

  return {
    pedir,
    renovar,
    async ingresar(email: string, password: string): Promise<Sesion> {
      const nueva = await pedir<Sesion>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      fijarSesion(nueva);
      return nueva;
    },
    async salir(): Promise<void> {
      try {
        await pedir<void>('/api/auth/salir', { method: 'POST' });
      } finally {
        fijarSesion(null);
      }
    },
    sesionActual: () => sesion,
    alCambiarSesion(oyente: (s: Sesion | null) => void) {
      oyentes.add(oyente);
      return () => oyentes.delete(oyente);
    },
  };
}

export type ClienteHttp = ReturnType<typeof crearClienteHttp>;
