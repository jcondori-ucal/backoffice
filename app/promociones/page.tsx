'use client';

import PantallaRecurso, { Estado } from '../../components/PantallaRecurso';
import { recursos } from '../../lib/api';
import { cargar } from '../../lib/opciones';
import type { Promocion } from '../../types';

export default function PromocionesPage() {
  return (
    <PantallaRecurso<Promocion>
      titulo="Promociones"
      descripcion="Códigos de descuento para órdenes de taller. Solo gerencia los crea. Al desactivar no se borran: las órdenes guardan qué promoción usaron."
      recurso={recursos.promociones}
      permiso="promociones"
      filtros={[{ nombre: 'vigentes', etiqueta: 'Vigencia', opciones: [{ valor: 'true', texto: 'Solo vigentes hoy' }] }]}
      columnas={[
        { titulo: 'Código', valor: (p) => <span className="font-head font-bold text-accent">{p.codigo}</span> },
        { titulo: 'Descripción', valor: (p) => p.descripcion },
        { titulo: 'Servicio', valor: (p) => p.servicio_nombre || 'Todos' },
        { titulo: 'Descuento', valor: (p) => `${p.descuento_pct} %` },
        { titulo: 'Vigencia', valor: (p) => `${p.fecha_inicio} → ${p.fecha_fin}` },
        { titulo: 'Estado', valor: (p) => <Estado valor={p.activa ? 'vigente' : 'cancelada'} /> },
      ]}
      campos={[
        { nombre: 'codigo', etiqueta: 'Código', tipo: 'texto', requerido: true, modos: ['crear'], ayuda: '3 a 20 letras o números' },
        { nombre: 'descuento_pct', etiqueta: 'Descuento (%)', tipo: 'numero', requerido: true, min: 1, max: 100 },
        { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'area', requerido: true },
        { nombre: 'servicio_id', etiqueta: 'Servicio', tipo: 'opcion', admiteNulo: true, cargarOpciones: cargar.servicios },
        { nombre: 'fecha_inicio', etiqueta: 'Desde', tipo: 'fecha', requerido: true },
        { nombre: 'fecha_fin', etiqueta: 'Hasta', tipo: 'fecha', requerido: true },
      ]}
      textoBorrar="Desactivar la promoción"
    />
  );
}
