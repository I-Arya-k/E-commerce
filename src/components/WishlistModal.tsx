import { useEffect, useRef } from "react";
import { formatPrice } from "../format";
import { getMaxCartQuantity } from "../store/cartStore";
import { useWishlistStore } from "../store/wishlistStore";
import type { Product } from "../types";
import { CartIcon, CloseIcon, HeartIcon } from "./Icons";

interface WishlistModalProps {
  open: boolean;
  products?: Product[];
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onNotify: (message: string) => void;
}

export function WishlistModal({
  open,
  products = [],
  onClose,
  onAddToCart,
  onQuickView,
  onNotify,
}: WishlistModalProps) {
  const { items, removeItem, clear } = useWishlistStore();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const catalogById = new Map(products.map((p) => [String(p.id), p]));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12233a]/55 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wishlist-title"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#e3e9f0] bg-[#f4f7fb] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#e3e9f0] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fff1f2] text-[#e11d48]">
              <HeartIcon filled className="h-4 w-4" />
            </span>
            <div>
              <h2 id="wishlist-title" className="text-lg font-extrabold text-[#12233a]">
                Saved Items ({items.length})
              </h2>
              <p className="text-xs text-[#5b6b80]">
                Products you bookmarked for later
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close saved items"
            className="rounded-full p-2 text-[#5b6b80] hover:bg-[#f4f7fb] hover:text-[#12233a]"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#c9d8e8] bg-white px-6 py-12 text-center">
              <p className="text-base font-bold text-[#12233a]">No saved items yet</p>
              <p className="mt-1 text-xs text-[#5b6b80]">
                Tap the heart icon on any product card to save it here.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((saved) => {
                const live = catalogById.get(String(saved.id)) ?? saved;
                const maxQty = getMaxCartQuantity(live);
                const outOfStock = maxQty <= 0;

                return (
                  <li
                    key={saved.id}
                    className="flex flex-wrap items-center gap-3.5 rounded-2xl border border-[#e3e9f0] bg-white p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onQuickView(live);
                      }}
                      className="shrink-0 overflow-hidden rounded-xl bg-[#f4f7fb]"
                    >
                      <img
                        src={live.image}
                        alt={live.name}
                        className="h-16 w-20 object-cover"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#0072bc]">
                        {live.category}
                      </p>
                      <p className="truncate text-sm font-bold text-[#12233a]">
                        {live.name}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs">
                        <span className="font-bold text-[#12233a]">
                          {formatPrice(live.price)}
                        </span>
                        {outOfStock && (
                          <span className="rounded-full bg-[#fff1f0] px-2 py-0.5 text-[10px] font-semibold text-[#b42318]">
                            Out of stock
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => {
                          onAddToCart(live);
                          removeItem(live.id);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0072bc] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b4f99] disabled:cursor-not-allowed disabled:bg-[#9aa9bc]"
                      >
                        <CartIcon className="h-3.5 w-3.5" />
                        <span>{outOfStock ? "Out of stock" : "Move to cart"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeItem(live.id);
                          onNotify(`Removed ${live.name} from saved items.`);
                        }}
                        className="rounded-full border border-[#c9d8e8] px-3 py-1.5 text-xs font-semibold text-[#5b6b80] hover:border-[#b42318] hover:text-[#b42318]"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex justify-end border-t border-[#e3e9f0] bg-white px-6 py-3">
            <button
              type="button"
              onClick={() => {
                clear();
                onNotify("Cleared all saved items.");
              }}
              className="rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              Clear Saved
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
