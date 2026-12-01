'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Package, Plus, Trash2, Edit3, CheckCircle2, AlertTriangle, 
  Search, ShieldAlert, Check
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAvisos } from '../../components/Avisos';
import { Repuesto } from '../../types';

const MODELOS_COMPATIBLES = [
  'Todos', 'Mazda2', 'Mazda3', 'CX-3', 'CX-30', 'CX-5', 'CX-50', 'CX-90', 'BT-50', 'MX-5'
];

export default function RepuestosPage() {
  const { avisar, confirmar, avisarError } = useAvisos();
  const [repuestos, setRepuestos] = useState<Repuesto[]>([]);
  const [filtroBajoStock, setFiltroBajoStock] = useState<boolean>(false);
  const [filtroModelo, setFiltroModelo] = useState<string>('Todos');
  const [loading, setLoading] = useState<boolean>(true);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [repuestoEditando, setRepuestoEditando] = useState<Repuesto | null>(null);

  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    modelo_compatible: 'Todos',
    stock: 10,
    stock_minimo: 5,
    precio: 120,
    ubicacion: 'A-01',
  });

  const cargarRepuestos = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { incluir_inactivos: 'true' };
      if (filtroBajoStock) params.bajo_stock = 'true';
      if (filtroModelo && filtroModelo !== 'Todos') params.modelo_compatible = filtroModelo;

      const data = await api.getRepuestos(params);
      setRepuestos(data || []);
    } catch {
      setErrorMsg('Error al cargar repuestos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarRepuestos();
  }, [filtroBajoStock, filtroModelo]);

  const abrirModal = (rep: Repuesto | null = null) => {
    if (rep) {
      setRepuestoEditando(rep);
      setForm({
        codigo: rep.codigo,
        nombre: rep.nombre,
        modelo_compatible: rep.modelo_compatible,
        stock: rep.stock,
        stock_minimo: rep.stock_minimo,
        precio: rep.precio,
        ubicacion: rep.ubicacion || 'A-01',
      });
    } else {
      setRepuestoEditando(null);
      setForm({
        codigo: '',
        nombre: '',
        modelo_compatible: 'Todos',
        stock: 8,
        stock_minimo: 4,
        precio: 95,
        ubicacion: 'B-02',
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
        codigo: form.codigo.trim(),
        nombre: form.nombre.trim(),
        modelo_compatible: form.modelo_compatible,
        stock: Number(form.stock),
        stock_minimo: Number(form.stock_minimo),
        precio: Number(form.precio),
        ubicacion: form.ubicacion.trim(),
      };

      if (repuestoEditando) {
        await api.updateRepuesto(repuestoEditando.id, payload);
        setMensaje(`Repuesto "${form.nombre}" actualizado.`);
      } else {
        await api.createRepuesto(payload);
        setMensaje(`Repuesto "${form.nombre}" registrado en inventario.`);
      }
      setModalAbierto(false);
      cargarRepuestos();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar repuesto');
    }
  };

  const handleEliminar = async (repuesto: Repuesto) => {
    if (Number(repuesto.stock) > 0) {
      avisar('error', `No se puede dar de baja "${repuesto.nombre}"`, `Aún tiene ${repuesto.stock} unidades en stock. Primero deja el stock en cero; así no se pierde inventario.`);
      return;
    }

    if (!(await confirmar({ titulo: `¿Dar de baja el repuesto "${repuesto.nombre}"?`, mensaje: 'Deja de ofrecerse en las órdenes, pero su historial se conserva.', textoAceptar: 'Dar de baja', peligrosa: true }))) return;

    try {
      await api.deleteRepuesto(repuesto.id);
      setMensaje(`Repuesto "${repuesto.nombre}" dado de baja.`);
      cargarRepuestos();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      avisarError(err, 'No se pudo dar de baja el repuesto');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              Almacén Central & Stock
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Endpoints /api/repuestos</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Inventario de Repuestos Genuinos Mazda
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Control de códigos de parte, niveles mínimos y protección de borrado lógico cuando hay stock disponible.
          </p>
        </div>

        <button onClick={() => abrirModal()} className="btn !h-10 text-xs font-semibold">
          <Plus className="w-4 h-4 mr-1" />
          Nuevo Repuesto
        </button>
      </div>

      {mensaje && (
        <div className="p-4 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFiltroBajoStock(!filtroBajoStock)}
            className={`chip ${filtroBajoStock ? 'active !bg-warn !text-black' : ''}`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Solo Bajo Stock</span>
          </button>

          <div className="flex items-center gap-1.5 ml-2">
            <span className="text-xs text-white/50">Modelo:</span>
            <select
              value={filtroModelo}
              onChange={(e) => setFiltroModelo(e.target.value)}
              className="select !h-8 !py-0 text-xs w-36"
            >
              {MODELOS_COMPATIBLES.map((m) => (
                <option key={m} value={m} className="bg-[#121214]">
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-white/40">
          Mostrando {repuestos.length} repuestos
        </div>
      </div>

      {/* Grid of Spare Parts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {repuestos.map((rep) => {
          const activo = rep.activo !== false && rep.activo !== 0;
          const esBajoStock = Number(rep.stock) <= Number(rep.stock_minimo);

          return (
            <div
              key={rep.id}
              className={`card p-5 rounded-2xl flex flex-col justify-between transition-all ${
                !activo
                  ? 'opacity-50 border-bad/30 bg-bad/5'
                  : esBajoStock
                  ? 'border-warn/50 shadow-[0_0_15px_rgba(255,181,71,0.1)]'
                  : 'hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                    {rep.codigo}
                  </span>
                  {esBajoStock && activo ? (
                    <span className="text-[10px] font-head font-bold uppercase px-2 py-0.5 rounded bg-warn/20 text-warn border border-warn/30 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Bajo Stock
                    </span>
                  ) : null}
                </div>

                <h3 className="font-head font-bold text-base text-white mb-1">
                  {rep.nombre}
                </h3>
                <div className="text-xs text-white/60 mb-3">
                  Compatible: <span className="text-white font-medium">{rep.modelo_compatible}</span> · Ubicación: {rep.ubicacion || 'A-01'}
                </div>

                <div className="p-3.5 rounded-2xl bg-[#121214] border border-white/5 space-y-2 text-xs">
                  <div className="flex justify-between items-baseline">
                    <span className="text-white/50">Stock Actual:</span>
                    <span
                      className={`font-head font-bold text-base ${
                        esBajoStock ? 'text-warn' : 'text-ok'
                      }`}
                    >
                      {rep.stock} un.
                    </span>
                  </div>
                  <div className="flex justify-between text-white/40 text-[11px]">
                    <span>Stock Mínimo Requerido:</span>
                    <span>{rep.stock_minimo} un.</span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between pt-3 mt-3 border-t border-white/5">
                  <span className="text-xs text-white/40">Precio Taller:</span>
                  <span className="font-head font-bold text-lg text-accent">
                    S/ {Number(rep.precio).toFixed(2)}
                  </span>
                </div>
              </div>

              {activo && (
                <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5 mt-4">
                  <button
                    onClick={() => abrirModal(rep)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => handleEliminar(rep)}
                    className="p-1.5 rounded-lg bg-bad/10 hover:bg-bad/20 text-bad text-xs flex items-center gap-1"
                    title={rep.stock > 0 ? 'No se puede dar de baja con stock > 0' : 'Dar de baja'}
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
                {repuestoEditando ? `Editar: ${repuestoEditando.nombre}` : 'Registrar Nuevo Repuesto'}
              </h3>
              <button onClick={() => setModalAbierto(false)} className="text-white/40 hover:text-white">✕</button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="label">Código Mazda</label>
                  <input
                    type="text"
                    value={form.codigo}
                    onChange={(e) => setForm({ ...form, codigo: e.target.value.toUpperCase() })}
                    placeholder="PE01-14-302"
                    className="input font-mono"
                    required
                  />
                </div>
                <div className="field">
                  <label className="label">Modelo Compatible</label>
                  <select
                    value={form.modelo_compatible}
                    onChange={(e) => setForm({ ...form, modelo_compatible: e.target.value })}
                    className="select"
                  >
                    {MODELOS_COMPATIBLES.map((m) => (
                      <option key={m} value={m} className="bg-[#121214]">
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label">Nombre del Repuesto</label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej. Pastillas de freno delanteras"
                  className="input"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="field">
                  <label className="label">Stock Actual</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="input"
                    required
                  />
                </div>
                <div className="field">
                  <label className="label">Stock Mínimo</label>
                  <input
                    type="number"
                    min="1"
                    value={form.stock_minimo}
                    onChange={(e) => setForm({ ...form, stock_minimo: Number(e.target.value) })}
                    className="input"
                    required
                  />
                </div>
                <div className="field">
                  <label className="label">Ubicación</label>
                  <input
                    type="text"
                    value={form.ubicacion}
                    onChange={(e) => setForm({ ...form, ubicacion: e.target.value })}
                    placeholder="A-01"
                    className="input"
                  />
                </div>
              </div>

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

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setModalAbierto(false)} className="btn-ghost !h-10">
                  Cancelar
                </button>
                <button type="submit" className="btn !h-10 text-xs font-bold">
                  {repuestoEditando ? 'Actualizar' : 'Guardar Repuesto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

