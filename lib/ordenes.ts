// Reglas de presentación de órdenes. Las reglas reales las aplica la API; aquí solo se evita ofrecer
// botones que darían 409 (saltar etapas, retroceder, entregar con saldo).
import type { OrdenDetalle, OrdenServicio, Pago } from '../types';

export const ETAPAS = ['recibido', 'diagnostico', 'en_proceso', 'listo', 'entregado'] as const;
export type Etapa = (typeof ETAPAS)[number];

export const NOMBRE_ETAPA: Record<Etapa, string> = {
  recibido: 'Recibido', diagnostico: 'Diagnóstico', en_proceso: 'En proceso', listo: 'Listo', entregado: 'Entregado',
};

export function siguienteEtapa(actual: OrdenServicio['estado']): Etapa | null {
  const i = ETAPAS.indexOf(actual);
  return i >= 0 && i < ETAPAS.length - 1 ? ETAPAS[i + 1] : null;
}

/** Solo se ponen o quitan repuestos mientras el trabajo no termina. */
export const admiteRepuestos = (estado: OrdenServicio['estado']) =>
  estado === 'recibido' || estado === 'diagnostico' || estado === 'en_proceso';

const centimos = (n: number | string) => Math.round(Number(n) * 100);

export function totalPagado(pagos: Pago[]): number {
  return pagos.filter((p) => p.estado === 'aprobado').reduce((s, p) => s + centimos(p.monto), 0) / 100;
}

export function saldo(orden: Pick<OrdenDetalle, 'costo' | 'pagos'>): number {
  return Math.max(0, centimos(orden.costo) - centimos(totalPagado(orden.pagos))) / 100;
}

/** Botón de avance: no se ofrece "entregar" si queda saldo. */
export function puedeAvanzar(orden: Pick<OrdenDetalle, 'estado' | 'costo' | 'pagos'>): { etapa: Etapa | null; motivo?: string } {
  const etapa = siguienteEtapa(orden.estado);
  if (etapa === 'entregado' && saldo(orden) > 0) return { etapa: null, motivo: `Falta cobrar S/ ${saldo(orden).toFixed(2)}` };
  return { etapa };
}
