'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Wrench, Package, MapPin, Car, Menu, X, ChevronDown, LogOut, Users, CarFront,
  FileText, CalendarClock, BellRing, Tag, UserCog, type LucideIcon,
} from 'lucide-react';
import { api } from '../lib/api';
import { puedeVer } from '../lib/permisos';
import { useSesion } from './SesionProvider';

interface Enlace { href: string; label: string; icon?: LucideIcon }

const PRINCIPALES: Enlace[] = [
  { href: '/', label: 'Centro de Control' },
  { href: '/tablero', label: 'Tablero' },
  { href: '/agenda', label: 'Agenda' },
  { href: '/ordenes', label: 'Órdenes' },
  { href: '/postventa', label: 'Post-Venta' },
  { href: '/indicadores', label: 'KPIs' },
];

const GRUPOS: Array<{ titulo: string; enlaces: Enlace[] }> = [
  {
    titulo: 'Clientes y ventas',
    enlaces: [
      { href: '/clientes', label: 'Clientes', icon: Users },
      { href: '/vehiculos', label: 'Vehículos', icon: CarFront },
      { href: '/cotizaciones', label: 'Cotizaciones', icon: FileText },
      { href: '/pruebas-manejo', label: 'Pruebas de manejo', icon: CalendarClock },
      { href: '/recordatorios', label: 'Recordatorios', icon: BellRing },
      { href: '/promociones', label: 'Promociones', icon: Tag },
    ],
  },
  {
    titulo: 'Administración',
    enlaces: [
      { href: '/repuestos', label: 'Repuestos', icon: Package },
      { href: '/sedes', label: 'Sedes', icon: MapPin },
      { href: '/servicios', label: 'Servicios', icon: Wrench },
      { href: '/catalogo', label: 'Catálogo', icon: Car },
      { href: '/usuarios', label: 'Usuarios', icon: UserCog },
    ],
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const { usuario, salir } = useSesion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [salud, setSalud] = useState<'online' | 'error' | 'loading'>('loading');

  useEffect(() => {
    const revisar = () => api.getSalud().then((d) => setSalud(d?.ok ? 'online' : 'error')).catch(() => setSalud('error'));
    revisar();
    const intervalo = setInterval(revisar, 30000);
    return () => clearInterval(intervalo);
  }, []);

  const visibles = (lista: Enlace[]) => lista.filter((l) => puedeVer(usuario?.rol, l.href));
  const principales = visibles(PRINCIPALES);
  const grupos = GRUPOS.map((g) => ({ ...g, enlaces: visibles(g.enlaces) })).filter((g) => g.enlaces.length);

  return (
    <header className="sticky top-0 z-50 bg-[#0a0a0be6] backdrop-blur-xl border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent/30 to-accent/10 border border-accent/40 flex items-center justify-center">
              <span className="font-head font-bold text-lg text-accent">K</span>
            </div>
            <div className="hidden sm:block">
              <span className="font-head font-bold text-base tracking-wider text-white">KODO MOTORS</span>
              <span className="text-[11px] text-white/50 block">Backoffice · Taller y atención</span>
            </div>
          </Link>

          {usuario && (
            <nav className="hidden lg:flex items-center gap-1">
              {principales.map((l) => (
                <Link key={l.href} href={l.href}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    pathname === l.href ? 'bg-white text-black font-semibold' : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}>
                  {l.label}
                </Link>
              ))}
              {grupos.map((g) => (
                <div key={g.titulo} className="relative">
                  <button
                    onClick={() => setAbierto(abierto === g.titulo ? null : g.titulo)}
                    onBlur={() => setTimeout(() => setAbierto(null), 200)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-white/70 hover:text-white hover:bg-white/5">
                    {g.titulo} <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                  </button>
                  {abierto === g.titulo && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#1c1c1e] border border-white/10 shadow-2xl p-2 z-50">
                      {g.enlaces.map(({ href, label, icon: Icono }) => (
                        <Link key={href} href={href}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-white/80 hover:text-white hover:bg-white/5">
                          {Icono && <Icono className="w-4 h-4 text-accent" />} {label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            <span title={salud === 'online' ? 'API conectada' : 'API sin conexión'}
              className={`w-2 h-2 rounded-full ${salud === 'online' ? 'bg-ok' : salud === 'error' ? 'bg-bad' : 'bg-white/40 animate-pulse'}`} />
            {usuario && (
              <>
                <div className="hidden sm:block text-right leading-tight">
                  <div className="text-xs text-white font-semibold">{usuario.nombre}</div>
                  <div className="text-[10px] uppercase tracking-wider text-accent">{usuario.rol}</div>
                </div>
                <button onClick={salir} title="Cerrar sesión" className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5">
                  <LogOut className="w-4 h-4" />
                </button>
                <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden p-2 rounded-lg text-white/70 hover:bg-white/5" aria-label="Menú">
                  {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {usuario && menuOpen && (
        <div className="lg:hidden bg-[#0e0e10] border-b border-white/10 px-4 pt-3 pb-6 space-y-3">
          {[{ titulo: 'Operación', enlaces: principales }, ...grupos].map((g) => (
            <div key={g.titulo} className="space-y-2">
              <div className="text-[11px] uppercase tracking-wider text-white/40 font-semibold">{g.titulo}</div>
              <div className="grid grid-cols-2 gap-2">
                {g.enlaces.map((l) => (
                  <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
                    className={`px-3 py-2 rounded-xl text-xs text-center ${
                      pathname === l.href ? 'bg-accent text-black font-semibold' : 'bg-white/5 text-white/80'
                    }`}>
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
