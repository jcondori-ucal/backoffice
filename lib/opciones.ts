// Cargadores de opciones para los selects (se piden a la API al abrir el formulario).
import { recursos } from './api';
import type { Opcion } from './formulario';

const op = (valor: string | number, texto: string): Opcion => ({ valor: String(valor), texto });
const lista = (valores: readonly string[]): Opcion[] => valores.map((v) => op(v, v.replace('_', ' ')));

export const cargar = {
  clientes: async () => (await recursos.clientes.listar({ limite: 100 })).map((c) => op(c.id, `${c.nombre} · ${c.telefono}`)),
  vehiculos: async () => (await recursos.vehiculos.listar({ limite: 100 })).map((v) => op(v.id, `${v.placa} · ${v.modelo}`)),
  sedes: async () => (await recursos.sedes.listar()).map((s) => op(s.id, s.nombre)),
  servicios: async () => (await recursos.servicios.listar()).map((s) => op(s.id, s.nombre)),
  catalogo: async () => (await recursos.catalogo.listar()).map((c) => op(c.id, `${c.modelo} ${c.version} ${c.anio} · stock ${c.stock}`)),
};

export const MODELOS_MAZDA = lista(['Mazda2', 'Mazda3', 'CX-3', 'CX-30', 'CX-5', 'CX-50', 'CX-90', 'BT-50', 'MX-5']);
export const FORMAS_PAGO = lista(['contado', 'credito', 'leasing']);
export const CANALES = lista(['whatsapp', 'llamada', 'email']);
export const ROLES = lista(['admin', 'gerente', 'asesor', 'tecnico', 'almacen']);
export const METODOS_PAGO = lista(['efectivo', 'tarjeta', 'yape', 'plin', 'transferencia']);
export const estados = lista;
