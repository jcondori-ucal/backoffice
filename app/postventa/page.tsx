'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  PhoneCall, Star, CheckCircle2, AlertTriangle, 
  ThumbsUp, ThumbsDown, Plus, Trash2, HeartHandshake
} from 'lucide-react';
import Plate from '../../components/Plate';
import { api } from '../../lib/api';
import { useAvisos } from '../../components/Avisos';
import { Encuesta, OrdenServicio } from '../../types';

export default function PostVentaPage() {
  const { confirmar, avisarError } = useAvisos();
  const [encuestas, setEncuestas] = useState<Encuesta[]>([]);
  const [ordenesEntregadas, setOrdenesEntregadas] = useState<OrdenServicio[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalEncuesta, setModalEncuesta] = useState<boolean>(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [nuevaEncuesta, setNuevaEncuesta] = useState({
    orden_id: '',
    puntuacion: 5,
    recomendaria: true,
    comentario: 'Excelente servicio y puntualidad en la entrega de mi Mazda.',
  });

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [encList, ordList] = await Promise.all([
        api.getEncuestas(),
        api.getOrdenes({ estado: 'entregado' }),
      ]);

      setEncuestas(encList || []);
      setOrdenesEntregadas(ordList || []);

      if (ordList?.length > 0) {
        const ordenesConEncuesta = new Set(encList.map((e) => e.orden_id));
        const disponible = ordList.find((o) => !ordenesConEncuesta.has(o.id));
        if (disponible) {
          setNuevaEncuesta((prev) => ({ ...prev, orden_id: String(disponible.id) }));
        }
      }
    } catch (err) {
      console.error('Error al cargar encuestas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleCrearEncuesta = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await api.createEncuesta({
        orden_id: Number(nuevaEncuesta.orden_id),
        puntuacion: Number(nuevaEncuesta.puntuacion),
        recomendaria: Boolean(nuevaEncuesta.recomendaria),
        comentario: nuevaEncuesta.comentario,
      });

      setMensaje('Encuesta de satisfacción registrada exitosamente.');
      setModalEncuesta(false);
      await cargarDatos();
      setTimeout(() => setMensaje(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al guardar la encuesta');
    }
  };

  const handleEliminarEncuesta = async (id: number) => {
    if (!(await confirmar({ titulo: '¿Dar de baja esta encuesta?', mensaje: 'Deja de contar en los indicadores, pero su historial se conserva.', textoAceptar: 'Dar de baja', peligrosa: true }))) return;
    try {
      await api.deleteEncuesta(id);
      setMensaje(`Encuesta #${id} dada de baja.`);
      cargarDatos();
      setTimeout(() => setMensaje(null), 3000);
    } catch (err: any) {
      avisarError(err, 'No se pudo dar de baja la encuesta');
    }
  };

  const totalEncuestas = encuestas.length;
  const promedioPuntos =
    totalEncuestas > 0
      ? (encuestas.reduce((acc, curr) => acc + Number(curr.puntuacion || 5), 0) / totalEncuestas).toFixed(1)
      : '5.0';
  const porcentajeRecomendacion =
    totalEncuestas > 0
      ? Math.round(
          (encuestas.filter((e) => e.recomendaria === true || e.recomendaria === 1).length /
            totalEncuestas) *
            100
        )
      : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-head uppercase tracking-wider text-accent font-semibold">
              Gestión de Calidad & Satisfacción CSAT
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs text-white/60">Etapa 6 del Ciclo Mazda</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">
            Bandeja Post-Venta & Encuestas
          </h1>
          <p className="text-xs text-white/60 mt-1">
            Llamadas de seguimiento a clientes con autos entregados y captura de feedback.
          </p>
        </div>

        <button
          onClick={() => setModalEncuesta(true)}
          className="btn !h-10 text-xs font-semibold"
        >
          <Plus className="w-4 h-4 mr-1" />
          Registrar Encuesta de Satisfacción
        </button>
      </div>

      {mensaje && (
        <div className="p-4 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{mensaje}</span>
        </div>
      )}

      {/* Hero KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="hero-kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-[#3d4200] font-bold">
            CSAT Promedio
          </span>
          <strong className="flex items-center gap-1.5">
            {promedioPuntos} <Star className="w-6 h-6 fill-black text-black" />
          </strong>
          <span className="text-xs font-semibold text-black/80">Escala de 1 a 5 estrellas</span>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Tasa de Recomendación NPS
          </span>
          <strong className="text-ok">{porcentajeRecomendacion}%</strong>
          <span className="text-[10px] text-white/50">Clientes promotores</span>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Encuestas Validadas
          </span>
          <strong className="text-white">{totalEncuestas}</strong>
          <span className="text-[10px] text-white/50">Órdenes entregadas</span>
        </div>

        <div className="kpi">
          <span className="text-[11px] font-head uppercase tracking-wider text-white/40">
            Llamadas Pendientes
          </span>
          <strong className="text-warn">
            {Math.max(0, ordenesEntregadas.length - totalEncuestas)}
          </strong>
          <span className="text-[10px] text-white/50">A las 48 horas de salida</span>
        </div>
      </div>

      {/* Grid: Calls + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="card p-4 rounded-2xl flex items-center justify-between">
            <span className="text-xs font-head font-bold text-white flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-accent" />
              Llamadas a Realizar (48 hrs)
            </span>
            <span className="text-[10px] font-head font-bold px-2 py-0.5 rounded bg-accent/20 text-accent">
              {ordenesEntregadas.length} Entregados
            </span>
          </div>

          <div className="space-y-3">
            {ordenesEntregadas.map((ord) => {
              const yaEncuestado = encuestas.some((e) => e.orden_id === ord.id);
              return (
                <div
                  key={ord.id}
                  className="card p-4 rounded-2xl hover:border-white/20 transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <Plate plate={ord.vehiculo_placa} size="normal" />
                    <span
                      className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                        yaEncuestado ? 'bg-ok/15 text-ok border border-ok/30' : 'bg-warn/15 text-warn border border-warn/30'
                      }`}
                    >
                      {yaEncuestado ? 'Encuesta Completada' : 'Pendiente Contacto'}
                    </span>
                  </div>

                  <div className="font-head font-bold text-xs text-white">
                    {ord.vehiculo_modelo} · OT #{ord.id}
                  </div>

                  <div className="text-[11px] text-white/60">
                    {ord.servicio_nombre} · Sede {ord.sede_nombre}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-white/40 pt-2 border-t border-white/5">
                    <span>Técnico: {ord.tecnico}</span>
                    {!yaEncuestado && (
                      <button
                        onClick={() => {
                          setNuevaEncuesta({
                            orden_id: String(ord.id),
                            puntuacion: 5,
                            recomendaria: true,
                            comentario: `Cliente satisfecho con la atención de ${ord.tecnico}.`,
                          });
                          setModalEncuesta(true);
                        }}
                        className="text-xs font-head font-bold text-accent hover:underline"
                      >
                        Registrar Encuesta →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="card p-4 rounded-2xl flex items-center justify-between">
            <span className="text-xs font-head font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-accent fill-accent" />
              Historial de Encuestas Registradas
            </span>
            <span className="text-xs text-white/40">
              Validación: Solo órdenes entregadas
            </span>
          </div>

          <div className="space-y-4">
            {encuestas.map((enc) => (
              <div
                key={enc.id}
                className="card p-5 rounded-2xl border border-white/10 space-y-3 hover:border-white/20 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-head font-bold text-accent">
                      Orden #{enc.orden_id}
                    </span>
                    {enc.detallesOrden && (
                      <span className="text-xs text-white/60">
                        • Técnico: {enc.detallesOrden.tecnico}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-accent">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Number(enc.puntuacion)
                              ? 'fill-accent text-accent'
                              : 'text-white/20'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => handleEliminarEncuesta(enc.id)}
                      className="text-white/30 hover:text-bad p-1 transition-colors"
                      title="Borrado lógico"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-white/80 italic bg-white/[0.02] p-3 rounded-xl border border-white/5">
                  "{enc.comentario || 'Sin comentarios registrados.'}"
                </p>

                <div className="flex items-center justify-between text-[11px] text-white/40 pt-2 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    {enc.recomendaria ? (
                      <span className="flex items-center gap-1 text-ok">
                        <ThumbsUp className="w-3.5 h-3.5" /> Recomienda Kodo Motors
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-bad">
                        <ThumbsDown className="w-3.5 h-3.5" /> No recomienda
                      </span>
                    )}
                  </div>
                  <span>{enc.created_at ? new Date(enc.created_at).toLocaleDateString() : 'Fecha registrada'}</span>
                </div>
              </div>
            ))}

            {encuestas.length === 0 && (
              <div className="card p-12 text-center text-white/40 text-xs">
                Aún no hay encuestas registradas en el sistema.
              </div>
            )}
          </div>
        </div>
      </div>

      {modalEncuesta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="card p-6 md:p-8 rounded-3xl max-w-md w-full border border-white/10 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-head text-lg font-bold text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-accent fill-accent" />
                Registrar Encuesta de Satisfacción
              </h3>
              <button
                onClick={() => setModalEncuesta(false)}
                className="text-white/40 hover:text-white text-lg"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCrearEncuesta} className="space-y-4 text-xs">
              <div className="field">
                <label className="label">Orden de Servicio Entregada</label>
                <select
                  value={nuevaEncuesta.orden_id}
                  onChange={(e) => setNuevaEncuesta({ ...nuevaEncuesta, orden_id: e.target.value })}
                  className="select font-semibold"
                  required
                >
                  <option value="">Selecciona una orden entregada</option>
                  {ordenesEntregadas.map((ord) => (
                    <option key={ord.id} value={ord.id} className="bg-[#121214]">
                      OT #{ord.id} · {ord.vehiculo_placa} ({ord.tecnico})
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-white/40">
                  Por trigger MySQL, solo se aceptan órdenes con estado "entregado".
                </span>
              </div>

              <div className="field">
                <label className="label">Calificación de Satisfacción (1 a 5 Estrellas)</label>
                <div className="flex items-center gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setNuevaEncuesta({ ...nuevaEncuesta, puntuacion: val })}
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                        nuevaEncuesta.puntuacion >= val
                          ? 'bg-accent/20 border-accent text-accent font-bold shadow-[0_0_10px_rgba(243,255,52,0.2)]'
                          : 'bg-white/5 border-white/10 text-white/30'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${nuevaEncuesta.puntuacion >= val ? 'fill-accent' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                <span className="text-xs text-white/80">¿Recomendaría Kodo Motors?</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setNuevaEncuesta({ ...nuevaEncuesta, recomendaria: true })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                      nuevaEncuesta.recomendaria ? 'bg-ok text-black' : 'bg-white/5 text-white/50'
                    }`}
                  >
                    Sí
                  </button>
                  <button
                    type="button"
                    onClick={() => setNuevaEncuesta({ ...nuevaEncuesta, recomendaria: false })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                      !nuevaEncuesta.recomendaria ? 'bg-bad text-white' : 'bg-white/5 text-white/50'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>

              <div className="field">
                <label className="label">Comentario del Cliente</label>
                <textarea
                  value={nuevaEncuesta.comentario}
                  onChange={(e) => setNuevaEncuesta({ ...nuevaEncuesta, comentario: e.target.value })}
                  placeholder="Detalla la experiencia del cliente..."
                  className="input !h-20 py-2 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalEncuesta(false)}
                  className="btn-ghost !h-10"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!nuevaEncuesta.orden_id}
                  className="btn !h-10 text-xs font-bold"
                >
                  Guardar Encuesta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

