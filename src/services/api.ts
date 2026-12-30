/**
 * Thin REST client for the CareerConnect Express API.
 *
 * Live mode: requests go to VITE_API_URL as soon as that variable is set
 * (local backend or a deployed Render URL).
 *
 * Preview mode: when VITE_API_URL is not set we fall back to clearly-labelled
 * demo data so the UI can be explored without the backend running. Demo mode
 * is frontend-only and never touches a real database.
 */
const BASE_URL = import.meta.env.VITE_API_URL as string | undefined;

export const isLiveBackend = Boolean(BASE_URL);

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  if (!BASE_URL) {
    throw new ApiError('API URL is not configured (VITE_API_URL missing at build time)', 0);
  }
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (proxy error page, empty body); fall through to status handling.
  }

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'message' in data
        ? String((data as { message: unknown }).message)
        : `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  del: <T>(path: string) => request<T>('DELETE', path),
  isLive: () => Boolean(BASE_URL),
};

export default api;
