import { describe, expect, test } from 'vitest';
import { aDDMMAAAA, celdasDelMes, diaElegible, mesDe, motivoNoElegible, moverMes } from './calendario';

describe('calendario dd/mm/aaaa', () => {
  test('muestra AAAA-MM-DD como dd/mm/aaaa', () => {
    expect(aDDMMAAAA('2026-12-02')).toBe('02/12/2026');
    expect(aDDMMAAAA('2026-12-02T00:00:00.000Z')).toBe('02/12/2026');
    expect(aDDMMAAAA('')).toBe('');
    expect(aDDMMAAAA(undefined)).toBe('');
  });

  test('la semana empieza en lunes: diciembre 2026 (empieza martes) deja un hueco', () => {
    const celdas = celdasDelMes(2026, 11);
    expect(celdas[0]).toBeNull();
    expect(celdas[1]).toBe('2026-12-01');
    expect(celdas.filter(Boolean)).toHaveLength(31);
  });

  test('un mes que empieza en domingo deja 6 huecos (noviembre 2026)', () => {
    const celdas = celdasDelMes(2026, 10);
    expect(celdas.slice(0, 6).every((c) => c === null)).toBe(true);
    expect(celdas[6]).toBe('2026-11-01');
  });

  test('cambia de año al avanzar o retroceder', () => {
    expect(moverMes({ anio: 2026, mes: 11 }, 1)).toEqual({ anio: 2027, mes: 0 });
    expect(moverMes({ anio: 2026, mes: 0 }, -1)).toEqual({ anio: 2025, mes: 11 });
  });

  test('abre en el mes de la fecha elegida o en el de respaldo', () => {
    expect(mesDe('2027-01-15', '2026-11-30')).toEqual({ anio: 2027, mes: 0 });
    expect(mesDe('', '2026-11-30')).toEqual({ anio: 2026, mes: 10 });
  });

  test('explica por qué un día no se puede elegir', () => {
    const domingo = (f: string) => (f === '2026-12-06' ? 'Kodo Surquillo no atiende los domingos.' : null);
    expect(motivoNoElegible('2026-11-29', '2026-11-30', '2026-12-30', domingo, '2026-11-30')).toBe('Esa fecha ya pasó: puedes elegir desde hoy.');
    expect(motivoNoElegible('2026-11-29', '2026-11-30', '2026-12-30')).toBe('Puedes elegir desde el 30/11/2026.');
    expect(motivoNoElegible('2026-12-31', '2026-11-30', '2026-12-30')).toBe('Solo se puede elegir hasta el 30/12/2026.');
    expect(motivoNoElegible('2026-12-06', '2026-11-30', '2026-12-30', domingo)).toBe('Kodo Surquillo no atiende los domingos.');
    expect(motivoNoElegible('2026-12-02', '2026-11-30', '2026-12-30', domingo)).toBeNull();
  });

  test('bloquea días fuera de rango o por la regla de la sede', () => {
    const domingo = (f: string) => (f === '2026-12-06' ? 'no abre' : null);
    expect(diaElegible('2026-11-29', '2026-11-30', '2026-12-30')).toBe(false);
    expect(diaElegible('2026-12-31', '2026-11-30', '2026-12-30')).toBe(false);
    expect(diaElegible('2026-12-06', '2026-11-30', '2026-12-30', domingo)).toBe(false);
    expect(diaElegible('2026-12-02', '2026-11-30', '2026-12-30', domingo)).toBe(true);
  });
});
