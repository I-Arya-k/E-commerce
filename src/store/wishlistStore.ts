import { create } from "zustand";
import type { Product } from "../types";

const WISHLIST_PREFIX = "urbanmarket_wishlist_v1:";
const GUEST_WISHLIST_KEY = "urbanmarket_wishlist_guest_v1";

function storageKeyFor(email: string | null): string {
  return email ? `${WISHLIST_PREFIX}${email.toLowerCase()}` : GUEST_WISHLIST_KEY;
}

function readWishlist(email: string | null): Product[] {
  try {
    const raw = window.localStorage.getItem(storageKeyFor(email));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Product[]) : [];
  } catch {
    return [];
  }
}

function writeWishlist(email: string | null, items: Product[]): void {
  try {
    window.localStorage.setItem(storageKeyFor(email), JSON.stringify(items));
  } catch {
    // Ignore storage quota errors.
  }
}

interface WishlistState {
  items: Product[];
  ownerEmail: string | null;
  syncForUser: (email: string | null) => void;
  toggleItem: (product: Product) => boolean;
  removeItem: (id: number | string) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: readWishlist(null),
  ownerEmail: null,

  syncForUser: (email) => {
    if (!email) {
      writeWishlist(null, []);
      set({ items: [], ownerEmail: null });
      return;
    }

    const cleanEmail = email.toLowerCase();
    const savedUser = readWishlist(cleanEmail);
    const guestItems = get().ownerEmail === null ? get().items : [];
    const byId = new Map<string, Product>();

    for (const p of savedUser) byId.set(String(p.id), p);
    for (const p of guestItems) {
      if (!byId.has(String(p.id))) byId.set(String(p.id), p);
    }

    const merged = Array.from(byId.values());
    writeWishlist(cleanEmail, merged);
    writeWishlist(null, []);
    set({ items: merged, ownerEmail: cleanEmail });
  },

  toggleItem: (product) => {
    const current = get().items;
    const exists = current.some((p) => String(p.id) === String(product.id));
    const next = exists
      ? current.filter((p) => String(p.id) !== String(product.id))
      : [product, ...current];
    writeWishlist(get().ownerEmail, next);
    set({ items: next });
    return !exists;
  },

  removeItem: (id) => {
    const next = get().items.filter((p) => String(p.id) !== String(id));
    writeWishlist(get().ownerEmail, next);
    set({ items: next });
  },

  clear: () => {
    writeWishlist(get().ownerEmail, []);
    set({ items: [] });
  },
}));
