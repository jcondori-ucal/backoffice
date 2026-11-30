'use client';

// Pantalla CRUD reutilizable: lista + filtros + formulario modal + cambios de estado.
// Cada pantalla solo declara su configuración (columnas, campos, transiciones); las reglas las aplica la API.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw, AlertCircle, CheckCircle2, Search } from 'lucide-react';
import type { Recurso, Filtros } from '../lib/api';
import {
  armarCuerpo, faltantes, hoyLocal, valoresIniciales, visibleEn, type Campo, type Opcion, type Valores,
} from '../lib/formulario';
import Calendario from './Calendario';
import { puedeEscribir } from '../lib/permisos';
import { useSesion } from './SesionProvider';
import { useAvisos } from './Avisos';

export interface Columna<T> { titulo: string; valor: (fila: T) => React.ReactNode }
export interface Transicion { estado: string; texto: string; peligro?: boolean }
export interface FiltroLista { nombre: string; etiqueta: string; opciones: Opcion[] }

export interface ConfigPantalla<T extends { id: number }> {
  titulo: string;
  descripcion: string;
  recurso: Recurso<T>;
  permiso: string;
  columnas: Columna<T>[];
  campos: Campo[];
  /** Sin edición (p. ej. usuarios solo se crean y dan de baja). */
  sinEditar?: boolean;
  puedeEditar?: (fila: T) => boolean;
  /** Texto del botón de baja; sin él no se muestra. */
  textoBorrar?: string;
  transiciones?: (fila: T) => Transicion[];
  filtros?: FiltroLista[];
  buscar?: { nombre: string; placeholder: string };
  /** Permiso distinto para cambiar estado (por defecto el mismo). */
  permisoEstado?: string;
}

const COLOR_ESTADO: Record<string, string> = {
  pendiente: 'bg-white/10 text-white', solicitada: 'bg-white/10 text-white', vigente: 'bg-info/20 text-info',
  confirmada: 'bg-info/20 text-info', enviado: 'bg-info/20 text-info',
  aceptada: 'bg-ok/20 text-ok', realizada: 'bg-ok/20 text-ok', agendado: 'bg-ok/20 text-ok', atendida: 'bg-ok/20 text-ok',
  rechazada: 'bg-bad/20 text-bad', cancelada: 'bg-bad/20 text-bad', descartado: 'bg-bad/20 text-bad', vencida: 'bg-bad/20 text-bad',
};

export function Estado({ valor }: { valor: string }) {
  return (
    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${COLOR_ESTADO[valor] ?? 'bg-white/10 text-white'}`}>
      {valor.replace('_', ' ')}
    </span>
  );
}

export default function PantallaRecurso<T extends { id: number }>(config: ConfigPantalla<T>) {
  const { usuario } = useSesion();
  const { confirmar } = useAvisos();
  const escribe = puedeEscribir(usuario?.rol, config.permiso);
  const cambiaEstado = puedeEscribir(usuario?.rol, config.permisoEstado ?? config.permiso);

  const [filas, setFilas] = useState<T[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [filtros, setFiltros] = useState<Record<string, string>>({});
  const [editando, setEditando] = useState<T | 'nuevo' | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setFilas(await config.recurso.listar(filtros as Filtros));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar');
    } finally {
      setCargando(false);
    }
  }, [config.recurso, filtros]);

  useEffect(() => { cargar(); }, [cargar]);

  const avisar = (texto: string) => {
    setAviso(texto);
    setTimeout(() => setAviso(null), 3500);
  };

  const ejecutar = async (accion: () => Promise<unknown>, exito: string) => {
    setError(null);
    try {
      await accion();
      avisar(exito);
      await cargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar');
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight font-head">{config.titulo}</h1>
          <p className="text-xs text-white/60 mt-1 max-w-2xl">{config.descripcion}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={cargar} className="btn-ghost !h-10 text-xs" title="Actualizar"><RefreshCw className="w-4 h-4" /></button>
          {escribe && (
            <button onClick={() => setEditando('nuevo')} className="btn !h-10 text-xs font-semibold">
              <Plus className="w-4 h-4 mr-1" /> Nuevo
            </button>
          )}
        </div>
      </div>

      {(config.filtros?.length || config.buscar) && (
        <div className="card p-4 rounded-2xl flex flex-wrap items-center gap-3">
          {config.buscar && (
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                className="input !h-9 !pl-9 text-xs w-64"
                placeholder={config.buscar.placeholder}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setFiltros({ ...filtros, [config.buscar!.nombre]: (e.target as HTMLInputElement).value.trim() });
                }}
              />
            </div>
          )}
          {config.filtros?.map((f) => (
            <select key={f.nombre} value={filtros[f.nombre] ?? ''} className="select !h-9 !py-0 text-xs w-44"
              onChange={(e) => setFiltros({ ...filtros, [f.nombre]: e.target.value })}>
              <option value="">{f.etiqueta}: todos</option>
              {f.opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
            </select>
          ))}
        </div>
      )}

      {aviso && (
        <div className="p-3 rounded-xl bg-ok/15 border border-ok/30 text-ok text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {aviso}
        </div>
      )}
      {error && !editando && (
        <div role="alert" className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
        </div>
      )}

      <div className="card rounded-3xl border border-white/10 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-white/40 uppercase tracking-wider text-[10px] border-b border-white/10">
              {config.columnas.map((c) => <th key={c.titulo} className="px-4 py-3 font-semibold">{c.titulo}</th>)}
              <th className="px-4 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr><td colSpan={config.columnas.length + 1} className="px-4 py-10 text-center text-white/40">Cargando…</td></tr>
            ) : filas.length === 0 ? (
              <tr><td colSpan={config.columnas.length + 1} className="px-4 py-10 text-center text-white/40">Sin registros.</td></tr>
            ) : filas.map((fila) => (
              <tr key={fila.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                {config.columnas.map((c) => <td key={c.titulo} className="px-4 py-3 text-white/80 align-middle">{c.valor(fila)}</td>)}
                <td className="px-4 py-3">
                  <div className="flex justify-end flex-wrap gap-1.5">
                    {cambiaEstado && config.transiciones?.(fila).map((t) => (
                      <button key={t.estado}
                        onClick={() => ejecutar(() => config.recurso.cambiarEstado(fila.id, t.estado), `Estado: ${t.texto}`)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${t.peligro ? 'bg-bad/15 text-bad hover:bg-bad/25' : 'bg-white/5 text-white/80 hover:bg-white/10'}`}>
                        {t.texto}
                      </button>
                    ))}
                    {escribe && !config.sinEditar && (config.puedeEditar?.(fila) ?? true) && (
                      <button onClick={() => setEditando(fila)} title="Editar" className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {escribe && config.textoBorrar && (
                      <button title={config.textoBorrar}
                        onClick={async () => (await confirmar({ titulo: `¿${config.textoBorrar}?`, mensaje: 'El registro se da de baja, pero su historial se conserva.', textoAceptar: config.textoBorrar, peligrosa: true })) && ejecutar(() => config.recurso.borrar(fila.id), 'Registro dado de baja')}
                        className="p-1.5 rounded-lg text-bad/70 hover:text-bad hover:bg-bad/10">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editando && (
        <FormularioRecurso
          campos={config.campos}
          registro={editando === 'nuevo' ? null : editando}
          titulo={editando === 'nuevo' ? `Nuevo · ${config.titulo}` : `Editar · ${config.titulo}`}
          onCerrar={() => setEditando(null)}
          onGuardar={async (cuerpo) => {
            if (editando === 'nuevo') await config.recurso.crear(cuerpo);
            else await config.recurso.editar(editando.id, cuerpo);
            setEditando(null);
            avisar('Guardado');
            await cargar();
          }}
        />
      )}
    </div>
  );
}

function FormularioRecurso({ campos, registro, titulo, onCerrar, onGuardar }: {
  campos: Campo[];
  registro: Record<string, unknown> | null;
  titulo: string;
  onCerrar: () => void;
  onGuardar: (cuerpo: Record<string, unknown>) => Promise<void>;
}) {
  const modo = registro ? 'editar' : 'crear';
  const visibles = useMemo(() => campos.filter((c) => visibleEn(c, modo)), [campos, modo]);
  const [valores, setValores] = useState<Valores>(() => valoresIniciales(campos, registro));
  const [opciones, setOpciones] = useState<Record<string, Opcion[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    visibles.filter((c) => c.cargarOpciones).forEach((c) => {
      c.cargarOpciones!().then((ops) => setOpciones((prev) => ({ ...prev, [c.nombre]: ops }))).catch(() => undefined);
    });
  }, [visibles]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const falta = faltantes(campos, valores, modo);
    if (falta.length) return setError(`Completa: ${falta.join(', ')}`);
    setGuardando(true);
    setError(null);
    try {
      await onGuardar(armarCuerpo(campos, valores, modo));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <form onSubmit={enviar} className="card p-6 md:p-8 rounded-3xl max-w-lg w-full border border-white/10 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="font-head text-lg font-bold text-white">{titulo}</h3>
          <button type="button" onClick={onCerrar} className="text-white/40 hover:text-white text-lg">✕</button>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-bad/15 border border-bad/30 text-bad text-xs flex gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {visibles.map((c) => {
            const valor = valores[c.nombre];
            const cambiar = (v: string | boolean) => setValores({ ...valores, [c.nombre]: v });
            const ancho = c.tipo === 'area' ? 'sm:col-span-2' : '';
            return (
              <div key={c.nombre} className={`field ${ancho}`}>
                <label className="label" htmlFor={c.nombre}>{c.etiqueta}{c.requerido ? ' *' : ''}</label>
                {c.tipo === 'si_no' ? (
                  <label className="flex items-center gap-2 h-10 text-white/80">
                    <input id={c.nombre} type="checkbox" checked={valor === true} onChange={(e) => cambiar(e.target.checked)} /> Sí
                  </label>
                ) : c.tipo === 'opcion' ? (
                  <select id={c.nombre} className="select" value={String(valor)} onChange={(e) => cambiar(e.target.value)}>
                    <option value="">{c.admiteNulo ? '— Todos / ninguno —' : '— Elegir —'}</option>
                    {(c.opciones ?? opciones[c.nombre] ?? []).map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
                  </select>
                ) : c.tipo === 'area' ? (
                  <textarea id={c.nombre} className="input !h-20 py-2 resize-none" value={String(valor)} onChange={(e) => cambiar(e.target.value)} />
                ) : c.tipo === 'fecha' ? (
                  // Calendario propio en dd/mm/aaaa: el <input type="date"> sigue el idioma del navegador (mm/dd/yyyy)
                  <Calendario value={String(valor)} onChange={cambiar} hoy={hoyLocal()} />
                ) : (
                  <input id={c.nombre} className="input" value={String(valor)} onChange={(e) => cambiar(e.target.value)}
                    type={{ numero: 'number', email: 'email', password: 'password', fecha: 'date', hora: 'time', texto: 'text' }[c.tipo]}
                    min={c.min} max={c.max} step={c.paso ?? (c.tipo === 'hora' ? 1800 : undefined)}
                    autoComplete={c.tipo === 'password' ? 'new-password' : 'off'} />
                )}
                {c.ayuda && <span className="text-[10px] text-white/40">{c.ayuda}</span>}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onCerrar} className="btn-ghost !h-10">Cancelar</button>
          <button type="submit" disabled={guardando} className="btn !h-10 text-xs font-bold">{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </div>
  );
}
