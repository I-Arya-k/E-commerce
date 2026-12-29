import { create } from "zustand";
import type { Product } from "../types";

interface CompareState {
  compareIds: string[];
  modalOpen: boolean;
  toggleCompare: (product: Product) => { added: boolean; limitReached: boolean };
  removeCompare: (id: number | string) => void;
  clearCompare: () => void;
  openModal: () => void;
  closeModal: () => void;
}

export const MAX_COMPARE_ITEMS = 3;

export const useCompareStore = create<CompareState>((set, get) => ({
  compareIds: [],
  modalOpen: false,

  toggleCompare: (product) => {
    const key = String(product.id);
    const current = get().compareIds;
    if (current.includes(key)) {
      const next = current.filter((id) => id !== key);
      set({ compareIds: next, modalOpen: next.length < 2 ? false : get().modalOpen });
      return { added: false, limitReached: false };
    }
    if (current.length >= MAX_COMPARE_ITEMS) {
      return { added: false, limitReached: true };
    }
    set({ compareIds: [...current, key] });
    return { added: true, limitReached: false };
  },

  removeCompare: (id) => {
    const key = String(id);
    const next = get().compareIds.filter((item) => item !== key);
    set({ compareIds: next, modalOpen: next.length < 2 ? false : get().modalOpen });
  },

  clearCompare: () => set({ compareIds: [], modalOpen: false }),

  openModal: () => set({ modalOpen: true }),

  closeModal: () => set({ modalOpen: false }),
}));
