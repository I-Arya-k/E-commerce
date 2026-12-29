import { describe, expect, it } from "vitest";
import {
  HUB_LOCATION,
  INSIDE_RINGROAD_MAX_KM,
  INSIDE_VALLEY_MAX_KM,
  MAP_PRESET_LOCATIONS,
  buildDeliveryLocation,
  calculateDistanceKm,
  calculateShippingFee,
  getDeliveryZone,
  projectPointToSvg,
  unprojectSvgToLatLng,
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

  it("projects and unprojects SVG coordinates cleanly", () => {
    const pt = projectPointToSvg(HUB_LOCATION.lat, HUB_LOCATION.lng, "valley");
    const coords = unprojectSvgToLatLng(pt.x, pt.y, "valley");
    const built = buildDeliveryLocation(coords.lat, coords.lng);

    expect(built.distanceKm).toBeLessThan(1);
    expect(built.label).toContain("Kathmandu");
  });
});
