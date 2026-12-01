import { describe, expect, test } from 'vitest';
import { mensajeDeError, sugerenciaPara } from './avisos';

describe('avisos: qué hacer después de un rechazo', () => {
  test('saldo pendiente → registrar el pago', () => {
    expect(sugerenciaPara('No se entrega con saldo pendiente: faltan S/ 120.00')).toMatch(/Registra el pago/);
  });

  test('sin stock y repuesto de otro modelo', () => {
    expect(sugerenciaPara('Stock insuficiente de Filtro de aceite (PE01-14-302): quedan 0')).toMatch(/stock/);
    expect(sugerenciaPara('Pastillas delanteras (KD1Y-33-28Z) es para CX-5, no para CX-30')).toMatch(/compatible/);
  });

  test('orden lista ya no acepta repuestos', () => {
    expect(sugerenciaPara('La orden está listo: ya no se le agregan ni quitan repuestos')).toMatch(/antes de marcar/);
  });

  test('reserva sin confirmar', () => {
    expect(sugerenciaPara('La reserva 4 está pendiente: solo una reserva confirmada abre una orden')).toMatch(/Agenda/);
  });

  test('saltar una etapa → avanzar de a una', () => {
    expect(sugerenciaPara('De recibido solo se puede pasar a diagnostico (sin saltos ni retrocesos)')).toMatch(/una etapa a la vez/);
  });

  test('un mensaje desconocido no inventa sugerencia', () => {
    expect(sugerenciaPara('Error 500')).toBeUndefined();
  });

  test('mensajeDeError acepta Error, texto o cualquier cosa', () => {
    expect(mensajeDeError(new Error('falló'))).toBe('falló');
    expect(mensajeDeError('texto')).toBe('texto');
    expect(mensajeDeError(null, 'respaldo')).toBe('respaldo');
  });
});
