'use client';

import PantallaRecurso from '../../components/PantallaRecurso';
import Plate from '../../components/Plate';
import { recursos } from '../../lib/api';
import { cargar, MODELOS_MAZDA } from '../../lib/opciones';
import type { Vehiculo } from '../../types';

export default function VehiculosPage() {
  return (
    <PantallaRecurso<Vehiculo>
      titulo="Vehículos"
      descripcion="Autos de los clientes. La placa es única (ABC-123) y el kilometraje nunca retrocede."
      recurso={recursos.vehiculos}
      permiso="vehiculos"
      filtros={[{ nombre: 'modelo', etiqueta: 'Modelo', opciones: MODELOS_MAZDA }]}
      buscar={{ nombre: 'placa', placeholder: 'Placa exacta, p. ej. ABC-123 (Enter)' }}
      columnas={[
        { titulo: 'Placa', valor: (v) => <Plate plate={v.placa} size="normal" /> },
        { titulo: 'Modelo', valor: (v) => <span className="font-semibold text-white">{v.modelo} {v.anio}</span> },
        { titulo: 'Color', valor: (v) => v.color || '—' },
        { titulo: 'Kilometraje', valor: (v) => `${Number(v.kilometraje ?? 0).toLocaleString('es-PE')} km` },
        { titulo: 'Cliente', valor: (v) => `#${v.contacto_id}` },
      ]}
      campos={[
        { nombre: 'placa', etiqueta: 'Placa', tipo: 'texto', requerido: true, ayuda: 'Formato ABC-123' },
        { nombre: 'modelo', etiqueta: 'Modelo', tipo: 'opcion', requerido: true, opciones: MODELOS_MAZDA },
        { nombre: 'anio', etiqueta: 'Año', tipo: 'numero', requerido: true, min: 1990 },
        { nombre: 'color', etiqueta: 'Color', tipo: 'texto' },
        { nombre: 'kilometraje', etiqueta: 'Kilometraje', tipo: 'numero', min: 0 },
        { nombre: 'contacto_id', etiqueta: 'Cliente', tipo: 'opcion', requerido: true, cargarOpciones: cargar.clientes },
      ]}
      textoBorrar="Dar de baja el vehículo"
    />
  );
}
