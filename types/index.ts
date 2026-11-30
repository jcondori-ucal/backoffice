export interface Sede {
  id: number;
  nombre: string;
  distrito: string;
  direccion: string;
  telefono: string;
  hora_apertura: string;
  hora_cierre: string;
  atiende_domingo: boolean | number;
  activa?: boolean | number;
}

export interface Servicio {
  id: number;
  nombre: string;
  categoria: 'mantenimiento' | 'diagnostico' | 'frenos' | 'neumaticos' | 'electrico' | 'planchado_pintura';
  descripcion?: string | null;
  precio: number;
  duracion_min: number;
  activo?: boolean | number;
}

export interface Vehiculo {
  id: number;
  placa: string;
  modelo: string;
  anio: number;
  color?: string | null;
  kilometraje?: number;
  contacto_id?: number;
}

export interface Reserva {
  id: number;
  fecha: string;
  hora: string;
  sede_id: number;
  servicio_id: number;
  vehiculo_id: number;
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'atendida';
  observacion?: string | null;
  activo?: boolean | number;
  created_at?: string;
  sede_nombre?: string;
  servicio_nombre?: string;
  servicio_precio?: number;
  vehiculo_placa?: string;
  vehiculo_modelo?: string;
}

export interface OrdenServicio {
  id: number;
  vehiculo_id: number;
  sede_id: number;
  servicio_id: number;
  tecnico: string;
  km_ingreso: number;
  diagnostico?: string | null;
  costo: number;
  pagado?: number;
  saldo?: number;
  reserva_id?: number | null;
  promocion_codigo?: string | null;
  estado: 'recibido' | 'diagnostico' | 'en_proceso' | 'listo' | 'entregado';
  fecha_ingreso: string;
  vehiculo_placa?: string;
  vehiculo_modelo?: string;
  vehiculo_anio?: number;
  vehiculo_color?: string;
  contacto_nombre?: string;
  contacto_telefono?: string;
  contacto_email?: string;
  sede_nombre?: string;
  sede_distrito?: string;
  servicio_nombre?: string;
  servicio_categoria?: string;
  servicio_precio?: number;
}

export interface CatalogoItem {
  id: number;
  modelo: string;
  version: string;
  anio: number;
  precio_usd: number;
  stock: number;
  combustible: 'gasolina' | 'hibrido' | 'diesel';
  transmision: 'mecanica' | 'automatica';
  destacado: boolean | number;
  activo?: boolean | number;
}

export interface Repuesto {
  id: number;
  codigo: string;
  nombre: string;
  modelo_compatible: string;
  stock: number;
  stock_minimo: number;
  precio: number;
  ubicacion?: string | null;
  activo?: boolean | number;
}

export interface Encuesta {
  id: number;
  orden_id: number;
  puntuacion: number;
  recomendaria: boolean | number;
  comentario?: string | null;
  activo?: boolean | number;
  created_at?: string;
  detallesOrden?: {
    tecnico: string;
    costo: number;
    estado: string;
  };
}

export interface SaludResponse {
  ok: boolean;
  mensaje: string;
  base_de_datos: string;
  version_mysql: string;
  hora_servidor: string;
}


export interface Cliente {
  id: number;
  nombre: string;
  telefono: string;
  email?: string | null;
  acepta_whatsapp: boolean | number;
  activo?: boolean | number;
}

export interface OrdenRepuesto {
  repuesto_id: number;
  codigo: string;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface Pago {
  id: number;
  orden_id: number;
  monto: number;
  metodo: 'tarjeta' | 'yape' | 'plin' | 'transferencia' | 'efectivo';
  codigo_operacion?: string | null;
  estado: 'aprobado' | 'pendiente' | 'rechazado' | 'reembolsado';
  fecha_pago: string;
}

export interface OrdenDetalle extends OrdenServicio {
  precio_servicio?: number;
  descuento?: number;
  repuestos: OrdenRepuesto[];
  pagos: Pago[];
}

export interface HistorialVehiculo {
  vehiculo: Vehiculo;
  cliente: Cliente | null;
  resumen: { citas: number; ordenes: number; total_pagado: number; saldo_pendiente: number; puntuacion_promedio: number | null };
}

export interface Promocion {
  id: number;
  codigo: string;
  descripcion: string;
  servicio_id: number | null;
  servicio_nombre?: string | null;
  descuento_pct: number;
  fecha_inicio: string;
  fecha_fin: string;
  activa?: boolean | number;
}

export interface Cotizacion {
  id: number;
  contacto_id: number;
  cliente_nombre: string;
  catalogo_id: number;
  /** "Mazda2 1.5 Core MT 2026" */
  vehiculo: string;
  precio_lista: number;
  precio_final: number;
  valida_hasta?: string;
  vencida?: boolean;
  descuento_pct: number;
  forma_pago: 'contado' | 'credito' | 'leasing';
  fecha_emision: string;
  estado: 'vigente' | 'aceptada' | 'rechazada' | 'vencida';
}

export interface PruebaManejo {
  id: number;
  catalogo_id: number;
  vehiculo: string;
  sede_id: number;
  sede_nombre: string;
  contacto_id: number;
  cliente_nombre: string;
  fecha: string;
  hora: string;
  licencia: string;
  estado: 'solicitada' | 'confirmada' | 'realizada' | 'cancelada';
}

export interface Recordatorio {
  id: number;
  vehiculo_id: number;
  placa: string;
  cliente_nombre: string;
  servicio_id: number;
  servicio_nombre: string;
  fecha_programada: string;
  canal: 'whatsapp' | 'email' | 'llamada';
  estado: 'pendiente' | 'enviado' | 'agendado' | 'descartado';
  nota?: string | null;
}

export interface UsuarioSistema {
  id: number;
  nombre: string;
  email: string;
  rol: 'admin' | 'gerente' | 'asesor' | 'tecnico' | 'almacen';
  sede_id?: number | null;
  activo?: boolean | number;
}
