import { resolveServerUrl } from './serverResolver';

const TOKEN_KEY = 'jessmi_token';

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const execute = async (forceResolve: boolean): Promise<Response> => {
    const baseUrl = await resolveServerUrl(forceResolve);
    const token = getToken();
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
    });
  };

  let res: Response;
  try {
    res = await execute(false);
  } catch {
    // Si el túnel cambió tras reiniciar la PC servidor, resuelve el Gist y reintenta 1 vez
    res = await execute(true);
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const errMsg =
      (data as { error?: string } | null)?.error ||
      `Error del servidor (${res.status})`;
    if (res.status === 401) {
      window.dispatchEvent(new CustomEvent('jessmi:unauthorized'));
    }
    throw new ApiError(errMsg, res.status);
  }

  return data as T;
}
