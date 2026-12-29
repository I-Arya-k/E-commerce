import type { CartItem } from "../types";
import { apiFetch } from "./client";
import { resolveImageUrl } from "./products";

interface RawCartProduct {
  id?: number | string;
  name?: string;
  description?: string | null;
  price?: number | string;
  stock?: number | string | null;
  category?: string | null;
  image_url?: string | null;
  image?: string | null;
  sku?: string | null;
}

interface RawCartItem {
  id?: number | string;
  item_id?: number | string;
  product_id?: number | string;
  name?: string;
  product_name?: string;
  description?: string | null;
  price?: number | string;
  unit_price?: number | string;
  stock?: number | string | null;
  category?: string | null;
  image_url?: string | null;
  image?: string | null;
  sku?: string | null;
  quantity?: number | string;
  product?: RawCartProduct | null;
}

export interface CartApiResponse {
  items: CartItem[];
  subtotal: number;
  total: number;
}

const fallbackImage = (label: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'>
      <rect width='100%' height='100%' fill='#F4F7FB'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
        font-family='sans-serif' font-size='22' font-weight='600' fill='#12233a'>${label}</text>
    </svg>`,
  )}`;

function normalizeCartItem(raw: RawCartItem): CartItem {
  const prod = raw.product ?? {};
  const productId = raw.product_id ?? prod.id ?? raw.id ?? "";
  const name = String(raw.product_name ?? raw.name ?? prod.name ?? "Product");
  const price = Number(raw.unit_price ?? raw.price ?? prod.price ?? 0);
  const rawStock = raw.stock ?? prod.stock;
  const stock =
    rawStock !== undefined && rawStock !== null && Number.isFinite(Number(rawStock))
      ? Number(rawStock)
      : undefined;
  const resolved = resolveImageUrl(raw.image_url ?? raw.image ?? prod.image_url ?? prod.image);
  const fallback = fallbackImage(name);

  return {
    id: productId,
    itemId: raw.id ?? raw.item_id,
    productId,
    name,
    description: String(raw.description ?? prod.description ?? ""),
    price: Number.isFinite(price) ? price : 0,
    stock,
    sku: raw.sku ?? prod.sku ?? undefined,
    category: String(raw.category ?? prod.category ?? "General"),
    image: resolved || fallback,
    fallbackImage: fallback,
    quantity: Math.max(1, Math.floor(Number(raw.quantity ?? 1) || 1)),
  };
}

function extractCartObject(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const obj = payload as Record<string, unknown>;
  if (Array.isArray(obj.items)) return obj;
  if (obj.data && typeof obj.data === "object") {
    const inner = obj.data as Record<string, unknown>;
    if (Array.isArray(inner.items)) return inner;
  }
  if (obj.cart && typeof obj.cart === "object") {
    const inner = obj.cart as Record<string, unknown>;
    if (Array.isArray(inner.items)) return inner;
  }
  return null;
}

function normalizeCartPayload(payload: unknown): CartApiResponse | null {
  const obj = extractCartObject(payload);
  if (!obj) return null;
  const rawItems = Array.isArray(obj.items) ? (obj.items as RawCartItem[]) : [];
  const items = rawItems.map(normalizeCartItem);
  const computedSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subtotal = Number(obj.subtotal ?? computedSubtotal);
  const total = Number(obj.total ?? subtotal);

  return {
    items,
    subtotal: Number.isFinite(subtotal) ? subtotal : computedSubtotal,
    total: Number.isFinite(total) ? total : computedSubtotal,
  };
}

export async function fetchCartApi(): Promise<CartApiResponse> {
  const payload = await apiFetch<unknown>("/cart", {
    method: "GET",
    auth: true,
  });
  return (
    normalizeCartPayload(payload) ?? {
      items: [],
      subtotal: 0,
      total: 0,
    }
  );
}

export async function addCartItemApi(
  productId: number | string,
  quantity: number,
): Promise<CartApiResponse> {
  const payload = await apiFetch<unknown>("/cart/items", {
    method: "POST",
    auth: true,
    body: JSON.stringify({
      product_id: String(productId),
      quantity: Math.max(1, Math.floor(quantity)),
    }),
  });
  return normalizeCartPayload(payload) ?? fetchCartApi();
}

export async function updateCartItemApi(
  productId: number | string,
  quantity: number,
): Promise<CartApiResponse> {
  const payload = await apiFetch<unknown>(`/cart/items/${encodeURIComponent(String(productId))}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify({
      quantity: Math.max(1, Math.floor(quantity)),
    }),
  });
  return normalizeCartPayload(payload) ?? fetchCartApi();
}

export async function removeCartItemApi(productId: number | string): Promise<CartApiResponse> {
  const payload = await apiFetch<unknown>(`/cart/items/${encodeURIComponent(String(productId))}`, {
    method: "DELETE",
    auth: true,
  });
  return normalizeCartPayload(payload) ?? fetchCartApi();
}

export async function clearCartApi(): Promise<CartApiResponse> {
  const payload = await apiFetch<unknown>("/cart", {
    method: "DELETE",
    auth: true,
  });
  return normalizeCartPayload(payload) ?? { items: [], subtotal: 0, total: 0 };
}
