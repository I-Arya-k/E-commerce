import { useEffect, useMemo, useState } from "react";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import type {
  DeliveryAddressLabel,
  DeliveryLocation,
  SavedAddress,
} from "../types";
import {
  NEPAL_REGIONS,
  buildDeliveryLocation,
  calculateShippingFee,
  findRegionCityAreaByLabel,
  getDeliveryZone,
} from "../utils/shippingDistance";
import { MapPinIcon } from "./Icons";

const SAVED_ADDRESSES_PREFIX = "urbanmarket_saved_addresses_v2:";

function savedAddressKey(email: string | null): string {
  return email
    ? `${SAVED_ADDRESSES_PREFIX}${email.toLowerCase()}`
    : `${SAVED_ADDRESSES_PREFIX}guest`;
}

function readSavedAddresses(email: string | null): SavedAddress[] {
  try {
    const raw = window.localStorage.getItem(savedAddressKey(email));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as SavedAddress[]) : [];
  } catch {
    return [];
  }
}

function writeSavedAddresses(
  email: string | null,
  addresses: SavedAddress[],
): void {
  try {
    window.localStorage.setItem(savedAddressKey(email), JSON.stringify(addresses));
  } catch {
    // Ignore storage quota errors.
  }
}

interface DeliveryLocationPickerProps {
  value: DeliveryLocation | null;
  onChange: (location: DeliveryLocation) => void;
  forceEditing?: boolean;
  onEditingChange?: (editing: boolean) => void;
}

const inputClass =
  "w-full rounded border border-[#D5DCE6] bg-white px-3 py-2 text-xs text-[#202B3C] placeholder:text-[#94A3B8] focus:border-[#123C70] focus:outline-none";

const selectClass =
  "w-full rounded border border-[#D5DCE6] bg-white px-3 py-2 text-xs text-[#202B3C] focus:border-[#123C70] focus:outline-none disabled:bg-[#F5F7FA] disabled:text-[#94A3B8]";

const labelClass = "mb-1 block text-[11px] font-medium text-[#334155]";

export function DeliveryLocationPicker({
  value,
  onChange,
  forceEditing,
  onEditingChange,
}: DeliveryLocationPickerProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const userEmail = currentUser?.email ?? null;

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(() =>
    readSavedAddresses(userEmail),
  );
  const [editing, setEditing] = useState<boolean>(() => !value?.addressLine);

  const [fullName, setFullName] = useState(
    () => value?.fullName ?? currentUser?.name ?? "",
  );
  const [phone, setPhone] = useState(() => value?.phone ?? "");
  const [regionName, setRegionName] = useState(() => value?.region ?? "");
  const [cityName, setCityName] = useState(() => value?.city ?? "");
  const [areaName, setAreaName] = useState(() => value?.area ?? "");
  const [building, setBuilding] = useState(() => value?.building ?? "");
  const [landmark, setLandmark] = useState(() => value?.landmark ?? "");
  const [addressLine, setAddressLine] = useState(() => value?.addressLine ?? "");
  const [deliveryLabel, setDeliveryLabel] = useState<DeliveryAddressLabel>(
    () => value?.deliveryLabel ?? "HOME",
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setSavedAddresses(readSavedAddresses(userEmail));
  }, [userEmail]);

  useEffect(() => {
    if (forceEditing) {
      setEditing(true);
    }
  }, [forceEditing]);

  // Autofill user's name once signed in if still empty
  useEffect(() => {
    if (!fullName && currentUser?.name) {
      setFullName(currentUser.name);
    }
  }, [currentUser?.name, fullName]);

  // Sync preset selection from QuickViewModal if set externally
  useEffect(() => {
    if (!value) return;
    if (value.region && value.city && value.area) {
      setRegionName(value.region);
      setCityName(value.city);
      setAreaName(value.area);
      if (value.fullName) setFullName(value.fullName);
      if (value.phone) setPhone(value.phone);
      if (value.building) setBuilding(value.building);
      if (value.landmark) setLandmark(value.landmark);
      if (value.addressLine) setAddressLine(value.addressLine);
      if (value.deliveryLabel) setDeliveryLabel(value.deliveryLabel);
      return;
    }

    const matched = findRegionCityAreaByLabel(value.label);
    if (matched) {
      setRegionName(matched.region);
      setCityName(matched.city);
      setAreaName(matched.area.name);
    }
  }, [value]);

  const selectedRegion = useMemo(
    () => NEPAL_REGIONS.find((r) => r.name === regionName),
    [regionName],
  );
  const cities = selectedRegion?.cities ?? [];

  const selectedCity = useMemo(
    () => cities.find((c) => c.name === cityName),
    [cities, cityName],
  );
  const areas = selectedCity?.areas ?? [];

  const setEditingState = (next: boolean) => {
    setEditing(next);
    onEditingChange?.(next);
  };

  const emitLocationForArea = (
    nextRegion: string,
    nextCity: string,
    nextAreaName: string,
    overrides?: {
      fullName?: string;
      phone?: string;
      building?: string;
      landmark?: string;
      addressLine?: string;
      deliveryLabel?: DeliveryAddressLabel;
    },
  ) => {
    const reg = NEPAL_REGIONS.find((r) => r.name === nextRegion);
    const cityObj = reg?.cities.find((c) => c.name === nextCity);
    const areaObj = cityObj?.areas.find((a) => a.name === nextAreaName);
    if (!areaObj) return;

    const addrLine = (overrides?.addressLine ?? addressLine).trim();
    const bldg = (overrides?.building ?? building).trim();
    const lmk = (overrides?.landmark ?? landmark).trim();
    const composedParts = [
      addrLine || bldg || null,
      lmk || null,
      areaObj.name,
      nextCity !== areaObj.name ? nextCity : null,
    ].filter(Boolean);

    onChange(
      buildDeliveryLocation(areaObj.lat, areaObj.lng, composedParts.join(", "), {
        fullName: (overrides?.fullName ?? fullName).trim() || undefined,
        phone: (overrides?.phone ?? phone).trim() || undefined,
        region: nextRegion,
        city: nextCity,
        area: areaObj.name,
        building: bldg || undefined,
        landmark: lmk || undefined,
        addressLine: addrLine || undefined,
        deliveryLabel: overrides?.deliveryLabel ?? deliveryLabel,
      }),
    );
  };

  const handleRegionChange = (nextRegion: string) => {
    setRegionName(nextRegion);
    setCityName("");
    setAreaName("");
    setFormError(null);
  };

  const handleCityChange = (nextCity: string) => {
    setCityName(nextCity);
    setAreaName("");
    setFormError(null);
  };

  const handleAreaChange = (nextArea: string) => {
    setAreaName(nextArea);
    setFormError(null);
    emitLocationForArea(regionName, cityName, nextArea);
  };

  const handleApplySaved = (saved: SavedAddress) => {
    setFullName(saved.fullName);
    setPhone(saved.phone);
    setRegionName(saved.region);
    setCityName(saved.city);
    setAreaName(saved.area);
    setBuilding(saved.building);
    setLandmark(saved.landmark);
    setAddressLine(saved.addressLine);
    setDeliveryLabel(saved.tag);
    setFormError(null);
    onChange(saved.location);
    setEditingState(false);
  };

  const handleSaveAddress = () => {
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = addressLine.trim() || building.trim();

    if (!cleanName) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!cleanPhone || !/^[+]?[\d\s-]{7,15}$/.test(cleanPhone)) {
      setFormError("Please enter a valid 7 to 15 digit phone number.");
      return;
    }
    if (!regionName || !cityName || !areaName) {
      setFormError("Please choose your region, city, and area.");
      return;
    }
    if (!cleanAddress) {
      setFormError("Please enter your street or house address.");
      return;
    }

    const reg = NEPAL_REGIONS.find((r) => r.name === regionName);
    const cityObj = reg?.cities.find((c) => c.name === cityName);
    const areaObj = cityObj?.areas.find((a) => a.name === areaName);
    if (!areaObj) {
      setFormError("Selected area is invalid. Please re-select your area.");
      return;
    }

    const displayLabel = [
      cleanAddress,
      landmark.trim() || null,
      areaObj.name,
      cityName !== areaObj.name ? cityName : null,
      regionName,
    ]
      .filter(Boolean)
      .join(", ");

    const loc = buildDeliveryLocation(areaObj.lat, areaObj.lng, displayLabel, {
      fullName: cleanName,
      phone: cleanPhone,
      region: regionName,
      city: cityName,
      area: areaObj.name,
      building: building.trim() || undefined,
      landmark: landmark.trim() || undefined,
      addressLine: cleanAddress,
      deliveryLabel,
    });

    const entry: SavedAddress = {
      id: `addr-${deliveryLabel.toLowerCase()}`,
      tag: deliveryLabel,
      fullName: cleanName,
      phone: cleanPhone,
      region: regionName,
      city: cityName,
      area: areaObj.name,
      building: building.trim(),
      landmark: landmark.trim(),
      addressLine: cleanAddress,
      location: loc,
    };

    const nextSaved = [
      entry,
      ...savedAddresses.filter((s) => s.id !== entry.id),
    ].slice(0, 4);
    setSavedAddresses(nextSaved);
    writeSavedAddresses(userEmail, nextSaved);
    setFormError(null);
    onChange(loc);
    setEditingState(false);
  };

  const fee = value ? calculateShippingFee(value.distanceKm) : null;
  const zone = value ? getDeliveryZone(value.distanceKm) : null;

  return (
    <div className="rounded-xl border border-[#E5E9F0] bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2.5">
        <div className="flex items-center gap-2">
          <MapPinIcon className="h-4 w-4 text-[#123C70]" />
          <h3 className="text-sm font-bold text-[#202B3C]">Delivery Information</h3>
        </div>
        {!editing && value && (
          <button
            type="button"
            onClick={() => setEditingState(true)}
            className="text-xs font-semibold text-[#123C70] hover:underline"
          >
            Edit
          </button>
        )}
      </div>

      {/* Saved Address Pills (HOME / OFFICE) */}
      {savedAddresses.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#687386]">
            Saved:
          </span>
          {savedAddresses.map((saved) => {
            const active =
              value?.addressLine === saved.addressLine &&
              value?.deliveryLabel === saved.tag;
            return (
              <button
                key={saved.id}
                type="button"
                onClick={() => handleApplySaved(saved)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "border-[#123C70] bg-[#EEF5FC] text-[#123C70]"
                    : "border-[#E5E9F0] bg-[#F5F7FA] text-[#334155] hover:border-[#123C70]/50"
                }`}
              >
                {saved.tag}: {saved.area}
              </button>
            );
          })}
        </div>
      )}

      {!editing && value ? (
        <div className="space-y-2 rounded-lg border border-[#CCE7D8] bg-[#F4FBF7] p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#123C70] px-2 py-0.5 text-[10px] font-bold text-white">
                {value.deliveryLabel ?? deliveryLabel}
              </span>
              <span className="font-bold text-[#202B3C]">
                {value.fullName || currentUser?.name || "Recipient"}
              </span>
              {value.phone && (
                <span className="font-medium text-[#475569]">{value.phone}</span>
              )}
            </div>
            <span className="font-bold text-[#16865B]">
              Delivery Fee: {formatPrice(fee ?? 60)}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#334155]">{value.label}</p>
          {zone && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D8EFE2] pt-2 text-[11px]">
              <span className="font-semibold text-[#123C70]">
                {zone.label} ({value.distanceKm} km from hub)
              </span>
              <span className="text-[#687386]">{zone.tierNote}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
            {/* Row 1: Full name | Region */}
            <div>
              <label htmlFor="delivery-full-name" className={labelClass}>
                Full name
              </label>
              <input
                id="delivery-full-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  const val = e.target.value;
                  setFullName(val);
                  if (areaName) {
                    emitLocationForArea(regionName, cityName, areaName, {
                      fullName: val,
                    });
                  }
                }}
                placeholder="Enter your first and last name"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="delivery-region" className={labelClass}>
                Region
              </label>
              <select
                id="delivery-region"
                value={regionName}
                onChange={(e) => handleRegionChange(e.target.value)}
                className={selectClass}
              >
                <option value="">Please choose your region</option>
                {NEPAL_REGIONS.map((region) => (
                  <option key={region.id} value={region.name}>
                    {region.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Row 2: Phone Number | City */}
            <div>
              <label htmlFor="delivery-phone" className={labelClass}>
                Phone Number
              </label>
              <input
                id="delivery-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value;
                  setPhone(val);
                  if (areaName) {
                    emitLocationForArea(regionName, cityName, areaName, {
                      phone: val,
                    });
                  }
                }}
                placeholder="Please enter your phone number"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="delivery-city" className={labelClass}>
                City
              </label>
              <select
                id="delivery-city"
                value={cityName}
                disabled={!regionName}
                onChange={(e) => handleCityChange(e.target.value)}
                className={selectClass}
              >
                <option value="">Please choose your city</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Row 3: Building / House No / Floor / Street | Area */}
            <div>
              <label htmlFor="delivery-building" className={labelClass}>
                Building / House No / Floor / Street
              </label>
              <input
                id="delivery-building"
                type="text"
                value={building}
                onChange={(e) => {
                  const val = e.target.value;
                  setBuilding(val);
                  if (areaName) {
                    emitLocationForArea(regionName, cityName, areaName, {
                      building: val,
                    });
                  }
                }}
                placeholder="Please enter"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="delivery-area" className={labelClass}>
                Area
              </label>
              <select
                id="delivery-area"
                value={areaName}
                disabled={!cityName}
                onChange={(e) => handleAreaChange(e.target.value)}
                className={selectClass}
              >
                <option value="">Please choose your area</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.name}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Row 4: Colony / Suburb / Locality / Landmark | Address */}
            <div>
              <label htmlFor="delivery-landmark" className={labelClass}>
                Colony / Suburb / Locality / Landmark
              </label>
              <input
                id="delivery-landmark"
                type="text"
                value={landmark}
                onChange={(e) => {
                  const val = e.target.value;
                  setLandmark(val);
                  if (areaName) {
                    emitLocationForArea(regionName, cityName, areaName, {
                      landmark: val,
                    });
                  }
                }}
                placeholder="Please enter"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="delivery-address" className={labelClass}>
                Address
              </label>
              <input
                id="delivery-address"
                type="text"
                value={addressLine}
                onChange={(e) => {
                  const val = e.target.value;
                  setAddressLine(val);
                  if (areaName) {
                    emitLocationForArea(regionName, cityName, areaName, {
                      addressLine: val,
                    });
                  }
                }}
                placeholder="For Example: House# 123, Street# 123, ABC Road"
                className={inputClass}
              />
            </div>
          </div>

          {/* Delivery Label Toggle (OFFICE / HOME) + SAVE button */}
          <div className="flex flex-col gap-3 border-t border-[#F1F5F9] pt-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1.5 text-[11px] font-medium text-[#334155]">
                Select a label for effective delivery:
              </p>
              <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Delivery address label">
                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryLabel === "OFFICE"}
                  onClick={() => {
                    setDeliveryLabel("OFFICE");
                    if (areaName) {
                      emitLocationForArea(regionName, cityName, areaName, {
                        deliveryLabel: "OFFICE",
                      });
                    }
                  }}
                  className={`inline-flex items-center gap-2 rounded border px-4 py-2 text-xs font-semibold transition ${
                    deliveryLabel === "OFFICE"
                      ? "border-[#123C70] bg-[#EEF5FC] text-[#123C70]"
                      : "border-[#D5DCE6] bg-white text-[#687386] hover:border-[#123C70]/50"
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5" aria-hidden="true">
                    <rect x="3" y="7" width="18" height="13" rx="2" />
                    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                  <span>OFFICE</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryLabel === "HOME"}
                  onClick={() => {
                    setDeliveryLabel("HOME");
                    if (areaName) {
                      emitLocationForArea(regionName, cityName, areaName, {
                        deliveryLabel: "HOME",
                      });
                    }
                  }}
                  className={`inline-flex items-center gap-2 rounded border px-4 py-2 text-xs font-semibold transition ${
                    deliveryLabel === "HOME"
                      ? "border-[#E11D48]/60 bg-[#FFF1F2] text-[#BE123C]"
                      : "border-[#D5DCE6] bg-white text-[#687386] hover:border-[#123C70]/50"
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5Z" />
                  </svg>
                  <span>HOME</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveAddress}
              className="w-full rounded bg-[#123C70] px-8 py-2.5 text-xs font-bold tracking-wide text-white transition hover:bg-[#0E315C] sm:w-auto"
            >
              SAVE
            </button>
          </div>

          {formError && (
            <p role="alert" className="text-[11px] font-medium text-[#B42318]">
              {formError}
            </p>
          )}

          {value && fee !== null && zone && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E9F0] bg-[#F5F7FA] px-3 py-2 text-[11px]">
              <span className="font-semibold text-[#202B3C]">
                {zone.label} ({value.distanceKm} km)
              </span>
              <span className="font-bold text-[#123C70]">
                Delivery Fee: {formatPrice(fee)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
