import { describe, expect, it } from "vitest";
import {
  HUB_LOCATION,
  INSIDE_RINGROAD_MAX_KM,
  INSIDE_VALLEY_MAX_KM,
  MAP_PRESET_LOCATIONS,
  NEPAL_REGIONS,
  buildDeliveryLocation,
  calculateDistanceKm,
  calculateShippingFee,
  findRegionCityAreaByLabel,
  getDeliveryZone,
} from "./shippingDistance";

describe("shippingDistance", () => {
  it("keeps inside-ringroad shipping low and charges exponentially more outside ringroad and outside valley", () => {
    const ktm = MAP_PRESET_LOCATIONS.find((p) => p.id === "ktm-center")!;
    const bhaktapur = MAP_PRESET_LOCATIONS.find((p) => p.id === "bhaktapur")!;
    const pokhara = MAP_PRESET_LOCATIONS.find((p) => p.id === "pokhara")!;

    const nearKm = calculateDistanceKm(
      HUB_LOCATION.lat,
      HUB_LOCATION.lng,
      ktm.lat,
      ktm.lng,
    );
    const outerRingKm = calculateDistanceKm(
      HUB_LOCATION.lat,
      HUB_LOCATION.lng,
      bhaktapur.lat,
      bhaktapur.lng,
    );
    const outsideValleyKm = calculateDistanceKm(
      HUB_LOCATION.lat,
      HUB_LOCATION.lng,
      pokhara.lat,
      pokhara.lng,
    );

    expect(nearKm).toBeLessThanOrEqual(INSIDE_RINGROAD_MAX_KM);
    expect(getDeliveryZone(nearKm).id).toBe("inside_ringroad");
    const nearFee = calculateShippingFee(nearKm);
    expect(nearFee).toBe(60);

    expect(outerRingKm).toBeGreaterThan(INSIDE_RINGROAD_MAX_KM);
    expect(outerRingKm).toBeLessThanOrEqual(INSIDE_VALLEY_MAX_KM);
    expect(getDeliveryZone(outerRingKm).id).toBe("outside_ringroad");
    const outerRingFee = calculateShippingFee(outerRingKm);
    expect(outerRingFee).toBeGreaterThan(nearFee * 4);

    // Exponential acceleration across outer-ringroad km
    expect(calculateShippingFee(15) - calculateShippingFee(12)).toBeGreaterThan(
      calculateShippingFee(9) - calculateShippingFee(6),
    );

    expect(outsideValleyKm).toBeGreaterThan(INSIDE_VALLEY_MAX_KM);
    expect(getDeliveryZone(outsideValleyKm).id).toBe("outside_valley");
    const outsideValleyFee = calculateShippingFee(outsideValleyKm);
    expect(outsideValleyFee).toBeGreaterThan(outerRingFee * 5);
  });

  it("resolves structured Nepal region, city, and area presets cleanly", () => {
    expect(NEPAL_REGIONS.length).toBeGreaterThanOrEqual(7);
    const match = findRegionCityAreaByLabel("Pokhara");
    expect(match).not.toBeNull();
    expect(match?.region).toBe("Gandaki Province");
    expect(match?.city).toBe("Pokhara");

    const built = buildDeliveryLocation(match!.area.lat, match!.area.lng, match!.area.name);
    expect(built.distanceKm).toBeGreaterThan(100);
    expect(built.label).toContain("Baidam");
  });
});
