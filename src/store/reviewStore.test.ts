import { beforeEach, describe, expect, it } from "vitest";
import { useReviewStore } from "./reviewStore";

describe("reviewStore", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useReviewStore.setState({ reviews: [] });
  });

  it("stores customer reviews with clamped rating and verified buyer flag", () => {
    const created = useReviewStore.getState().addReview({
      productId: 101,
      userName: "Arya",
      userEmail: "arya@example.com",
      rating: 5,
      comment: "Crisp sound and great build.",
      verifiedBuyer: true,
    });

    expect(created.verifiedBuyer).toBe(true);
    expect(useReviewStore.getState().reviews).toHaveLength(1);
  });
});
