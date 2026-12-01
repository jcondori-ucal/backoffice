'use client';

// Abrir orden: desde una reserva CONFIRMADA (la reserva pasa a "atendida" en la misma transacción)
// o directa con vehículo + sede + servicio. El costo lo calcula el servidor.
import React, { useEffect, useState } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { api, type NuevaOrden } from '../../lib/api';
import { aDDMMAAAA } from '../../lib/calendario';
import type { Reserva, Sede, Servicio, Vehiculo } from '../../types';

export default function NuevaOrdenModal({
  onCerrar,
  onCreada,
  reservaInicial,
}: {
  onCerrar: () => void;
  onCreada: (id: number) => void;
  /** Reserva que llega desde la Agenda ("Abrir orden" en una cita confirmada): queda elegida */
  reservaInicial?: number | null;
}) {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [modo, setModo] = useState<'reserva' | 'directa'>('reserva');
  const [form, setForm] = useState({ reserva_id: '', vehiculo_id: '', sede_id: '', servicio_id: '', tecnico: '', km_ingreso: '', diagnostico: '', codigo_promocion: '' });
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    Promise.all([api.getReservas({ estado: 'confirmada' }), api.getVehiculos(), api.getSedes(), api.getServicios()])
      .then(([r, v, se, sv]) => {
        setReservas(r);
        setVehiculos(v);
        setSedes(se);
        setServicios(sv);
        if (r.length === 0) setModo('directa');
        else if (reservaInicial && r.some((x) => x.id === reservaInicial)) {
          setForm((f) => ({ ...f, reserva_id: String(reservaInicial) }));
        }
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const cambiar = (campo: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [campo]: e.target.value });

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const datos: NuevaOrden = { tecnico: form.tecnico.trim(), km_ingreso: Number(form.km_ingreso) };
    if (modo === 'reserva') datos.reserva_id = Number(form.reserva_id);
    else Object.assign(datos, { vehiculo_id: Number(form.vehiculo_id), sede_id: Number(form.sede_id), servicio_id: Number(form.servicio_id) });
    if (form.diagnostico.trim()) datos.diagnostico = form.diagnostico.trim();
    if (form.codigo_promocion.trim()) datos.codigo_promocion = form.codigo_promocion.trim();
    setGuardando(true);
    try {
      const creada = await api.createOrden(datos);
      onCreada(creada.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo abrir la orden');
    } finally {
      setGuardando(false);
    }
  };

  const reservaElegida = reservas.find((r) => r.id === Number(form.reserva_id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <form onSubmit={enviar} className="card p-6 md:p-8 rounded-3xl max-w-lg w-full border border-white/10 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-head text-lg font-bold text-white flex items-center gap-2"><Plus className="w-5 h-5 text-accent" /> Abrir orden de trabajo</h3>
          <button type="button" onClick={onCerrar} className="text-white/40 hover:text-white text-lg">✕</button>
        </div>

        {error && <div role="alert" className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad flex gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}

        <div className="flex gap-2">
          {(['reserva', 'directa'] as const).map((m) => (
            <button key={m} type="button" onClick={() => setModo(m)}
              className={`flex-1 py-2 rounded-xl font-semibold ${modo === m ? 'bg-accent text-black' : 'bg-white/5 text-white/70'}`}>
              {m === 'reserva' ? `Desde reserva (${reservas.length})` : 'Sin reserva'}
            </button>
          ))}
        </div>

        {modo === 'reserva' ? (
          <div className="field">
            <label className="label">Reserva confirmada *</label>
            <select className="select" required value={form.reserva_id} onChange={cambiar('reserva_id')}>
              <option value="">— Elegir —</option>
              {reservas.map((r) => (
                <option key={r.id} value={r.id}>{aDDMMAAAA(r.fecha)} {r.hora?.slice(0, 5)} · {r.vehiculo_placa} · {r.servicio_nombre} · {r.sede_nombre}</option>
              ))}
            </select>
            {reservas.length === 0 && <span className="text-[10px] text-white/40">No hay reservas confirmadas. Confírmalas en la Agenda.</span>}
          </div>
        ) : (
          <>
            <div className="field">
              <label className="label">Vehículo *</label>
              <select className="select" required value={form.vehiculo_id} onChange={cambiar('vehiculo_id')}>
                <option value="">— Elegir —</option>
                {vehiculos.map((v) => <option key={v.id} value={v.id}>{v.placa} · {v.modelo} ({v.anio}) · {Number(v.kilometraje ?? 0).toLocaleString('es-PE')} km</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="field">
                <label className="label">Sede *</label>
                <select className="select" required value={form.sede_id} onChange={cambiar('sede_id')}>
                  <option value="">— Elegir —</option>
                  {sedes.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="label">Servicio *</label>
                <select className="select" required value={form.servicio_id} onChange={cambiar('servicio_id')}>
                  <option value="">— Elegir —</option>
                  {servicios.map((s) => <option key={s.id} value={s.id}>{s.nombre} · S/ {Number(s.precio).toFixed(2)}</option>)}
                </select>
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="field">
            <label className="label">Técnico *</label>
            <input className="input" required value={form.tecnico} onChange={cambiar('tecnico')} />
          </div>
          <div className="field">
            <label className="label">Km de ingreso *</label>
            <input className="input" type="number" min={0} required value={form.km_ingreso} onChange={cambiar('km_ingreso')} />
            {reservaElegida && <span className="text-[10px] text-white/40">No puede ser menor al último registrado.</span>}
          </div>
        </div>
        <div className="field">
          <label className="label">Diagnóstico inicial</label>
          <textarea className="input !h-20 py-2 resize-none" value={form.diagnostico} onChange={cambiar('diagnostico')} />
        </div>
        <div className="field">
          <label className="label">Código de promoción</label>
          <input className="input uppercase" value={form.codigo_promocion} onChange={cambiar('codigo_promocion')} />
          <span className="text-[10px] text-white/40">El costo lo calcula el sistema: servicio − promoción + repuestos.</span>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCerrar} className="btn-ghost !h-10">Cancelar</button>
          <button type="submit" disabled={guardando} className="btn !h-10 text-xs font-bold">{guardando ? 'Abriendo…' : 'Abrir orden'}</button>
        </div>
      </form>
    </div>
  );
}
