import type { DeliveryLocation } from "../types";

export const HUB_LOCATION = {
  label: "UrbanMarket Kathmandu Hub",
  lat: 27.7172,
  lng: 85.324,
} as const;

export interface MapPresetLocation {
  id: string;
  label: string;
  lat: number;
  lng: number;
  region: "valley" | "nepal";
}

export const MAP_PRESET_LOCATIONS: MapPresetLocation[] = [
  { id: "ktm-center", label: "Kathmandu Center", lat: 27.71, lng: 85.317, region: "valley" },
  { id: "thamel", label: "Thamel", lat: 27.7154, lng: 85.3123, region: "valley" },
  { id: "baneshwor", label: "New Baneshwor", lat: 27.6915, lng: 85.342, region: "valley" },
  { id: "boudha", label: "Boudha", lat: 27.7215, lng: 85.362, region: "valley" },
  { id: "kalanki", label: "Kalanki", lat: 27.6933, lng: 85.2816, region: "valley" },
  { id: "lalitpur", label: "Lalitpur (Patan)", lat: 27.6644, lng: 85.3188, region: "valley" },
  { id: "jhamsikhel", label: "Jhamsikhel", lat: 27.6805, lng: 85.3075, region: "valley" },
  { id: "bhaktapur", label: "Bhaktapur", lat: 27.671, lng: 85.4298, region: "valley" },
  { id: "kirtipur", label: "Kirtipur", lat: 27.6787, lng: 85.2776, region: "valley" },
  { id: "budhanilkantha", label: "Budhanilkantha", lat: 27.775, lng: 85.365, region: "valley" },
  { id: "pokhara", label: "Pokhara", lat: 28.2096, lng: 83.9856, region: "nepal" },
  { id: "chitwan", label: "Bharatpur (Chitwan)", lat: 27.6833, lng: 84.4333, region: "nepal" },
  { id: "butwal", label: "Butwal", lat: 27.7006, lng: 83.4483, region: "nepal" },
  { id: "biratnagar", label: "Biratnagar", lat: 26.4525, lng: 87.2718, region: "nepal" },
  { id: "dharan", label: "Dharan", lat: 26.812, lng: 87.2836, region: "nepal" },
  { id: "hetauda", label: "Hetauda", lat: 27.4291, lng: 85.0297, region: "nepal" },
  { id: "nepalgunj", label: "Nepalgunj", lat: 28.05, lng: 81.6167, region: "nepal" },
];

export function searchLocalNepalLocations(query: string): MapPresetLocation[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return MAP_PRESET_LOCATIONS.filter((loc) =>
    loc.label.toLowerCase().includes(q),
  );
}

export const MAP_BOUNDS = {
  valley: { minLat: 27.62, maxLat: 27.8, minLng: 85.22, maxLng: 85.48 },
  nepal: { minLat: 26.35, maxLat: 29.8, minLng: 80.2, maxLng: 88.1 },
} as const;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusKm * c * 10) / 10;
}

export const INSIDE_RINGROAD_MAX_KM = 4.5;
export const INSIDE_VALLEY_MAX_KM = 16;

export type DeliveryZoneId =
  | "inside_ringroad"
  | "outside_ringroad"
  | "outside_valley";

export interface DeliveryZoneInfo {
  id: DeliveryZoneId;
  label: string;
  tierNote: string;
}

export function getDeliveryZone(distanceKm: number): DeliveryZoneInfo {
  if (!Number.isFinite(distanceKm) || distanceKm <= INSIDE_RINGROAD_MAX_KM) {
    return {
      id: "inside_ringroad",
      label: "Inside Ring Road",
      tierNote: "Standard local rate",
    };
  }
  if (distanceKm <= INSIDE_VALLEY_MAX_KM) {
    return {
      id: "outside_ringroad",
      label: "Outside Ring Road (Valley)",
      tierNote: "Exponential outer-ring rate",
    };
  }
  return {
    id: "outside_valley",
    label: "Outside Valley",
    tierNote: "Exponential inter-city rate",
  };
}

export function calculateShippingFee(distanceKm: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm < 0) return 60;

  // Tier 1: Inside Ring Road (<= 4.5 km from Kathmandu Hub)
  if (distanceKm <= 2.5) return 60;
  if (distanceKm <= INSIDE_RINGROAD_MAX_KM) {
    return Math.round((60 + (distanceKm - 2.5) * 15) / 10) * 10;
  }

  // Tier 2: Outside Ring Road within Kathmandu Valley (4.5 - 16 km)
  // Exponentially scales from Rs. 120 base at 1.22x per extra km
  if (distanceKm <= INSIDE_VALLEY_MAX_KM) {
    const raw = 120 * Math.pow(1.22, distanceKm - INSIDE_RINGROAD_MAX_KM);
    return Math.round(raw / 10) * 10;
  }

  // Tier 3: Outside Kathmandu Valley (> 16 km)
  // Steeper exponential highway/inter-city rate starting at Rs. 1,200
  const raw = 1200 * Math.pow(1.012, distanceKm - INSIDE_VALLEY_MAX_KM);
  return Math.min(25000, Math.round(raw / 10) * 10);
}

export function buildDeliveryLocation(
  lat: number,
  lng: number,
  customLabel?: string,
): DeliveryLocation {
  const distanceKm = calculateDistanceKm(
    HUB_LOCATION.lat,
    HUB_LOCATION.lng,
    lat,
    lng,
  );
  const nearest = MAP_PRESET_LOCATIONS.find(
    (p) => calculateDistanceKm(p.lat, p.lng, lat, lng) <= 2.5,
  );
  const label =
    customLabel?.trim() ||
    (nearest
      ? `Near ${nearest.label}`
      : `Pinned Spot (${lat.toFixed(3)}, ${lng.toFixed(3)})`);

  return {
    label,
    lat: Math.round(lat * 10000) / 10000,
    lng: Math.round(lng * 10000) / 10000,
    distanceKm,
  };
}

export function projectPointToSvg(
  lat: number,
  lng: number,
  mode: "valley" | "nepal",
  width = 360,
  height = 176,
): { x: number; y: number } {
  const bounds = MAP_BOUNDS[mode];
  const clampedLng = Math.min(bounds.maxLng, Math.max(bounds.minLng, lng));
  const clampedLat = Math.min(bounds.maxLat, Math.max(bounds.minLat, lat));
  const x = ((clampedLng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * width;
  const y = ((bounds.maxLat - clampedLat) / (bounds.maxLat - bounds.minLat)) * height;
  return { x, y };
}

export function unprojectSvgToLatLng(
  x: number,
  y: number,
  mode: "valley" | "nepal",
  width = 360,
  height = 176,
): { lat: number; lng: number } {
  const bounds = MAP_BOUNDS[mode];
  const ratioX = Math.min(1, Math.max(0, x / width));
  const ratioY = Math.min(1, Math.max(0, y / height));
  const lng = bounds.minLng + ratioX * (bounds.maxLng - bounds.minLng);
  const lat = bounds.maxLat - ratioY * (bounds.maxLat - bounds.minLat);
  return { lat, lng };
}
