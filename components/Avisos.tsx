'use client';
// Avisos y confirmaciones con el estilo del backoffice, en lugar de alert() y confirm() del navegador.
//   const { avisar, avisarError, confirmar } = useAvisos();
//   avisarError(err, 'No se pudo mover la orden');           → aviso rojo con el motivo y qué hacer
//   if (!(await confirmar({ titulo: '¿Cancelar la cita?' }))) return;
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, ChevronRight, Info, X } from 'lucide-react';
import { mensajeDeError, sugerenciaPara, type AccionAviso, type Aviso, type TipoAviso } from '../lib/avisos';

interface PedidoConfirmacion {
  titulo: string;
  mensaje?: string;
  textoAceptar?: string;
  /** Acción que no se puede deshacer fácilmente: el botón se pinta rojo */
  peligrosa?: boolean;
}

interface ContextoAvisos {
  avisar: (tipo: TipoAviso, titulo: string, mensaje?: string) => void;
  /** `accion`: botón del aviso que lleva a donde se resuelve (p. ej. la orden con saldo pendiente) */
  avisarError: (error: unknown, titulo: string, accion?: AccionAviso) => void;
  confirmar: (pedido: PedidoConfirmacion) => Promise<boolean>;
}

const Contexto = createContext<ContextoAvisos | null>(null);

export function useAvisos(): ContextoAvisos {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useAvisos debe usarse dentro de <AvisosProvider>');
  return ctx;
}

const DURACION_MS: Record<TipoAviso, number> = { error: 9000, info: 6000, exito: 4000 };
const ESTILO: Record<TipoAviso, string> = {
  error: 'bg-[#1a0f10] border-bad/50 text-bad',
  exito: 'bg-[#0f1a12] border-ok/50 text-ok',
  info: 'bg-[#121214] border-white/20 text-white',
};
const ICONO: Record<TipoAviso, React.ElementType> = { error: AlertCircle, exito: CheckCircle2, info: Info };

export default function AvisosProvider({ children }: { children: React.ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [pedido, setPedido] = useState<PedidoConfirmacion | null>(null);
  const resolver = useRef<((valor: boolean) => void) | null>(null);
  const siguienteId = useRef(1);

  const quitar = useCallback((id: number) => setAvisos((lista) => lista.filter((a) => a.id !== id)), []);

  const agregar = useCallback(
    (aviso: Omit<Aviso, 'id'>) => {
      const id = siguienteId.current++;
      setAvisos((lista) => [...lista.slice(-2), { ...aviso, id }]);
      setTimeout(() => quitar(id), DURACION_MS[aviso.tipo]);
    },
    [quitar],
  );

  const avisar = useCallback(
    (tipo: TipoAviso, titulo: string, mensaje?: string) => agregar({ tipo, titulo, mensaje }),
    [agregar],
  );

  const avisarError = useCallback(
    (error: unknown, titulo: string, accion?: AccionAviso) => {
      const mensaje = mensajeDeError(error);
      agregar({ tipo: 'error', titulo, mensaje, sugerencia: sugerenciaPara(mensaje), accion });
    },
    [agregar],
  );

  const confirmar = useCallback((nuevo: PedidoConfirmacion) => {
    resolver.current?.(false);
    setPedido(nuevo);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const responder = useCallback((valor: boolean) => {
    resolver.current?.(valor);
    resolver.current = null;
    setPedido(null);
  }, []);

  // Escape cancela la confirmación abierta
  useEffect(() => {
    if (!pedido) return;
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && responder(false);
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [pedido, responder]);

  return (
    <Contexto.Provider value={{ avisar, avisarError, confirmar }}>
      {children}

      <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 w-[min(24rem,calc(100vw-2rem))]" aria-live="polite">
        {avisos.map((a) => {
          const Icono = ICONO[a.tipo];
          return (
            <div key={a.id} role={a.tipo === 'error' ? 'alert' : 'status'} className={`rounded-2xl border p-4 shadow-2xl backdrop-blur ${ESTILO[a.tipo]}`}>
              <div className="flex items-start gap-3">
                <Icono className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm font-semibold">{a.titulo}</p>
                  {a.mensaje && <p className="text-xs text-white/80">{a.mensaje}</p>}
                  {a.sugerencia && <p className="text-xs text-white/60">{a.sugerencia}</p>}
                  {a.accion && (
                    <Link
                      href={a.accion.href}
                      onClick={() => quitar(a.id)}
                      className="inline-flex items-center gap-1 mt-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
                    >
                      {a.accion.texto} <ChevronRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
                <button onClick={() => quitar(a.id)} className="text-white/40 hover:text-white" aria-label="Cerrar aviso">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {pedido && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => responder(false)}>
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={pedido.titulo}
            onClick={(e) => e.stopPropagation()}
            className="card p-6 rounded-3xl max-w-md w-full border border-white/10 shadow-2xl space-y-4"
          >
            <h3 className="font-head text-lg font-bold text-white">{pedido.titulo}</h3>
            {pedido.mensaje && <p className="text-sm text-white/70">{pedido.mensaje}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => responder(false)} className="btn-ghost !h-10 text-xs">Volver</button>
              <button
                autoFocus
                onClick={() => responder(true)}
                className={pedido.peligrosa ? 'px-4 h-10 rounded-xl text-xs font-semibold bg-bad text-black hover:opacity-90' : 'btn !h-10 text-xs font-semibold'}
              >
                {pedido.textoAceptar ?? 'Aceptar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Contexto.Provider>
  );
}
