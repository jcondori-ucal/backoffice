import { describe, it, expect } from 'vitest';
import { normalizarReserva, normalizarRepuesto, normalizarCatalogo, normalizarEncuesta, lista } from './normalizar';

describe('normalizar respuestas de la API', () => {
  it('aplana la reserva anidada', () => {
    const r = normalizarReserva({
      id: 4, fecha: '2026-12-02', hora: '10:00:00', estado: 'pendiente',
      sede: { id: 1, nombre: 'Kodo Surquillo' }, servicio: { id: 1, nombre: 'Mant. 10k', precio: 380 },
      vehiculo: { id: 9, placa: 'DEM-321', modelo: 'CX-5' },
    });
    expect(r).toMatchObject({ sede_id: 1, sede_nombre: 'Kodo Surquillo', servicio_precio: 380, vehiculo_placa: 'DEM-321', vehiculo_id: 9, hora: '10:00' });
  });

  it('respeta una reserva que ya viene plana', () => {
    expect(normalizarReserva({ id: 1, sede_id: 2, sede_nombre: 'La Molina', fecha: '2026-12-02T05:00:00.000Z' }))
      .toMatchObject({ sede_id: 2, sede_nombre: 'La Molina', fecha: '2026-12-02' });
  });

  it('pasa repuestos de camelCase a snake_case', () => {
    expect(normalizarRepuesto({ id: 1, modeloCompatible: 'CX-5', stockMinimo: 10, stock: '2', precio: '45.5' }))
      .toMatchObject({ modelo_compatible: 'CX-5', stock_minimo: 10, stock: 2, precio: 45.5 });
  });

  it('catálogo y encuestas', () => {
    expect(normalizarCatalogo({ id: 1, precioUsd: 17990 }).precio_usd).toBe(17990);
    expect(normalizarEncuesta({ id: 1, ordenId: 3, createdAt: 'x' })).toMatchObject({ orden_id: 3, created_at: 'x' });
  });

  it('lista tolera respuestas que no son arreglo', () => {
    expect(lista(normalizarCatalogo)(null)).toEqual([]);
  });
});
