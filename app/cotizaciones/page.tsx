'use client';

import PantallaRecurso, { Estado } from '../../components/PantallaRecurso';
import { recursos } from '../../lib/api';
import { cargar, FORMAS_PAGO, estados } from '../../lib/opciones';
import { dolares } from '../../lib/formulario';
import type { Cotizacion } from '../../types';

export default function CotizacionesPage() {
  return (
    <PantallaRecurso<Cotizacion>
      titulo="Cotizaciones"
      descripcion="Precio de un auto del catálogo para un cliente. El precio sale del catálogo, el descuento va de 0 a 10 % y vale 15 días."
      recurso={recursos.cotizaciones}
      permiso="cotizaciones"
      filtros={[{ nombre: 'estado', etiqueta: 'Estado', opciones: estados(['vigente', 'aceptada', 'rechazada']) }]}
      columnas={[
        { titulo: 'N°', valor: (c) => `#${c.id}` },
        { titulo: 'Cliente', valor: (c) => <span className="font-semibold text-white">{c.cliente_nombre}</span> },
        { titulo: 'Auto', valor: (c) => c.vehiculo },
        { titulo: 'Lista', valor: (c) => dolares(c.precio_lista) },
        { titulo: 'Final', valor: (c) => <span className="text-accent font-semibold">{dolares(c.precio_final)} ({c.descuento_pct} %)</span> },
        { titulo: 'Pago', valor: (c) => c.forma_pago },
        { titulo: 'Vigencia', valor: (c) => `${c.fecha_emision} → ${c.valida_hasta ?? ''}` },
        { titulo: 'Estado', valor: (c) => <Estado valor={c.vencida && c.estado === 'vigente' ? 'vencida' : c.estado} /> },
      ]}
      campos={[
        { nombre: 'contacto_id', etiqueta: 'Cliente', tipo: 'opcion', requerido: true, modos: ['crear'], cargarOpciones: cargar.clientes },
        { nombre: 'catalogo_id', etiqueta: 'Auto del catálogo', tipo: 'opcion', requerido: true, modos: ['crear'], cargarOpciones: cargar.catalogo },
        { nombre: 'descuento_pct', etiqueta: 'Descuento (%)', tipo: 'numero', min: 0, max: 10, paso: 0.01 },
        { nombre: 'forma_pago', etiqueta: 'Forma de pago', tipo: 'opcion', requerido: true, opciones: FORMAS_PAGO },
      ]}
      puedeEditar={(c) => c.estado === 'vigente' && !c.vencida}
      transiciones={(c) => (c.estado !== 'vigente' ? []
        : c.vencida ? [{ estado: 'rechazada', texto: 'Rechazar', peligro: true }]
        : [{ estado: 'aceptada', texto: 'Aceptar' }, { estado: 'rechazada', texto: 'Rechazar', peligro: true }])}
    />
  );
}
