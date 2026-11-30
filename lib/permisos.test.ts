import { describe, it, expect } from 'vitest';
import { puedeVer, puedeEscribir, inicioPara } from './permisos';

describe('permisos del backoffice', () => {
  it('solo admin ve usuarios', () => {
    expect(puedeVer('admin', '/usuarios')).toBe(true);
    expect(puedeVer('gerente', '/usuarios')).toBe(false);
  });

  it('el técnico ve el tablero pero no cotizaciones', () => {
    expect(puedeVer('tecnico', '/tablero')).toBe(true);
    expect(puedeVer('tecnico', '/cotizaciones')).toBe(false);
  });

  it('almacén solo escribe repuestos', () => {
    expect(puedeEscribir('almacen', 'repuestos')).toBe(true);
    expect(puedeEscribir('almacen', 'ordenes')).toBe(false);
  });

  it('sin rol no ve nada y rutas desconocidas se niegan', () => {
    expect(puedeVer(undefined, '/')).toBe(false);
    expect(puedeVer('admin', '/no-existe')).toBe(false);
  });

  it('subrutas heredan el permiso de su pantalla', () => {
    expect(puedeVer('asesor', '/clientes/3')).toBe(true);
  });

  it('el asesor no reembolsa ni crea promociones', () => {
    expect(puedeEscribir('asesor', 'reembolsos')).toBe(false);
    expect(puedeEscribir('asesor', 'promociones')).toBe(false);
    expect(puedeEscribir('gerente', 'reembolsos')).toBe(true);
  });

  it('cada rol entra a una pantalla que puede ver', () => {
    for (const rol of ['admin', 'gerente', 'asesor', 'tecnico', 'almacen'] as const) {
      expect(puedeVer(rol, inicioPara(rol))).toBe(true);
    }
  });
});
