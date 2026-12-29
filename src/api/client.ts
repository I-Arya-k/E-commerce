import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "./tokens";

const envBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();

export const API_BASE_URL = envBaseUrl
  ? envBaseUrl.replace(/\/+$/, "")
  : import.meta.env.MODE === "development"
    ? ""
    : "http://127.0.0.1:3000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type SessionExpiredHandler = () => void;

let onSessionExpired: SessionExpiredHandler | null = null;
let refreshInFlight: Promise<string> | null = null;

export function registerSessionExpiredHandler(handler: SessionExpiredHandler): void {
  onSessionExpired = handler;
}

export async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return `Request failed (${response.status})`;
    const parsed = JSON.parse(text) as Record<string, unknown>;
    if (typeof parsed.message === "string" && parsed.message.trim()) return parsed.message;
    if (typeof parsed.error === "string" && parsed.error.trim()) return parsed.error;
    if (typeof parsed.detail === "string" && parsed.detail.trim()) return parsed.detail;
    return text;
  } catch {
    return `Request failed (${response.status})`;
  }
}

interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string;
}

export async function refreshTokens(): Promise<string> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const currentRefreshToken = getRefreshToken();
    if (!currentRefreshToken) {
      clearTokens();
      onSessionExpired?.();
      throw new ApiError("Session expired. Please sign in again.", 401);
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: currentRefreshToken }),
    });

    if (!response.ok) {
      clearTokens();
      onSessionExpired?.();
      const msg = await parseErrorMessage(response);
      throw new ApiError(msg || "Session expired. Please sign in again.", response.status);
    }

    const data = (await response.json()) as RefreshResponse;
    if (!data.access_token || !data.refresh_token) {
      clearTokens();
      onSessionExpired?.();
      throw new ApiError("Invalid refresh response from server.", 401);
    }

    // Rotate both access and refresh tokens atomically.
    setTokens(data.access_token, data.refresh_token);
    return data.access_token;
  })();

  try {
    return await refreshInFlight;
  } finally {
    refreshInFlight = null;
  }
}

export interface ApiFetchOptions extends RequestInit {
  auth?: boolean;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { auth = false, headers: customHeaders, body, ...rest } = options;

  const buildHeaders = (token: string | null): Headers => {
    const headers = new Headers(customHeaders);
    if (body && !(body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (auth && token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  };

  let token = auth ? getAccessToken() : null;
  if (auth && !token && getRefreshToken()) {
    token = await refreshTokens();
  }

  let response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    body,
    headers: buildHeaders(token),
  });

  if (auth && response.status === 401 && getRefreshToken()) {
    const nextToken = await refreshTokens();
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      body,
      headers: buildHeaders(nextToken),
    });
  }

  if (!response.ok) {
    const msg = await parseErrorMessage(response);
    throw new ApiError(msg, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
