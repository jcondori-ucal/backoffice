'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Wrench, Plus, Trash2, Edit3, CheckCircle2, Clock
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAvisos } from '../../components/Avisos';
import { Servicio } from '../../types';

const CATEGORIAS: Servicio['categoria'][] = [
  'mantenimiento', 'diagnostico', 'frenos', 'neumaticos', 'electrico', 'planchado_pintura'
];

export default function ServiciosPage() {
  const { confirmar, avisarError } = useAvisos();
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [filtroCat, setFiltroCat] = useState<string>('todas');
  const [loading, setLoading] = useState<boolean>(true);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [servicioEditando, setServicioEditando] = useState<Servicio | null>(null);

  const [form, setForm] = useState({
    nombre: '',
    categoria: 'mantenimiento' as Servicio['categoria'],
    descripcion: '',
    precio: 380,
    duracion_min: 120,
  });

  const cargarServicios = async () => {
    setLoading(true);
    try {
      const data = await api.getServicios({ incluir_inactivos: 'true' });
      setServicios(data || []);
    } catch {
      setErrorMsg('Error al cargar servicios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarServicios();
  }, []);

  const abrirModal = (serv: Servicio | null = null) => {
    if (serv) {
      setServicioEditando(serv);
      setForm({
        nombre: serv.nombre,
        categoria: serv.categoria,
        descripcion: serv.descripcion || '',
        precio: serv.precio,
        duracion_min: serv.duracion_min,
      });
    } else {
      setServicioEditando(null);
      setForm({
        nombre: '',
        categoria: 'mantenimiento',
        descripcion: '',
        precio: 200,
        duracion_min: 60,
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
        categoria: form.categoria,
        descripcion: form.descripcion.trim(),
        precio: Number(form.precio),
        duracion_min: Number(form.duracion_min),
      };

      if (servicioEditando) {
        await api.updateServicio(servicioEditando.id, payload);
        setMensaje(`Servicio "${form.nombre}" actualizado.`);
      } else {
        await api.createServicio(payload);
        setMensaje(`Servicio "${form.nombre}" registrado.`);
      }
      setModalAbierto(false);
      cargarServicios();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar servicio');
    }
  };

  const handleEliminar = async (id: number, nombre: string) => {
    if (!(await confirmar({ titulo: `¿Dar de baja el servicio "${nombre}"?`, mensaje: 'Deja de ofrecerse en el portal, pero su historial se conserva.', textoAceptar: 'Dar de baja', peligrosa: true }))) return;
    try {
      await api.deleteServicio(id);
      setMensaje(`Servicio "${nombre}" dado de baja.`);
      cargarServicios();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      avisarError(err, 'No se pudo dar de baja el servicio');
    }
  };

  const serviciosFiltrados = servicios.filter((s) => {
    if (filtroCat === 'todas') return true;
    return s.categoria === filtroCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              Catálogo de Especialidades de Taller
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Endpoints /api/servicios</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Servicios del Taller Mazda
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Tarifario oficial, tiempos estándar de mano de obra y categorías automotrices.
          </p>
        </div>

        <button onClick={() => abrirModal()} className="btn !h-10 text-xs font-semibold">
          <Plus className="w-4 h-4 mr-1" />
          Nuevo Servicio
        </button>
      </div>

      {mensaje && (
        <div className="p-4 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFiltroCat('todas')}
          className={`chip ${filtroCat === 'todas' ? 'active' : ''}`}
        >
          Todas las Categorías ({servicios.length})
        </button>
        {CATEGORIAS.map((cat) => (
          <button
            key={cat}
            onClick={() => setFiltroCat(cat)}
            className={`chip ${filtroCat === cat ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {serviciosFiltrados.map((s) => {
          const activo = s.activo !== false && s.activo !== 0;
          return (
            <div
              key={s.id}
              className={`card p-5 rounded-2xl flex flex-col justify-between transition-all ${
                !activo ? 'opacity-50 border-bad/30 bg-bad/5' : 'hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-head uppercase font-bold text-accent px-2 py-0.5 rounded bg-accent/10 border border-accent/20">
                    {s.categoria}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      activo ? 'bg-ok/10 text-ok border border-ok/30' : 'bg-bad/20 text-bad border border-bad/30'
                    }`}
                  >
                    {activo ? 'Activo' : 'De baja'}
                  </span>
                </div>

                <h3 className="font-head font-bold text-base text-white mb-2">
                  {s.nombre}
                </h3>
                <p className="text-xs text-white/60 mb-4">{s.descripcion || 'Sin descripción'}</p>

                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <span className="font-head font-bold text-accent text-lg">
                    S/ {Number(s.precio).toFixed(2)}
                  </span>
                  <span className="text-xs text-white/50 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {s.duracion_min} min
                  </span>
                </div>
              </div>

              {activo && (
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
                {servicioEditando ? `Editar: ${servicioEditando.nombre}` : 'Registrar Nuevo Servicio'}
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
                <label className="label">Nombre del Servicio</label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej. Mantenimiento 10 000 km"
                  className="input"
                  required
                />
              </div>

              <div className="field">
                <label className="label">Categoría Oficial</label>
                <select
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value as Servicio['categoria'] })}
                  className="select"
                  required
                >
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#121214]">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="label">Precio (S/)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.precio}
                    onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
                    className="input font-head font-bold text-accent"
                    required
                  />
                </div>
                <div className="field">
                  <label className="label">Duración (minutos)</label>
                  <input
                    type="number"
                    step="15"
                    value={form.duracion_min}
                    onChange={(e) => setForm({ ...form, duracion_min: Number(e.target.value) })}
                    className="input"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">Descripción</label>
                <textarea
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Detalles técnicos..."
                  className="input !h-20 py-2 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setModalAbierto(false)} className="btn-ghost !h-10">
                  Cancelar
                </button>
                <button type="submit" className="btn !h-10 text-xs font-bold">
                  {servicioEditando ? 'Actualizar' : 'Guardar Servicio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

