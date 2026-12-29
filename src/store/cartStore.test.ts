import { beforeEach, describe, expect, it } from "vitest";
import { PRODUCTS } from "../data/products";
import { selectCount, selectTotal, useCartStore } from "./cartStore";

const [a, b] = PRODUCTS;

describe("cartStore", () => {
  beforeEach(() => useCartStore.setState({ items: [] }));

  it("adds a new product with quantity 1", () => {
    useCartStore.getState().addItem(a);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it("increments quantity instead of duplicating a product", () => {
    useCartStore.getState().addItem(a);
    useCartStore.getState().addItem(a);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
  });

  it("removes an item when quantity drops to zero", () => {
    useCartStore.getState().addItem(a);
    useCartStore.getState().decrease(a.id);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("removes an item directly", () => {
    useCartStore.getState().addItem(a);
    useCartStore.getState().addItem(b);
    useCartStore.getState().removeItem(a.id);
    expect(useCartStore.getState().items.map((i) => i.id)).toEqual([b.id]);
  });

  it("computes count and total", () => {
    useCartStore.getState().addItem(a);
    useCartStore.getState().addItem(a);
    useCartStore.getState().addItem(b);
    expect(selectCount(useCartStore.getState())).toBe(3);
    expect(selectTotal(useCartStore.getState())).toBeCloseTo(a.price * 2 + b.price);
  });

  it("caps cart quantities at available product stock", () => {
    const limited = { ...a, stock: 3 };
    useCartStore.getState().addItem(limited, 10);
    expect(useCartStore.getState().items[0].quantity).toBe(3);

    useCartStore.getState().increase(limited.id);
    expect(useCartStore.getState().items[0].quantity).toBe(3);

    const outOfStock = { ...b, stock: 0 };
    useCartStore.getState().addItem(outOfStock, 1);
    expect(useCartStore.getState().items.find((i) => i.id === b.id)).toBeUndefined();
  });

  it("clamps and removes cart items when catalog stock decreases", () => {
    const limited = { ...a, stock: 5 };
    useCartStore.getState().addItem(limited, 5);
    useCartStore.getState().syncStockFromCatalog([{ ...limited, stock: 2 }]);
    expect(useCartStore.getState().items[0].quantity).toBe(2);

    useCartStore.getState().syncStockFromCatalog([{ ...limited, stock: 0 }]);
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
