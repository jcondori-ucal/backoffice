'use client';

// Agenda de citas del taller. Las reservas del portal llegan "pendiente": el asesor las confirma aquí.
// Solo una reserva confirmada puede abrir una orden (pantalla Órdenes → "Desde reserva").
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, AlertCircle, MapPin, RefreshCw, Phone } from 'lucide-react';
import Plate from '../../components/Plate';
import Calendario from '../../components/Calendario';
import { aDDMMAAAA } from '../../lib/calendario';
import { Estado } from '../../components/PantallaRecurso';
import { useSesion } from '../../components/SesionProvider';
import { api } from '../../lib/api';
import { useAvisos } from '../../components/Avisos';
import { hoyLocal } from '../../lib/formulario';
import { puedeEscribir } from '../../lib/permisos';
import type { Reserva, Sede } from '../../types';

const ESTADOS = ['pendiente', 'confirmada', 'atendida', 'cancelada'] as const;

/** La API puede devolver la fecha como AAAA-MM-DD o ISO; se muestra siempre AAAA-MM-DD. */
const soloFecha = (f?: string) => (f ? f.slice(0, 10) : '');

export default function AgendaPage() {
  const { usuario } = useSesion();
  const { confirmar } = useAvisos();
  const gestiona = puedeEscribir(usuario?.rol, 'reservas');
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [sedeId, setSedeId] = useState<string>('');
  // Arranca con todas las fechas: una cita del portal para mañana se ve apenas entra, sin cambiar el filtro
  const [fecha, setFecha] = useState<string>('');
  const [estado, setEstado] = useState<string>('');
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => { api.getSedes().then(setSedes).catch(() => setSedes([])); }, []);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setReservas(await api.getReservas({ sede_id: sedeId, fecha, estado }));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la agenda');
    } finally {
      setCargando(false);
    }
  }, [sedeId, fecha, estado]);

  useEffect(() => { cargar(); }, [cargar]);

  const cambiar = async (r: Reserva, nuevo: 'confirmada' | 'cancelada') => {
    if (nuevo === 'cancelada' && !(await confirmar({ titulo: `¿Cancelar la cita de ${r.vehiculo_placa}?`, mensaje: 'El horario queda libre para otro cliente.', textoAceptar: 'Cancelar cita', peligrosa: true }))) return;
    try {
      await api.updateReserva(r.id, { estado: nuevo });
      setAviso(`Cita #${r.id} ${nuevo}.`);
      setTimeout(() => setAviso(null), 3500);
      await cargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar');
    }
  };

  const pendientes = reservas.filter((r) => r.estado === 'pendiente').length;

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">Agenda de citas</h1>
          <p className="text-xs text-white/60 mt-1">
            Reservas del portal y del call center. Confirma las pendientes; con la cita confirmada se abre la orden.
          </p>
        </div>
        <button onClick={cargar} className="btn-ghost !h-10 text-xs" title="Actualizar"><RefreshCw className="w-4 h-4" /></button>
      </div>

      <div className="card p-4 rounded-2xl flex flex-wrap items-center gap-3">
        <Calendario value={fecha} hoy={hoyLocal()} onChange={setFecha} className="w-44 text-xs" />
        <button onClick={() => setFecha('')} className={`px-3 h-9 rounded-xl text-xs ${fecha === '' ? 'bg-white text-black font-semibold' : 'bg-white/5 text-white/70'}`}>
          Todas las fechas
        </button>
        <select value={sedeId} onChange={(e) => setSedeId(e.target.value)} className="select !h-9 !py-0 text-xs w-52">
          <option value="">Todas las sedes</option>
          {sedes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className="select !h-9 !py-0 text-xs w-40">
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
        {pendientes > 0 && <span className="ml-auto text-xs text-warn font-semibold">{pendientes} por confirmar</span>}
      </div>

      {aviso && <div className="p-3 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex gap-2"><CheckCircle2 className="w-4 h-4" />{aviso}</div>}
      {error && <div role="alert" className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs flex gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}

      {cargando && reservas.length === 0 ? (
        <p className="text-xs text-white/40">Cargando…</p>
      ) : reservas.length === 0 ? (
        <div className="card p-12 rounded-3xl text-center text-white/40 text-xs">
          <Calendar className="w-6 h-6 mx-auto mb-2 opacity-50" /> No hay citas con estos filtros.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {reservas.map((r) => (
            <div key={r.id} className={`card p-5 rounded-2xl space-y-3 ${r.estado === 'pendiente' ? 'border-warn/50' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="font-head font-bold text-white text-lg">{r.hora?.slice(0, 5)}</span>
                <Estado valor={r.estado} />
              </div>
              <div className="flex items-center gap-3">
                <Plate plate={r.vehiculo_placa} size="normal" />
                <span className="text-xs text-white/70">{r.vehiculo_modelo}</span>
              </div>
              <div className="text-xs text-white font-semibold">{r.servicio_nombre}</div>
              <div className="text-[11px] text-white/50 space-y-1">
                <div className="flex items-center gap-1.5"><Calendar className="w-3 h-3" />{aDDMMAAAA(soloFecha(r.fecha))}</div>
                <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />{r.sede_nombre}</div>
                {r.observacion && <div className="flex items-center gap-1.5"><Phone className="w-3 h-3" />{r.observacion}</div>}
              </div>
              {gestiona && (r.estado === 'pendiente' || r.estado === 'confirmada') && (
                <div className="flex gap-2 pt-2 border-t border-white/5">
                  {r.estado === 'pendiente' && (
                    <button onClick={() => cambiar(r, 'confirmada')} className="btn !h-8 text-xs flex-1">Confirmar</button>
                  )}
                  {r.estado === 'confirmada' && puedeEscribir(usuario?.rol, 'ordenes_apertura') && (
                    <Link href={`/ordenes?reserva=${r.id}`} className="btn !h-8 text-xs flex-1">Abrir orden</Link>
                  )}
                  <button onClick={() => cambiar(r, 'cancelada')} className="px-3 h-8 rounded-xl text-xs bg-bad/15 text-bad hover:bg-bad/25">Cancelar</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
