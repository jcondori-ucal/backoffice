// Contratos de la API Kodo Motors (docs/API-*.md del backend). Todo pasa por el cliente con sesión (lib/http.ts).
import {
  Sede, Servicio, Vehiculo, Reserva, OrdenServicio, OrdenDetalle, Pago,
  CatalogoItem, Repuesto, Encuesta, SaludResponse, Cliente, HistorialVehiculo,
  Promocion, Cotizacion, PruebaManejo, Recordatorio, UsuarioSistema,
} from '../types';
import { crearClienteHttp } from './http';
import { normalizarCatalogo, normalizarEncuesta, normalizarRepuesto, normalizarReserva } from './normalizar';

export const http = crearClienteHttp({
  base: process.env.NEXT_PUBLIC_API_URL || '',
  fetchFn: (url, init) => fetch(url, init),
});

export type Filtros = Record<string, string | number | boolean | undefined | null>;

export const conFiltros = (ruta: string, filtros: Filtros = {}) => {
  const limpios = Object.entries(filtros).filter(([, v]) => v !== undefined && v !== null && v !== '');
  const query = new URLSearchParams(limpios.map(([k, v]) => [k, String(v)])).toString();
  return query ? `${ruta}?${query}` : ruta;
};

const json = (method: string, datos?: unknown): RequestInit => ({
  method,
  body: datos === undefined ? undefined : JSON.stringify(datos),
});

/** CRUD estándar de un recurso: listar, ver, crear, editar, cambiar estado y dar de baja.
 *  `normalizar` lleva la respuesta al formato de las pantallas (ver lib/normalizar.ts). */
function recurso<T>(ruta: string, normalizar?: (crudo: Record<string, unknown>) => T) {
  const uno = async (p: Promise<unknown>): Promise<T> => {
    const d = await p;
    return normalizar && d && typeof d === 'object' ? normalizar(d as Record<string, unknown>) : (d as T);
  };
  const varios = async (p: Promise<unknown>): Promise<T[]> => {
    const d = await p;
    if (!Array.isArray(d)) return [];
    return normalizar ? d.map((x) => normalizar(x as Record<string, unknown>)) : (d as T[]);
  };
  return {
    listar: (filtros?: Filtros) => varios(http.pedir(conFiltros(ruta, filtros))),
    ver: (id: number) => uno(http.pedir(`${ruta}/${id}`)),
    crear: (datos: Record<string, unknown>) => uno(http.pedir(ruta, json('POST', datos))),
    editar: (id: number, datos: Record<string, unknown>) => uno(http.pedir(`${ruta}/${id}`, json('PUT', datos))),
    cambiarEstado: (id: number, estado: string) => uno(http.pedir(`${ruta}/${id}`, json('PATCH', { estado }))),
    borrar: (id: number) => http.pedir<void>(`${ruta}/${id}`, { method: 'DELETE' }),
  };
}

export type Recurso<T> = ReturnType<typeof recurso<T>>;

export const recursos = {
  sedes: recurso<Sede>('/api/sedes'),
  servicios: recurso<Servicio>('/api/servicios'),
  catalogo: recurso<CatalogoItem>('/api/catalogo', normalizarCatalogo),
  reservas: recurso<Reserva>('/api/reservas', normalizarReserva),
  repuestos: recurso<Repuesto>('/api/repuestos', normalizarRepuesto),
  encuestas: recurso<Encuesta>('/api/encuestas', normalizarEncuesta),
  clientes: recurso<Cliente>('/api/clientes'),
  vehiculos: recurso<Vehiculo>('/api/vehiculos'),
  ordenes: recurso<OrdenServicio>('/api/ordenes'),
  promociones: recurso<Promocion>('/api/promociones'),
  cotizaciones: recurso<Cotizacion>('/api/cotizaciones'),
  pruebasManejo: recurso<PruebaManejo>('/api/pruebas-manejo'),
  recordatorios: recurso<Recordatorio>('/api/recordatorios'),
  usuarios: recurso<UsuarioSistema>('/api/usuarios'),
};

/** Datos para abrir una orden. El costo y el estado los pone el servidor (enviarlos da 400). */
export interface NuevaOrden {
  reserva_id?: number;
  vehiculo_id?: number;
  sede_id?: number;
  servicio_id?: number;
  tecnico: string;
  km_ingreso: number;
  diagnostico?: string;
  codigo_promocion?: string;
}

export interface NuevoPago {
  monto: number;
  metodo: Pago['metodo'];
  codigo_operacion?: string;
  estado?: 'aprobado' | 'pendiente';
}

// Fachada con los nombres que ya usan las pantallas existentes
export const api = {
  getSalud: () => http.pedir<SaludResponse>('/api/salud'),

  getSedes: (f?: Filtros) => recursos.sedes.listar(f),
  createSede: (d: Partial<Sede>) => recursos.sedes.crear(d),
  updateSede: (id: number, d: Partial<Sede>) => recursos.sedes.editar(id, d),
  deleteSede: (id: number) => recursos.sedes.borrar(id),

  getServicios: (f?: Filtros) => recursos.servicios.listar(f),
  createServicio: (d: Partial<Servicio>) => recursos.servicios.crear(d),
  updateServicio: (id: number, d: Partial<Servicio>) => recursos.servicios.editar(id, d),
  deleteServicio: (id: number) => recursos.servicios.borrar(id),

  getCatalogo: (f?: Filtros) => recursos.catalogo.listar(f),
  createCatalogo: (d: Partial<CatalogoItem>) => recursos.catalogo.crear(d),
  updateCatalogo: (id: number, d: Partial<CatalogoItem>) => recursos.catalogo.editar(id, d),
  deleteCatalogo: (id: number) => recursos.catalogo.borrar(id),

  getReservas: (f?: Filtros) => recursos.reservas.listar(f),
  createReserva: (d: Partial<Reserva>) => recursos.reservas.crear(d),
  updateReserva: (id: number, d: Partial<Reserva>) => recursos.reservas.editar(id, d),
  deleteReserva: (id: number) => recursos.reservas.borrar(id),

  getRepuestos: (f?: Filtros) => recursos.repuestos.listar(f),
  createRepuesto: (d: Partial<Repuesto>) => recursos.repuestos.crear(d),
  updateRepuesto: (id: number, d: Partial<Repuesto>) => recursos.repuestos.editar(id, d),
  deleteRepuesto: (id: number) => recursos.repuestos.borrar(id),

  getEncuestas: (f?: Filtros) => recursos.encuestas.listar(f),
  createEncuesta: (d: Partial<Encuesta>) => recursos.encuestas.crear(d),
  deleteEncuesta: (id: number) => recursos.encuestas.borrar(id),

  getVehiculos: (f?: Filtros) => recursos.vehiculos.listar(f),
  getHistorialVehiculo: (id: number) => http.pedir<HistorialVehiculo>(`/api/vehiculos/${id}/historial`),

  getOrdenes: (f?: Filtros) => recursos.ordenes.listar(f),
  getOrden: (id: number) => http.pedir<OrdenDetalle>(`/api/ordenes/${id}`),
  createOrden: (d: NuevaOrden) => http.pedir<OrdenServicio>('/api/ordenes', json('POST', d)),
  updateOrden: (id: number, d: { tecnico?: string; diagnostico?: string }) => recursos.ordenes.editar(id, d),
  patchOrdenEstado: (id: number, estado: string) => recursos.ordenes.cambiarEstado(id, estado),
  agregarRepuesto: (id: number, repuesto_id: number, cantidad: number) =>
    http.pedir<OrdenDetalle>(`/api/ordenes/${id}/repuestos`, json('POST', { repuesto_id, cantidad })),
  quitarRepuesto: (id: number, repuestoId: number) =>
    http.pedir<OrdenDetalle>(`/api/ordenes/${id}/repuestos/${repuestoId}`, { method: 'DELETE' }),
  registrarPago: (id: number, d: NuevoPago) => http.pedir<Pago>(`/api/ordenes/${id}/pagos`, json('POST', d)),
  cambiarEstadoPago: (id: number, pagoId: number, estado: Pago['estado']) =>
    http.pedir<Pago>(`/api/ordenes/${id}/pagos/${pagoId}`, json('PATCH', { estado })),
};
