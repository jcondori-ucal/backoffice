'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Wrench, Clock, ShieldCheck, CheckCircle2, ChevronRight, 
  User, Sparkles, Filter, RefreshCw
} from 'lucide-react';
import Plate from '../../components/Plate';
import { api } from '../../lib/api';
import { useAvisos } from '../../components/Avisos';
import { OrdenServicio, Sede } from '../../types';

interface ColumnaKanban {
  key: OrdenServicio['estado'];
  label: string;
  color: string;
}

const COLUMNAS_KANBAN: ColumnaKanban[] = [
  { key: 'recibido', label: '1. Recepción & Check-in', color: '#ffffff' },
  { key: 'diagnostico', label: '2. Diagnóstico & Presupuesto', color: '#ffb547' },
  { key: 'en_proceso', label: '3. En Taller / Elevadores', color: '#f3ff34' },
  { key: 'listo', label: '4. Calidad & Lavado', color: '#6cc6ff' },
  { key: 'entregado', label: '5. Listo / Entregado', color: '#3ddc84' },
];

/** Vista de Órdenes con esa orden abierta */
const rutaOrden = (id: number) => `/ordenes?orden=${id}`;

export default function TableroPage() {
  const router = useRouter();
  const { avisarError } = useAvisos();
  const [ordenes, setOrdenes] = useState<OrdenServicio[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [sedeId, setSedeId] = useState<string>('todas');
  const [turno, setTurno] = useState<'manana' | 'tarde'>('manana');
  const [loading, setLoading] = useState<boolean>(true);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);

  const cargarTablero = async () => {
    setLoading(true);
    try {
      const [ordList, sedList] = await Promise.all([
        api.getOrdenes(),
        api.getSedes(),
      ]);
      setOrdenes(ordList || []);
      setSedes(sedList || []);
    } catch (err) {
      console.error('Error al cargar datos del tablero:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarTablero();
    const interval = setInterval(cargarTablero, 20000);
    return () => clearInterval(interval);
  }, []);

  const moverEstado = async (id: number, nuevoEstado: OrdenServicio['estado']) => {
    setActualizandoId(id);
    try {
      await api.patchOrdenEstado(id, nuevoEstado);
      await cargarTablero();
    } catch (err: any) {
      avisarError(err, 'No se pudo mover la orden', { texto: `Ir a la orden #${id}`, href: rutaOrden(id) });
    } finally {
      setActualizandoId(null);
    }
  };

  const ordenesFiltradas = ordenes.filter((o) => {
    if (sedeId === 'todas') return true;
    return o.sede_id === Number(sedeId);
  });

  const ocupadasEnTaller = ordenesFiltradas.filter((o) => o.estado === 'en_proceso').length;
  const capacidadTotal = 10;
  const porcentajeOcupacion = Math.min(100, Math.round((ocupadasEnTaller / capacidadTotal) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              Puerta 3 · Jefe de Taller & Mecánicos
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Tablero Kanban en Vivo</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Tablero del Día · Ocupación de Bahías
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Control de flujo en tiempo real de vehículos asignados a elevadores, diagnóstico y lavado de cortesía.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={cargarTablero}
            className="btn-ghost !h-10 text-xs"
            title="Refrescar datos"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar
          </button>
          <Link href="/ordenes" className="btn !h-10 text-xs font-semibold">
            Gestionar Órdenes
          </Link>
        </div>
      </div>

      {/* Hero KPI Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="hero-kpi md:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-head uppercase tracking-wider text-[#3d4200] font-bold">
              Ocupación Física de Elevadores (En Vivo)
            </span>
            <span className="text-xs font-bold font-head text-black">
              {ocupadasEnTaller} / {capacidadTotal} Bahías
            </span>
          </div>
          <strong>{porcentajeOcupacion}%</strong>
          <div className="meter">
            <div className="meter-fill" style={{ width: `${porcentajeOcupacion}%` }} />
          </div>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Vehículos en Taller
          </span>
          <strong className="text-accent">{ocupadasEnTaller}</strong>
          <span className="text-[10px] text-white/50">Elevadores activos</span>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Listos para Entrega
          </span>
          <strong className="text-ok">
            {ordenesFiltradas.filter((o) => o.estado === 'listo').length}
          </strong>
          <span className="text-[10px] text-white/50">Control calidad superado</span>
        </div>
      </div>

      {/* Filter and Shift Controls */}
      <div className="card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/50">Sede:</span>
            <select
              value={sedeId}
              onChange={(e) => setSedeId(e.target.value)}
              className="select !h-9 !py-0 text-xs w-48 font-semibold"
            >
              <option value="todas">Todas las Sedes ({sedes.length})</option>
              {sedes.map((s) => (
                <option key={s.id} value={s.id} className="bg-[#121214]">
                  {s.nombre} ({s.distrito})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5 text-xs">
            <button
              onClick={() => setTurno('manana')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                turno === 'manana' ? 'bg-white text-black font-semibold' : 'text-white/60 hover:text-white'
              }`}
            >
              Turno Mañana (08:00 - 13:00)
            </button>
            <button
              onClick={() => setTurno('tarde')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                turno === 'tarde' ? 'bg-white text-black font-semibold' : 'text-white/60 hover:text-white'
              }`}
            >
              Turno Tarde (13:00 - 18:00)
            </button>
          </div>
        </div>

        <div className="text-xs text-white/40">
          Haz clic en una tarjeta para ver su orden; «Avanzar» la pasa a la etapa siguiente (no se saltan ni retroceden etapas)
        </div>
      </div>

      {/* Kanban Board Grid (5 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {COLUMNAS_KANBAN.map((col, colIdx) => {
          const tarjetas = ordenesFiltradas.filter((o) => o.estado === col.key);

          return (
            <div
              key={col.key}
              className="card p-4 rounded-2xl flex flex-col justify-between border-t-2 space-y-4 min-h-[500px]"
              style={{ borderTopColor: col.color }}
            >
              <div>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/5">
                  <h3 className="font-head font-bold text-xs uppercase tracking-wider text-white">
                    {col.label}
                  </h3>
                  <span className="text-[10px] font-head font-bold px-1.5 py-0.5 rounded bg-white/10 text-white">
                    {tarjetas.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {tarjetas.map((card) => {
                    const isUpdating = actualizandoId === card.id;
                    return (
                      <div
                        key={card.id}
                        role="link"
                        tabIndex={0}
                        title={`Ver la orden #${card.id}`}
                        onClick={() => router.push(rutaOrden(card.id))}
                        onKeyDown={(e) => e.key === 'Enter' && router.push(rutaOrden(card.id))}
                        className={`p-3.5 rounded-2xl bg-[#141416] border border-white/10 shadow-lg space-y-2 transition-all hover:border-accent/50 cursor-pointer ${
                          isUpdating ? 'opacity-50 animate-pulse' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Plate plate={card.vehiculo_placa} size="normal" />
                          <span className="text-[10px] font-head text-white/40">OT #{card.id}</span>
                        </div>

                        <div className="font-head font-bold text-xs text-white">
                          {card.vehiculo_modelo}
                        </div>

                        <div className="text-[11px] text-white/60 leading-tight">
                          {card.servicio_nombre}
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-white/40 pt-2 border-t border-white/5">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3 text-accent" />
                            {card.tecnico}
                          </span>
                          <span>{card.sede_nombre}</span>
                        </div>

                        <div className="flex items-center justify-between pt-1 gap-1">
                          {/* Las etapas no retroceden: la API responde 409 */}

                          {colIdx < COLUMNAS_KANBAN.length - 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // "Avanzar" no abre la orden
                                moverEstado(card.id, COLUMNAS_KANBAN[colIdx + 1].key);
                              }}
                              className="px-2 py-1 rounded bg-accent/20 hover:bg-accent text-accent hover:text-black font-head font-bold text-[10px] flex items-center gap-1 transition-colors ml-auto"
                            >
                              <span>Avanzar</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {tarjetas.length === 0 && (
                    <div className="p-8 text-center text-white/20 text-xs border border-dashed border-white/5 rounded-2xl">
                      Sin autos en esta etapa
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

