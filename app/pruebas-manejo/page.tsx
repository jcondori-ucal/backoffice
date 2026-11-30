'use client';

import PantallaRecurso, { Estado } from '../../components/PantallaRecurso';
import { recursos } from '../../lib/api';
import { cargar, estados } from '../../lib/opciones';
import type { PruebaManejo } from '../../types';

const SIGUIENTES: Record<string, Array<{ estado: string; texto: string; peligro?: boolean }>> = {
  solicitada: [{ estado: 'confirmada', texto: 'Confirmar' }, { estado: 'cancelada', texto: 'Cancelar', peligro: true }],
  confirmada: [{ estado: 'realizada', texto: 'Realizada' }, { estado: 'cancelada', texto: 'Cancelar', peligro: true }],
};

export default function PruebasManejoPage() {
  return (
    <PantallaRecurso<PruebaManejo>
      titulo="Pruebas de manejo"
      descripcion="Citas para manejar un auto del catálogo. Un auto no tiene dos pruebas a la misma hora en la misma sede; máximo 30 días de anticipación."
      recurso={recursos.pruebasManejo}
      permiso="pruebas_manejo"
      filtros={[{ nombre: 'estado', etiqueta: 'Estado', opciones: estados(['solicitada', 'confirmada', 'realizada', 'cancelada']) }]}
      columnas={[
        { titulo: 'Fecha', valor: (p) => <span className="font-semibold text-white">{p.fecha} · {p.hora}</span> },
        { titulo: 'Cliente', valor: (p) => p.cliente_nombre },
        { titulo: 'Auto', valor: (p) => p.vehiculo },
        { titulo: 'Sede', valor: (p) => p.sede_nombre },
        { titulo: 'Licencia', valor: (p) => p.licencia },
        { titulo: 'Estado', valor: (p) => <Estado valor={p.estado} /> },
      ]}
      campos={[
        { nombre: 'contacto_id', etiqueta: 'Cliente', tipo: 'opcion', requerido: true, modos: ['crear'], cargarOpciones: cargar.clientes },
        { nombre: 'catalogo_id', etiqueta: 'Auto', tipo: 'opcion', requerido: true, modos: ['crear'], cargarOpciones: cargar.catalogo },
        { nombre: 'sede_id', etiqueta: 'Sede', tipo: 'opcion', requerido: true, modos: ['crear'], cargarOpciones: cargar.sedes },
        { nombre: 'licencia', etiqueta: 'Licencia', tipo: 'texto', requerido: true, modos: ['crear'], ayuda: 'Una letra y 8 dígitos: Q12345678' },
        { nombre: 'fecha', etiqueta: 'Fecha', tipo: 'fecha', requerido: true },
        { nombre: 'hora', etiqueta: 'Hora', tipo: 'hora', requerido: true },
      ]}
      puedeEditar={(p) => p.estado === 'solicitada' || p.estado === 'confirmada'}
      transiciones={(p) => SIGUIENTES[p.estado] ?? []}
    />
  );
}
