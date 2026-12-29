import { create } from "zustand";
import type { HeroSlide } from "../types";

const HERO_SLIDES_KEY = "urbanmarket_hero_slides_v1";

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "audio-sale",
    discountBadge: "Save up to 25%",
    titleLine1: "Upgrade your sound.",
    titleLine2: "Save 25% today.",
    description:
      "Wireless Headphones now Rs. 7,999 (was Rs. 10,500) and Studio Monitor Speakers Rs. 19,999 (was Rs. 23,500). Crafted for quiet focus.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Black over-ear wireless studio headphones",
    primaryLabel: "Shop Audio Deals",
    categoryFilter: "Electronics",
    secondaryLabel: "Inspect Headphones",
    secondaryAction: "product",
    featuredProductId: 1,
    featuredProductName: "Wireless Headphones",
  },
  {
    id: "workspace-shipping",
    discountBadge: "Free Shipping Rs. 10,000+",
    titleLine1: "Build a calmer desk.",
    titleLine2: "Ships free over Rs. 10,000.",
    description:
      "Pair our tactile 65% Mechanical Keyboard with the Merino Desk Mat and enjoy complimentary express delivery.",
    image:
      "https://images.unsplash.com/photo-1787112824762-8554bbcc9847?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Minimalist desk workspace setup with keyboard and mat",
    primaryLabel: "Shop Workspace",
    categoryFilter: "Workspace",
    secondaryLabel: "View Cart",
    secondaryAction: "cart",
  },
  {
    id: "home-lighting",
    discountBadge: "23% Off Desk Lamp",
    titleLine1: "Warm studio light.",
    titleLine2: "Designed to last.",
    description:
      "Articulated LED Desk Lamp now Rs. 3,299 (was Rs. 4,299) plus double-wall insulated Steel Water Bottles for everyday hydration.",
    image:
      "https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Minimal black LED desk lamp on wooden desk",
    primaryLabel: "Shop Home Deals",
    categoryFilter: "Home",
    secondaryLabel: "Browse All Objects",
    secondaryAction: "all",
  },
];

function readSlides(): HeroSlide[] {
  try {
    const raw = window.localStorage.getItem(HERO_SLIDES_KEY);
    if (!raw) return DEFAULT_HERO_SLIDES;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as HeroSlide[];
    }
    return DEFAULT_HERO_SLIDES;
  } catch {
    return DEFAULT_HERO_SLIDES;
  }
}

function writeSlides(slides: HeroSlide[]): void {
  try {
    window.localStorage.setItem(HERO_SLIDES_KEY, JSON.stringify(slides));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

interface HeroState {
  slides: HeroSlide[];
  addSlide: (slide: Omit<HeroSlide, "id">) => HeroSlide;
  updateSlide: (id: string, patch: Partial<HeroSlide>) => void;
  deleteSlide: (id: string) => void;
  moveSlide: (id: string, direction: "up" | "down") => void;
  resetSlides: () => void;
}

export const useHeroStore = create<HeroState>((set, get) => ({
  slides: readSlides(),

  addSlide: (input) => {
    const newSlide: HeroSlide = {
      ...input,
      id: `slide-${Date.now()}`,
    };
    const next = [...get().slides, newSlide];
    writeSlides(next);
    set({ slides: next });
    return newSlide;
  },

  updateSlide: (id, patch) => {
    const next = get().slides.map((s) => (s.id === id ? { ...s, ...patch } : s));
    writeSlides(next);
    set({ slides: next });
  },

  deleteSlide: (id) => {
    const current = get().slides;
    if (current.length <= 1) return;
    const next = current.filter((s) => s.id !== id);
    writeSlides(next);
    set({ slides: next });
  },

  moveSlide: (id, direction) => {
    const current = [...get().slides];
    const index = current.findIndex((s) => s.id === id);
    if (index === -1) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= current.length) return;
    const [moved] = current.splice(index, 1);
    current.splice(targetIndex, 0, moved);
    writeSlides(current);
    set({ slides: current });
  },

  resetSlides: () => {
    writeSlides(DEFAULT_HERO_SLIDES);
    set({ slides: DEFAULT_HERO_SLIDES });
  },
}));
