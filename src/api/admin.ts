import type { Product, User } from "../types";
import { serializeProductDetails } from "../utils/productDetails";
import { ApiError, apiFetch } from "./client";
import {
  type AdminProductInput,
  type ProductQueryParams,
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  normalizeProduct,
  resolveImageUrl,
  updateAdminProduct,
} from "./products";

export interface AdminDashboardStats {
  total_users: number | null;
  total_products: number;
  active_products: number;
  low_stock_products: number;
  media_count?: number;
}

export interface AdminDashboardData {
  message: string;
  admin: User | null;
  stats: AdminDashboardStats;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface PaginatedProductsResult {
  products: Product[];
  pagination: PaginationMeta;
}

export interface AdminImageItem {
  id: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  image_url: string;
  uploaded_by: string | null;
  created_at: string;
}

export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  try {
    const payload = await apiFetch<{
      message?: string;
      admin: User;
      stats: AdminDashboardStats;
    }>("/admin/dashboard", {
      method: "GET",
      auth: true,
    });

    return {
      message: payload.message ?? "Admin dashboard",
      admin: payload.admin,
      stats: payload.stats,
    };
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      throw err;
    }

    // Fallback when /admin/dashboard hits a backend SQL type error: derive live product/media stats.
    const [productsRes, imagesRes] = await Promise.all([
      fetchAdminProductsPage({ page: 1, limit: 100 }),
      fetchAdminImages().catch(() => [] as AdminImageItem[]),
    ]);

    const activeProducts = productsRes.products.filter((p) => p.isActive !== false);
    const lowStockProducts = activeProducts.filter((p) => (p.stock ?? 0) <= 5);

    return {
      message: "Live catalog summary",
      admin: null,
      stats: {
        total_users: null,
        total_products: productsRes.pagination.total,
        active_products: activeProducts.length,
        low_stock_products: lowStockProducts.length,
        media_count: imagesRes.length,
      },
    };
  }
}

export async function fetchAdminProductsPage(
  params: ProductQueryParams = {},
): Promise<PaginatedProductsResult> {
  const sp = new URLSearchParams();
  sp.set("page", String(params.page ?? 1));
  sp.set("limit", String(params.limit ?? 20));
  if (params.category) sp.set("category", params.category);
  if (params.search) sp.set("search", params.search);
  if (params.in_stock !== undefined) sp.set("in_stock", String(params.in_stock));
  if (params.is_active !== undefined) sp.set("is_active", String(params.is_active));
  if (params.sort) sp.set("sort", params.sort);

  const payload = await apiFetch<{
    data?: unknown[];
    pagination?: PaginationMeta;
  }>(`/admin/products?${sp.toString()}`, {
    method: "GET",
    auth: true,
  });

  const rawList = Array.isArray(payload.data) ? payload.data : [];
  const products = rawList.map((item) => normalizeProduct(item as never));
  const pagination: PaginationMeta = payload.pagination ?? {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    total: products.length,
    total_pages: products.length > 0 ? 1 : 0,
  };

  return { products, pagination };
}

export async function fetchAdminImages(): Promise<AdminImageItem[]> {
  const payload = await apiFetch<{ data?: AdminImageItem[] }>("/admin/uploads", {
    method: "GET",
    auth: true,
  });
  const list = Array.isArray(payload.data) ? payload.data : [];
  return list.map((img) => ({
    ...img,
    image_url: resolveImageUrl(img.image_url) || resolveImageUrl(`/uploads/${img.id}`),
  }));
}

export async function uploadAdminImage(file: File): Promise<AdminImageItem> {
  const fd = new FormData();
  fd.append("image", file);
  const payload = await apiFetch<{ data: AdminImageItem }>("/admin/uploads", {
    method: "POST",
    auth: true,
    body: fd,
  });
  return {
    ...payload.data,
    image_url:
      resolveImageUrl(payload.data.image_url) || resolveImageUrl(`/uploads/${payload.data.id}`),
  };
}

export async function deleteAdminImage(id: string): Promise<void> {
  await apiFetch<void>(`/admin/uploads/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}

export function buildProductsCsv(products: Product[]): string {
  const escapeCell = (value: string): string => {
    if (/[",\r\n]/.test(value)) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const header = ["ID", "Name", "SKU", "Category", "Price (Rs.)", "Stock", "Status", "Image URL", "Description"];
  const rows = products.map((p) => [
    String(p.id),
    p.name,
    p.sku ?? "",
    p.category,
    String(p.price),
    String(p.stock ?? 0),
    p.isActive !== false ? "Active" : "Inactive",
    p.image.startsWith("data:") ? "" : p.image,
    serializeProductDetails({
      summary: p.description,
      brand: p.brand,
      highlights: p.highlights,
      specs: p.specs,
      warranty: p.warranty,
      deliveryInfo: p.deliveryInfo,
    }),
  ]);

  return [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
}

export interface CsvImportParseResult {
  rows: AdminProductInput[];
  errors: string[];
}

function parseCsvMatrix(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && next === "\n") i += 1;
      row.push(cell);
      if (row.some((c) => c.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  row.push(cell);
  if (row.some((c) => c.trim() !== "")) {
    rows.push(row);
  }

  return rows;
}

function normalizeHeaderName(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

export function parseProductsCsv(csvText: string): CsvImportParseResult {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    return {
      rows: [],
      errors: ["CSV must contain a header row and at least one product row."],
    };
  }

  const headers = matrix[0].map(normalizeHeaderName);
  const colIndex = (candidates: string[]): number =>
    headers.findIndex((h) => candidates.includes(h));

  const nameIdx = colIndex(["name", "product_name", "title"]);
  const priceIdx = colIndex(["price_rs", "price", "unit_price"]);
  const stockIdx = colIndex(["stock", "stock_quantity", "qty", "quantity"]);
  const categoryIdx = colIndex(["category", "department"]);
  const skuIdx = colIndex(["sku"]);
  const statusIdx = colIndex(["status", "is_active", "active"]);
  const imageIdx = colIndex(["image_url", "image", "img"]);
  const descIdx = colIndex(["description", "desc"]);

  if (nameIdx === -1 || priceIdx === -1 || categoryIdx === -1) {
    return {
      rows: [],
      errors: ["CSV header must include Name, Price (or Price (Rs.)), and Category columns."],
    };
  }

  const parsedRows: AdminProductInput[] = [];
  const errors: string[] = [];

  for (let i = 1; i < matrix.length; i += 1) {
    const cols = matrix[i];
    const rowNum = i + 1;
    const get = (idx: number): string => (idx >= 0 && idx < cols.length ? cols[idx].trim() : "");

    const name = get(nameIdx);
    const category = get(categoryIdx);
    const rawPrice = get(priceIdx).replace(/^rs\.?\s*/i, "").replace(/,/g, "");
    const price = Number(rawPrice);

    if (!name) {
      errors.push(`Row ${rowNum}: missing product name.`);
      continue;
    }
    if (!category) {
      errors.push(`Row ${rowNum} ("${name}"): missing category.`);
      continue;
    }
    if (!Number.isFinite(price) || price <= 0) {
      errors.push(`Row ${rowNum} ("${name}"): price must be greater than 0.`);
      continue;
    }

    const rawStock = get(stockIdx);
    const stock = rawStock === "" ? 10 : Number(rawStock);
    if (!Number.isFinite(stock) || stock < 0) {
      errors.push(`Row ${rowNum} ("${name}"): stock must be 0 or greater.`);
      continue;
    }

    const rawStatus = get(statusIdx).toLowerCase();
    const is_active =
      rawStatus === ""
        ? true
        : !["inactive", "false", "0", "no"].includes(rawStatus);

    const sku = get(skuIdx) || undefined;
    const image_url = get(imageIdx) || undefined;
    const description = get(descIdx) || undefined;

    parsedRows.push({
      name,
      price,
      stock: Math.floor(stock),
      category,
      sku,
      is_active,
      image_url,
      description,
    });
  }

  return { rows: parsedRows, errors };
}

export {
  type AdminProductInput,
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminProducts,
  updateAdminProduct,
};
