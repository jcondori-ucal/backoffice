'use client';

import PantallaRecurso from '../../components/PantallaRecurso';
import { recursos } from '../../lib/api';
import { cargar, ROLES } from '../../lib/opciones';
import type { UsuarioSistema } from '../../types';

export default function UsuariosPage() {
  return (
    <PantallaRecurso<UsuarioSistema>
      titulo="Usuarios del sistema"
      descripcion="Cuentas del personal. Solo el administrador las gestiona. La contraseña se guarda cifrada y nunca se muestra."
      recurso={recursos.usuarios}
      permiso="usuarios"
      sinEditar
      columnas={[
        { titulo: 'Nombre', valor: (u) => <span className="font-semibold text-white">{u.nombre}</span> },
        { titulo: 'Correo', valor: (u) => u.email },
        { titulo: 'Rol', valor: (u) => <span className="uppercase text-accent font-semibold">{u.rol}</span> },
        { titulo: 'Sede', valor: (u) => (u.sede_id ? `#${u.sede_id}` : 'Todas') },
      ]}
      campos={[
        { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true },
        { nombre: 'email', etiqueta: 'Correo', tipo: 'email', requerido: true },
        { nombre: 'password', etiqueta: 'Contraseña', tipo: 'password', requerido: true, ayuda: 'Mínimo 12 caracteres, con letras y números' },
        { nombre: 'rol', etiqueta: 'Rol', tipo: 'opcion', requerido: true, opciones: ROLES },
        { nombre: 'sede_id', etiqueta: 'Sede', tipo: 'opcion', cargarOpciones: cargar.sedes },
      ]}
      textoBorrar="Dar de baja al usuario"
    />
  );
}
