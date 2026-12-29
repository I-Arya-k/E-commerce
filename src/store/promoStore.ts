import { create } from "zustand";
import type { PromoCode } from "../types";

const PROMOS_KEY = "urbanmarket_promos_v1";

export const DEFAULT_PROMOS: PromoCode[] = [
  {
    code: "URBAN10",
    discountType: "percent",
    value: 10,
    minSubtotal: 2000,
    description: "10% off orders Rs. 2,000+",
    isActive: true,
  },
  {
    code: "WELCOME250",
    discountType: "fixed",
    value: 250,
    minSubtotal: 1500,
    description: "Rs. 250 off orders Rs. 1,500+",
    isActive: true,
  },
  {
    code: "AUDIO500",
    discountType: "fixed",
    value: 500,
    minSubtotal: 8000,
    description: "Rs. 500 off orders Rs. 8,000+",
    isActive: true,
  },
];

function readPromos(): PromoCode[] {
  try {
    const raw = window.localStorage.getItem(PROMOS_KEY);
    if (!raw) return DEFAULT_PROMOS;
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) && parsed.length > 0
      ? (parsed as PromoCode[])
      : DEFAULT_PROMOS;
  } catch {
    return DEFAULT_PROMOS;
  }
}

function writePromos(promos: PromoCode[]): void {
  try {
    window.localStorage.setItem(PROMOS_KEY, JSON.stringify(promos));
  } catch {
    // Ignore storage quota errors.
  }
}

export interface PromoValidationResult {
  ok: boolean;
  error?: string;
  promo?: PromoCode;
  discount: number;
}

export function calculatePromoDiscount(promo: PromoCode, subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (promo.discountType === "percent") {
    return Math.min(subtotal, Math.round((subtotal * promo.value) / 100));
  }
  return Math.min(subtotal, Math.round(promo.value));
}

interface PromoState {
  promos: PromoCode[];
  collectedCode: string | null;
  collectPromo: (code: string | null) => void;
  refreshPromos: () => void;
  validatePromo: (rawCode: string, subtotal: number) => PromoValidationResult;
  createPromo: (input: PromoCode) => { ok: boolean; error?: string };
  togglePromo: (code: string) => void;
  deletePromo: (code: string) => void;
  resetPromos: () => void;
}

export const usePromoStore = create<PromoState>((set, get) => ({
  promos: readPromos(),
  collectedCode: null,

  collectPromo: (code) =>
    set({ collectedCode: code ? code.trim().toUpperCase() : null }),

  refreshPromos: () => set({ promos: readPromos() }),

  validatePromo: (rawCode, subtotal) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, error: "Enter a promo code.", discount: 0 };
    }
    const found = get().promos.find((p) => p.code.toUpperCase() === normalized);
    if (!found || !found.isActive) {
      return { ok: false, error: "Promo code is invalid or expired.", discount: 0 };
    }
    if (subtotal < found.minSubtotal) {
      return {
        ok: false,
        error: `Minimum order of Rs. ${found.minSubtotal.toLocaleString("en-IN")} required for ${found.code}.`,
        discount: 0,
      };
    }
    return {
      ok: true,
      promo: found,
      discount: calculatePromoDiscount(found, subtotal),
    };
  },

  createPromo: (input) => {
    const cleanCode = input.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (cleanCode.length < 3) {
      return { ok: false, error: "Code must be at least 3 alphanumeric characters." };
    }
    if (!Number.isFinite(input.value) || input.value <= 0) {
      return { ok: false, error: "Discount value must be greater than 0." };
    }
    if (input.discountType === "percent" && input.value > 90) {
      return { ok: false, error: "Percentage discount cannot exceed 90%." };
    }
    const existing = get().promos;
    if (existing.some((p) => p.code.toUpperCase() === cleanCode)) {
      return { ok: false, error: `Promo code "${cleanCode}" already exists.` };
    }
    const nextPromo: PromoCode = {
      ...input,
      code: cleanCode,
      minSubtotal: Math.max(0, Math.round(input.minSubtotal)),
      value: Math.round(input.value),
      description:
        input.description.trim() ||
        (input.discountType === "percent"
          ? `${Math.round(input.value)}% off`
          : `Rs. ${Math.round(input.value)} off`),
    };
    const next = [nextPromo, ...existing];
    writePromos(next);
    set({ promos: next });
    return { ok: true };
  },

  togglePromo: (code) => {
    const next = get().promos.map((p) =>
      p.code === code ? { ...p, isActive: !p.isActive } : p,
    );
    writePromos(next);
    set({ promos: next });
  },

  deletePromo: (code) => {
    const next = get().promos.filter((p) => p.code !== code);
    writePromos(next);
    set({ promos: next });
  },

  resetPromos: () => {
    writePromos(DEFAULT_PROMOS);
    set({ promos: DEFAULT_PROMOS });
  },
}));
