import type { User } from "../types";
import { apiFetch } from "./client";
import { getRefreshToken, setTokens } from "./tokens";

interface TokenPayload {
  message?: string;
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  user?: RawUser;
  data?: RawUser;
}

interface RawUser {
  id?: string | number;
  name?: string;
  email?: string;
  role?: string;
}

function normalizeUser(raw: RawUser | undefined, fallbackEmail?: string, fallbackName?: string): User {
  return {
    id: String(raw?.id ?? fallbackEmail ?? "user"),
    name: raw?.name?.trim() || fallbackName || fallbackEmail?.split("@")[0] || "Member",
    email: raw?.email?.trim().toLowerCase() || fallbackEmail || "",
    role: raw?.role,
  };
}

export async function getProfileApi(): Promise<User> {
  const res = await apiFetch<RawUser & { user?: RawUser; data?: RawUser }>("/auth/profile", {
    method: "GET",
    auth: true,
  });
  const raw = res.user ?? res.data ?? res;
  return normalizeUser(raw);
}

export async function loginApi(input: { email: string; password: string }): Promise<User> {
  const res = await apiFetch<TokenPayload>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      password: input.password,
    }),
  });

  if (!res.access_token || !res.refresh_token) {
    throw new Error("Login succeeded but no tokens were returned.");
  }

  setTokens(res.access_token, res.refresh_token);

  try {
    return await getProfileApi();
  } catch {
    const rawUser = res.user ?? res.data;
    return normalizeUser(rawUser, input.email.trim().toLowerCase());
  }
}

export async function registerApi(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();

  const res = await apiFetch<TokenPayload>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: cleanName,
      email: cleanEmail,
      password: input.password,
    }),
  });

  if (res.access_token && res.refresh_token) {
    setTokens(res.access_token, res.refresh_token);
    try {
      return await getProfileApi();
    } catch {
      const rawUser = res.user ?? res.data;
      return normalizeUser(rawUser, cleanEmail, cleanName);
    }
  }

  // If /auth/register only creates the account, immediately sign in to obtain tokens.
  return loginApi({ email: cleanEmail, password: input.password });
}

export async function logoutApi(): Promise<void> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return;
  try {
    await apiFetch<void>("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  } catch {
    // Best-effort server revocation; local tokens are still cleared by caller.
  }
}
