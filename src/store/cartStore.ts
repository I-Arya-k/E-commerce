import { create } from "zustand";
import {
  type CartApiResponse,
  addCartItemApi,
  clearCartApi,
  fetchCartApi,
  removeCartItemApi,
  updateCartItemApi,
} from "../api/cart";
import { getAccessToken, getRefreshToken } from "../api/tokens";
import type { CartItem, DeliveryLocation, Product } from "../types";

const GUEST_CART_KEY = "urbanmarket_cart_guest_v2";
const CART_NAME_PREFIX = "urbanmarket_cart_name_v2:";
const GUEST_CART_NAME_KEY = "urbanmarket_cart_name_guest_v2";
export const DEFAULT_CART_NAME = "My Cart";

function nameKeyFor(email: string | null): string {
  return email ? `${CART_NAME_PREFIX}${email.toLowerCase()}` : GUEST_CART_NAME_KEY;
}

function readGuestCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]): void {
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

function readCartNameFromStorage(email: string | null): string {
  try {
    const raw = window.localStorage.getItem(nameKeyFor(email));
    return raw && raw.trim() ? raw.trim() : DEFAULT_CART_NAME;
  } catch {
    return DEFAULT_CART_NAME;
  }
}

function writeCartNameToStorage(email: string | null, name: string): void {
  try {
    window.localStorage.setItem(nameKeyFor(email), name);
  } catch {
    // Ignore storage errors.
  }
}

export function getMaxCartQuantity(item: Pick<Product, "stock">): number {
  if (typeof item.stock === "number" && Number.isFinite(item.stock)) {
    return Math.max(0, Math.floor(item.stock));
  }
  return Number.POSITIVE_INFINITY;
}

function enrichCartItems(
  items: CartItem[],
  catalog: Product[],
  previousItems: CartItem[] = [],
): CartItem[] {
  const byCatalogId = new Map(catalog.map((p) => [String(p.id), p]));
  const byPrevId = new Map(previousItems.map((p) => [String(p.id), p]));
  return items.map((item) => {
    const key = String(item.id);
    const cat = byCatalogId.get(key);
    const prev = byPrevId.get(key);
    return {
      ...item,
      stock: item.stock ?? cat?.stock ?? prev?.stock,
      image: item.image && !item.image.startsWith("data:image/svg") ? item.image : (cat?.image ?? prev?.image ?? item.image),
      fallbackImage: item.fallbackImage ?? cat?.fallbackImage ?? prev?.fallbackImage,
      category: item.category !== "General" ? item.category : (cat?.category ?? item.category),
    };
  });
}

function hasAuthSession(ownerEmail: string | null): boolean {
  return Boolean(ownerEmail && (getAccessToken() || getRefreshToken()));
}

interface CartState {
  items: CartItem[];
  catalogProducts: Product[];
  cartName: string;
  deliveryLocation: DeliveryLocation | null;
  serverSubtotal: number | null;
  serverTaxAmount: number | null;
  serverTotal: number | null;
  ownerEmail: string | null;
  cartSyncing: boolean;
  cartError: string | null;
  clearCartError: () => void;
  setCartName: (name: string) => void;
  setDeliveryLocation: (location: DeliveryLocation | null) => void;
  syncForUser: (email: string | null) => Promise<void>;
  refreshCartFromServer: () => Promise<void>;
  syncStockFromCatalog: (products: Product[]) => void;
  addItem: (product: Product, quantity?: number) => void;
  increase: (id: number | string) => void;
  decrease: (id: number | string) => void;
  removeItem: (id: number | string) => void;
  clear: (options?: { skipRemote?: boolean }) => void;
}

export const useCartStore = create<CartState>((set, get) => {
  const applyRemoteMutation = async (
    previousItems: CartItem[],
    request: () => Promise<CartApiResponse>,
  ) => {
    try {
      const serverCart = await request();
      const enriched = enrichCartItems(
        serverCart.items,
        get().catalogProducts,
        previousItems,
      );
      set({
        items: enriched,
        serverSubtotal: serverCart.subtotal,
        serverTaxAmount: serverCart.taxAmount ?? null,
        serverTotal: serverCart.total,
        cartError: null,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not sync cart with server.";
      set({ items: previousItems, cartError: message });
    }
  };

  return {
    items: readGuestCart(),
    catalogProducts: [],
    cartName: readCartNameFromStorage(null),
    deliveryLocation: null,
    serverSubtotal: null,
    serverTaxAmount: null,
    serverTotal: null,
    ownerEmail: null,
    cartSyncing: false,
    cartError: null,

    clearCartError: () => set({ cartError: null }),

    setCartName: (name) => {
      const clean = name.trim() || DEFAULT_CART_NAME;
      writeCartNameToStorage(get().ownerEmail, clean);
      set({ cartName: clean });
    },

    setDeliveryLocation: (location) => set({ deliveryLocation: location }),

    syncForUser: async (email) => {
      if (!email) {
        writeGuestCart([]);
        writeCartNameToStorage(null, DEFAULT_CART_NAME);
        set({
          items: [],
          cartName: DEFAULT_CART_NAME,
          serverSubtotal: null,
          serverTaxAmount: null,
          serverTotal: null,
          ownerEmail: null,
          cartError: null,
          cartSyncing: false,
        });
        return;
      }

      const cleanEmail = email.toLowerCase();
      const savedName = readCartNameFromStorage(cleanEmail);
      const guestName = get().ownerEmail === null ? get().cartName : DEFAULT_CART_NAME;
      const nextName =
        savedName !== DEFAULT_CART_NAME
          ? savedName
          : guestName !== DEFAULT_CART_NAME
            ? guestName
            : DEFAULT_CART_NAME;
      const guestItems = get().ownerEmail === null ? get().items : [];

      writeCartNameToStorage(cleanEmail, nextName);
      writeGuestCart([]);

      set({
        ownerEmail: cleanEmail,
        cartName: nextName,
        cartError: null,
        cartSyncing: hasAuthSession(cleanEmail),
      });

      if (!hasAuthSession(cleanEmail)) {
        set({
          items: guestItems,
          serverSubtotal: null,
          serverTaxAmount: null,
          serverTotal: null,
          cartSyncing: false,
        });
        return;
      }

      try {
        // Push any items added while browsing as a guest to the backend cart.
        for (const item of guestItems) {
          await addCartItemApi(item.id, item.quantity);
        }
        const serverCart = await fetchCartApi();
        const enriched = enrichCartItems(
          serverCart.items,
          get().catalogProducts,
          guestItems,
        );
        set({
          items: enriched,
          serverSubtotal: serverCart.subtotal,
          serverTaxAmount: serverCart.taxAmount ?? null,
          serverTotal: serverCart.total,
          cartSyncing: false,
          cartError: null,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unable to load your cart from server.";
        set({
          items: guestItems,
          cartSyncing: false,
          cartError: message,
        });
      }
    },

    refreshCartFromServer: async () => {
      if (!hasAuthSession(get().ownerEmail)) return;
      set({ cartSyncing: true });
      try {
        const serverCart = await fetchCartApi();
        const enriched = enrichCartItems(
          serverCart.items,
          get().catalogProducts,
          get().items,
        );
        set({
          items: enriched,
          serverSubtotal: serverCart.subtotal,
          serverTaxAmount: serverCart.taxAmount ?? null,
          serverTotal: serverCart.total,
          cartSyncing: false,
          cartError: null,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unable to refresh your cart.";
        set({ cartSyncing: false, cartError: message });
      }
    },

    syncStockFromCatalog: (products) =>
      set((state) => {
        const nextCatalog = products;
        if (state.items.length === 0 || products.length === 0) {
          return { catalogProducts: nextCatalog };
        }
        const byId = new Map(products.map((p) => [String(p.id), p]));
        let changed = false;
        const nextItems: CartItem[] = [];

        for (const item of state.items) {
          const latest = byId.get(String(item.id));
          if (!latest) {
            nextItems.push(item);
            continue;
          }
          const maxQty = getMaxCartQuantity(latest);
          const clampedQty = Math.min(item.quantity, maxQty);
          if (item.stock !== latest.stock || clampedQty !== item.quantity) {
            changed = true;
          }
          if (clampedQty > 0) {
            nextItems.push({ ...item, stock: latest.stock, quantity: clampedQty });
          }
        }

        if (!changed) return { catalogProducts: nextCatalog };
        if (!state.ownerEmail) {
          writeGuestCart(nextItems);
        }
        return { items: nextItems, catalogProducts: nextCatalog };
      }),

    addItem: (product, quantity = 1) => {
      const state = get();
      const maxQty = getMaxCartQuantity(product);
      if (maxQty <= 0) return;
      const qtyToAdd = Math.max(1, Math.floor(quantity));
      const existing = state.items.find((i) => String(i.id) === String(product.id));
      if (existing && existing.quantity >= maxQty) return;

      const allowedAdd = existing
        ? Math.min(qtyToAdd, maxQty - existing.quantity)
        : Math.min(maxQty, qtyToAdd);
      if (allowedAdd <= 0) return;

      const previousItems = state.items;
      const nextItems = existing
        ? previousItems.map((i) =>
            String(i.id) === String(product.id)
              ? {
                  ...i,
                  stock: product.stock,
                  quantity: Math.min(maxQty, i.quantity + allowedAdd),
                }
              : i,
          )
        : [...previousItems, { ...product, quantity: allowedAdd }];

      if (!state.ownerEmail) {
        writeGuestCart(nextItems);
      }
      set({ items: nextItems, cartError: null });

      if (hasAuthSession(state.ownerEmail)) {
        void applyRemoteMutation(previousItems, () => addCartItemApi(product.id, allowedAdd));
      }
    },

    increase: (id) => {
      const state = get();
      const target = state.items.find((i) => String(i.id) === String(id));
      if (!target) return;
      const maxQty = getMaxCartQuantity(target);
      if (target.quantity >= maxQty) return;

      const previousItems = state.items;
      const nextQuantity = target.quantity + 1;
      const nextItems = previousItems.map((i) =>
        String(i.id) === String(id) ? { ...i, quantity: nextQuantity } : i,
      );

      if (!state.ownerEmail) {
        writeGuestCart(nextItems);
      }
      set({ items: nextItems, cartError: null });

      if (hasAuthSession(state.ownerEmail)) {
        void applyRemoteMutation(previousItems, () => updateCartItemApi(id, nextQuantity));
      }
    },

    decrease: (id) => {
      const state = get();
      const target = state.items.find((i) => String(i.id) === String(id));
      if (!target) return;

      const previousItems = state.items;
      const nextQuantity = target.quantity - 1;
      const nextItems = previousItems
        .map((i) => (String(i.id) === String(id) ? { ...i, quantity: nextQuantity } : i))
        .filter((i) => i.quantity > 0);

      if (!state.ownerEmail) {
        writeGuestCart(nextItems);
      }
      set({ items: nextItems, cartError: null });

      if (hasAuthSession(state.ownerEmail)) {
        void applyRemoteMutation(previousItems, () =>
          nextQuantity > 0 ? updateCartItemApi(id, nextQuantity) : removeCartItemApi(id),
        );
      }
    },

    removeItem: (id) => {
      const state = get();
      const previousItems = state.items;
      const nextItems = previousItems.filter((i) => String(i.id) !== String(id));

      if (!state.ownerEmail) {
        writeGuestCart(nextItems);
      }
      set({ items: nextItems, cartError: null });

      if (hasAuthSession(state.ownerEmail)) {
        void applyRemoteMutation(previousItems, () => removeCartItemApi(id));
      }
    },

    clear: (options) => {
      const state = get();
      const previousItems = state.items;
      if (!state.ownerEmail) {
        writeGuestCart([]);
      }
      set({
        items: [],
        serverSubtotal: null,
        serverTaxAmount: null,
        serverTotal: null,
        cartError: null,
      });

      if (!options?.skipRemote && hasAuthSession(state.ownerEmail)) {
        void applyRemoteMutation(previousItems, () => clearCartApi());
      }
    },
  };
});

export const selectCount = (s: CartState): number =>
  s.items.reduce((sum, i) => sum + i.quantity, 0);

export const selectTotal = (s: CartState): number =>
  s.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
