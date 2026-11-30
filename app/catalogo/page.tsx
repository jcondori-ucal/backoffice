'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Car, Plus, Trash2, Edit3, CheckCircle2, AlertTriangle, 
  Search, ShieldAlert, Check, Star, Fuel, Gauge
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAvisos } from '../../components/Avisos';
import { CatalogoItem } from '../../types';

const MODELOS = ['Mazda2', 'Mazda3', 'CX-3', 'CX-30', 'CX-5', 'CX-50', 'CX-90', 'BT-50', 'MX-5'];
const COMBUSTIBLES: ('gasolina' | 'hibrido' | 'diesel')[] = ['gasolina', 'hibrido', 'diesel'];
const TRANSMISIONES: ('mecanica' | 'automatica')[] = ['mecanica', 'automatica'];

export default function CatalogoTallerPage() {
  const { confirmar } = useAvisos();
  const [items, setItems] = useState<CatalogoItem[]>([]);
  const [filtroModelo, setFiltroModelo] = useState<string>('Todos');
  const [filtroCombustible, setFiltroCombustible] = useState<string>('Todos');
  const [loading, setLoading] = useState<boolean>(true);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState<boolean>(false);
  const [itemEditando, setItemEditando] = useState<CatalogoItem | null>(null);

  const [form, setForm] = useState({
    modelo: 'CX-5',
    version: 'Signature AWD',
    anio: 2026,
    precio_usd: 39990,
    stock: 5,
    combustible: 'gasolina' as 'gasolina' | 'hibrido' | 'diesel',
    transmision: 'automatica' as 'mecanica' | 'automatica',
    destacado: false,
  });

  const cargarCatalogo = async () => {
    setLoading(true);
    try {
      const data = await api.getCatalogo({ incluir_inactivos: 'true' });
      setItems(data || []);
    } catch {
      setErrorMsg('Error al sincronizar el catálogo de unidades');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCatalogo();
  }, []);

  const abrirModal = (item: CatalogoItem | null = null) => {
    if (item) {
      setItemEditando(item);
      setForm({
        modelo: item.modelo,
        version: item.version,
        anio: item.anio,
        precio_usd: item.precio_usd,
        stock: item.stock,
        combustible: item.combustible,
        transmision: item.transmision,
        destacado: Boolean(item.destacado),
      });
    } else {
      setItemEditando(null);
      setForm({
        modelo: 'CX-5',
        version: 'Core 2.0 2WD',
        anio: 2026,
        precio_usd: 27990,
        stock: 3,
        combustible: 'gasolina',
        transmision: 'automatica',
        destacado: false,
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
        modelo: form.modelo,
        version: form.version.trim(),
        anio: Number(form.anio),
        precio_usd: Number(form.precio_usd),
        stock: Number(form.stock),
        combustible: form.combustible,
        transmision: form.transmision,
        destacado: Boolean(form.destacado),
      };

      if (itemEditando) {
        await api.updateCatalogo(itemEditando.id, payload);
        setMensaje(`Unidad "${form.modelo} ${form.version}" actualizada correctamente.`);
      } else {
        await api.createCatalogo(payload);
        setMensaje(`Nueva versión "${form.modelo} ${form.version}" agregada al catálogo.`);
      }

      setModalAbierto(false);
      cargarCatalogo();
      setTimeout(() => setMensaje(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar la unidad en catálogo');
    }
  };

  const handleEliminar = async (id: number, modelo: string, version: string) => {
    if (!(await confirmar({ titulo: `¿Dar de baja la unidad ${modelo} ${version}?`, mensaje: 'Sale del showroom, pero su historial se conserva.', textoAceptar: 'Dar de baja', peligrosa: true }))) {
      return;
    }
    try {
      await api.deleteCatalogo(id);
      setMensaje(`Unidad "${modelo} ${version}" dada de baja correctamente.`);
      cargarCatalogo();
      setTimeout(() => setMensaje(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al dar de baja del catálogo');
    }
  };

  const itemsFiltrados = items.filter(it => {
    if (filtroModelo !== 'Todos' && it.modelo !== filtroModelo) return false;
    if (filtroCombustible !== 'Todos' && it.combustible !== filtroCombustible) return false;
    return true;
  });

  const totalStock = items.filter(it => it.activo !== false && it.activo !== 0).reduce((acc, it) => acc + (it.stock || 0), 0);
  const totalActivos = items.filter(it => it.activo !== false && it.activo !== 0).length;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-mono tracking-widest text-accent">Kodo Showroom Oficial</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-head font-bold text-white tracking-wide mt-1">
            Gestión de Catálogo de Unidades
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Inventario central de modelos Mazda 2026 para exhibición y venta. Conectado a la app del cliente.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => abrirModal(null)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-black font-semibold hover:bg-accent-light transition-all shadow-[0_0_20px_rgba(243,255,52,0.25)]"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Versión</span>
          </button>
        </div>
      </div>

      {/* Alertas */}
      {mensaje && (
        <div className="p-4 rounded-xl bg-ok/10 border border-ok/30 text-ok flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{mensaje}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-alerta/10 border border-alerta/30 text-alerta flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Ribbon de métricas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#121215] border border-white/[0.08] rounded-xl p-4">
          <div className="text-xs text-gray-400 font-mono">MODELOS CONFIGURADOS</div>
          <div className="text-2xl font-head font-bold text-white mt-1">{items.length}</div>
          <div className="text-xs text-gray-500 mt-1">{totalActivos} en exhibición activa</div>
        </div>

        <div className="bg-[#121215] border border-white/[0.08] rounded-xl p-4">
          <div className="text-xs text-gray-400 font-mono">STOCK FÍSICO DISPONIBLE</div>
          <div className="text-2xl font-head font-bold text-accent mt-1">{totalStock} <span className="text-sm text-gray-400 font-normal">autos</span></div>
          <div className="text-xs text-ok mt-1">Disponibilidad para entrega</div>
        </div>

        <div className="bg-[#121215] border border-white/[0.08] rounded-xl p-4">
          <div className="text-xs text-gray-400 font-mono">UNIDADES DESTACADAS</div>
          <div className="text-2xl font-head font-bold text-yellow-400 mt-1">
            {items.filter(it => it.destacado && (it.activo !== false && it.activo !== 0)).length}
          </div>
          <div className="text-xs text-gray-500 mt-1">Showcase principal</div>
        </div>

        <div className="bg-[#121215] border border-white/[0.08] rounded-xl p-4">
          <div className="text-xs text-gray-400 font-mono">PROTECCIÓN INTEGRAL</div>
          <div className="text-sm font-bold text-blue-400 mt-2 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            Baja Lógica / Auditada
          </div>
          <div className="text-xs text-gray-500 mt-1">Zero Hard-Delete (CP-01)</div>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-[#121215] border border-white/[0.08] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-400 font-mono uppercase">Modelo:</span>
            <select
              value={filtroModelo}
              onChange={(e) => setFiltroModelo(e.target.value)}
              className="bg-[#1b1b22] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-accent"
            >
              <option value="Todos">Todos los modelos</option>
              {MODELOS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Fuel className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-400 font-mono uppercase">Combustible:</span>
            <select
              value={filtroCombustible}
              onChange={(e) => setFiltroCombustible(e.target.value)}
              className="bg-[#1b1b22] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-accent"
            >
              <option value="Todos">Todos</option>
              {COMBUSTIBLES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-gray-500 font-mono">
          Mostrando {itemsFiltrados.length} de {items.length} versiones registradas
        </div>
      </div>

      {/* Tabla de Unidades */}
      <div className="bg-[#121215] border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#1b1b22] text-xs font-mono text-gray-400 uppercase tracking-wider border-b border-white/[0.08]">
              <tr>
                <th className="px-5 py-3">Modelo & Versión</th>
                <th className="px-5 py-3">Año</th>
                <th className="px-5 py-3">Motor & Transmisión</th>
                <th className="px-5 py-3">Precio USD</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Destacado</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-gray-500">
                    Sincronizando catálogo con base de datos MySQL...
                  </td>
                </tr>
              ) : itemsFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-gray-500">
                    No se encontraron unidades con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                itemsFiltrados.map((it) => {
                  const estaActivo = it.activo !== false && it.activo !== 0;
                  return (
                    <tr key={it.id} className={`hover:bg-white/[0.02] transition-colors ${!estaActivo ? 'opacity-50 bg-black/30' : ''}`}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-black border border-white/[0.08] flex items-center justify-center font-bold text-xs text-accent">
                            {it.modelo.slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-head font-bold text-white text-base flex items-center gap-2">
                              {it.modelo}
                              <span className="text-xs font-sans font-normal text-gray-400">({it.version})</span>
                            </div>
                            <div className="text-xs text-gray-500 font-mono">ID #{it.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono font-semibold text-white">
                        {it.anio}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-gray-300 capitalize flex items-center gap-1.5">
                            <Fuel className="w-3.5 h-3.5 text-accent" />
                            {it.combustible}
                          </span>
                          <span className="text-xs text-gray-400 capitalize flex items-center gap-1.5">
                            <Gauge className="w-3.5 h-3.5 text-gray-500" />
                            {it.transmision}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono font-bold text-accent text-base">
                        ${Number(it.precio_usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                          it.stock > 0 ? 'bg-ok/20 text-ok border border-ok/30' : 'bg-alerta/20 text-alerta border border-alerta/30'
                        }`}>
                          {it.stock} disp.
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {it.destacado ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                            <Star className="w-3.5 h-3.5 fill-yellow-400" />
                            Destacado
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500 font-mono">Estándar</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {estaActivo ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-ok/10 text-ok border border-ok/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-ok" />
                            En Showroom
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-gray-400 border border-white/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
                            Dado de Baja
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => abrirModal(it)}
                            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
                            title="Editar versión"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {estaActivo && (
                            <button
                              onClick={() => handleEliminar(it.id, it.modelo, it.version)}
                              className="p-1.5 rounded-lg bg-alerta/10 hover:bg-alerta/20 text-alerta transition-colors"
                              title="Dar de baja lógica"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Creación / Edición */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#121215] border border-white/[0.12] rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-xl font-head font-bold text-white mb-1">
              {itemEditando ? `Editar ${itemEditando.modelo}` : 'Registrar Nueva Versión'}
            </h2>
            <p className="text-xs text-gray-400 mb-5">
              Configuración de vehículo nuevo para venta y vitrina digital Kodo.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-gray-300 uppercase mb-1">Modelo *</label>
                  <select
                    value={form.modelo}
                    onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                    className="w-full bg-[#1b1b22] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-accent"
                  >
                    {MODELOS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-300 uppercase mb-1">Año Modelo *</label>
                  <input
                    type="number"
                    min="2020"
                    max="2030"
                    value={form.anio}
                    onChange={(e) => setForm({ ...form, anio: parseInt(e.target.value) || 2026 })}
                    className="w-full bg-[#1b1b22] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-accent font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-300 uppercase mb-1">Versión / Grado *</label>
                <input
                  type="text"
                  placeholder="Ej. Signature Turbo AWD, High 2.5 AT"
                  value={form.version}
                  onChange={(e) => setForm({ ...form, version: e.target.value })}
                  maxLength={60}
                  className="w-full bg-[#1b1b22] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-accent"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-gray-300 uppercase mb-1">Precio (USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={form.precio_usd}
                    onChange={(e) => setForm({ ...form, precio_usd: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-[#1b1b22] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-accent font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-300 uppercase mb-1">Stock Físico *</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#1b1b22] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-accent font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-gray-300 uppercase mb-1">Combustible *</label>
                  <select
                    value={form.combustible}
                    onChange={(e) => setForm({ ...form, combustible: e.target.value as any })}
                    className="w-full bg-[#1b1b22] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-accent capitalize"
                  >
                    {COMBUSTIBLES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-300 uppercase mb-1">Transmisión *</label>
                  <select
                    value={form.transmision}
                    onChange={(e) => setForm({ ...form, transmision: e.target.value as any })}
                    className="w-full bg-[#1b1b22] border border-white/[0.08] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-accent capitalize"
                  >
                    {TRANSMISIONES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-colors">
                  <input
                    type="checkbox"
                    checked={form.destacado}
                    onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-600 text-accent focus:ring-accent focus:ring-offset-black"
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">Destacar en Vitrina Digital</div>
                    <div className="text-xs text-gray-400">Aparecerá en el hero principal de la web del cliente</div>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-accent text-black font-semibold hover:bg-accent-light transition-all shadow-[0_0_15px_rgba(243,255,52,0.25)]"
                >
                  <Check className="w-4 h-4" />
                  <span>{itemEditando ? 'Guardar Cambios' : 'Registrar'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

