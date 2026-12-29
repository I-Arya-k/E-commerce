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

export interface NepalAreaOption {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface NepalCityOption {
  id: string;
  name: string;
  areas: NepalAreaOption[];
}

export interface NepalRegionOption {
  id: string;
  name: string;
  cities: NepalCityOption[];
}

export const NEPAL_REGIONS: NepalRegionOption[] = [
  {
    id: "bagmati",
    name: "Bagmati Province",
    cities: [
      {
        id: "kathmandu",
        name: "Kathmandu",
        areas: [
          { id: "ktm-center", name: "Kathmandu Center (New Road)", lat: 27.71, lng: 85.317 },
          { id: "thamel", name: "Thamel", lat: 27.7154, lng: 85.3123 },
          { id: "baneshwor", name: "New Baneshwor", lat: 27.6915, lng: 85.342 },
          { id: "boudha", name: "Boudha", lat: 27.7215, lng: 85.362 },
          { id: "lazimpat", name: "Lazimpat", lat: 27.7239, lng: 85.321 },
          { id: "maharajgunj", name: "Maharajgunj", lat: 27.7361, lng: 85.3316 },
          { id: "kalanki", name: "Kalanki", lat: 27.6933, lng: 85.2816 },
          { id: "kirtipur", name: "Kirtipur", lat: 27.6787, lng: 85.2776 },
          { id: "budhanilkantha", name: "Budhanilkantha", lat: 27.775, lng: 85.365 },
        ],
      },
      {
        id: "lalitpur",
        name: "Lalitpur",
        areas: [
          { id: "lalitpur-patan", name: "Lalitpur (Patan)", lat: 27.6644, lng: 85.3188 },
          { id: "jhamsikhel", name: "Jhamsikhel", lat: 27.6805, lng: 85.3075 },
          { id: "kupondole", name: "Kupondole", lat: 27.6869, lng: 85.3168 },
          { id: "satdobato", name: "Satdobato", lat: 27.6552, lng: 85.3227 },
          { id: "imadol", name: "Imadol", lat: 27.6615, lng: 85.3484 },
        ],
      },
      {
        id: "bhaktapur",
        name: "Bhaktapur",
        areas: [
          { id: "bhaktapur-durbar", name: "Bhaktapur Durbar Area", lat: 27.671, lng: 85.4298 },
          { id: "thimi", name: "Madhyapur Thimi", lat: 27.6812, lng: 85.3887 },
          { id: "suryabinayak", name: "Suryabinayak", lat: 27.6649, lng: 85.4285 },
        ],
      },
      {
        id: "chitwan",
        name: "Chitwan",
        areas: [
          { id: "bharatpur", name: "Bharatpur", lat: 27.6833, lng: 84.4333 },
          { id: "narayangarh", name: "Narayangarh", lat: 27.7042, lng: 84.426 },
          { id: "ratnanagar", name: "Ratnanagar (Sauraha)", lat: 27.6242, lng: 84.513 },
        ],
      },
      {
        id: "makwanpur",
        name: "Makwanpur",
        areas: [{ id: "hetauda", name: "Hetauda", lat: 27.4291, lng: 85.0297 }],
      },
    ],
  },
  {
    id: "gandaki",
    name: "Gandaki Province",
    cities: [
      {
        id: "pokhara",
        name: "Pokhara",
        areas: [
          { id: "pokhara-lakeside", name: "Lakeside (Baidam)", lat: 28.2096, lng: 83.9597 },
          { id: "pokhara-prithvi", name: "Prithvi Chowk", lat: 28.2096, lng: 83.9856 },
          { id: "pokhara-mahendrapul", name: "Mahendrapul", lat: 28.221, lng: 83.989 },
        ],
      },
      {
        id: "tanahun",
        name: "Tanahun",
        areas: [{ id: "damauli", name: "Damauli", lat: 27.9736, lng: 84.2654 }],
      },
    ],
  },
  {
    id: "koshi",
    name: "Koshi Province",
    cities: [
      {
        id: "biratnagar",
        name: "Biratnagar",
        areas: [
          { id: "biratnagar-traffic", name: "Traffic Chowk", lat: 26.4525, lng: 87.2718 },
          { id: "biratnagar-bargachhi", name: "Bargachhi", lat: 26.471, lng: 87.278 },
        ],
      },
      {
        id: "sunsari",
        name: "Sunsari",
        areas: [
          { id: "dharan", name: "Dharan", lat: 26.812, lng: 87.2836 },
          { id: "itahari", name: "Itahari", lat: 26.6632, lng: 87.2747 },
        ],
      },
      {
        id: "jhapa",
        name: "Jhapa",
        areas: [
          { id: "birtamode", name: "Birtamode", lat: 26.6438, lng: 87.9899 },
          { id: "damak", name: "Damak", lat: 26.6606, lng: 87.6948 },
        ],
      },
    ],
  },
  {
    id: "lumbini",
    name: "Lumbini Province",
    cities: [
      {
        id: "rupandehi",
        name: "Rupandehi",
        areas: [
          { id: "butwal", name: "Butwal", lat: 27.7006, lng: 83.4483 },
          { id: "bhairahawa", name: "Bhairahawa", lat: 27.5065, lng: 83.4508 },
        ],
      },
      {
        id: "banke",
        name: "Banke",
        areas: [
          { id: "nepalgunj", name: "Nepalgunj", lat: 28.05, lng: 81.6167 },
          { id: "kohalpur", name: "Kohalpur", lat: 28.198, lng: 81.693 },
        ],
      },
    ],
  },
  {
    id: "madhesh",
    name: "Madhesh Province",
    cities: [
      {
        id: "parsa",
        name: "Parsa",
        areas: [{ id: "birgunj", name: "Birgunj", lat: 27.0104, lng: 84.877 }],
      },
      {
        id: "dhanusha",
        name: "Dhanusha",
        areas: [{ id: "janakpur", name: "Janakpur", lat: 26.7288, lng: 85.926 }],
      },
    ],
  },
  {
    id: "karnali",
    name: "Karnali Province",
    cities: [
      {
        id: "surkhet",
        name: "Surkhet",
        areas: [{ id: "birendranagar", name: "Birendranagar", lat: 28.6, lng: 81.6333 }],
      },
    ],
  },
  {
    id: "sudurpashchim",
    name: "Sudurpashchim Province",
    cities: [
      {
        id: "kailali",
        name: "Kailali",
        areas: [{ id: "dhangadhi", name: "Dhangadhi", lat: 28.685, lng: 80.621 }],
      },
    ],
  },
];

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

export function findRegionCityAreaByLabel(
  label?: string,
): { region: string; city: string; area: NepalAreaOption } | null {
  if (!label) return null;
  const clean = label.trim().toLowerCase();
  if (!clean) return null;

  for (const region of NEPAL_REGIONS) {
    for (const city of region.cities) {
      for (const area of city.areas) {
        if (
          clean === area.name.toLowerCase() ||
          area.name.toLowerCase().includes(clean) ||
          clean.includes(area.name.toLowerCase()) ||
          clean === city.name.toLowerCase()
        ) {
          return { region: region.name, city: city.name, area };
        }
      }
    }
  }
  return null;
}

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
  if (distanceKm <= INSIDE_VALLEY_MAX_KM) {
    const raw = 120 * Math.pow(1.22, distanceKm - INSIDE_RINGROAD_MAX_KM);
    return Math.round(raw / 10) * 10;
  }

  // Tier 3: Outside Kathmandu Valley (> 16 km)
  const raw = 1200 * Math.pow(1.012, distanceKm - INSIDE_VALLEY_MAX_KM);
  return Math.min(25000, Math.round(raw / 10) * 10);
}

export function buildDeliveryLocation(
  lat: number,
  lng: number,
  customLabel?: string,
  extra?: Partial<Omit<DeliveryLocation, "label" | "lat" | "lng" | "distanceKm">>,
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
      : `Area (${lat.toFixed(3)}, ${lng.toFixed(3)})`);

  return {
    label,
    lat: Math.round(lat * 10000) / 10000,
    lng: Math.round(lng * 10000) / 10000,
    distanceKm,
    ...extra,
  };
}
