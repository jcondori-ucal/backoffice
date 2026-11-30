// Qué pantallas ve cada rol. Espejo de src/config/permisos.js del backend (lectura).
// Solo oculta menús: la API es la que realmente protege (responde 403 si el rol no puede).
import type { Rol } from './http';

const TODOS: readonly Rol[] = ['admin', 'gerente', 'asesor', 'tecnico', 'almacen'];
const TALLER: readonly Rol[] = ['admin', 'gerente', 'asesor', 'tecnico'];
const ATENCION: readonly Rol[] = ['admin', 'gerente', 'asesor'];

export const PANTALLAS: Readonly<Record<string, readonly Rol[]>> = {
  '/': ATENCION,
  '/tablero': TALLER,
  '/agenda': TALLER,
  '/ordenes': TALLER,
  '/postventa': ATENCION,
  '/indicadores': ['admin', 'gerente'],
  '/clientes': TALLER,
  '/vehiculos': TALLER,
  '/cotizaciones': ATENCION,
  '/pruebas-manejo': ATENCION,
  '/recordatorios': ATENCION,
  '/promociones': ATENCION,
  '/repuestos': TODOS,
  '/sedes': TODOS,
  '/servicios': TODOS,
  '/catalogo': TODOS,
  '/usuarios': ['admin'],
};

/** Rutas que se abren sin sesión. */
export const RUTAS_PUBLICAS = ['/login'];

export function puedeVer(rol: Rol | undefined, ruta: string): boolean {
  if (!rol) return false;
  const base = '/' + (ruta.split('/')[1] ?? '');
  const roles = PANTALLAS[base];
  return roles ? roles.includes(rol) : false;
}

/** Acciones de escritura por recurso (para ocultar botones que darían 403). */
const ESCRITURA: Readonly<Record<string, readonly Rol[]>> = {
  sedes: ['admin'],
  servicios: ['admin'],
  catalogo: ATENCION,
  reservas: ATENCION,
  repuestos: ['admin', 'almacen'],
  encuestas: ATENCION,
  clientes: ATENCION,
  vehiculos: ATENCION,
  ordenes_apertura: ATENCION,
  ordenes: TALLER,
  pagos: ATENCION,
  reembolsos: ['admin', 'gerente'],
  promociones: ['admin', 'gerente'],
  cotizaciones: ATENCION,
  pruebas_manejo: ATENCION,
  recordatorios: ATENCION,
  usuarios: ['admin'],
};

export function puedeEscribir(rol: Rol | undefined, recurso: string): boolean {
  return !!rol && (ESCRITURA[recurso]?.includes(rol) ?? false);
}

/** Primera pantalla útil para el rol (al entrar). */
export function inicioPara(rol: Rol): string {
  if (rol === 'almacen') return '/repuestos';
  if (rol === 'tecnico') return '/tablero';
  return '/';
}
