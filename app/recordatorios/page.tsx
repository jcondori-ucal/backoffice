'use client';

import PantallaRecurso, { Estado } from '../../components/PantallaRecurso';
import Plate from '../../components/Plate';
import { recursos } from '../../lib/api';
import { cargar, CANALES, estados } from '../../lib/opciones';
import type { Recordatorio } from '../../types';

const SIGUIENTES: Record<string, Array<{ estado: string; texto: string; peligro?: boolean }>> = {
  pendiente: [{ estado: 'enviado', texto: 'Marcar enviado' }, { estado: 'descartado', texto: 'Descartar', peligro: true }],
  enviado: [{ estado: 'agendado', texto: 'Agendó cita' }, { estado: 'descartado', texto: 'Descartar', peligro: true }],
};

export default function RecordatoriosPage() {
  return (
    <PantallaRecurso<Recordatorio>
      titulo="Recordatorios"
      descripcion="Avisos de mantenimiento a clientes. Solo por un canal que el cliente puede recibir (WhatsApp si lo aceptó, correo si lo tiene)."
      recurso={recursos.recordatorios}
      permiso="recordatorios"
      filtros={[
        { nombre: 'estado', etiqueta: 'Estado', opciones: estados(['pendiente', 'enviado', 'agendado', 'descartado']) },
        { nombre: 'por_enviar', etiqueta: 'Lista del día', opciones: [{ valor: 'true', texto: 'Por enviar hoy' }] },
      ]}
      columnas={[
        { titulo: 'Fecha', valor: (r) => <span className="font-semibold text-white">{r.fecha_programada}</span> },
        { titulo: 'Placa', valor: (r) => <Plate plate={r.placa} size="normal" /> },
        { titulo: 'Cliente', valor: (r) => r.cliente_nombre },
        { titulo: 'Servicio', valor: (r) => r.servicio_nombre },
        { titulo: 'Canal', valor: (r) => r.canal },
        { titulo: 'Nota', valor: (r) => r.nota || '—' },
        { titulo: 'Estado', valor: (r) => <Estado valor={r.estado} /> },
      ]}
      campos={[
        { nombre: 'vehiculo_id', etiqueta: 'Vehículo', tipo: 'opcion', requerido: true, modos: ['crear'], cargarOpciones: cargar.vehiculos },
        { nombre: 'servicio_id', etiqueta: 'Servicio', tipo: 'opcion', requerido: true, modos: ['crear'], cargarOpciones: cargar.servicios },
        { nombre: 'fecha_programada', etiqueta: 'Fecha', tipo: 'fecha', requerido: true },
        { nombre: 'canal', etiqueta: 'Canal', tipo: 'opcion', requerido: true, opciones: CANALES },
        { nombre: 'nota', etiqueta: 'Nota', tipo: 'area' },
      ]}
      puedeEditar={(r) => r.estado === 'pendiente'}
      transiciones={(r) => SIGUIENTES[r.estado] ?? []}
    />
  );
}
