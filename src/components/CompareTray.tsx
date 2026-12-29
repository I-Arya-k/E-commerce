import { formatPrice } from "../format";
import { MAX_COMPARE_ITEMS, useCompareStore } from "../store/compareStore";
import type { Product } from "../types";
import { CloseIcon } from "./Icons";

interface CompareTrayProps {
  products: Product[];
}

export function CompareTray({ products }: CompareTrayProps) {
  const compareIds = useCompareStore((s) => s.compareIds);
  const removeCompare = useCompareStore((s) => s.removeCompare);
  const clearCompare = useCompareStore((s) => s.clearCompare);
  const openModal = useCompareStore((s) => s.openModal);

  if (compareIds.length === 0) return null;

  const selected = compareIds
    .map((id) => products.find((p) => String(p.id) === id))
    .filter((p): p is Product => Boolean(p));

  if (selected.length === 0) return null;

  return (
    <aside
      aria-label="Product comparison tray"
      className="fixed bottom-16 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-md md:bottom-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-bold text-[#0e3a73]">
            Compare ({selected.length}/{MAX_COMPARE_ITEMS})
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {selected.map((prod) => (
              <div
                key={prod.id}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-2 text-xs"
              >
                <img
                  src={prod.image}
                  alt=""
                  className="h-7 w-7 rounded-md bg-white object-cover"
                />
                <div className="max-w-[115px]">
                  <p className="truncate font-semibold text-[#111827]">{prod.name}</p>
                  <p className="text-[10px] text-slate-500">{formatPrice(prod.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeCompare(prod.id)}
                  aria-label={`Remove ${prod.name} from comparison`}
                  className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-[#111827]"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#111827]"
          >
            Clear
          </button>
          <button
            type="button"
            disabled={selected.length < 2}
            onClick={openModal}
            className="rounded-full bg-[#0e3a73] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#092952] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {selected.length < 2 ? "Pick 1 more" : `Compare ${selected.length} items`}
          </button>
        </div>
      </div>
    </aside>
  );
}
