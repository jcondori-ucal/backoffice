'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  MapPin, Plus, Trash2, Edit3, CheckCircle2, Phone, Clock
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAvisos } from '../../components/Avisos';
import { Sede } from '../../types';

export default function SedesPage() {
  const { confirmar, avisarError } = useAvisos();
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [sedeEditando, setSedeEditando] = useState<Sede | null>(null);

  const [form, setForm] = useState({
    nombre: '',
    distrito: '',
    direccion: '',
    telefono: '',
    hora_apertura: '08:00',
    hora_cierre: '18:00',
    atiende_domingo: false,
  });

  const cargarSedes = async () => {
    setLoading(true);
    try {
      const data = await api.getSedes({ incluir_inactivos: 'true' });
      setSedes(data || []);
    } catch {
      setErrorMsg('Error al cargar sedes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarSedes();
  }, []);

  const abrirModal = (sede: Sede | null = null) => {
    if (sede) {
      setSedeEditando(sede);
      setForm({
        nombre: sede.nombre,
        distrito: sede.distrito,
        direccion: sede.direccion,
        telefono: sede.telefono,
        hora_apertura: sede.hora_apertura?.slice(0, 5) || '08:00',
        hora_cierre: sede.hora_cierre?.slice(0, 5) || '18:00',
        atiende_domingo: Boolean(sede.atiende_domingo),
      });
    } else {
      setSedeEditando(null);
      setForm({
        nombre: '',
        distrito: '',
        direccion: '',
        telefono: '',
        hora_apertura: '08:00',
        hora_cierre: '18:00',
        atiende_domingo: false,
      });
    }
    setErrorMsg(null);
    setModalAbierto(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const payload = {
        nombre: form.nombre.trim(),
        distrito: form.distrito.trim(),
        direccion: form.direccion.trim(),
        telefono: form.telefono.trim(),
        // La API valida HH:MM (sin segundos); el input de hora o la sede editada pueden traer HH:MM:SS
        hora_apertura: form.hora_apertura.slice(0, 5),
        hora_cierre: form.hora_cierre.slice(0, 5),
        atiende_domingo: Boolean(form.atiende_domingo),
      };

      if (sedeEditando) {
        await api.updateSede(sedeEditando.id, payload);
        setMensaje(`Sede "${form.nombre}" actualizada exitosamente.`);
      } else {
        await api.createSede(payload);
        setMensaje(`Sede "${form.nombre}" registrada exitosamente.`);
      }
      setModalAbierto(false);
      cargarSedes();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar sede');
    }
  };

  const handleEliminar = async (id: number, nombre: string) => {
    if (!(await confirmar({ titulo: `¿Dar de baja la sede "${nombre}"?`, mensaje: 'Deja de aparecer en el portal para nuevas citas, pero su historial se conserva.', textoAceptar: 'Dar de baja', peligrosa: true }))) return;
    try {
      await api.deleteSede(id);
      setMensaje(`Sede "${nombre}" dada de baja.`);
      cargarSedes();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      avisarError(err, 'No se pudo dar de baja la sede');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              CRUD de Infraestructura
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Endpoints /api/sedes</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Gestión de Sedes de Taller
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Administra los locales operativos, distritos, teléfonos de 9 dígitos y horarios de atención.
          </p>
        </div>

        <button onClick={() => abrirModal()} className="btn !h-10 text-xs font-semibold">
          <Plus className="w-4 h-4 mr-1" />
          Registrar Nueva Sede
        </button>
      </div>

      {mensaje && (
        <div className="p-4 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sedes.map((s) => {
          const estaActiva = s.activa !== false && s.activa !== 0;
          return (
            <div
              key={s.id}
              className={`card p-5 rounded-2xl flex flex-col justify-between transition-all ${
                !estaActiva ? 'opacity-50 border-bad/30 bg-bad/5' : 'hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-head uppercase font-bold text-accent px-2 py-0.5 rounded bg-accent/10 border border-accent/20">
                    {s.distrito}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      estaActiva ? 'bg-ok/10 text-ok border border-ok/30' : 'bg-bad/20 text-bad border border-bad/30'
                    }`}
                  >
                    {estaActiva ? 'Activa' : 'Dada de baja'}
                  </span>
                </div>

                <h3 className="font-head font-bold text-lg text-white mb-2">
                  {s.nombre}
                </h3>
                <p className="text-xs text-white/60 mb-3">{s.direccion}</p>

                <div className="space-y-1.5 text-xs text-white/50 pt-3 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-accent" />
                    <span>{s.telefono}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-white/40" />
                    <span>{s.hora_apertura} - {s.hora_cierre}</span>
                    <span className="text-[10px] text-white/40">• {s.atiende_domingo ? 'Abre Domingo' : 'Lun a Sáb'}</span>
                  </div>
                </div>
              </div>

              {estaActiva && (
                <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5 mt-4">
                  <button
                    onClick={() => abrirModal(s)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => handleEliminar(s.id, s.nombre)}
                    className="p-1.5 rounded-lg bg-bad/10 hover:bg-bad/20 text-bad text-xs flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Dar de Baja
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="card p-6 md:p-8 rounded-3xl max-w-md w-full border border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-head text-base font-bold text-white">
                {sedeEditando ? `Editar Sede: ${sedeEditando.nombre}` : 'Registrar Nueva Sede'}
              </h3>
              <button onClick={() => setModalAbierto(false)} className="text-white/40 hover:text-white">✕</button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="field">
                <label className="label">Nombre de Sede</label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej. Kodo Surquillo"
                  className="input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="label">Distrito</label>
                  <input
                    type="text"
                    value={form.distrito}
                    onChange={(e) => setForm({ ...form, distrito: e.target.value })}
                    placeholder="Ej. Surquillo"
                    className="input"
                    required
                  />
                </div>
                <div className="field">
                  <label className="label">Teléfono (9 dígitos)</label>
                  <input
                    type="tel"
                    maxLength={9}
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value.replace(/\D/g, '') })}
                    placeholder="014567890"
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">Dirección Completa</label>
                <input
                  type="text"
                  value={form.direccion}
                  onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  placeholder="Av. Principal 123"
                  className="input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="label">Hora Apertura</label>
                  <input
                    type="time"
                    value={form.hora_apertura}
                    onChange={(e) => setForm({ ...form, hora_apertura: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div className="field">
                  <label className="label">Hora Cierre</label>
                  <input
                    type="time"
                    value={form.hora_cierre}
                    onChange={(e) => setForm({ ...form, hora_cierre: e.target.value })}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="domingoCheck"
                  checked={form.atiende_domingo}
                  onChange={(e) => setForm({ ...form, atiende_domingo: e.target.checked })}
                  className="w-4 h-4 rounded accent-accent"
                />
                <label htmlFor="domingoCheck" className="text-xs text-white/80 cursor-pointer">
                  Atiende días domingo
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setModalAbierto(false)} className="btn-ghost !h-10">
                  Cancelar
                </button>
                <button type="submit" className="btn !h-10 text-xs font-bold">
                  {sedeEditando ? 'Actualizar' : 'Guardar Sede'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

