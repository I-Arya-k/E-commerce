import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  applyGlobalTaxApi,
  createAdminTaxRateApi,
  deleteAdminTaxRateApi,
  fetchAdminTaxRatesApi,
  fetchAdminTaxSettingsApi,
  updateAdminTaxRateApi,
  updateAdminTaxSettingsApi,
} from "../api/tax";
import type { TaxRate } from "../types";

interface AdminTaxTabProps {
  onNotify: (message: string) => void;
}

const inputClass =
  "mt-1 w-full rounded-xl border border-[#c9d8e8] bg-white px-3.5 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none";

export function AdminTaxTab({ onNotify }: AdminTaxTabProps) {
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: ["admin-tax-settings"],
    queryFn: fetchAdminTaxSettingsApi,
  });

  const ratesQuery = useQuery({
    queryKey: ["admin-tax-rates"],
    queryFn: fetchAdminTaxRatesApi,
  });

  const [taxEnabled, setTaxEnabled] = useState(true);
  const [defaultTaxRateId, setDefaultTaxRateId] = useState<string>("");
  const [defaultTaxRate, setDefaultTaxRate] = useState("13");
  const [priceIncludesTax, setPriceIncludesTax] = useState(false);
  const [globalTaxType, setGlobalTaxType] = useState("VAT");
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [rateName, setRateName] = useState("");
  const [rateValue, setRateValue] = useState("13");
  const [rateDefault, setRateDefault] = useState(false);
  const [rateActive, setRateActive] = useState(true);
  const [rateError, setRateError] = useState<string | null>(null);

  useEffect(() => {
    const s = settingsQuery.data;
    if (!s) return;
    setTaxEnabled(s.taxEnabled);
    setDefaultTaxRateId(s.defaultTaxRateId ?? "");
    setDefaultTaxRate(String(s.defaultTaxRate));
    setPriceIncludesTax(s.priceIncludesTax);
  }, [settingsQuery.data]);

  const invalidateTax = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-tax-settings"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-tax-rates"] });
    void queryClient.invalidateQueries({ queryKey: ["tax-settings"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    void queryClient.invalidateQueries({ queryKey: ["products"] });
  };

  const saveSettingsMutation = useMutation({
    mutationFn: () => {
      const parsed = Number(defaultTaxRate);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
        throw new Error("Default tax rate must be between 0 and 100%.");
      }
      return updateAdminTaxSettingsApi({
        tax_enabled: taxEnabled,
        default_tax_rate_id: defaultTaxRateId || null,
        default_tax_rate: parsed,
        price_includes_tax: priceIncludesTax,
      });
    },
    onSuccess: () => {
      setSettingsError(null);
      invalidateTax();
      onNotify("Global tax settings updated.");
    },
    onError: (err) => {
      setSettingsError(err instanceof Error ? err.message : "Failed to save tax settings.");
    },
  });

  const applyGlobalMutation = useMutation({
    mutationFn: () => {
      const parsed = Number(defaultTaxRate);
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
        throw new Error("Tax percentage must be between 0 and 100%.");
      }
      return applyGlobalTaxApi({
        tax_enabled: taxEnabled,
        tax_rate_id: defaultTaxRateId || null,
        tax_type: globalTaxType.trim() || "VAT",
        tax_percentage: parsed,
        price_includes_tax: priceIncludesTax,
      });
    },
    onSuccess: (res) => {
      setSettingsError(null);
      invalidateTax();
      onNotify(res?.message || "Applied tax configuration to all products.");
    },
    onError: (err) => {
      setSettingsError(err instanceof Error ? err.message : "Failed to apply tax globally.");
    },
  });

  const saveRateMutation = useMutation({
    mutationFn: () => {
      const parsed = Number(rateValue);
      if (!rateName.trim()) throw new Error("Tax rate name is required (e.g. VAT).");
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
        throw new Error("Rate percentage must be between 0 and 100.");
      }
      if (editingRateId) {
        return updateAdminTaxRateApi(editingRateId, {
          name: rateName.trim(),
          rate: parsed,
          is_default: rateDefault,
          is_active: rateActive,
        });
      }
      return createAdminTaxRateApi({
        name: rateName.trim(),
        rate: parsed,
        is_default: rateDefault,
        is_active: rateActive,
      });
    },
    onSuccess: (saved) => {
      setRateError(null);
      setEditingRateId(null);
      setRateName("");
      setRateValue("13");
      setRateDefault(false);
      setRateActive(true);
      invalidateTax();
      onNotify(`Saved tax rate "${saved.name} (${saved.rate}%)".`);
    },
    onError: (err) => {
      setRateError(err instanceof Error ? err.message : "Unable to save tax rate.");
    },
  });

  const deleteRateMutation = useMutation({
    mutationFn: (id: string) => deleteAdminTaxRateApi(id),
    onSuccess: () => {
      invalidateTax();
      onNotify("Tax rate deleted.");
    },
    onError: (err) => {
      setRateError(err instanceof Error ? err.message : "Unable to delete tax rate.");
    },
  });

  const handleEditRate = (rate: TaxRate) => {
    setEditingRateId(rate.id);
    setRateName(rate.name);
    setRateValue(String(rate.rate));
    setRateDefault(rate.isDefault);
    setRateActive(rate.isActive);
    setRateError(null);
  };

  const rates = ratesQuery.data ?? [];

  return (
    <section aria-label="Tax management" className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
      {/* Global Tax Settings */}
      <div className="space-y-4 rounded-2xl border border-[#e3e9f0] bg-white p-5">
        <div>
          <h2 className="text-base font-bold text-[#12233a]">Global Tax Settings</h2>
          <p className="text-xs text-[#5b6b80]">
            Configure store-wide VAT / tax defaults (`GET` &amp; `PUT /admin/tax/settings`) or push to all products.
          </p>
        </div>

        {(settingsQuery.isError || settingsError) && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {settingsError ??
              (settingsQuery.error instanceof Error
                ? settingsQuery.error.message
                : "Could not load tax settings from backend.")}
          </p>
        )}

        <div className="space-y-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#12233a]">
            <input
              type="checkbox"
              checked={taxEnabled}
              onChange={(e) => setTaxEnabled(e.target.checked)}
            />
            Enable store-wide tax calculation
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#12233a]">
            <input
              type="checkbox"
              checked={priceIncludesTax}
              onChange={(e) => setPriceIncludesTax(e.target.checked)}
            />
            Listed product prices already include tax (`price_includes_tax`)
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="admin-default-rate-select" className="block text-xs font-semibold text-[#33465f]">
                Default Tax Rate Preset
              </label>
              <select
                id="admin-default-rate-select"
                value={defaultTaxRateId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setDefaultTaxRateId(nextId);
                  const found = rates.find((r) => r.id === nextId);
                  if (found) {
                    setDefaultTaxRate(String(found.rate));
                    setGlobalTaxType(found.name);
                  }
                }}
                className={inputClass}
              >
                <option value="">Custom / Manual Rate</option>
                {rates.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.rate}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-default-tax-pct" className="block text-xs font-semibold text-[#33465f]">
                Default Tax Rate (%)
              </label>
              <input
                id="admin-default-tax-pct"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={defaultTaxRate}
                onChange={(e) => setDefaultTaxRate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-global-tax-type" className="block text-xs font-semibold text-[#33465f]">
              Tax Label / Type (for global apply)
            </label>
            <input
              id="admin-global-tax-type"
              type="text"
              value={globalTaxType}
              onChange={(e) => setGlobalTaxType(e.target.value)}
              placeholder="VAT"
              className={inputClass}
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              disabled={saveSettingsMutation.isPending}
              onClick={() => saveSettingsMutation.mutate()}
              className="rounded-full bg-[#0072bc] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0b4f99] disabled:opacity-60"
            >
              {saveSettingsMutation.isPending ? "Saving..." : "Save Global Settings"}
            </button>
            <button
              type="button"
              disabled={applyGlobalMutation.isPending}
              onClick={() => applyGlobalMutation.mutate()}
              className="rounded-full border border-[#0072bc] bg-white px-5 py-2 text-xs font-semibold text-[#0072bc] hover:bg-[#eef6fc] disabled:opacity-60"
            >
              {applyGlobalMutation.isPending ? "Applying..." : "Apply Tax to All Products"}
            </button>
          </div>
        </div>
      </div>

      {/* Tax Rates Management */}
      <div className="space-y-4 rounded-2xl border border-[#e3e9f0] bg-white p-5">
        <div>
          <h2 className="text-base font-bold text-[#12233a]">Tax Rates</h2>
          <p className="text-xs text-[#5b6b80]">
            Create and manage reusable tax rates (`/admin/tax/rates`).
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveRateMutation.mutate();
          }}
          className="space-y-3 rounded-xl border border-[#e3e9f0] bg-[#f8fafd] p-3.5"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tax-rate-name" className="block text-xs font-semibold text-[#33465f]">
                Rate Name
              </label>
              <input
                id="tax-rate-name"
                value={rateName}
                onChange={(e) => setRateName(e.target.value)}
                placeholder="VAT"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="tax-rate-pct" className="block text-xs font-semibold text-[#33465f]">
                Rate (%)
              </label>
              <input
                id="tax-rate-pct"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={rateValue}
                onChange={(e) => setRateValue(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#33465f]">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={rateDefault}
                onChange={(e) => setRateDefault(e.target.checked)}
              />
              Default rate
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={rateActive}
                onChange={(e) => setRateActive(e.target.checked)}
              />
              Active
            </label>
          </div>

          {rateError && (
            <p role="alert" className="text-xs font-medium text-red-700">
              {rateError}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saveRateMutation.isPending}
              className="rounded-full bg-[#12233a] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0072bc] disabled:opacity-60"
            >
              {editingRateId ? "Update Rate" : "Add Tax Rate"}
            </button>
            {editingRateId && (
              <button
                type="button"
                onClick={() => {
                  setEditingRateId(null);
                  setRateName("");
                  setRateValue("13");
                  setRateDefault(false);
                  setRateActive(true);
                }}
                className="rounded-full border border-[#c9d8e8] bg-white px-4 py-1.5 text-xs font-semibold text-[#5b6b80]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {ratesQuery.isPending ? (
          <p className="text-xs text-[#5b6b80]">Loading tax rates...</p>
        ) : rates.length === 0 ? (
          <p className="text-xs text-[#5b6b80]">No tax rates defined yet.</p>
        ) : (
          <ul className="divide-y divide-[#e3e9f0] text-xs">
            {rates.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-bold text-[#12233a]">{r.name}</span>{" "}
                  <span className="font-semibold text-[#0072bc]">({r.rate}%)</span>
                  {r.isDefault && (
                    <span className="ml-2 rounded bg-[#eef6fc] px-1.5 py-0.5 text-[10px] font-bold text-[#0072bc]">
                      Default
                    </span>
                  )}
                  {!r.isActive && (
                    <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                      Inactive
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEditRate(r)}
                    className="rounded-full border border-[#c9d8e8] px-2.5 py-1 font-semibold text-[#12233a] hover:border-[#0072bc]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={deleteRateMutation.isPending}
                    onClick={() => deleteRateMutation.mutate(r.id)}
                    className="rounded-full border border-red-200 px-2.5 py-1 font-semibold text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
