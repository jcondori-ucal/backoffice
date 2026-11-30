import { describe, it, expect } from 'vitest';
import { siguienteEtapa, saldo, puedeAvanzar, admiteRepuestos, totalPagado } from './ordenes';
import type { Pago } from '../types';

const pago = (monto: number, estado: Pago['estado'] = 'aprobado'): Pago =>
  ({ id: 1, orden_id: 1, monto, metodo: 'yape', estado, fecha_pago: '' });

describe('órdenes', () => {
  it('avanza una etapa a la vez, incluida diagnóstico', () => {
    expect(siguienteEtapa('recibido')).toBe('diagnostico');
    expect(siguienteEtapa('listo')).toBe('entregado');
    expect(siguienteEtapa('entregado')).toBeNull();
  });

  it('solo cuenta pagos aprobados y sin errores de céntimos', () => {
    expect(totalPagado([pago(0.1), pago(0.2), pago(50, 'pendiente'), pago(9, 'reembolsado')])).toBe(0.3);
    expect(saldo({ costo: 380.3, pagos: [pago(200), pago(180.3)] })).toBe(0);
  });

  it('no ofrece entregar con saldo pendiente', () => {
    const r = puedeAvanzar({ estado: 'listo', costo: 380, pagos: [pago(200)] });
    expect(r.etapa).toBeNull();
    expect(r.motivo).toContain('180.00');
    expect(puedeAvanzar({ estado: 'listo', costo: 380, pagos: [pago(380)] }).etapa).toBe('entregado');
  });

  it('repuestos solo antes de listo', () => {
    expect(admiteRepuestos('en_proceso')).toBe(true);
    expect(admiteRepuestos('listo')).toBe(false);
  });
});
