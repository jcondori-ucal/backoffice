import React from 'react';
import type { Metadata } from 'next';
import { Tomorrow, Rubik } from 'next/font/google';
import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SesionProvider from '../components/SesionProvider';
import AvisosProvider from '../components/Avisos';

const tomorrow = Tomorrow({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  variable: '--font-tomorrow',
  display: 'swap',
});

const rubik = Rubik({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-rubik',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kodo Motors · Consola de Taller & Backoffice',
  description: 'Gestión unificada de las 7 sedes, tablero de bahías, emisión de órdenes e inventario de repuestos.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${tomorrow.variable} ${rubik.variable}`}>
      <body className="bg-bg text-fg font-body min-h-screen flex flex-col selection:bg-accent selection:text-black">
        <SesionProvider>
          <AvisosProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          </AvisosProvider>
        </SesionProvider>
      </body>
    </html>
  );
}

