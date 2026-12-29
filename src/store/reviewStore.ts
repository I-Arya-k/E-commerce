import { create } from "zustand";
import type { ProductReview } from "../types";

const REVIEWS_KEY = "urbanmarket_reviews_v1";

function readReviews(): ProductReview[] {
  try {
    const raw = window.localStorage.getItem(REVIEWS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ProductReview[]) : [];
  } catch {
    return [];
  }
}

function writeReviews(reviews: ProductReview[]): void {
  try {
    window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors.
  }
}

interface ReviewState {
  reviews: ProductReview[];
  addReview: (input: {
    productId: number | string;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
    verifiedBuyer: boolean;
  }) => ProductReview;
}

export const useReviewStore = create<ReviewState>((set, get) => ({
  reviews: readReviews(),

  addReview: ({
    productId,
    userName,
    userEmail,
    rating,
    comment,
    verifiedBuyer,
  }) => {
    const review: ProductReview = {
      id: `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      productId,
      userName: userName.trim() || "Customer",
      userEmail: userEmail.toLowerCase(),
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: comment.trim(),
      verifiedBuyer,
      createdAt: new Date().toISOString(),
    };
    const next = [review, ...get().reviews];
    writeReviews(next);
    set({ reviews: next });
    return review;
  },
}));
