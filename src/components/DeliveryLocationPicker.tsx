import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import type { DeliveryLocation, SavedAddress } from "../types";
import {
  HUB_LOCATION,
  INSIDE_RINGROAD_MAX_KM,
  INSIDE_VALLEY_MAX_KM,
  MAP_PRESET_LOCATIONS,
  buildDeliveryLocation,
  calculateShippingFee,
  getDeliveryZone,
  searchLocalNepalLocations,
} from "../utils/shippingDistance";
import { MapPinIcon } from "./Icons";

const SAVED_PINS_PREFIX = "urbanmarket_saved_pins_v1:";

function savedPinsKey(email: string | null): string {
  return email
    ? `${SAVED_PINS_PREFIX}${email.toLowerCase()}`
    : `${SAVED_PINS_PREFIX}guest`;
}

function readSavedPins(email: string | null): SavedAddress[] {
  try {
    const raw = window.localStorage.getItem(savedPinsKey(email));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as SavedAddress[]) : [];
  } catch {
    return [];
  }
}

function writeSavedPins(email: string | null, pins: SavedAddress[]): void {
  try {
    window.localStorage.setItem(savedPinsKey(email), JSON.stringify(pins));
  } catch {
    // Ignore storage quota errors.
  }
}

function createPinIcon(color: string, label?: string): L.DivIcon {
  const pill = label
    ? `<span style="margin-left:4px;background:#fff;color:${color};font-size:10px;font-weight:700;padding:1px 5px;border-radius:999px;border:1px solid ${color};box-shadow:0 1px 3px rgba(0,0,0,0.18);white-space:nowrap;">${label}</span>`
    : "";
  return L.divIcon({
    className: "",
    iconSize: [24, 24],
    iconAnchor: [10, 10],
    html: `<div style="display:flex;align-items:center;"><span style="display:inline-block;width:16px;height:16px;border-radius:999px;background:${color};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></span>${pill}</div>`,
  });
}

interface DeliveryLocationPickerProps {
  value: DeliveryLocation | null;
  onChange: (location: DeliveryLocation) => void;
}

export function DeliveryLocationPicker({
  value,
  onChange,
}: DeliveryLocationPickerProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const userEmail = currentUser?.email ?? null;

  const [mapMode, setMapMode] = useState<"valley" | "nepal">("valley");
  const [expanded, setExpanded] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [areaSearch, setAreaSearch] = useState("");
  const [searchingOsm, setSearchingOsm] = useState(false);
  const [savedPins, setSavedPins] = useState<SavedAddress[]>(() =>
    readSavedPins(userEmail),
  );
  const [pinTag, setPinTag] = useState("Home");

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinMarkerRef = useRef<L.Marker | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const onChangeRef = useRef(onChange);
  const reverseReqIdRef = useRef(0);

  onChangeRef.current = onChange;

  useEffect(() => {
    setSavedPins(readSavedPins(userEmail));
  }, [userEmail]);

  const applyCoordinateSelection = (
    lat: number,
    lng: number,
    explicitLabel?: string,
  ) => {
    setGeoStatus(null);
    const immediate = buildDeliveryLocation(lat, lng, explicitLabel);
    onChangeRef.current(immediate);

    if (explicitLabel) return;

    const reqId = ++reverseReqIdRef.current;
    void fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&zoom=16&lat=${encodeURIComponent(
        lat,
      )}&lon=${encodeURIComponent(lng)}`,
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { name?: string; display_name?: string; address?: Record<string, string> } | null) => {
        if (!data || reqId !== reverseReqIdRef.current) return;
        const addr = data.address ?? {};
        const place =
          data.name ||
          addr.suburb ||
          addr.neighbourhood ||
          addr.road ||
          addr.city ||
          addr.town ||
          addr.municipality ||
          data.display_name?.split(",")[0];
        if (place && place.trim()) {
          onChangeRef.current(buildDeliveryLocation(lat, lng, place.trim()));
        }
      })
      .catch(() => {
        // Offline or rate-limited; keep coordinate/nearest label already emitted.
      });
  };

  // Mount interactive Leaflet + OpenStreetMap map
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;
    if (/jsdom/i.test(navigator.userAgent)) return;

    try {
      const map = L.map(container, {
        center: [HUB_LOCATION.lat, HUB_LOCATION.lng],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);

      L.circle([HUB_LOCATION.lat, HUB_LOCATION.lng], {
        radius: INSIDE_RINGROAD_MAX_KM * 1000,
        color: "#0072bc",
        weight: 1.5,
        dashArray: "4 4",
        fillColor: "#0072bc",
        fillOpacity: 0.04,
        interactive: false,
      }).addTo(map);

      L.circle([HUB_LOCATION.lat, HUB_LOCATION.lng], {
        radius: INSIDE_VALLEY_MAX_KM * 1000,
        color: "#d97706",
        weight: 1.5,
        dashArray: "6 6",
        fillColor: "#f59e0b",
        fillOpacity: 0.02,
        interactive: false,
      }).addTo(map);

      L.marker([HUB_LOCATION.lat, HUB_LOCATION.lng], {
        icon: createPinIcon("#0072bc", "Hub"),
        keyboard: false,
      })
        .bindPopup("UrbanMarket Kathmandu Hub")
        .addTo(map);

      map.on("click", (ev: L.LeafletMouseEvent) => {
        applyCoordinateSelection(ev.latlng.lat, ev.latlng.lng);
      });

      mapRef.current = map;

      return () => {
        map.remove();
        mapRef.current = null;
        pinMarkerRef.current = null;
        routeLineRef.current = null;
      };
    } catch {
      // Fallback safely if map rendering fails in restricted environments
    }
  }, []);

  // Re-center / zoom when switching Valley vs All Nepal
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (mapMode === "valley") {
      map.setView([HUB_LOCATION.lat, HUB_LOCATION.lng], 12, { animate: true });
    } else {
      map.setView([28.1, 84.3], 7, { animate: true });
    }
  }, [mapMode]);

  // Recalculate Leaflet container dimensions when expanded/collapsed
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => map.invalidateSize(), 120);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  // Sync customer pin marker + route line on map whenever `value` changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!value) {
      if (pinMarkerRef.current) {
        pinMarkerRef.current.remove();
        pinMarkerRef.current = null;
      }
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
      return;
    }

    const pos: L.LatLngExpression = [value.lat, value.lng];

    if (pinMarkerRef.current) {
      pinMarkerRef.current.setLatLng(pos);
    } else {
      const marker = L.marker(pos, {
        icon: createPinIcon("#e11d48", "Drop"),
        draggable: true,
      }).addTo(map);
      marker.on("dragend", () => {
        const nextPos = marker.getLatLng();
        applyCoordinateSelection(nextPos.lat, nextPos.lng);
      });
      pinMarkerRef.current = marker;
    }

    const routeCoords: L.LatLngExpression[] = [
      [HUB_LOCATION.lat, HUB_LOCATION.lng],
      pos,
    ];
    if (routeLineRef.current) {
      routeLineRef.current.setLatLngs(routeCoords);
    } else {
      routeLineRef.current = L.polyline(routeCoords, {
        color: "#0072bc",
        weight: 2.5,
        dashArray: "6 6",
        opacity: 0.85,
      }).addTo(map);
    }

    map.panTo(pos, { animate: true });
  }, [value]);

  const presetsForMode = MAP_PRESET_LOCATIONS.filter(
    (p) => p.region === mapMode,
  );
  const searchMatches = searchLocalNepalLocations(areaSearch);
  const fee = value ? calculateShippingFee(value.distanceKm) : null;
  const zone = value ? getDeliveryZone(value.distanceKm) : null;

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGeoStatus("GPS is unavailable in this browser. Tap the map instead.");
      return;
    }
    setGeoStatus("Detecting location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoStatus(null);
        const loc = buildDeliveryLocation(
          pos.coords.latitude,
          pos.coords.longitude,
          "Current GPS Location",
        );
        onChange(loc);
        mapRef.current?.setView([loc.lat, loc.lng], 15, { animate: true });
      },
      () => {
        setGeoStatus("Could not access GPS. Tap the map or pick an area.");
      },
      { timeout: 6000 },
    );
  };

  const handleOsmLookup = async () => {
    const q = areaSearch.trim();
    if (!q) return;

    const localFirst = searchLocalNepalLocations(q);
    if (localFirst.length > 0 && localFirst[0].label.toLowerCase() === q.toLowerCase()) {
      const match = localFirst[0];
      setMapMode(match.region);
      onChange(buildDeliveryLocation(match.lat, match.lng, match.label));
      mapRef.current?.setView([match.lat, match.lng], 14, { animate: true });
      setAreaSearch("");
      setGeoStatus(null);
      return;
    }

    setSearchingOsm(true);
    setGeoStatus("Searching OpenStreetMap Nepal...");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?countrycodes=np&format=json&limit=1&q=${encodeURIComponent(
          q,
        )}`,
      );
      if (!res.ok) throw new Error("Lookup unavailable");
      const list = (await res.json()) as Array<{
        lat: string;
        lon: string;
        display_name: string;
      }>;
      if (list.length === 0) {
        if (localFirst.length > 0) {
          const match = localFirst[0];
          setMapMode(match.region);
          onChange(buildDeliveryLocation(match.lat, match.lng, match.label));
          mapRef.current?.setView([match.lat, match.lng], 14, { animate: true });
          setAreaSearch("");
          setGeoStatus(null);
        } else {
          setGeoStatus(`No match for "${q}" in Nepal. Click directly on the map.`);
        }
      } else {
        const hit = list[0];
        const lat = Number(hit.lat);
        const lng = Number(hit.lon);
        const shortName = hit.display_name.split(",")[0]?.trim() || q;
        const inValley =
          lat >= 27.62 && lat <= 27.8 && lng >= 85.22 && lng <= 85.48;
        setMapMode(inValley ? "valley" : "nepal");
        onChange(buildDeliveryLocation(lat, lng, shortName));
        mapRef.current?.setView([lat, lng], 15, { animate: true });
        setAreaSearch("");
        setGeoStatus(null);
      }
    } catch {
      if (localFirst.length > 0) {
        const match = localFirst[0];
        setMapMode(match.region);
        onChange(buildDeliveryLocation(match.lat, match.lng, match.label));
        setAreaSearch("");
        setGeoStatus(null);
      } else {
        setGeoStatus("Street lookup unavailable offline. Click the map or pick an area.");
      }
    } finally {
      setSearchingOsm(false);
    }
  };

  const handleSaveCurrentPin = () => {
    if (!value) return;
    const tag = pinTag.trim() || "Saved Pin";
    const next: SavedAddress[] = [
      { id: `${tag.toLowerCase()}-${Date.now()}`, tag, location: value },
      ...savedPins.filter((p) => p.tag.toLowerCase() !== tag.toLowerCase()),
    ].slice(0, 4);
    writeSavedPins(userEmail, next);
    setSavedPins(next);
    setGeoStatus(`Saved "${tag}" pin for future orders.`);
  };

  return (
    <div className="rounded-xl border border-[#d5dfea] bg-[#f9fbfd] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1 text-xs font-bold text-[#12233a]">
            <MapPinIcon className="h-3.5 w-3.5 text-[#0072bc]" />
            <span>Point Delivery Location</span>
          </p>
          <p className="text-[11px] text-[#5b6b80]">
            Tap or drag the pin on the street map, or search any road/area.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-full border border-[#c9d8e8] bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setMapMode("valley")}
              className={`rounded-full px-2.5 py-0.5 transition ${
                mapMode === "valley"
                  ? "bg-[#0072bc] text-white"
                  : "text-[#5b6b80] hover:text-[#12233a]"
              }`}
            >
              Valley
            </button>
            <button
              type="button"
              onClick={() => setMapMode("nepal")}
              className={`rounded-full px-2.5 py-0.5 transition ${
                mapMode === "nepal"
                  ? "bg-[#0072bc] text-white"
                  : "text-[#5b6b80] hover:text-[#12233a]"
              }`}
            >
              All Nepal
            </button>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="rounded-full border border-[#c9d8e8] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#33465f] hover:border-[#0072bc]"
          >
            {expanded ? "Compact" : "Expand"}
          </button>
        </div>
      </div>

      {/* Area / Street Search */}
      <div className="mt-2.5 flex gap-1.5">
        <label htmlFor="delivery-area-search" className="sr-only">
          Search street or area in Nepal
        </label>
        <input
          id="delivery-area-search"
          type="text"
          value={areaSearch}
          onChange={(e) => setAreaSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleOsmLookup();
            }
          }}
          placeholder="Search street or city (e.g. Lazimpat, Patan, Lakeside)..."
          className="min-w-0 flex-1 rounded-lg border border-[#c9d8e8] bg-white px-2.5 py-1.5 text-xs text-[#12233a] focus:border-[#0072bc] focus:outline-none"
        />
        <button
          type="button"
          disabled={searchingOsm || !areaSearch.trim()}
          onClick={() => void handleOsmLookup()}
          className="rounded-lg bg-[#12233a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0072bc] disabled:opacity-50"
        >
          {searchingOsm ? "..." : "Find"}
        </button>
      </div>

      {searchMatches.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {searchMatches.slice(0, 5).map((match) => (
            <button
              key={match.id}
              type="button"
              onClick={() => {
                setMapMode(match.region);
                onChange(
                  buildDeliveryLocation(match.lat, match.lng, match.label),
                );
                mapRef.current?.setView([match.lat, match.lng], 14, { animate: true });
                setAreaSearch("");
                setGeoStatus(null);
              }}
              className="rounded-full border border-[#0072bc]/40 bg-[#eef6fc] px-2.5 py-0.5 text-[11px] font-semibold text-[#0072bc] hover:bg-[#0072bc] hover:text-white"
            >
              {match.label}
            </button>
          ))}
        </div>
      )}

      {/* Real Interactive OpenStreetMap Canvas */}
      <div className="relative z-0 mt-2.5 overflow-hidden rounded-lg border border-[#c9d8e8] bg-[#e9f2fb]">
        <div
          ref={mapContainerRef}
          data-testid="delivery-map"
          aria-label="Interactive OpenStreetMap delivery location map. Click anywhere to set your delivery pin."
          className={`w-full transition-all ${expanded ? "h-80" : "h-52"}`}
        />
      </div>

      {/* Saved Pins + Quick Presets & GPS */}
      {savedPins.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wide text-[#5b6b80]">
            Saved:
          </span>
          {savedPins.map((pin) => (
            <button
              key={pin.id}
              type="button"
              onClick={() => {
                setGeoStatus(null);
                onChange(pin.location);
                mapRef.current?.setView([pin.location.lat, pin.location.lng], 14, {
                  animate: true,
                });
              }}
              className="rounded-full border border-[#215C44]/40 bg-[#eaf7ef] px-2.5 py-0.5 text-[11px] font-semibold text-[#215C44] hover:bg-[#215C44] hover:text-white"
            >
              {pin.tag}: {pin.location.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={handleUseGps}
          className="rounded-full border border-[#0072bc] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0072bc] hover:bg-[#eef6fc]"
        >
          Use my GPS
        </button>
        {presetsForMode.slice(0, 6).map((preset) => {
          const active = value?.label === preset.label;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setGeoStatus(null);
                onChange(
                  buildDeliveryLocation(preset.lat, preset.lng, preset.label),
                );
                mapRef.current?.setView(
                  [preset.lat, preset.lng],
                  preset.region === "valley" ? 14 : 12,
                  { animate: true },
                );
              }}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                active
                  ? "border-[#0072bc] bg-[#0072bc] text-white"
                  : "border-[#c9d8e8] bg-white text-[#33465f] hover:border-[#0072bc]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {geoStatus && (
        <p className="mt-1.5 text-[11px] font-medium text-[#5b6b80]">
          {geoStatus}
        </p>
      )}

      {value ? (
        <div className="mt-2.5 space-y-2 rounded-lg border border-[#c9e5d3] bg-[#eef9f2] px-3 py-2 text-[11px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[#12233a]">
              Pin: {value.label} ({value.distanceKm} km from hub)
            </span>
            <span className="font-bold text-[#215C44]">
              Shipping: {formatPrice(fee ?? 60)}
            </span>
          </div>
          {zone && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
              <span
                className={`rounded-full px-2 py-0.5 font-bold ${
                  zone.id === "inside_ringroad"
                    ? "bg-[#e0f0fc] text-[#0072bc]"
                    : zone.id === "outside_ringroad"
                      ? "bg-[#fef3c7] text-[#92400e]"
                      : "bg-[#fee2e2] text-[#b42318]"
                }`}
              >
                {zone.label}
              </span>
              <span className="text-[#4f5f75]">{zone.tierNote}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 border-t border-[#c9e5d3] pt-1.5">
            <select
              aria-label="Save pin label"
              value={pinTag}
              onChange={(e) => setPinTag(e.target.value)}
              className="rounded-md border border-[#b7dcc4] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#12233a]"
            >
              <option value="Home">Home</option>
              <option value="Office">Office</option>
              <option value="Other">Other</option>
            </select>
            <button
              type="button"
              onClick={handleSaveCurrentPin}
              className="rounded-md border border-[#215C44] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#215C44] hover:bg-[#215C44] hover:text-white"
            >
              Save Pin
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-2 text-[11px] font-medium text-[#8C3D21]">
          Point a location on the map or select an area above before buying.
        </p>
      )}
    </div>
  );
}
