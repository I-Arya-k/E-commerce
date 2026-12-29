import { beforeEach, describe, expect, it } from "vitest";
import { PRODUCTS } from "../data/products";
import { useWishlistStore } from "./wishlistStore";

const [first, second] = PRODUCTS;

describe("wishlistStore", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useWishlistStore.setState({ items: [], ownerEmail: null });
  });

  it("toggles saved items and merges guest items when signing in", () => {
    const added = useWishlistStore.getState().toggleItem(first);
    expect(added).toBe(true);
    expect(useWishlistStore.getState().items).toHaveLength(1);

    useWishlistStore.getState().syncForUser("user@example.com");
    expect(useWishlistStore.getState().items).toHaveLength(1);
    expect(useWishlistStore.getState().items[0].id).toBe(first.id);

    useWishlistStore.getState().toggleItem(second);
    expect(useWishlistStore.getState().items).toHaveLength(2);

    useWishlistStore.getState().syncForUser(null);
    expect(useWishlistStore.getState().items).toHaveLength(0);

    // Signing back in restores saved items
    useWishlistStore.getState().syncForUser("user@example.com");
    expect(useWishlistStore.getState().items).toHaveLength(2);
  });
});
