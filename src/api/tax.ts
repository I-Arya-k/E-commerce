import type { TaxRate, TaxSettings } from "../types";
import { apiFetch } from "./client";

interface RawTaxSettings {
  tax_enabled?: boolean;
  default_tax_rate_id?: string | null;
  default_tax_rate?: number | string | null;
  price_includes_tax?: boolean;
  updated_at?: string;
}

interface RawTaxRate {
  id: string;
  name: string;
  rate: number | string;
  is_default?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateTaxSettingsInput {
  tax_enabled: boolean;
  default_tax_rate_id?: string | null;
  default_tax_rate: number;
  price_includes_tax: boolean;
}

export interface ApplyGlobalTaxInput {
  tax_enabled: boolean;
  tax_rate_id?: string | null;
  tax_type?: string;
  tax_percentage: number;
  price_includes_tax: boolean;
}

export interface TaxRateInput {
  name: string;
  rate: number;
  is_default?: boolean;
  is_active?: boolean;
}

function unwrapData<T>(payload: unknown): T {
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (obj.data !== undefined) return obj.data as T;
  }
  return payload as T;
}

export function normalizeTaxSettings(raw: RawTaxSettings | null | undefined): TaxSettings {
  const rateNum = Number(raw?.default_tax_rate ?? 0);
  return {
    taxEnabled: Boolean(raw?.tax_enabled),
    defaultTaxRateId: raw?.default_tax_rate_id ?? null,
    defaultTaxRate: Number.isFinite(rateNum) ? rateNum : 0,
    priceIncludesTax: Boolean(raw?.price_includes_tax),
    updatedAt: raw?.updated_at,
  };
}

export function normalizeTaxRate(raw: RawTaxRate): TaxRate {
  const rateNum = Number(raw.rate ?? 0);
  return {
    id: String(raw.id),
    name: String(raw.name ?? "VAT"),
    rate: Number.isFinite(rateNum) ? rateNum : 0,
    isDefault: Boolean(raw.is_default),
    isActive: raw.is_active !== false,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

export async function fetchPublicTaxSettingsApi(): Promise<TaxSettings> {
  const payload = await apiFetch<unknown>("/tax/settings", { method: "GET" });
  return normalizeTaxSettings(unwrapData<RawTaxSettings>(payload));
}

export async function fetchAdminTaxSettingsApi(): Promise<TaxSettings> {
  const payload = await apiFetch<unknown>("/admin/tax/settings", {
    method: "GET",
    auth: true,
  });
  return normalizeTaxSettings(unwrapData<RawTaxSettings>(payload));
}

export async function updateAdminTaxSettingsApi(
  input: UpdateTaxSettingsInput,
): Promise<TaxSettings> {
  const payload = await apiFetch<unknown>("/admin/tax/settings", {
    method: "PUT",
    auth: true,
    body: JSON.stringify(input),
  });
  return normalizeTaxSettings(unwrapData<RawTaxSettings>(payload));
}

export async function applyGlobalTaxApi(
  input: ApplyGlobalTaxInput,
): Promise<{ message?: string }> {
  return apiFetch<{ message?: string }>("/admin/tax/apply-global", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
}

export async function fetchAdminTaxRatesApi(): Promise<TaxRate[]> {
  const payload = await apiFetch<unknown>("/admin/tax/rates", {
    method: "GET",
    auth: true,
  });
  const list = unwrapData<RawTaxRate[]>(payload);
  return Array.isArray(list) ? list.map(normalizeTaxRate) : [];
}

export async function createAdminTaxRateApi(input: TaxRateInput): Promise<TaxRate> {
  const payload = await apiFetch<unknown>("/admin/tax/rates", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return normalizeTaxRate(unwrapData<RawTaxRate>(payload));
}

export async function updateAdminTaxRateApi(
  id: string,
  input: Partial<TaxRateInput>,
): Promise<TaxRate> {
  const payload = await apiFetch<unknown>(`/admin/tax/rates/${encodeURIComponent(id)}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(input),
  });
  return normalizeTaxRate(unwrapData<RawTaxRate>(payload));
}

export async function deleteAdminTaxRateApi(id: string): Promise<void> {
  await apiFetch<void>(`/admin/tax/rates/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
}
