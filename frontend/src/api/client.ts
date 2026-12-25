/**
 * HTTP client wrapper for the EduGestion Spring Boot REST API.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8080/api';

const TOKEN_STORAGE_KEY = 'edugestion_jwt_token_v1';
export const API_UNAVAILABLE_EVENT = 'edugestion:api-unavailable';

function reportApiUnavailable(): void {
  window.dispatchEvent(new Event(API_UNAVAILABLE_EVENT));
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

interface RequestOptions extends RequestInit {
  token?: string | null;
}

export async function apiRequest<T>(
  endpoint: string,
  { token, headers, ...init }: RequestOptions = {}
): Promise<T> {
  const effectiveToken = token !== undefined ? token : getStoredToken();
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {}),
        ...headers,
      },
    });
  } catch {
    reportApiUnavailable();
    throw new ApiError(
      503,
      'Serveur Spring Boot inaccessible. Vérifiez que le backend est démarré sur ' + API_BASE_URL
    );
  }

  if (!response.ok) {
    let message = `Erreur HTTP ${response.status}`;
    try {
      const text = await response.text();
      if (text) {
        try {
          const parsed = JSON.parse(text) as { message?: string; error?: string };
          message = parsed.message || parsed.error || text;
        } catch {
          message = text;
        }
      }
    } catch {
      message = response.statusText || message;
    }
    if (response.status === 503) {
      reportApiUnavailable();
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
