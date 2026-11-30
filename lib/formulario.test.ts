import { describe, it, expect } from 'vitest';
import { armarCuerpo, valoresIniciales, faltantes, hoyLocal, soles, type Campo } from './formulario';

const CAMPOS: Campo[] = [
  { nombre: 'codigo', etiqueta: 'Código', tipo: 'texto', requerido: true, modos: ['crear'] },
  { nombre: 'descuento_pct', etiqueta: 'Descuento', tipo: 'numero', requerido: true },
  { nombre: 'servicio_id', etiqueta: 'Servicio', tipo: 'opcion', admiteNulo: true, cargarOpciones: async () => [] },
  { nombre: 'acepta_whatsapp', etiqueta: 'WhatsApp', tipo: 'si_no' },
  { nombre: 'nota', etiqueta: 'Nota', tipo: 'area' },
];

describe('armarCuerpo', () => {
  it('convierte números y omite opcionales vacíos', () => {
    const cuerpo = armarCuerpo(CAMPOS, { codigo: ' verano25 ', descuento_pct: '25', servicio_id: '4', acepta_whatsapp: true, nota: '' }, 'crear');
    expect(cuerpo).toEqual({ codigo: 'verano25', descuento_pct: 25, servicio_id: 4, acepta_whatsapp: true });
  });

  it('en editar no envía campos solo de creación (la API daría 400)', () => {
    const cuerpo = armarCuerpo(CAMPOS, { codigo: 'X', descuento_pct: '10', servicio_id: '', acepta_whatsapp: false, nota: 'a' }, 'editar');
    expect(cuerpo).not.toHaveProperty('codigo');
    expect(cuerpo.servicio_id).toBeNull();
  });

  it('una opción fija con texto numérico no se convierte si no viene de la API', () => {
    const campos: Campo[] = [{ nombre: 'anio', etiqueta: 'Año', tipo: 'opcion', opciones: [{ valor: '2025', texto: '2025' }] }];
    expect(armarCuerpo(campos, { anio: '2025' }, 'crear')).toEqual({ anio: '2025' });
  });
});

describe('valoresIniciales y faltantes', () => {
  it('lleva un registro al formulario', () => {
    const v = valoresIniciales(CAMPOS, { codigo: 'ABC', descuento_pct: 5, servicio_id: null, acepta_whatsapp: 1 });
    expect(v).toMatchObject({ codigo: 'ABC', descuento_pct: '5', servicio_id: '', acepta_whatsapp: true, nota: '' });
  });

  it('avisa los requeridos vacíos según el modo', () => {
    expect(faltantes(CAMPOS, valoresIniciales(CAMPOS), 'crear')).toEqual(['Código', 'Descuento']);
    expect(faltantes(CAMPOS, valoresIniciales(CAMPOS), 'editar')).toEqual(['Descuento']);
  });
});

describe('formatos', () => {
  it('hoyLocal usa la fecha local', () => {
    expect(hoyLocal(new Date(2026, 11, 1, 23, 30))).toBe('2026-12-01');
  });
  it('soles con 2 decimales', () => {
    expect(soles(380)).toMatch(/^S\/ 380[.,]00$/);
  });
});

describe('fechas y horas que llegan de la API', () => {
  const campos: Campo[] = [
    { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'fecha', requerido: true },
    { nombre: 'hora', etiqueta: 'Hora', tipo: 'hora', requerido: true },
  ];

  it('al editar, la fecha ISO queda en AAAA-MM-DD y la hora en HH:MM', () => {
    const v = valoresIniciales(campos, { fecha: '2026-12-01T05:00:00.000Z', hora: '09:00:00' });
    expect(v).toEqual({ fecha: '2026-12-01', hora: '09:00' });
  });

  it('la hora se envía sin segundos (la API valida HH:MM)', () => {
    expect(armarCuerpo(campos, { fecha: '2026-12-01', hora: '21:30:00' }, 'editar')).toEqual({ fecha: '2026-12-01', hora: '21:30' });
  });
});
