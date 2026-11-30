// Worker de Cloudflare: sirve el sitio estático de out/ y reenvía /api/* a la API (variable API_URL).
// Mismo dominio para la página y la API: la cookie de renovación (SameSite=Strict, ruta /api/auth) viaja sola.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const destino = new URL(url.pathname + url.search, env.API_URL);
      return fetch(new Request(destino, request));
    }
    return env.ASSETS.fetch(request);
  },
};
