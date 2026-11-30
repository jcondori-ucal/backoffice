'use client';
// Selector de fecha con calendario desplegable en dd/mm/aaaa (reglas en lib/calendario.ts).
// Un día que no se puede elegir se ve tachado; al tocarlo, el calendario dice por qué.
import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DIAS_SEMANA, MESES, aDDMMAAAA, celdasDelMes, mesDe, motivoNoElegible, moverMes, type ReglaBloqueo,
} from '../lib/calendario';

interface Props {
  /** AAAA-MM-DD, o '' sin fecha elegida */
  value: string;
  onChange: (fecha: string) => void;
  min?: string;
  max?: string;
  /** Regla extra: devuelve el motivo si el día no se puede elegir (por ejemplo, domingo en una sede que no abre) */
  bloqueado?: ReglaBloqueo;
  /** Día que se marca como "hoy" */
  hoy?: string;
  className?: string;
}

export default function Calendario({ value, onChange, min, max, bloqueado, hoy, className = '' }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [vista, setVista] = useState(() => mesDe(value, min || hoy || ''));
  const [aviso, setAviso] = useState<string | null>(null);
  const contenedor = useRef<HTMLDivElement>(null);

  // Al abrir, el calendario muestra el mes de la fecha elegida y sin avisos viejos
  useEffect(() => {
    if (abierto) {
      setVista(mesDe(value, min || hoy || ''));
      setAviso(null);
    }
  }, [abierto]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clic fuera o Escape: se cierra
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      if (contenedor.current && !contenedor.current.contains(e.target as Node)) setAbierto(false);
    };
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', fuera);
      document.removeEventListener('keydown', escape);
    };
  }, [abierto]);

  const anterior = moverMes(vista, -1);
  const siguiente = moverMes(vista, 1);
  const celdasDe = (m: { anio: number; mes: number }) => celdasDelMes(m.anio, m.mes).filter(Boolean) as string[];
  // Se puede ir a un mes si al menos uno de sus días entra en el rango
  const motivoMes = (m: { anio: number; mes: number }) => {
    const dias = celdasDe(m);
    if (min && dias[dias.length - 1] < min) return motivoNoElegible(dias[dias.length - 1], min, max, undefined, hoy);
    if (max && dias[0] > max) return motivoNoElegible(dias[0], min, max, undefined, hoy);
    return null;
  };

  const irAMes = (m: { anio: number; mes: number }) => {
    const motivo = motivoMes(m);
    if (motivo) setAviso(motivo);
    else {
      setVista(m);
      setAviso(null);
    }
  };

  const flecha = (bloqueada: boolean) =>
    `p-1.5 rounded-lg hover:bg-white/10 ${bloqueada ? 'text-white/20 cursor-not-allowed' : 'text-white/70'}`;

  return (
    <div ref={contenedor} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        className="input w-full flex items-center justify-between gap-2 text-left"
        aria-haspopup="dialog"
        aria-expanded={abierto}
      >
        <span className={value ? 'text-white' : 'text-white/40'}>{value ? aDDMMAAAA(value) : 'dd/mm/aaaa'}</span>
        <CalendarDays className="w-4 h-4 text-accent shrink-0" />
      </button>

      {abierto && (
        <div
          role="dialog"
          aria-label="Elegir fecha"
          className="absolute z-40 mt-2 w-72 rounded-2xl border border-white/10 bg-[#121214] p-3 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-2">
            <button type="button" onClick={() => irAMes(anterior)} className={flecha(!!motivoMes(anterior))} aria-label="Mes anterior">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-head text-sm font-bold text-white">
              {MESES[vista.mes]} {vista.anio}
            </span>
            <button type="button" onClick={() => irAMes(siguiente)} className={flecha(!!motivoMes(siguiente))} aria-label="Mes siguiente">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {DIAS_SEMANA.map((d) => (
              <span key={d} className="text-[10px] font-semibold uppercase text-white/40 py-1">{d}</span>
            ))}
            {celdasDelMes(vista.anio, vista.mes).map((fecha, i) => {
              if (!fecha) return <span key={`h${i}`} />;
              const motivo = motivoNoElegible(fecha, min, max, bloqueado, hoy);
              const elegido = fecha === value;
              return (
                <button
                  key={fecha}
                  type="button"
                  aria-disabled={!!motivo}
                  title={motivo ?? aDDMMAAAA(fecha)}
                  onClick={() => {
                    if (motivo) {
                      setAviso(`${aDDMMAAAA(fecha)}: ${motivo}`);
                      return;
                    }
                    onChange(fecha);
                    setAbierto(false);
                  }}
                  className={`h-8 rounded-lg text-xs transition-colors ${
                    elegido
                      ? 'bg-accent text-black font-bold'
                      : !motivo
                      ? 'text-white hover:bg-white/10'
                      : 'text-white/20 line-through cursor-not-allowed'
                  } ${fecha === hoy && !elegido ? 'ring-1 ring-accent/60' : ''}`}
                >
                  {Number(fecha.slice(8, 10))}
                </button>
              );
            })}
          </div>

          {aviso ? (
            <p role="alert" className="mt-3 flex gap-1.5 items-start rounded-lg bg-bad/10 border border-bad/30 p-2 text-[11px] text-bad">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-px" />
              <span>{aviso}</span>
            </p>
          ) : (
            (min || max || bloqueado) && (
              <p className="mt-3 text-[10px] text-white/40">Los días tachados no están disponibles; toca uno para saber por qué.</p>
            )
          )}
        </div>
      )}
    </div>
  );
}
