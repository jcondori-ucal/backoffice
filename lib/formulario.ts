// Lógica pura de los formularios de las pantallas CRUD: tipos de campo y armado del cuerpo que se envía.
// Regla: solo se envían los campos permitidos en cada modo (crear / editar). La API rechaza campos de más (400).

export type TipoCampo = 'texto' | 'numero' | 'email' | 'password' | 'fecha' | 'hora' | 'si_no' | 'opcion' | 'area';

export interface Opcion { valor: string; texto: string }

export interface Campo {
  nombre: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido?: boolean;
  /** Opciones fijas para 'opcion'. */
  opciones?: Opcion[];
  /** Carga las opciones desde la API (p. ej. clientes, sedes). */
  cargarOpciones?: () => Promise<Opcion[]>;
  /** Permite enviar null (p. ej. promoción para todos los servicios). */
  admiteNulo?: boolean;
  /** En qué modos aparece. Por defecto: ambos. */
  modos?: Array<'crear' | 'editar'>;
  ayuda?: string;
  min?: number;
  max?: number;
  paso?: number;
}

export type Valores = Record<string, string | boolean>;

export const visibleEn = (campo: Campo, modo: 'crear' | 'editar') => !campo.modos || campo.modos.includes(modo);

/** Valores iniciales del formulario a partir de un registro (editar) o vacíos (crear). */
export function valoresIniciales(campos: Campo[], registro?: Record<string, unknown> | null): Valores {
  const valores: Valores = {};
  for (const c of campos) {
    const actual = registro?.[c.nombre];
    if (c.tipo === 'si_no') valores[c.nombre] = actual === true || actual === 1;
    else if (actual === null || actual === undefined) valores[c.nombre] = '';
    // La API devuelve DATE como AAAA-MM-DD o ISO y TIME como HH:MM:SS; el formulario trabaja con AAAA-MM-DD y HH:MM
    else if (c.tipo === 'fecha') valores[c.nombre] = String(actual).slice(0, 10);
    else if (c.tipo === 'hora') valores[c.nombre] = String(actual).slice(0, 5);
    else valores[c.nombre] = String(actual);
  }
  return valores;
}

/** Convierte lo escrito en el formulario al cuerpo JSON de la API. Omite vacíos opcionales. */
export function armarCuerpo(campos: Campo[], valores: Valores, modo: 'crear' | 'editar'): Record<string, unknown> {
  const cuerpo: Record<string, unknown> = {};
  for (const c of campos.filter((x) => visibleEn(x, modo))) {
    const v = valores[c.nombre];
    if (c.tipo === 'si_no') {
      cuerpo[c.nombre] = v === true;
      continue;
    }
    const texto = typeof v === 'string' ? v.trim() : '';
    if (texto === '') {
      if (c.admiteNulo) cuerpo[c.nombre] = null;
      continue;
    }
    const esNumero = c.tipo === 'numero' || (c.tipo === 'opcion' && /^\d+$/.test(texto) && c.cargarOpciones);
    // La API valida la hora como HH:MM, sin segundos
    cuerpo[c.nombre] = esNumero ? Number(texto) : c.tipo === 'hora' ? texto.slice(0, 5) : texto;
  }
  return cuerpo;
}

/** Campos requeridos que faltan (para avisar antes de llamar a la API). */
export function faltantes(campos: Campo[], valores: Valores, modo: 'crear' | 'editar'): string[] {
  return campos
    .filter((c) => visibleEn(c, modo) && c.requerido && c.tipo !== 'si_no')
    .filter((c) => String(valores[c.nombre] ?? '').trim() === '')
    .map((c) => c.etiqueta);
}

export const soles = (n: number | string | null | undefined) =>
  `S/ ${Number(n ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const dolares = (n: number | string | null | undefined) =>
  `US$ ${Number(n ?? 0).toLocaleString('es-PE', { maximumFractionDigits: 0 })}`;

/** Fecha local AAAA-MM-DD (sin el desfase de toISOString en Lima). */
export function hoyLocal(fecha = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${p(fecha.getMonth() + 1)}-${p(fecha.getDate())}`;
}
