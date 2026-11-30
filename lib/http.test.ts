import { describe, it, expect, vi } from 'vitest';
import { crearClienteHttp, mensajeDeError, ErrorApi } from './http';

const respuesta = (status: number, cuerpo?: unknown) =>
  new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const SESION = { accessToken: 'tok-1', expiraEn: 900, usuario: { id: 1, nombre: 'Ana', rol: 'asesor' } };
const SESION_2 = { ...SESION, accessToken: 'tok-2' };

const authDe = (init?: RequestInit) => new Headers(init?.headers).get('Authorization');

describe('cliente HTTP con sesión', () => {
  it('ingresar guarda el token en memoria y lo envía como Bearer', async () => {
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(respuesta(200, SESION))
      .mockResolvedValueOnce(respuesta(200, []));
    const http = crearClienteHttp({ fetchFn });

    await http.ingresar('ana@kodo.pe', 'Clave1234');
    await http.pedir('/api/reservas');

    expect(http.sesionActual()?.usuario.rol).toBe('asesor');
    expect(authDe(fetchFn.mock.calls[1][1])).toBe('Bearer tok-1');
    expect(fetchFn.mock.calls[1][1].credentials).toBe('include');
  });

  it('ante 401 renueva con la cookie y reintenta una sola vez', async () => {
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(respuesta(200, SESION))
      .mockResolvedValueOnce(respuesta(401, { mensaje: 'Token vencido' }))
      .mockResolvedValueOnce(respuesta(200, SESION_2))
      .mockResolvedValueOnce(respuesta(200, [{ id: 7 }]));
    const http = crearClienteHttp({ fetchFn });
    await http.ingresar('ana@kodo.pe', 'Clave1234');

    const datos = await http.pedir<Array<{ id: number }>>('/api/ordenes');

    expect(datos).toEqual([{ id: 7 }]);
    expect(fetchFn.mock.calls[2][0]).toBe('/api/auth/renovar');
    expect(authDe(fetchFn.mock.calls[3][1])).toBe('Bearer tok-2');
  });

  it('si la renovación falla, cierra la sesión y avisa a los oyentes', async () => {
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(respuesta(200, SESION))
      .mockResolvedValueOnce(respuesta(401, {}))
      .mockResolvedValueOnce(respuesta(401, {}));
    const http = crearClienteHttp({ fetchFn });
    const oyente = vi.fn();
    await http.ingresar('ana@kodo.pe', 'Clave1234');
    http.alCambiarSesion(oyente);

    await expect(http.pedir('/api/ordenes')).rejects.toMatchObject({ status: 401 });
    expect(http.sesionActual()).toBeNull();
    expect(oyente).toHaveBeenCalledWith(null);
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });

  it('varias peticiones con 401 a la vez comparten una sola renovación', async () => {
    const fetchFn = vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/auth/renovar') return Promise.resolve(respuesta(200, SESION_2));
      return Promise.resolve(authDe(init) === 'Bearer tok-2' ? respuesta(200, []) : respuesta(401, {}));
    });
    const http = crearClienteHttp({ fetchFn });

    await Promise.all([http.pedir('/api/a'), http.pedir('/api/b'), http.pedir('/api/c')]);

    expect(fetchFn.mock.calls.filter(([u]) => u === '/api/auth/renovar')).toHaveLength(1);
  });

  it('un login fallido no intenta renovar y devuelve el mensaje de la API', async () => {
    const fetchFn = vi.fn().mockResolvedValueOnce(respuesta(401, { mensaje: 'Credenciales inválidas' }));
    const http = crearClienteHttp({ fetchFn });

    await expect(http.ingresar('x@kodo.pe', 'mala1234')).rejects.toThrow('Credenciales inválidas');
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('salir borra la sesión aunque la API falle', async () => {
    const fetchFn = vi.fn()
      .mockResolvedValueOnce(respuesta(200, SESION))
      .mockResolvedValueOnce(respuesta(500, {}));
    const http = crearClienteHttp({ fetchFn });
    await http.ingresar('ana@kodo.pe', 'Clave1234');

    await expect(http.salir()).rejects.toBeInstanceOf(ErrorApi);
    expect(http.sesionActual()).toBeNull();
  });

  it('204 devuelve undefined', async () => {
    const http = crearClienteHttp({ fetchFn: vi.fn().mockResolvedValue(respuesta(204)) });
    await expect(http.pedir('/api/sedes/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });
});

describe('mensajeDeError', () => {
  it('une los mensajes de validación { campo, mensaje }', () => {
    const r = mensajeDeError({ mensaje: 'Datos inválidos', errores: [{ campo: 'costo', mensaje: 'costo no se envía' }] }, 400);
    expect(r.mensaje).toBe('costo no se envía');
  });

  it('da un texto claro para 403 sin cuerpo', () => {
    expect(mensajeDeError(null, 403).mensaje).toMatch(/permiso/);
  });
});
