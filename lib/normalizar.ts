// La API no responde igual en todos los recursos: reservas vienen anidadas ({ sede: { id, nombre } }) y
// repuestos, catálogo y encuestas en camelCase. Aquí se lleva todo a un solo formato plano en snake_case,
// que es el que usan las pantallas y el que la API acepta al escribir.
import type { CatalogoItem, Encuesta, Repuesto, Reserva } from '../types';

type Crudo = Record<string, unknown>;

const obj = (v: unknown): Crudo => (v && typeof v === 'object' ? (v as Crudo) : {});
const primero = <T>(...valores: unknown[]): T | undefined => valores.find((v) => v !== undefined && v !== null) as T | undefined;

export function normalizarReserva(r: Crudo): Reserva {
  const sede = obj(r.sede);
  const servicio = obj(r.servicio);
  const vehiculo = obj(r.vehiculo);
  return {
    ...(r as unknown as Reserva),
    fecha: String(r.fecha ?? '').slice(0, 10),
    hora: String(r.hora ?? '').slice(0, 5),
    sede_id: primero<number>(r.sede_id, sede.id)!,
    servicio_id: primero<number>(r.servicio_id, servicio.id)!,
    vehiculo_id: primero<number>(r.vehiculo_id, vehiculo.id)!,
    sede_nombre: primero<string>(r.sede_nombre, sede.nombre),
    servicio_nombre: primero<string>(r.servicio_nombre, servicio.nombre),
    servicio_precio: primero<number>(r.servicio_precio, servicio.precio),
    vehiculo_placa: primero<string>(r.vehiculo_placa, vehiculo.placa),
    vehiculo_modelo: primero<string>(r.vehiculo_modelo, vehiculo.modelo),
  };
}

export function normalizarRepuesto(r: Crudo): Repuesto {
  return {
    ...(r as unknown as Repuesto),
    modelo_compatible: primero<string>(r.modelo_compatible, r.modeloCompatible) ?? 'Todos',
    stock_minimo: Number(primero(r.stock_minimo, r.stockMinimo) ?? 0),
    stock: Number(r.stock ?? 0),
    precio: Number(r.precio ?? 0),
  };
}

export function normalizarCatalogo(c: Crudo): CatalogoItem {
  return { ...(c as unknown as CatalogoItem), precio_usd: Number(primero(c.precio_usd, c.precioUsd) ?? 0) };
}

export function normalizarEncuesta(e: Crudo): Encuesta {
  return {
    ...(e as unknown as Encuesta),
    orden_id: Number(primero(e.orden_id, e.ordenId)),
    created_at: primero<string>(e.created_at, e.createdAt),
  };
}

export const lista = <T>(fn: (x: Crudo) => T) => (datos: unknown): T[] => (Array.isArray(datos) ? datos.map((d) => fn(obj(d))) : []);
