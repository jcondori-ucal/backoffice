'use client';
// Selector de fecha con calendario desplegable en dd/mm/aaaa (reglas en lib/calendario.ts).
import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { DIAS_SEMANA, MESES, aDDMMAAAA, celdasDelMes, diaElegible, mesDe, moverMes } from '../lib/calendario';

interface Props {
  /** AAAA-MM-DD, o '' sin fecha elegida */
  value: string;
  onChange: (fecha: string) => void;
  min?: string;
  max?: string;
  /** Regla extra para bloquear días (por ejemplo, domingos en una sede que no abre) */
  bloqueado?: (fecha: string) => boolean;
  /** Día que se marca como "hoy" */
  hoy?: string;
  className?: string;
}

export default function Calendario({ value, onChange, min, max, bloqueado, hoy, className = '' }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [vista, setVista] = useState(() => mesDe(value, min || hoy || ''));
  const contenedor = useRef<HTMLDivElement>(null);

  // Al abrir, el calendario muestra el mes de la fecha elegida
  useEffect(() => {
    if (abierto) setVista(mesDe(value, min || hoy || ''));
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
  const ultimoDia = (m: { anio: number; mes: number }) => {
    const celdas = celdasDelMes(m.anio, m.mes);
    return celdas[celdas.length - 1] as string;
  };
  const puedeRetroceder = !min || ultimoDia(anterior) >= min;
  const puedeAvanzar = !max || (celdasDelMes(siguiente.anio, siguiente.mes).find(Boolean) as string) <= max;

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
            <button
              type="button"
              onClick={() => setVista(anterior)}
              disabled={!puedeRetroceder}
              className="p-1.5 rounded-lg text-white/70 hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed"
              aria-label="Mes anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-head text-sm font-bold text-white">
              {MESES[vista.mes]} {vista.anio}
            </span>
            <button
              type="button"
              onClick={() => setVista(siguiente)}
              disabled={!puedeAvanzar}
              className="p-1.5 rounded-lg text-white/70 hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed"
              aria-label="Mes siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {DIAS_SEMANA.map((d) => (
              <span key={d} className="text-[10px] font-semibold uppercase text-white/40 py-1">{d}</span>
            ))}
            {celdasDelMes(vista.anio, vista.mes).map((fecha, i) => {
              if (!fecha) return <span key={`h${i}`} />;
              const elegible = diaElegible(fecha, min, max, bloqueado);
              const elegido = fecha === value;
              return (
                <button
                  key={fecha}
                  type="button"
                  disabled={!elegible}
                  onClick={() => {
                    onChange(fecha);
                    setAbierto(false);
                  }}
                  className={`h-8 rounded-lg text-xs transition-colors ${
                    elegido
                      ? 'bg-accent text-black font-bold'
                      : elegible
                      ? 'text-white hover:bg-white/10'
                      : 'text-white/20 line-through cursor-not-allowed'
                  } ${fecha === hoy && !elegido ? 'ring-1 ring-accent/60' : ''}`}
                >
                  {Number(fecha.slice(8, 10))}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
