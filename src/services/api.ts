const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
const AUTH_BASE = import.meta.env.VITE_AUTH_URL ?? 'http://localhost:8081';

function getToken() {
  return localStorage.getItem('mrbs_token');
}

async function request<T>(path: string, options: RequestInit = {}, base = BASE): Promise<T> {
  const token = getToken();
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.error ?? 'Erro desconhecido');
  return data.data ?? data;
}

// Para respostas paginadas que precisam do objeto completo (data, total, page, etc.)
async function requestPaginated<T>(path: string, options: RequestInit = {}, base = BASE): Promise<T> {
  const token = getToken();
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const json = await res.json();
  if (!res.ok || !json.success) throw new Error(json.error ?? 'Erro desconhecido');
  return json as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  getPaginated: <T>(path: string) => requestPaginated<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export const authApi = {
  get: <T>(path: string) => request<T>(path, {}, AUTH_BASE),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }, AUTH_BASE),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }, AUTH_BASE),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }, AUTH_BASE),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }, AUTH_BASE),
};
