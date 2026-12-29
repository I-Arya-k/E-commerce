import { useMemo, useState } from "react";
import { formatPrice } from "../format";
import { getMaxCartQuantity } from "../store/cartStore";
import { useWishlistStore } from "../store/wishlistStore";
import type { Product } from "../types";
import { CartIcon, HeartIcon } from "./Icons";

const fallbackFor = (p?: Product) => (e: { currentTarget: HTMLImageElement }) => {
  if (p?.fallbackImage && e.currentTarget.src !== p.fallbackImage) {
    e.currentTarget.src = p.fallbackImage;
  }
};

const offPct = (p: Product) =>
  p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;

const saveAmount = (p: Product) =>
  p.originalPrice && p.originalPrice > p.price ? p.originalPrice - p.price : 0;

// Exact CG Digital pastel bento card palette
const CATEGORY_CARD_STYLES = [
  { bg: "bg-[#f7c948]", text: "text-[#111827]", sub: "text-[#111827]/75" },
  { bg: "bg-[#b9dcf6]", text: "text-[#111827]", sub: "text-[#111827]/75" },
  { bg: "bg-[#f7e7eb]", text: "text-[#111827]", sub: "text-slate-600" },
  { bg: "bg-[#d8efe7]", text: "text-[#111827]", sub: "text-slate-600" },
  { bg: "bg-[#efe6f7]", text: "text-[#111827]", sub: "text-slate-600" },
  { bg: "bg-[#e8effc]", text: "text-[#111827]", sub: "text-slate-600" },
  { bg: "bg-[#faecc8]", text: "text-[#111827]", sub: "text-slate-600" },
  { bg: "bg-[#ebe8fa]", text: "text-[#111827]", sub: "text-slate-600" },
];

interface ShowcaseProps {
  products: Product[];
  onSelectCategory: (category: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
}

export function Showcase({
  products,
  onSelectCategory,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
}: ShowcaseProps) {
  const [dealsFilter, setDealsFilter] = useState<string>("Everything");
  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))),
    [products],
  );

  // Top Deals Live row: 4 items with Spotlight first
  const essentials = useMemo(() => {
    const inStockFirst = [...products].sort((a, b) => {
      const aOk = getMaxCartQuantity(a) > 0 ? 1 : 0;
      const bOk = getMaxCartQuantity(b) > 0 ? 1 : 0;
      if (aOk !== bOk) return bOk - aOk;
      return offPct(b) - offPct(a);
    });
    return inStockFirst.slice(0, 4);
  }, [products]);

  const dealCategories = useMemo(
    () => ["Everything", ...categories.slice(0, 5)],
    [categories],
  );

  // Biggest savings right now: filterable by category
  const savingsDeals = useMemo(() => {
    const pool =
      dealsFilter === "Everything"
        ? products
        : products.filter((p) => p.category === dealsFilter);
    return [...pool]
      .sort((a, b) => {
        const diffSave = saveAmount(b) - saveAmount(a);
        if (diffSave !== 0) return diffSave;
        return b.price - a.price;
      })
      .slice(0, 3);
  }, [dealsFilter, products]);

  const choose = (category: string) => {
    onSelectCategory(category);
    document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" });
  };

  // Balanced bento column spans: 2 wide top cards + 3 per row below (zero orphan gaps)
  const getCategorySpanClass = (idx: number, total: number): string => {
    if (total === 1) return "sm:col-span-2 lg:col-span-6";
    if (total === 2) return "lg:col-span-3";
    if (idx < 2) return "lg:col-span-3";
    const remainingAfterTwo = total - 2;
    const posInRest = idx - 2;
    const remainderMod3 = remainingAfterTwo % 3;
    const lastRowStart = remainingAfterTwo - remainderMod3;
    if (remainderMod3 === 1 && posInRest >= lastRowStart) {
      return "sm:col-span-2 lg:col-span-6";
    }
    if (remainderMod3 === 2 && posInRest >= lastRowStart) {
      return "lg:col-span-3";
    }
    return "lg:col-span-2";
  };

  const handleHeart = (p: Product) => {
    if (onToggleWishlist) {
      onToggleWishlist(p);
    } else {
      toggleWishlist(p);
    }
  };

  const isSaved = (id: number | string) =>
    wishlistItems.some((item) => String(item.id) === String(id));

  return (
    <>
      {/* 1. Explore categories designed for your everyday needs (CG Digital Pastel Bento) */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
            Explore categories designed for your everyday needs
          </h2>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {categories.map((c, idx) => {
            const catProducts = products.filter((p) => p.category === c);
            const sample = catProducts[0];
            const palette = CATEGORY_CARD_STYLES[idx % CATEGORY_CARD_STYLES.length];
            const isHeroRow = idx < 2;
            const spanClass = getCategorySpanClass(idx, categories.length);
            const subLabels = catProducts.slice(0, isHeroRow ? 5 : 3).map((p) => p.name);

            return (
              <li key={c} className={spanClass}>
                <button
                  type="button"
                  onClick={() => choose(c)}
                  className={`group flex h-full w-full items-center justify-between gap-4 overflow-hidden rounded-2xl ${palette.bg} ${
                    isHeroRow ? "min-h-[180px] p-6" : "min-h-[148px] p-5"
                  } text-left transition hover:-translate-y-0.5 hover:shadow-md`}
                >
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`${
                        isHeroRow ? "text-xl sm:text-2xl" : "text-base sm:text-lg"
                      } font-extrabold tracking-tight ${palette.text}`}
                    >
                      {c}
                    </h3>
                    <ul className={`mt-2.5 space-y-0.5 text-xs ${palette.sub}`}>
                      {subLabels.map((itemName) => (
                        <li key={itemName} className="truncate">
                          {itemName}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`shrink-0 overflow-hidden rounded-xl bg-white shadow-xs ${
                      isHeroRow ? "h-28 w-28 sm:h-36 sm:w-36" : "h-20 w-20 sm:h-24 sm:w-24"
                    }`}
                  >
                    <img
                      onError={fallbackFor(sample)}
                      src={sample?.image}
                      alt=""
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 2. Top Deals Live! (Mint Spotlight Card + 3 Clean Cards) */}
      {essentials.length > 0 && (
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
                Top Deals Live!
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Find What You Need - Click on &ldquo;View All&rdquo; to Explore All Products.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectCategory("");
                document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" });
              }}
              className="text-xs font-semibold text-[#0e3a73] hover:underline sm:text-sm"
            >
              View all &rsaquo;
            </button>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            {essentials.map((p, idx) => {
              const isSpotlight = idx === 0;
              const discount = offPct(p);
              const outOfStock = getMaxCartQuantity(p) <= 0;
              const saved = isSaved(p.id);
              const bullets =
                p.specs && p.specs.length > 0
                  ? p.specs.slice(0, 3)
                  : p.description
                      .split(/[.,]/)
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 3);

              return (
                <li
                  key={p.id}
                  className={`relative flex flex-col overflow-hidden rounded-2xl p-5 transition hover:shadow-md ${
                    isSpotlight
                      ? "bg-[#97dcc4] text-[#111827]"
                      : "border border-slate-200/80 bg-white text-[#111827]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isSpotlight
                          ? "bg-white/85 text-[#0e3a73]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleHeart(p)}
                      aria-label={saved ? `Unsave ${p.name}` : `Save deal ${p.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-slate-600 transition hover:text-[#d9232d]"
                    >
                      <HeartIcon
                        filled={saved}
                        className={`h-4 w-4 ${saved ? "text-[#d9232d]" : ""}`}
                      />
                    </button>
                  </div>

                  {isSpotlight ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onQuickView(p)}
                        className="mt-3 text-left"
                      >
                        <h3 className="text-lg font-extrabold leading-snug text-[#111827] hover:text-[#0e3a73]">
                          {p.name}
                        </h3>
                      </button>
                      {bullets.length > 0 && (
                        <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-[#111827]/80">
                          {bullets.map((line) => (
                            <li key={line} className="line-clamp-1">
                              {line}
                            </li>
                          ))}
                        </ul>
                      )}
                      <button
                        type="button"
                        aria-label={`View deal: ${p.name}`}
                        onClick={() => onQuickView(p)}
                        className="my-4 block aspect-[4/3] w-full overflow-hidden rounded-xl bg-white"
                      >
                        <img
                          onError={fallbackFor(p)}
                          src={p.image}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        aria-label={`View deal: ${p.name}`}
                        onClick={() => onQuickView(p)}
                        className="my-3.5 block aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-50"
                      >
                        <img
                          onError={fallbackFor(p)}
                          src={p.image}
                          alt=""
                          className="h-full w-full object-cover transition duration-300 hover:scale-105"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickView(p)}
                        className="text-left"
                      >
                        <h3 className="line-clamp-2 text-sm font-bold text-[#111827] hover:text-[#0e3a73]">
                          {p.name}
                        </h3>
                      </button>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                        {p.colorway ?? p.description}
                      </p>
                    </>
                  )}

                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <div>
                      <p className="text-lg font-extrabold text-[#111827]">
                        {formatPrice(p.price)}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs">
                        {p.originalPrice && (
                          <span className="text-slate-500 line-through">
                            {formatPrice(p.originalPrice)}
                          </span>
                        )}
                        {discount > 0 && (
                          <span className="font-bold text-[#15803d]">
                            {discount}% off
                          </span>
                        )}
                      </div>
                    </div>

                    {onAddToCart && (
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => onAddToCart(p)}
                        aria-label={`Quick add ${p.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0e3a73] text-white shadow-xs transition hover:bg-[#092952] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        <CartIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 3. Biggest savings right now (CG Digital Coral / Cream / Mint Bento) */}
      {savingsDeals.length > 0 && (
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
              Biggest savings right now
            </h2>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {dealCategories.map((cat) => {
              const active = dealsFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDealsFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#0e3a73] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#111827]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
            {savingsDeals[0] && (() => {
              const heroDeal = savingsDeals[0];
              const savedRs = saveAmount(heroDeal);
              return (
                <button
                  type="button"
                  onClick={() => onQuickView(heroDeal)}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-[#f7a889] p-6 text-left transition hover:shadow-md sm:p-8"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#111827]/75">
                      {savedRs > 0 ? "Save" : "Top Pick"}
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#111827]">
                      {savedRs > 0 ? formatPrice(savedRs) : formatPrice(heroDeal.price)}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#111827]/85">
                      {heroDeal.name}
                    </p>
                  </div>

                  <div className="mt-5 aspect-[16/10] w-full overflow-hidden rounded-xl bg-white">
                    <img
                      onError={fallbackFor(heroDeal)}
                      src={heroDeal.image}
                      alt=""
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
              );
            })()}

            <div className="grid gap-5 sm:grid-cols-2">
              {savingsDeals.slice(1).map((deal, idx) => {
                const savedRs = saveAmount(deal);
                const tint = idx === 0 ? "bg-[#fdf1c7]" : "bg-[#d7efe5]";
                return (
                  <button
                    key={deal.id}
                    type="button"
                    onClick={() => onQuickView(deal)}
                    className={`group flex flex-col justify-between overflow-hidden rounded-2xl ${tint} p-5 text-left transition hover:shadow-md`}
                  >
                    <div>
                      <span className="inline-block rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-[#111827]">
                        {savedRs > 0 ? `Save ${formatPrice(savedRs)}` : deal.category}
                      </span>
                      <div className="my-4 aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                        <img
                          onError={fallbackFor(deal)}
                          src={deal.image}
                          alt=""
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>
                    <div>
                      <p className="line-clamp-2 text-sm font-bold text-[#111827]">
                        {deal.name}
                      </p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-[#111827]">
                          {formatPrice(deal.price)}
                        </span>
                        {deal.originalPrice && (
                          <span className="text-xs text-slate-500 line-through">
                            {formatPrice(deal.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
