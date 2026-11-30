'use client';

// Sesión del backoffice. Al abrir la app intenta recuperar la sesión con la cookie de renovación
// (el token no sobrevive a un F5 porque vive solo en memoria). Sin sesión válida → /login.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { http } from '../lib/api';
import type { Sesion, Usuario } from '../lib/http';
import { RUTAS_PUBLICAS, inicioPara, puedeVer } from '../lib/permisos';

interface ContextoSesion {
  usuario: Usuario | null;
  cargando: boolean;
  ingresar: (email: string, password: string) => Promise<Usuario>;
  salir: () => Promise<void>;
}

const Contexto = createContext<ContextoSesion | null>(null);

export function useSesion(): ContextoSesion {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useSesion debe usarse dentro de <SesionProvider>');
  return ctx;
}

export default function SesionProvider({ children }: { children: React.ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(http.sesionActual());
  const [cargando, setCargando] = useState(true);
  const router = useRouter();
  const ruta = usePathname();
  // Tras "Salir" se va a /login sin ?volver: el siguiente usuario no debe caer en la pantalla del anterior
  const saliendo = useRef(false);

  useEffect(() => {
    const quitar = http.alCambiarSesion(setSesion);
    if (http.sesionActual()) setCargando(false);
    else http.renovar().finally(() => setCargando(false));
    return () => { quitar(); };
  }, []);

  const usuario = sesion?.usuario ?? null;
  const esPublica = RUTAS_PUBLICAS.includes(ruta);

  useEffect(() => {
    if (cargando) return;
    if (!usuario && !esPublica) router.replace(saliendo.current ? '/login' : `/login?volver=${encodeURIComponent(ruta)}`);
    else if (usuario) saliendo.current = false;
    if (usuario && !esPublica && !puedeVer(usuario.rol, ruta)) router.replace(inicioPara(usuario.rol));
  }, [cargando, usuario, esPublica, ruta, router]);

  const ingresar = useCallback(async (email: string, password: string) => (await http.ingresar(email, password)).usuario, []);
  const salir = useCallback(async () => {
    saliendo.current = true;
    await http.salir().catch(() => undefined);
    router.replace('/login');
  }, [router]);

  const listo = esPublica || (!cargando && usuario && puedeVer(usuario.rol, ruta));

  return (
    <Contexto.Provider value={{ usuario, cargando, ingresar, salir }}>
      {listo ? children : (
        <div className="flex-1 flex items-center justify-center py-32 text-xs text-white/50">Verificando sesión…</div>
      )}
    </Contexto.Provider>
  );
}
