'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import Plate from '../../components/Plate';
import NuevaOrdenModal from '../../components/orden/NuevaOrdenModal';
import DetalleOrden from '../../components/orden/DetalleOrden';
import { useSesion } from '../../components/SesionProvider';
import { api } from '../../lib/api';
import { soles } from '../../lib/formulario';
import { ETAPAS, NOMBRE_ETAPA } from '../../lib/ordenes';
import { puedeEscribir } from '../../lib/permisos';
import type { OrdenServicio } from '../../types';

const COLOR: Record<string, string> = {
  entregado: 'bg-ok text-black', listo: 'bg-info text-black', en_proceso: 'bg-accent text-black',
  diagnostico: 'bg-warn text-black', recibido: 'bg-white/10 text-white',
};

export default function OrdenesPage() {
  const { usuario } = useSesion();
  const [ordenes, setOrdenes] = useState<OrdenServicio[]>([]);
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [filtro, setFiltro] = useState('');
  const [placa, setPlaca] = useState('');
  const [modal, setModal] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const lista = await api.getOrdenes({ estado: filtro, placa: placa.trim().toUpperCase() });
      setOrdenes(lista);
      setSeleccion((actual) => actual ?? lista[0]?.id ?? null);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las órdenes');
    } finally {
      setCargando(false);
    }
  }, [filtro, placa]);

  useEffect(() => { cargar(); }, [cargar]);

  // Desde la Agenda se llega con ?reserva=<id>: se abre la ventana "Abrir orden" con esa cita ya elegida
  const [reservaInicial, setReservaInicial] = useState<number | null>(null);
  // Desde el Tablero (o un aviso) se llega con ?orden=<id>: esa orden queda abierta en el detalle
  useEffect(() => {
    const orden = Number(new URLSearchParams(window.location.search).get('orden'));
    if (orden) setSeleccion(orden);
  }, []);

  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get('reserva'));
    if (id && puedeEscribir(usuario?.rol, 'ordenes_apertura')) {
      setReservaInicial(id);
      setModal(true);
    }
  }, [usuario?.rol]);

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">Órdenes de trabajo</h1>
          <p className="text-xs text-white/60 mt-1">
            Recepción, repuestos, cobro y entrega. El costo lo calcula el sistema y las etapas avanzan una a la vez.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={cargar} className="btn-ghost !h-10 text-xs" title="Actualizar"><RefreshCw className="w-4 h-4" /></button>
          {puedeEscribir(usuario?.rol, 'ordenes_apertura') && (
            <button onClick={() => setModal(true)} className="btn !h-10 text-xs font-semibold">
              <Plus className="w-4 h-4 mr-1" /> Abrir orden
            </button>
          )}
        </div>
      </div>

      {aviso && <div className="p-3 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex gap-2"><CheckCircle2 className="w-4 h-4" />{aviso}</div>}
      {error && <div role="alert" className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs flex gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="card p-3 rounded-2xl flex gap-2">
            <input className="input !h-9 text-xs w-full min-w-0" placeholder="Placa (Enter)" defaultValue={placa}
              onKeyDown={(e) => e.key === 'Enter' && setPlaca((e.target as HTMLInputElement).value)} />
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)} className="select !h-9 !py-0 text-xs w-36">
              <option value="">Todas</option>
              {ETAPAS.map((e) => <option key={e} value={e}>{NOMBRE_ETAPA[e]}</option>)}
            </select>
          </div>

          <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
            {cargando && ordenes.length === 0 && <p className="text-xs text-white/40 p-4">Cargando…</p>}
            {!cargando && ordenes.length === 0 && <p className="text-xs text-white/40 p-4">Sin órdenes.</p>}
            {ordenes.map((o) => (
              <button key={o.id} onClick={() => setSeleccion(o.id)}
                className={`card p-4 rounded-2xl w-full text-left transition-all ${seleccion === o.id ? 'border-accent bg-accent/5 ring-1 ring-accent/50' : 'hover:border-white/20'}`}>
                <div className="flex items-center justify-between mb-2">
                  <Plate plate={o.vehiculo_placa} size="normal" />
                  <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${COLOR[o.estado]}`}>{NOMBRE_ETAPA[o.estado]}</span>
                </div>
                <div className="font-head font-bold text-sm text-white truncate">{o.vehiculo_modelo} · {o.servicio_nombre}</div>
                <div className="flex justify-between text-[11px] text-white/50 mt-2 pt-2 border-t border-white/5">
                  <span>OT #{o.id} · {o.sede_nombre}</span>
                  <span className="text-accent font-semibold">{soles(o.costo)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {seleccion ? <DetalleOrden key={seleccion} id={seleccion} onCambio={cargar} />
            : <div className="card p-12 text-center text-white/40 text-xs">Selecciona una orden.</div>}
        </div>
      </div>

      {modal && (
        <NuevaOrdenModal
          reservaInicial={reservaInicial}
          onCerrar={() => setModal(false)}
          onCreada={(id) => {
            setModal(false);
            setSeleccion(id);
            setAviso(`Orden #${id} abierta.`);
            setTimeout(() => setAviso(null), 4000);
            cargar();
          }}
        />
      )}
    </div>
  );
}
