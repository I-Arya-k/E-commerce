import type { Product } from "../types";
import { parseProductDescription } from "../utils/productDetails";
import { API_BASE_URL, apiFetch } from "./client";

interface BackendProduct {
  id: number | string;
  name: string;
  brand?: string | null;
  description?: string | null;
  price: number | string;
  original_price?: number | string | null;
  stock?: number | string | null;
  category?: string | null;
  image_url?: string | null;
  image?: string | null;
  sku?: string | null;
  is_active?: boolean;
  badge?: string | null;
  rating?: number | null;
  review_count?: number | null;
  colorway?: string | null;
  specs?: string[] | null;
  highlights?: string[] | null;
  warranty?: string | null;
  delivery_info?: string | null;
  created_at?: string | null;
  tax_enabled?: boolean | null;
  tax_rate_id?: string | null;
  tax_type?: string | null;
  tax_percentage?: number | string | null;
  price_includes_tax?: boolean | null;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "name_asc" | "name_desc";
  is_active?: boolean;
}

export interface AdminProductInput {
  name: string;
  description?: string;
  price: number;
  stock: number;
  category: string;
  sku?: string;
  is_active?: boolean;
  image_url?: string;
  imageFile?: File | null;
  tax_enabled?: boolean;
  tax_rate_id?: string | null;
  tax_type?: string;
  tax_percentage?: number;
  price_includes_tax?: boolean;
}

const svgFallback = (label: string, bg = "#F4F7FB"): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'>
      <rect width='100%' height='100%' fill='${bg}'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
        font-family='sans-serif' font-size='24' font-weight='600' fill='#12233a'>${label}</text>
    </svg>`,
  )}`;

export function resolveImageUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return trimmed.startsWith("/") ? `${API_BASE_URL}${trimmed}` : `${API_BASE_URL}/${trimmed}`;
}

export function normalizeProduct(raw: BackendProduct): Product {
  const fallback = svgFallback(raw.name);
  const resolvedImage = resolveImageUrl(raw.image_url ?? raw.image);
  const numericPrice = Number(raw.price);
  const numericOriginal =
    raw.original_price !== undefined && raw.original_price !== null
      ? Number(raw.original_price)
      : undefined;
  const numericStock =
    raw.stock !== undefined && raw.stock !== null ? Number(raw.stock) : undefined;
  const numericTaxPct =
    raw.tax_percentage !== undefined && raw.tax_percentage !== null
      ? Number(raw.tax_percentage)
      : undefined;
  const parsed = parseProductDescription(raw.description);
  const specs =
    Array.isArray(raw.specs) && raw.specs.length > 0
      ? raw.specs
      : parsed.specs.length > 0
        ? parsed.specs
        : undefined;
  const highlights =
    Array.isArray(raw.highlights) && raw.highlights.length > 0
      ? raw.highlights
      : parsed.highlights.length > 0
        ? parsed.highlights
        : undefined;

  return {
    id: raw.id,
    name: raw.name,
    brand: raw.brand?.trim() || parsed.brand || undefined,
    description: parsed.summary,
    price: Number.isFinite(numericPrice) ? numericPrice : 0,
    originalPrice:
      numericOriginal !== undefined && Number.isFinite(numericOriginal)
        ? numericOriginal
        : undefined,
    stock: numericStock !== undefined && Number.isFinite(numericStock) ? numericStock : undefined,
    sku: raw.sku ?? undefined,
    isActive: raw.is_active,
    category: raw.category ?? "General",
    image: resolvedImage || fallback,
    fallbackImage: fallback,
    badge: raw.badge ?? undefined,
    rating: raw.rating ?? undefined,
    reviewCount: raw.review_count ?? undefined,
    colorway: raw.colorway ?? undefined,
    specs,
    highlights,
    warranty: raw.warranty?.trim() || parsed.warranty || undefined,
    deliveryInfo: raw.delivery_info?.trim() || parsed.deliveryInfo || undefined,
    createdAt: raw.created_at ?? undefined,
    taxEnabled: raw.tax_enabled ?? undefined,
    taxRateId: raw.tax_rate_id ?? undefined,
    taxType: raw.tax_type ?? undefined,
    taxPercentage:
      numericTaxPct !== undefined && Number.isFinite(numericTaxPct)
        ? numericTaxPct
        : undefined,
    priceIncludesTax: raw.price_includes_tax ?? undefined,
  };
}

function extractProductList(payload: unknown): BackendProduct[] {
  if (Array.isArray(payload)) return payload as BackendProduct[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as BackendProduct[];
    if (Array.isArray(obj.products)) return obj.products as BackendProduct[];
    if (Array.isArray(obj.items)) return obj.items as BackendProduct[];
  }
  return [];
}

function extractSingleProduct(payload: unknown): BackendProduct {
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (obj.data && typeof obj.data === "object") return obj.data as BackendProduct;
    if (obj.product && typeof obj.product === "object") return obj.product as BackendProduct;
  }
  return payload as BackendProduct;
}

function buildQueryString(params?: ProductQueryParams): string {
  const sp = new URLSearchParams();
  if (!params) return "";
  if (params.page !== undefined) sp.set("page", String(params.page));
  if (params.limit !== undefined) sp.set("limit", String(params.limit));
  if (params.category) sp.set("category", params.category);
  if (params.search) sp.set("search", params.search);
  if (params.min_price !== undefined) sp.set("min_price", String(params.min_price));
  if (params.max_price !== undefined) sp.set("max_price", String(params.max_price));
  if (params.in_stock !== undefined) sp.set("in_stock", String(params.in_stock));
  if (params.sort) sp.set("sort", params.sort);
  if (params.is_active !== undefined) sp.set("is_active", String(params.is_active));
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchProducts(params: ProductQueryParams = { limit: 100 }): Promise<Product[]> {
  const mode = new URLSearchParams(window.location.search).get("mock");
  if (mode === "error") throw new Error("Could not reach the product service.");
  if (mode === "empty") return [];

  const qs = buildQueryString({ limit: 100, ...params });
  const payload = await apiFetch<unknown>(`/products${qs}`, { method: "GET" });
  return extractProductList(payload).map(normalizeProduct);
}

export async function fetchCategories(): Promise<string[]> {
  const payload = await apiFetch<unknown>("/products/categories", { method: "GET" });
  if (Array.isArray(payload)) return payload.map(String);
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data.map(String);
    if (Array.isArray(obj.categories)) return obj.categories.map(String);
  }
  return [];
}

export async function fetchProductById(id: number | string): Promise<Product> {
  const payload = await apiFetch<unknown>(`/products/${encodeURIComponent(String(id))}`, {
    method: "GET",
  });
  return normalizeProduct(extractSingleProduct(payload));
}

export async function fetchAdminProducts(params: ProductQueryParams = { limit: 100 }): Promise<Product[]> {
  const qs = buildQueryString({ limit: 100, ...params });
  const payload = await apiFetch<unknown>(`/admin/products${qs}`, {
    method: "GET",
    auth: true,
  });
  return extractProductList(payload).map(normalizeProduct);
}

function buildAdminFormData(input: Partial<AdminProductInput>): FormData {
  const fd = new FormData();
  if (input.name !== undefined) fd.append("name", input.name);
  if (input.price !== undefined) fd.append("price", String(input.price));
  if (input.stock !== undefined) fd.append("stock", String(input.stock));
  if (input.category !== undefined) fd.append("category", input.category);
  if (input.description !== undefined) fd.append("description", input.description);
  if (input.sku !== undefined && input.sku.trim()) fd.append("sku", input.sku.trim());
  if (input.is_active !== undefined) fd.append("is_active", String(input.is_active));
  if (input.tax_enabled !== undefined) fd.append("tax_enabled", String(input.tax_enabled));
  if (input.tax_rate_id !== undefined && input.tax_rate_id !== null && input.tax_rate_id.trim()) {
    fd.append("tax_rate_id", input.tax_rate_id.trim());
  }
  if (input.tax_type !== undefined && input.tax_type.trim()) {
    fd.append("tax_type", input.tax_type.trim());
  }
  if (input.tax_percentage !== undefined) {
    fd.append("tax_percentage", String(input.tax_percentage));
  }
  if (input.price_includes_tax !== undefined) {
    fd.append("price_includes_tax", String(input.price_includes_tax));
  }
  if (input.imageFile) fd.append("image", input.imageFile);
  return fd;
}

export async function createAdminProduct(input: AdminProductInput): Promise<Product> {
  const payload = input.imageFile
    ? await apiFetch<unknown>("/admin/products", {
        method: "POST",
        auth: true,
        body: buildAdminFormData(input),
      })
    : await apiFetch<unknown>("/admin/products", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          name: input.name,
          description: input.description || undefined,
          price: input.price,
          stock: input.stock,
          category: input.category,
          sku: input.sku?.trim() || undefined,
          is_active: input.is_active ?? true,
          image_url: input.image_url?.trim() || undefined,
          ...(input.tax_enabled !== undefined ? { tax_enabled: input.tax_enabled } : {}),
          ...(input.tax_rate_id !== undefined ? { tax_rate_id: input.tax_rate_id } : {}),
          ...(input.tax_type !== undefined && input.tax_type.trim()
            ? { tax_type: input.tax_type.trim() }
            : {}),
          ...(input.tax_percentage !== undefined ? { tax_percentage: input.tax_percentage } : {}),
          ...(input.price_includes_tax !== undefined
            ? { price_includes_tax: input.price_includes_tax }
            : {}),
        }),
      });

  return normalizeProduct(extractSingleProduct(payload));
}

export async function updateAdminProduct(
  id: number | string,
  input: Partial<AdminProductInput>,
): Promise<Product> {
  const encodedId = encodeURIComponent(String(id));
  const payload = input.imageFile
    ? await apiFetch<unknown>(`/admin/products/${encodedId}`, {
        method: "PATCH",
        auth: true,
        body: buildAdminFormData(input),
      })
    : await apiFetch<unknown>(`/admin/products/${encodedId}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.price !== undefined ? { price: input.price } : {}),
          ...(input.stock !== undefined ? { stock: input.stock } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.sku !== undefined ? { sku: input.sku.trim() || undefined } : {}),
          ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
          ...(input.image_url !== undefined ? { image_url: input.image_url.trim() || undefined } : {}),
          ...(input.tax_enabled !== undefined ? { tax_enabled: input.tax_enabled } : {}),
          ...(input.tax_rate_id !== undefined ? { tax_rate_id: input.tax_rate_id } : {}),
          ...(input.tax_type !== undefined ? { tax_type: input.tax_type.trim() || undefined } : {}),
          ...(input.tax_percentage !== undefined ? { tax_percentage: input.tax_percentage } : {}),
          ...(input.price_includes_tax !== undefined
            ? { price_includes_tax: input.price_includes_tax }
            : {}),
        }),
      });

  return normalizeProduct(extractSingleProduct(payload));
}

export async function deleteAdminProduct(id: number | string): Promise<void> {
  await apiFetch<void>(`/admin/products/${encodeURIComponent(String(id))}`, {
    method: "DELETE",
    auth: true,
  });
}
