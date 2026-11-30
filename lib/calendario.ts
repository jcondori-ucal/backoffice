// Calendario propio (dd/mm/aaaa, semana de lunes a domingo). El <input type="date"> del navegador muestra el formato
// del idioma del sistema (mm/dd/yyyy en un Chrome en inglés) y en el tema oscuro su ícono casi no se ve.
// Las fechas viajan siempre como texto AAAA-MM-DD, igual que en la API.

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
export const DIAS_SEMANA = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

const dosDigitos = (n: number) => String(n).padStart(2, '0');

/** (2026, 11, 2) → '2026-12-02'. El mes va de 0 a 11, como en Date. */
export const isoDe = (anio: number, mes: number, dia: number) => `${anio}-${dosDigitos(mes + 1)}-${dosDigitos(dia)}`;

/** '2026-12-02' → '02/12/2026'. Texto vacío si no es una fecha AAAA-MM-DD. */
export function aDDMMAAAA(fecha?: string | null): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha ?? '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/** Mes que muestra el calendario al abrirse: el de la fecha elegida o, si no hay, el de `respaldo`. */
export function mesDe(fecha: string | undefined, respaldo: string): { anio: number; mes: number } {
  const m = /^(\d{4})-(\d{2})/.exec(fecha || respaldo);
  return m ? { anio: Number(m[1]), mes: Number(m[2]) - 1 } : { anio: new Date().getFullYear(), mes: new Date().getMonth() };
}

/** Mes siguiente (+1) o anterior (-1), cruzando de año si hace falta. */
export function moverMes({ anio, mes }: { anio: number; mes: number }, paso: number) {
  const d = new Date(anio, mes + paso, 1);
  return { anio: d.getFullYear(), mes: d.getMonth() };
}

/**
 * Celdas de la cuadrícula de un mes empezando en lunes: null = hueco antes del día 1.
 * Diciembre 2026 empieza en martes → [null, '2026-12-01', '2026-12-02', …].
 */
export function celdasDelMes(anio: number, mes: number): (string | null)[] {
  const huecos = (new Date(anio, mes, 1).getDay() + 6) % 7;
  const dias = new Date(anio, mes + 1, 0).getDate();
  return [
    ...Array.from({ length: huecos }, () => null),
    ...Array.from({ length: dias }, (_, i) => isoDe(anio, mes, i + 1)),
  ];
}

/** Regla extra de bloqueo: devuelve el motivo (texto) si el día no se puede elegir, o null si se puede. */
export type ReglaBloqueo = (fecha: string) => string | null;

/**
 * Por qué un día no se puede elegir, o null si se puede. El calendario lo muestra al tocar el día,
 * para que el cliente no se quede sin saber por qué "no pasa nada".
 */
export function motivoNoElegible(fecha: string, min?: string, max?: string, bloqueado?: ReglaBloqueo, hoy?: string): string | null {
  if (min && fecha < min) {
    return min === hoy ? 'Esa fecha ya pasó: puedes elegir desde hoy.' : `Puedes elegir desde el ${aDDMMAAAA(min)}.`;
  }
  if (max && fecha > max) return `Solo se puede elegir hasta el ${aDDMMAAAA(max)}.`;
  return bloqueado?.(fecha) ?? null;
}

/** Un día se puede elegir si está dentro de [min, max] y la regla extra no lo bloquea. */
export function diaElegible(fecha: string, min?: string, max?: string, bloqueado?: ReglaBloqueo): boolean {
  return motivoNoElegible(fecha, min, max, bloqueado) === null;
}
