import { create } from "zustand";

const RECENT_KEY = "urbanmarket_recent_viewed_v1";
const MAX_RECENT = 6;

function readRecentIds(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function writeRecentIds(ids: string[]): void {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

interface RecentState {
  recentIds: string[];
  recordView: (id: number | string) => void;
  clearRecent: () => void;
}

export const useRecentStore = create<RecentState>((set, get) => ({
  recentIds: readRecentIds(),

  recordView: (id) => {
    const key = String(id);
    const next = [key, ...get().recentIds.filter((item) => item !== key)].slice(0, MAX_RECENT);
    writeRecentIds(next);
    set({ recentIds: next });
  },

  clearRecent: () => {
    writeRecentIds([]);
    set({ recentIds: [] });
  },
}));
