import { describe, expect, it } from "vitest";
import {
  parseProductDescription,
  serializeProductDetails,
  splitSpecLine,
} from "./productDetails";

describe("productDetails", () => {
  it("keeps plain text descriptions untouched when no structured sections exist", () => {
    const parsed = parseProductDescription("Simple everyday coffee maker with glass carafe.");
    expect(parsed).toEqual({
      summary: "Simple everyday coffee maker with glass carafe.",
      highlights: [],
      specs: [],
    });

    const plainSerialized = serializeProductDetails({
      summary: "Simple everyday coffee maker.",
    });
    expect(plainSerialized).toBe("Simple everyday coffee maker.");
  });

  it("serializes and parses CG Digital style brand, highlights, specs, warranty, and delivery", () => {
    const serialized = serializeProductDetails({
      summary: "7.2 Liter digital air fryer for oil-free crisp cooking.",
      brand: "CG",
      highlights: ["9 Cooking Preset Menu", "60 Min Timer Function", "Auto Shut-Off"],
      specs: [
        { label: "Capacity", value: "7.2 Liter" },
        { label: "Power", value: "1650 W" },
        { label: "Color", value: "Matte Brushed Black" },
      ],
      warranty: "1 Year Warranty",
      deliveryInfo: "Free delivery inside Kathmandu Valley",
    });

    const parsed = parseProductDescription(serialized);
    expect(parsed.summary).toBe("7.2 Liter digital air fryer for oil-free crisp cooking.");
    expect(parsed.brand).toBe("CG");
    expect(parsed.highlights).toEqual([
      "9 Cooking Preset Menu",
      "60 Min Timer Function",
      "Auto Shut-Off",
    ]);
    expect(parsed.specs).toEqual([
      "Capacity: 7.2 Liter",
      "Power: 1650 W",
      "Color: Matte Brushed Black",
    ]);
    expect(parsed.warranty).toBe("1 Year Warranty");
    expect(parsed.deliveryInfo).toBe("Free delivery inside Kathmandu Valley");
    expect(splitSpecLine(parsed.specs[0])).toEqual({
      label: "Capacity",
      value: "7.2 Liter",
    });
  });
});
