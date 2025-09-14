export interface ApiError extends Error {
  status?: number;
}

const baseUrl = (import.meta as any).env?.VITE_API_URL || ""; // e.g. http://localhost:3000
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  try {
    if (token) localStorage.setItem('auth-token', token);
    else localStorage.removeItem('auth-token');
  } catch {}
}

// init from localStorage
try { authToken = localStorage.getItem('auth-token'); } catch {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const resp = await fetch(baseUrl + path, {
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(init?.headers || {}),
    },
    ...init,
  });
  const text = await resp.text();
  const data = text ? JSON.parse(text) : null;
  if (!resp.ok) {
    const err: ApiError = new Error(data?.message || `HTTP ${resp.status}`);
    err.status = resp.status;
    throw err;
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: any) => request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: any) => request<T>(path, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
