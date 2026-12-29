import { useState } from "react";
import { formatPrice } from "../format";
import { usePromoStore } from "../store/promoStore";

interface AdminPromosTabProps {
  onNotify: (message: string) => void;
}

export function AdminPromosTab({ onNotify }: AdminPromosTabProps) {
  const { promos, createPromo, togglePromo, deletePromo } = usePromoStore();

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("15");
  const [minSubtotal, setMinSubtotal] = useState("1000");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createPromo({
      code,
      discountType,
      value: Number(value),
      minSubtotal: Number(minSubtotal) || 0,
      description,
      isActive: true,
    });
    if (!res.ok) {
      setError(res.error ?? "Unable to create promo code.");
      return;
    }
    setError(null);
    onNotify(`Created promo code ${code.trim().toUpperCase()}.`);
    setCode("");
    setDescription("");
  };

  return (
    <section aria-label="Manage promo codes" className="space-y-4">
      <div className="rounded-2xl border border-[#e3e9f0] bg-white p-5">
        <h2 className="text-base font-bold text-[#12233a]">
          Create Promo Code
        </h2>
        <p className="text-xs text-[#5b6b80]">
          Promo codes created here can be applied directly by shoppers inside the cart drawer.
        </p>

        <form
          onSubmit={handleCreate}
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div>
            <label htmlFor="promo-code-input" className="block text-xs font-semibold text-[#12233a]">
              Code
            </label>
            <input
              id="promo-code-input"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="DASHAIN15"
              className="mt-1 w-full rounded-xl border border-[#c9d8e8] px-3 py-2 text-sm uppercase text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="promo-type-select" className="block text-xs font-semibold text-[#12233a]">
              Type
            </label>
            <select
              id="promo-type-select"
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "percent" | "fixed")
              }
              className="mt-1 w-full rounded-xl border border-[#c9d8e8] bg-white px-3 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            >
              <option value="percent">Percent (%)</option>
              <option value="fixed">Fixed (Rs.)</option>
            </select>
          </div>

          <div>
            <label htmlFor="promo-value-input" className="block text-xs font-semibold text-[#12233a]">
              {discountType === "percent" ? "Discount %" : "Amount (Rs.)"}
            </label>
            <input
              id="promo-value-input"
              type="number"
              min="1"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#c9d8e8] px-3 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="promo-min-input" className="block text-xs font-semibold text-[#12233a]">
              Min Subtotal (Rs.)
            </label>
            <input
              id="promo-min-input"
              type="number"
              min="0"
              value={minSubtotal}
              onChange={(e) => setMinSubtotal(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#c9d8e8] px-3 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0072bc] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b4f99]"
            >
              Add Promo
            </button>
          </div>
        </form>

        <div className="mt-3">
          <label htmlFor="promo-desc-input" className="block text-xs font-semibold text-[#12233a]">
            Description (optional)
          </label>
          <input
            id="promo-desc-input"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Festival sale discount on electronics"
            className="mt-1 w-full rounded-xl border border-[#c9d8e8] px-3 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-[#b42318]">
            {error}
          </p>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-[#e3e9f0] bg-[#f9fbfd] text-xs font-bold uppercase text-[#5b6b80]">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef3f9]">
            {promos.map((promo) => (
              <tr key={promo.code} className="hover:bg-[#f9fbfd]">
                <td className="px-4 py-3">
                  <p className="font-bold text-[#12233a]">{promo.code}</p>
                  <p className="text-xs text-[#5b6b80]">{promo.description}</p>
                </td>
                <td className="px-4 py-3 font-semibold text-[#0072bc]">
                  {promo.discountType === "percent"
                    ? `${promo.value}% off`
                    : `${formatPrice(promo.value)} off`}
                </td>
                <td className="px-4 py-3 text-xs text-[#33465f]">
                  {formatPrice(promo.minSubtotal)}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      togglePromo(promo.code);
                      onNotify(
                        `Promo ${promo.code} ${promo.isActive ? "paused" : "activated"}.`,
                      );
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      promo.isActive
                        ? "bg-[#eaf7ef] text-[#215C44]"
                        : "bg-[#f1f5f9] text-[#5b6b80]"
                    }`}
                  >
                    {promo.isActive ? "Active" : "Paused"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      deletePromo(promo.code);
                      onNotify(`Deleted promo ${promo.code}.`);
                    }}
                    className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
