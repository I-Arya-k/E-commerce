import { useEffect, useRef } from "react";
import { formatPrice } from "../format";
import { getMaxCartQuantity } from "../store/cartStore";
import { useCompareStore } from "../store/compareStore";
import type { Product } from "../types";
import { CartIcon, CloseIcon, StarIcon } from "./Icons";

interface CompareModalProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function CompareModal({
  products,
  onAddToCart,
  onQuickView,
}: CompareModalProps) {
  const compareIds = useCompareStore((s) => s.compareIds);
  const modalOpen = useCompareStore((s) => s.modalOpen);
  const closeModal = useCompareStore((s) => s.closeModal);
  const removeCompare = useCompareStore((s) => s.removeCompare);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen, closeModal]);

  if (!modalOpen) return null;

  const selected = compareIds
    .map((id) => products.find((p) => String(p.id) === id))
    .filter((p): p is Product => Boolean(p));

  if (selected.length < 2) return null;

  const minPrice = Math.min(...selected.map((p) => p.price));
  const ratings = selected.map((p) => p.rating ?? 0);
  const topRating = Math.max(...ratings);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/60 p-3 backdrop-blur-sm sm:p-5"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-modal-title"
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="compare-modal-title" className="text-lg font-bold text-[#111827]">
              Side-by-Side Comparison ({selected.length} products)
            </h2>
            <p className="text-xs text-slate-500">
              Compare pricing, availability, ratings, and specs before deciding.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={closeModal}
            aria-label="Close comparison"
            className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-[#111827]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5 sm:p-6">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr>
                <th className="w-36 border-b border-slate-200 py-3 pr-4 align-bottom font-semibold uppercase tracking-wide text-slate-400">
                  Feature
                </th>
                {selected.map((prod) => (
                  <th
                    key={prod.id}
                    className="min-w-[180px] border-b border-slate-200 px-3 pb-4 align-top font-normal"
                  >
                    <div className="relative rounded-xl bg-[#f5f6f8] p-2">
                      <button
                        type="button"
                        onClick={() => removeCompare(prod.id)}
                        aria-label={`Remove ${prod.name} from comparison`}
                        className="absolute right-2 top-2 rounded-full bg-white p-1 text-slate-400 shadow-2xs hover:text-rose-600"
                      >
                        <CloseIcon className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          closeModal();
                          onQuickView(prod);
                        }}
                        className="block aspect-[4/3] w-full overflow-hidden rounded-lg bg-white"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        closeModal();
                        onQuickView(prod);
                      }}
                      className="mt-2.5 block text-left text-sm font-bold text-[#111827] hover:text-[#0e3a73]"
                    >
                      {prod.name}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <th className="py-3 pr-4 font-semibold text-slate-500">Price</th>
                {selected.map((prod) => {
                  const isBest = prod.price === minPrice;
                  return (
                    <td key={prod.id} className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-[#111827]">
                          {formatPrice(prod.price)}
                        </span>
                        {isBest && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            Best value
                          </span>
                        )}
                      </div>
                      {prod.originalPrice && (
                        <p className="text-[11px] text-slate-400 line-through">
                          {formatPrice(prod.originalPrice)}
                        </p>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th className="py-3 pr-4 font-semibold text-slate-500">Category</th>
                {selected.map((prod) => (
                  <td key={prod.id} className="px-3 py-3 font-medium text-[#111827]">
                    {prod.category}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="py-3 pr-4 font-semibold text-slate-500">Rating</th>
                {selected.map((prod) => (
                  <td key={prod.id} className="px-3 py-3">
                    {prod.rating !== undefined ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#111827]">
                        <StarIcon className="h-3.5 w-3.5 text-amber-400" />
                        {prod.rating.toFixed(1)}
                        {prod.rating === topRating && topRating > 0 && (
                          <span className="ml-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            Top rated
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-slate-400">No rating yet</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="py-3 pr-4 font-semibold text-slate-500">Availability</th>
                {selected.map((prod) => {
                  const maxStock = getMaxCartQuantity(prod);
                  const outOfStock = maxStock <= 0;
                  return (
                    <td key={prod.id} className="px-3 py-3">
                      <span
                        className={`font-semibold ${
                          outOfStock ? "text-rose-600" : "text-emerald-700"
                        }`}
                      >
                        {outOfStock
                          ? "Out of stock"
                          : prod.stock !== undefined
                            ? `In stock (${prod.stock})`
                            : "In stock"}
                      </span>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th className="py-3 pr-4 font-semibold text-slate-500">Finish / SKU</th>
                {selected.map((prod) => (
                  <td key={prod.id} className="px-3 py-3 text-slate-600">
                    {prod.colorway ?? prod.sku ?? `UM-${prod.id}`}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="py-3 pr-4 font-semibold text-slate-500">Highlights</th>
                {selected.map((prod) => (
                  <td key={prod.id} className="px-3 py-3 text-slate-600">
                    {prod.specs && prod.specs.length > 0 ? (
                      <ul className="list-disc space-y-1 pl-4">
                        {prod.specs.slice(0, 3).map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    ) : (
                      <span>{prod.description || "Genuine UrbanMarket product"}</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th className="py-3 pr-4 font-semibold text-slate-500">Action</th>
                {selected.map((prod) => {
                  const outOfStock = getMaxCartQuantity(prod) <= 0;
                  return (
                    <td key={prod.id} className="px-3 py-3">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => onAddToCart(prod)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0e3a73] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#092952] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                      >
                        <CartIcon className="h-3.5 w-3.5" />
                        {outOfStock ? "Out of stock" : "Add to cart"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
