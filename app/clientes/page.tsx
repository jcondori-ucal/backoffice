'use client';

import PantallaRecurso from '../../components/PantallaRecurso';
import { recursos } from '../../lib/api';
import type { Cliente } from '../../types';

export default function ClientesPage() {
  return (
    <PantallaRecurso<Cliente>
      titulo="Clientes"
      descripcion="Contactos del concesionario y del taller. El celular es único; la baja es lógica y no borra su historial."
      recurso={recursos.clientes}
      permiso="clientes"
      buscar={{ nombre: 'buscar', placeholder: 'Nombre, celular o correo (Enter)' }}
      columnas={[
        { titulo: 'Nombre', valor: (c) => <span className="font-semibold text-white">{c.nombre}</span> },
        { titulo: 'Celular', valor: (c) => c.telefono },
        { titulo: 'Correo', valor: (c) => c.email || '—' },
        { titulo: 'WhatsApp', valor: (c) => (c.acepta_whatsapp ? 'Acepta' : 'No') },
      ]}
      campos={[
        { nombre: 'nombre', etiqueta: 'Nombre completo', tipo: 'texto', requerido: true },
        { nombre: 'telefono', etiqueta: 'Celular', tipo: 'texto', requerido: true, ayuda: '9 dígitos, empieza con 9' },
        { nombre: 'email', etiqueta: 'Correo', tipo: 'email', admiteNulo: true },
        { nombre: 'acepta_whatsapp', etiqueta: 'Acepta avisos por WhatsApp', tipo: 'si_no' },
      ]}
      textoBorrar="Dar de baja al cliente"
    />
  );
}
