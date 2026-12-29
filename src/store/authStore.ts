import { create } from "zustand";
import { getProfileApi, loginApi, logoutApi, registerApi } from "../api/auth";
import { registerSessionExpiredHandler } from "../api/client";
import { clearTokens, getAccessToken, getRefreshToken } from "../api/tokens";
import type { User } from "../types";
import { useCartStore } from "./cartStore";
import { useOrderStore } from "./orderStore";
import { useWishlistStore } from "./wishlistStore";

export type AuthMode = "signin" | "signup";

export type PendingCartAction = { type: "checkout" };

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: User;
}

const SESSION_KEY = "urbanmarket_session_v2";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AuthState {
  currentUser: User | null;
  isHydrating: boolean;
  modalOpen: boolean;
  modalMode: AuthMode;
  modalReason: string | null;
  pendingAction: PendingCartAction | null;
  openAuthModal: (options?: {
    mode?: AuthMode;
    reason?: string | null;
    pendingAction?: PendingCartAction | null;
  }) => void;
  closeAuthModal: () => void;
  setModalMode: (mode: AuthMode) => void;
  consumePendingAction: () => PendingCartAction | null;
  hydrateSession: () => Promise<void>;
  signUp: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  signIn: (input: { email: string; password: string }) => Promise<AuthResult>;
  signOut: () => void;
}

const initialSession =
  getAccessToken() || getRefreshToken() ? readJson<User | null>(SESSION_KEY, null) : null;
if (initialSession?.email) {
  useWishlistStore.getState().syncForUser(initialSession.email);
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: initialSession,
  isHydrating: false,
  modalOpen: false,
  modalMode: "signin",
  modalReason: null,
  pendingAction: null,

  openAuthModal: (options) =>
    set({
      modalOpen: true,
      modalMode: options?.mode ?? "signin",
      modalReason: options?.reason ?? null,
      pendingAction: options?.pendingAction ?? null,
    }),

  closeAuthModal: () =>
    set({
      modalOpen: false,
      modalReason: null,
      pendingAction: null,
    }),

  setModalMode: (mode) => set({ modalMode: mode }),

  consumePendingAction: () => {
    const action = get().pendingAction;
    set({ pendingAction: null });
    return action;
  },

  hydrateSession: async () => {
    const hasTokens = Boolean(getAccessToken() || getRefreshToken());
    if (!hasTokens) {
      if (get().currentUser) {
        writeJson(SESSION_KEY, null);
        useCartStore.getState().syncForUser(null);
        useOrderStore.getState().syncForUser(null);
        useWishlistStore.getState().syncForUser(null);
        set({ currentUser: null });
      }
      return;
    }

    set({ isHydrating: true });
    try {
      const user = await getProfileApi();
      writeJson(SESSION_KEY, user);
      await useCartStore.getState().syncForUser(user.email);
      void useOrderStore.getState().syncForUser(user.email);
      useWishlistStore.getState().syncForUser(user.email);
      set({ currentUser: user, isHydrating: false });
    } catch {
      clearTokens();
      writeJson(SESSION_KEY, null);
      void useCartStore.getState().syncForUser(null);
      void useOrderStore.getState().syncForUser(null);
      useWishlistStore.getState().syncForUser(null);
      set({ currentUser: null, isHydrating: false });
    }
  },

  signUp: async ({ name, email, password }) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: "Please enter your full name (at least 2 characters)." };
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (password.length < 8) {
      return { ok: false, error: "Password must be at least 8 characters long." };
    }
    if (password.length > 128) {
      return { ok: false, error: "Password must be at most 128 characters long." };
    }

    try {
      const user = await registerApi({ name: cleanName, email: cleanEmail, password });
      writeJson(SESSION_KEY, user);
      await useCartStore.getState().syncForUser(user.email);
      void useOrderStore.getState().syncForUser(user.email);
      useWishlistStore.getState().syncForUser(user.email);
      set({
        currentUser: user,
        modalOpen: false,
        modalReason: null,
      });
      return { ok: true, user };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to create account.";
      return { ok: false, error: message };
    }
  },

  signIn: async ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!password) {
      return { ok: false, error: "Please enter your password." };
    }

    try {
      const user = await loginApi({ email: cleanEmail, password });
      writeJson(SESSION_KEY, user);
      await useCartStore.getState().syncForUser(user.email);
      void useOrderStore.getState().syncForUser(user.email);
      useWishlistStore.getState().syncForUser(user.email);
      set({
        currentUser: user,
        modalOpen: false,
        modalReason: null,
      });
      return { ok: true, user };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid email or password.";
      return { ok: false, error: message };
    }
  },

  signOut: () => {
    void logoutApi();
    clearTokens();
    writeJson(SESSION_KEY, null);
    useCartStore.getState().syncForUser(null);
    useOrderStore.getState().syncForUser(null);
    useWishlistStore.getState().syncForUser(null);
    set({
      currentUser: null,
      modalOpen: false,
      modalReason: null,
      pendingAction: null,
    });
  },
}));

registerSessionExpiredHandler(() => {
  const wasLoggedIn = Boolean(useAuthStore.getState().currentUser);
  useAuthStore.getState().signOut();
  if (wasLoggedIn) {
    useAuthStore.getState().openAuthModal({
      mode: "signin",
      reason: "Your session expired. Please sign in again.",
    });
  }
});
