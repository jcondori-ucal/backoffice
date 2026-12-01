'use client';

// Ficha de una orden: avance de etapa, repuestos (descuentan stock) y pagos (no superan el costo).
import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ChevronRight, Trash2, User } from 'lucide-react';
import Plate from '../Plate';
import { api } from '../../lib/api';
import { soles } from '../../lib/formulario';
import { METODOS_PAGO } from '../../lib/opciones';
import { ETAPAS, NOMBRE_ETAPA, admiteRepuestos, puedeAvanzar, saldo } from '../../lib/ordenes';
import { puedeEscribir } from '../../lib/permisos';
import { useSesion } from '../SesionProvider';
import { useAvisos } from '../Avisos';
import type { OrdenDetalle, Pago, Repuesto } from '../../types';

export default function DetalleOrden({ id, onCambio }: { id: number; onCambio: () => void }) {
  const { usuario } = useSesion();
  const { confirmar } = useAvisos();
  const rol = usuario?.rol;
  const [orden, setOrden] = useState<OrdenDetalle | null>(null);
  const [repuestos, setRepuestos] = useState<Repuesto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [nuevoRep, setNuevoRep] = useState({ repuesto_id: '', cantidad: '1' });
  const [nuevoPago, setNuevoPago] = useState({ monto: '', metodo: 'efectivo' as Pago['metodo'], codigo_operacion: '' });

  const cargar = useCallback(async () => {
    try {
      setOrden(await api.getOrden(id));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la orden');
    }
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);
  useEffect(() => { api.getRepuestos().then(setRepuestos).catch(() => setRepuestos([])); }, []);

  const hacer = async (accion: () => Promise<unknown>) => {
    setError(null);
    try {
      await accion();
      await cargar();
      onCambio();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar');
    }
  };

  if (!orden) return <div className="card p-12 text-center text-white/40">{error ?? 'Cargando orden…'}</div>;

  const avance = puedeAvanzar(orden);
  const pendiente = orden.saldo ?? saldo(orden);
  const compatibles = repuestos.filter((r) => r.modelo_compatible === 'Todos' || r.modelo_compatible === orden.vehiculo_modelo);

  return (
    <div className="card p-6 md:p-8 rounded-3xl border border-white/10 space-y-6 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-[10px] font-head uppercase tracking-wider text-accent font-semibold px-2 py-0.5 rounded bg-accent/15 border border-accent/30">
            Orden #{orden.id}{orden.reserva_id ? ` · Reserva #${orden.reserva_id}` : ''}
          </span>
          <h2 className="text-2xl font-bold text-white font-head mt-2">{orden.vehiculo_modelo} {orden.vehiculo_anio}</h2>
          <p className="text-white/50 mt-1">{orden.contacto_nombre} · {orden.contacto_telefono}</p>
        </div>
        <Plate plate={orden.vehiculo_placa} size="lg" />
      </div>

      {error && <div role="alert" className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad flex gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}

      {/* Etapas */}
      <div className="p-4 rounded-2xl bg-[#121214] border border-white/5 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {ETAPAS.map((e, i) => (
            <React.Fragment key={e}>
              <span className={`px-2.5 py-1 rounded-lg font-head font-bold uppercase text-[10px] ${
                e === orden.estado ? 'bg-accent text-black' : ETAPAS.indexOf(orden.estado) > i ? 'bg-ok/20 text-ok' : 'bg-white/5 text-white/40'}`}>
                {NOMBRE_ETAPA[e]}
              </span>
              {i < ETAPAS.length - 1 && <ChevronRight className="w-3 h-3 text-white/20" />}
            </React.Fragment>
          ))}
        </div>
        {puedeEscribir(rol, 'ordenes') && orden.estado !== 'entregado' && (
          avance.etapa ? (
            <button onClick={() => hacer(() => api.patchOrdenEstado(orden.id, avance.etapa!))} className="btn !h-9 text-xs font-bold">
              Pasar a {NOMBRE_ETAPA[avance.etapa]} <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          ) : <p className="text-warn text-[11px]">{avance.motivo}</p>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['Técnico', <span key="t" className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-accent" />{orden.tecnico}</span>],
          ['Km ingreso', `${Number(orden.km_ingreso).toLocaleString('es-PE')} km`],
          ['Sede', orden.sede_nombre],
          ['Servicio', orden.servicio_nombre],
        ].map(([t, v]) => (
          <div key={String(t)} className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <span className="text-white/40 block mb-1">{t}</span><span className="font-semibold text-white">{v}</span>
          </div>
        ))}
      </div>

      {orden.diagnostico && (
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
          <div className="font-head uppercase tracking-wider text-white/50 mb-1">Diagnóstico</div>
          <p className="text-white/80">{orden.diagnostico}</p>
        </div>
      )}

      {/* Costo */}
      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div><span className="text-white/40 block">Servicio</span>{soles(orden.precio_servicio ?? orden.servicio_precio)}</div>
        <div><span className="text-white/40 block">Descuento {orden.promocion_codigo ? `(${orden.promocion_codigo})` : ''}</span>− {soles(orden.descuento)}</div>
        <div><span className="text-white/40 block">Costo total</span><span className="font-head font-bold text-accent text-sm">{soles(orden.costo)}</span></div>
        <div><span className="text-white/40 block">Saldo</span><span className={`font-head font-bold text-sm ${pendiente > 0 ? 'text-warn' : 'text-ok'}`}>{soles(pendiente)}</span></div>
      </div>

      {/* Repuestos */}
      <section className="space-y-2">
        <h4 className="font-head uppercase tracking-wider text-accent font-bold">Repuestos</h4>
        {orden.repuestos.length === 0 ? <p className="text-white/40">Sin repuestos.</p> : (
          <table className="w-full">
            <tbody>
              {orden.repuestos.map((r) => (
                <tr key={r.repuesto_id} className="border-b border-white/5">
                  <td className="py-2 text-white/80">{r.codigo} · {r.nombre}</td>
                  <td className="py-2 text-white/60">{r.cantidad} × {soles(r.precio_unitario)}</td>
                  <td className="py-2 text-right text-white">{soles(r.subtotal)}</td>
                  <td className="py-2 w-8 text-right">
                    {admiteRepuestos(orden.estado) && puedeEscribir(rol, 'ordenes') && (
                      <button title="Quitar (devuelve el stock)" onClick={() => hacer(() => api.quitarRepuesto(orden.id, r.repuesto_id))}
                        className="p-1 text-bad/70 hover:text-bad"><Trash2 className="w-3.5 h-3.5" /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {admiteRepuestos(orden.estado) && puedeEscribir(rol, 'ordenes') && (
          <form className="flex flex-wrap gap-2" onSubmit={(e) => {
            e.preventDefault();
            hacer(() => api.agregarRepuesto(orden.id, Number(nuevoRep.repuesto_id), Number(nuevoRep.cantidad)))
              .then(() => setNuevoRep({ repuesto_id: '', cantidad: '1' }));
          }}>
            <select required className="select !h-9 flex-1 min-w-[200px]" value={nuevoRep.repuesto_id} onChange={(e) => setNuevoRep({ ...nuevoRep, repuesto_id: e.target.value })}>
              <option value="">— Repuesto compatible con {orden.vehiculo_modelo} —</option>
              {compatibles.map((r) => <option key={r.id} value={r.id} disabled={r.stock < 1}>{r.codigo} · {r.nombre} · {soles(r.precio)} · stock {r.stock}</option>)}
            </select>
            <input type="number" min={1} required className="input !h-9 w-20" value={nuevoRep.cantidad} onChange={(e) => setNuevoRep({ ...nuevoRep, cantidad: e.target.value })} />
            <button className="btn !h-9 text-xs">Agregar</button>
          </form>
        )}
      </section>

      {/* Pagos */}
      {puedeEscribir(rol, 'pagos') && (
        <section className="space-y-2">
          <h4 className="font-head uppercase tracking-wider text-accent font-bold">Pagos</h4>
          {orden.pagos.length === 0 ? <p className="text-white/40">Sin pagos.</p> : (
            <table className="w-full">
              <tbody>
                {orden.pagos.map((p) => (
                  <tr key={p.id} className="border-b border-white/5">
                    <td className="py-2 text-white/80">{p.metodo}{p.codigo_operacion ? ` · ${p.codigo_operacion}` : ''}</td>
                    <td className="py-2 text-white">{soles(p.monto)}</td>
                    <td className="py-2"><span className="uppercase text-[10px] font-bold text-white/60">{p.estado}</span></td>
                    <td className="py-2 text-right space-x-1">
                      {p.estado === 'pendiente' && (
                        <>
                          <button onClick={() => hacer(() => api.cambiarEstadoPago(orden.id, p.id, 'aprobado'))} className="px-2 py-1 rounded bg-ok/15 text-ok">Aprobar</button>
                          <button onClick={() => hacer(() => api.cambiarEstadoPago(orden.id, p.id, 'rechazado'))} className="px-2 py-1 rounded bg-bad/15 text-bad">Rechazar</button>
                        </>
                      )}
                      {p.estado === 'aprobado' && orden.estado !== 'entregado' && puedeEscribir(rol, 'reembolsos') && (
                        <button onClick={async () => (await confirmar({ titulo: '¿Reembolsar este pago?', mensaje: 'El monto vuelve a quedar como saldo pendiente de la orden.', textoAceptar: 'Reembolsar', peligrosa: true })) && hacer(() => api.cambiarEstadoPago(orden.id, p.id, 'reembolsado'))}
                          className="px-2 py-1 rounded bg-white/5 text-white/70">Reembolsar</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {pendiente > 0 && orden.estado !== 'entregado' && (
            <form className="flex flex-wrap gap-2" onSubmit={(e) => {
              e.preventDefault();
              hacer(() => api.registrarPago(orden.id, {
                monto: Number(nuevoPago.monto),
                metodo: nuevoPago.metodo,
                ...(nuevoPago.codigo_operacion.trim() ? { codigo_operacion: nuevoPago.codigo_operacion.trim().toUpperCase() } : {}),
              })).then(() => setNuevoPago({ monto: '', metodo: 'efectivo', codigo_operacion: '' }));
            }}>
              <input type="number" step="0.01" min="0.01" max={pendiente} required placeholder={`Monto (máx. ${pendiente.toFixed(2)})`}
                className="input !h-9 w-40" value={nuevoPago.monto} onChange={(e) => setNuevoPago({ ...nuevoPago, monto: e.target.value })} />
              <select className="select !h-9 w-36" value={nuevoPago.metodo} onChange={(e) => setNuevoPago({ ...nuevoPago, metodo: e.target.value as Pago['metodo'] })}>
                {METODOS_PAGO.map((m) => <option key={m.valor} value={m.valor}>{m.texto}</option>)}
              </select>
              {nuevoPago.metodo !== 'efectivo' && (
                <input required placeholder="Código de operación" className="input !h-9 flex-1 min-w-[160px] uppercase"
                  value={nuevoPago.codigo_operacion} onChange={(e) => setNuevoPago({ ...nuevoPago, codigo_operacion: e.target.value })} />
              )}
              <button className="btn !h-9 text-xs">Cobrar</button>
              <button type="button" className="btn-ghost !h-9 text-xs" onClick={() => setNuevoPago({ ...nuevoPago, monto: pendiente.toFixed(2) })}>Todo el saldo</button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
