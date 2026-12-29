import { formatPrice } from "../format";
import { getMaxCartQuantity, useCartStore } from "../store/cartStore";
import { useCompareStore } from "../store/compareStore";
import { useWishlistStore } from "../store/wishlistStore";
import type { Product } from "../types";
import { CartIcon, HeartIcon, StarIcon } from "./Icons";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  onNotify?: (message: string) => void;
}

export function ProductCard({
  product,
  onAddToCart,
  onQuickView,
  onToggleWishlist,
  onNotify,
}: ProductCardProps) {
  const inCart = useCartStore(
    (s) => s.items.find((i) => i.id === product.id)?.quantity ?? 0,
  );
  const decrease = useCartStore((s) => s.decrease);
  const isSaved = useWishlistStore((s) =>
    s.items.some((i) => String(i.id) === String(product.id)),
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isComparing = useCompareStore((s) =>
    s.compareIds.includes(String(product.id)),
  );
  const toggleCompare = useCompareStore((s) => s.toggleCompare);

  const maxStock = getMaxCartQuantity(product);
  const outOfStock = maxStock <= 0;
  const atMaxInCart = !outOfStock && inCart >= maxStock;
  const headingId = `product-${product.id}-name`;

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

  const handleCompareClick = () => {
    const res = toggleCompare(product);
    if (res.limitReached) {
      onNotify?.("You can compare up to 3 products at a time.");
    } else if (res.added) {
      onNotify?.(`Added ${product.name} to comparison.`);
    }
  };

  return (
    <li>
      <article
        aria-labelledby={headingId}
        className="group flex h-full flex-col"
      >
        {/* Clean Borderless Photo Frame */}
        <div className="relative overflow-hidden rounded-2xl bg-[#f5f6f8]">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="block aspect-square w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e3a73]"
          >
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={(e) => {
                if (
                  product.fallbackImage &&
                  e.currentTarget.src !== product.fallbackImage
                ) {
                  e.currentTarget.src = product.fallbackImage;
                }
              }}
              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
            />
          </button>

          {discountPct > 0 && (
            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0e3a73] shadow-2xs">
              -{discountPct}%
            </span>
          )}

          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCompareClick}
              aria-pressed={isComparing}
              aria-label={
                isComparing
                  ? `Remove ${product.name} from compare`
                  : `Compare ${product.name}`
              }
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold backdrop-blur-xs transition focus-visible:outline-2 focus-visible:outline-[#0e3a73] ${
                isComparing
                  ? "bg-[#0e3a73] text-white opacity-100"
                  : "bg-white/90 text-slate-600 opacity-0 hover:bg-white hover:text-[#111827] group-hover:opacity-100 focus-visible:opacity-100"
              }`}
            >
              {isComparing ? "Comparing" : "Compare"}
            </button>

            <button
              type="button"
              onClick={() => {
                if (onToggleWishlist) {
                  onToggleWishlist(product);
                } else {
                  toggleWishlist(product);
                }
              }}
              aria-label={
                isSaved
                  ? `Remove ${product.name} from saved`
                  : `Save ${product.name}`
              }
              aria-pressed={isSaved}
              className={`flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-xs transition hover:bg-white hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-[#0e3a73] ${
                isSaved
                  ? "text-rose-600 opacity-100"
                  : "text-slate-500 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              }`}
            >
              <HeartIcon filled={isSaved} className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content aligned for uniform multi-line scanning */}
        <div className="flex flex-1 flex-col pt-3.5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="truncate font-medium">
              {product.category}
              {product.colorway ? ` / ${product.colorway}` : ""}
            </span>
            {product.rating !== undefined && (
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#111827]">
                <StarIcon className="h-3 w-3 text-amber-400" />
                {product.rating.toFixed(1)}
                {product.reviewCount ? (
                  <span className="font-normal text-slate-400">
                    ({product.reviewCount})
                  </span>
                ) : null}
              </span>
            )}
          </div>

          <h3
            id={headingId}
            className="mt-1.5 min-h-[2.5rem] text-[15px] font-semibold leading-snug text-[#111827]"
          >
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="line-clamp-2 text-left transition hover:text-[#0e3a73]"
            >
              {product.name}
            </button>
          </h3>

          <div className="mt-auto flex items-end justify-between gap-3 pt-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-[16px] font-bold tracking-tight text-[#111827]">
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-xs text-slate-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              {typeof product.stock === "number" && product.stock <= 5 && (
                <p
                  className={`mt-0.5 text-[11px] font-medium ${
                    outOfStock ? "text-rose-600" : "text-amber-700"
                  }`}
                >
                  {outOfStock ? "Out of stock" : `Only ${product.stock} left`}
                </p>
              )}
            </div>

            {/* Inline cart stepper keeps the main Add button stably mounted */}
            <div className="flex shrink-0 items-center gap-1.5">
              {inCart > 0 && !outOfStock && !atMaxInCart && (
                <>
                  <button
                    type="button"
                    onClick={() => decrease(product.id)}
                    aria-label={`Decrease ${product.name} quantity in cart`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-[#111827] transition hover:border-[#0e3a73] hover:text-[#0e3a73]"
                  >
                    -
                  </button>
                  <span className="min-w-[1.25rem] text-center text-xs font-bold text-[#111827]">
                    {inCart}
                  </span>
                </>
              )}

              <button
                type="button"
                disabled={outOfStock || atMaxInCart}
                onClick={() => onAddToCart(product)}
                aria-label={`Add ${product.name} to cart`}
                className={
                  outOfStock || atMaxInCart
                    ? "shrink-0 cursor-not-allowed rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-500"
                    : inCart > 0
                      ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0e3a73] text-sm font-bold text-white transition hover:bg-[#092952] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e3a73]"
                      : "relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-[#111827] transition hover:border-[#0e3a73] hover:bg-[#0e3a73] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e3a73]"
                }
              >
                {outOfStock ? (
                  "Out of stock"
                ) : atMaxInCart ? (
                  `Max in cart (${inCart}/${maxStock})`
                ) : inCart > 0 ? (
                  "+"
                ) : (
                  <CartIcon className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
