// Textos de los avisos del backoffice. La API ya explica el motivo ("faltan S/ 120.00"); aquí se agrega
// qué hacer a continuación, para que el aviso no sea solo un "no".

export type TipoAviso = 'error' | 'exito' | 'info';

/** Botón del aviso que lleva a la pantalla donde se resuelve */
export interface AccionAviso {
  texto: string;
  href: string;
}

export interface Aviso {
  id: number;
  tipo: TipoAviso;
  titulo: string;
  mensaje?: string;
  /** Qué hacer para resolverlo */
  sugerencia?: string;
  accion?: AccionAviso;
}

const SUGERENCIAS: { patron: RegExp; sugerencia: string }[] = [
  { patron: /saldo pendiente/i, sugerencia: 'Registra el pago en Órdenes de trabajo y vuelve a entregar.' },
  { patron: /sin saltos ni retrocesos/i, sugerencia: 'Las órdenes avanzan una etapa a la vez: usa el botón de la etapa siguiente.' },
  { patron: /ya tiene una orden abierta/i, sugerencia: 'Entrega la orden abierta de ese vehículo antes de abrir otra.' },
  { patron: /kilometraje registrado/i, sugerencia: 'El kilometraje de ingreso no puede ser menor que el último registrado.' },
  { patron: /promoci[oó]n .+ no (est[aá] vigente|aplica)/i, sugerencia: 'Revisa el código y su vigencia en Promociones, o abre la orden sin promoción.' },
  { patron: /stock insuficiente/i, sugerencia: 'Revisa el stock en Repuestos o elige otro repuesto.' },
  { patron: /es para .+, no para/i, sugerencia: 'Elige un repuesto compatible con el modelo del vehículo.' },
  { patron: /ya no se le agregan ni quitan repuestos/i, sugerencia: 'Los repuestos se cargan antes de marcar la orden como Lista.' },
  { patron: /solo una reserva confirmada/i, sugerencia: 'Confirma la cita en la Agenda y vuelve a abrir la orden.' },
  { patron: /unidades en stock|a[uú]n cuenta con/i, sugerencia: 'Primero deja el stock en cero; así no se pierde inventario.' },
  { patron: /sesi[oó]n|no autenticado|token/i, sugerencia: 'Vuelve a iniciar sesión.' },
  { patron: /permiso|no autorizado|prohibido/i, sugerencia: 'Tu rol no puede hacer esta acción; pídela a un administrador.' },
];

/** Qué hacer ante un mensaje de error de la API, o undefined si no hay una sugerencia clara. */
export function sugerenciaPara(mensaje: string): string | undefined {
  return SUGERENCIAS.find(({ patron }) => patron.test(mensaje))?.sugerencia;
}

/** Mensaje legible de cualquier cosa que se haya lanzado. */
export function mensajeDeError(error: unknown, respaldo = 'Ocurrió un error inesperado'): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return respaldo;
}
