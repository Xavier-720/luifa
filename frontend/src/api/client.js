import { API_URL } from '../config';

// Clave con la que se guarda el token de login en el navegador (localStorage), para no pedir la contraseña al recargar.
const TOKEN_KEY = 'wors_token';

// Guardar / leer / borrar el token. Cada operación va en try/catch porque en el modo privado de algunos
// navegadores localStorage lanza errores.
export const tokenStore = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token) {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* modo privado */ }
  },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* modo privado */ }
  },
};

// Función que se ejecuta si el servidor responde 401 (token vencido): AuthContext la usa para cerrar la sesión.
let unauthorizedHandler = null;
export const onUnauthorized = (fn) => { unauthorizedHandler = fn; };

// Error propio con el mensaje que devolvió la API y el código HTTP (status). status 0 = no hubo conexión.
export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors || null;
  }
}

// Función base de TODAS las llamadas al backend: agrega el token, convierte el cuerpo a JSON, interpreta la
// respuesta y transforma cualquier error en un ApiError con un mensaje legible.
async function request(path, { method = 'GET', body, formData } = {}) {
  const headers = {};
  const token = tokenStore.get();
  // Si hay sesión iniciada, cada petición lleva el token en el header Authorization (así el servidor sabe que sos admin).
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError('No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.', 0);
  }

  // 204 = "sin contenido" (por ejemplo, al eliminar): no hay JSON para leer.
  if (res.status === 204) return null;

  let data = null;
  try { data = await res.json(); } catch { /* respuesta sin cuerpo JSON */ }

  if (!res.ok) {
    // Token vencido o inválido: cerramos la sesión local.
    if (res.status === 401 && token && unauthorizedHandler) unauthorizedHandler();
    throw new ApiError(data?.message || 'Ocurrió un error inesperado', res.status, data?.fieldErrors);
  }
  return data;
}

// Atajos para cada método HTTP: api.get('/api/products'), api.post('/api/orders', datos)...
export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  del: (path) => request(path, { method: 'DELETE' }),
  upload: (path, formData) => request(path, { method: 'POST', formData }),
};
