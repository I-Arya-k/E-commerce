import { beforeEach, describe, expect, it } from "vitest";
import { usePromoStore } from "./promoStore";

describe("promoStore", () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePromoStore.getState().resetPromos();
  });

  it("validates percent and fixed promo codes against minimum subtotal", () => {
    const tooLow = usePromoStore.getState().validatePromo("URBAN10", 500);
    expect(tooLow.ok).toBe(false);
    expect(tooLow.error).toMatch(/minimum order/i);

    const valid = usePromoStore.getState().validatePromo("urban10", 4000);
    expect(valid.ok).toBe(true);
    expect(valid.discount).toBe(400);
  });

  it("allows admin creation, pausing, and deletion of promo codes", () => {
    const created = usePromoStore.getState().createPromo({
      code: "FESTIVAL20",
      discountType: "percent",
      value: 20,
      minSubtotal: 1000,
      description: "20% off",
      isActive: true,
    });
    expect(created.ok).toBe(true);

    expect(usePromoStore.getState().validatePromo("FESTIVAL20", 2000).discount).toBe(400);

    usePromoStore.getState().togglePromo("FESTIVAL20");
    expect(usePromoStore.getState().validatePromo("FESTIVAL20", 2000).ok).toBe(false);

    usePromoStore.getState().deletePromo("FESTIVAL20");
    expect(
      usePromoStore.getState().promos.some((p) => p.code === "FESTIVAL20"),
    ).toBe(false);
  });
});
