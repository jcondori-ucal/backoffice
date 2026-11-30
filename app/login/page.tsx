'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogIn, AlertCircle } from 'lucide-react';
import { useSesion } from '../../components/SesionProvider';
import { inicioPara, puedeVer } from '../../lib/permisos';

function FormularioLogin() {
  const { ingresar } = useSesion();
  const router = useRouter();
  const volver = useSearchParams().get('volver');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const usuario = await ingresar(email.trim(), password);
      // Solo rutas internas: evita redirecciones abiertas con ?volver=https://...
      const destino = volver && volver.startsWith('/') && !volver.startsWith('//') && puedeVer(usuario.rol, volver)
        ? volver : inicioPara(usuario.rol);
      router.replace(destino);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo ingresar');
      setPassword('');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="card p-8 rounded-3xl max-w-sm w-full border border-white/10 shadow-2xl space-y-5">
      <div className="space-y-1">
        <div className="text-xs font-head uppercase tracking-wider text-accent font-semibold">Kodo Motors · Backoffice</div>
        <h1 className="text-2xl font-bold text-white font-head">Ingresar</h1>
        <p className="text-xs text-white/50">Usa tu cuenta de personal del taller o de atención.</p>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs flex gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> <span>{error}</span>
        </div>
      )}

      <div className="field">
        <label className="label" htmlFor="email">Correo</label>
        <input id="email" type="email" autoComplete="username" required value={email}
          onChange={(e) => setEmail(e.target.value)} className="input" />
      </div>
      <div className="field">
        <label className="label" htmlFor="password">Contraseña</label>
        <input id="password" type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} className="input" />
      </div>

      <button type="submit" disabled={enviando} className="btn w-full !h-11 text-sm font-bold">
        <LogIn className="w-4 h-4 mr-2" /> {enviando ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center px-4 py-24">
      <Suspense fallback={null}>
        <FormularioLogin />
      </Suspense>
    </div>
  );
}
