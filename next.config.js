/** @type {import('next').NextConfig} */
// Desarrollo: /api/* se reenvía a la API local con el proxy de Next.
// Despliegue en Cloudflare (EXPORTAR=1): se genera un sitio estático en out/ y el reenvío de /api/* lo hace el
// Worker de worker/proxy.js, así el navegador ve un solo dominio y la cookie de sesión de la API sigue funcionando.
const exportar = process.env.EXPORTAR === '1';

const nextConfig = {
  reactStrictMode: true,
  ...(exportar
    ? {
        output: 'export',
        distDir: 'out',
        // En Cloudflare la API va por el mismo dominio (/api/* lo reenvía el Worker): se ignora el .env.local
        env: { NEXT_PUBLIC_API_URL: '' },
      }
    : {
        async rewrites() {
          return [
            {
              source: '/api/:path*',
              destination: 'http://localhost:4000/api/:path*',
            },
          ];
        },
      }),
};

module.exports = nextConfig;
