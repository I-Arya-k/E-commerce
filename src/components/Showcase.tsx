import { useMemo, useRef, useState } from "react";
import { formatPrice } from "../format";
import { getMaxCartQuantity } from "../store/cartStore";
import { usePromoStore } from "../store/promoStore";
import type { Product } from "../types";
import { getEntityHighlight } from "../utils/entityHighlights";
import { ArrowRightIcon } from "./Icons";
import { ProductCard } from "./ProductCard";

const fallbackFor = (p?: Product) => (e: { currentTarget: HTMLImageElement }) => {
  if (p?.fallbackImage && e.currentTarget.src !== p.fallbackImage) {
    e.currentTarget.src = p.fallbackImage;
  }
};

const offPct = (p: Product) =>
  p.originalPrice && p.originalPrice > p.price
    ? Math.round((1 - p.price / p.originalPrice) * 100)
    : 0;

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Appliances: "Refrigerators, washers & home comfort",
  Electronics: "Headphones, wearables & studio audio",
  Mobiles: "Smartphones & everyday connectivity",
  "TV & Audio": "Smart TVs, QLED displays & speakers",
  Kitchen: "Cookers, cookware & daily appliances",
  Accessories: "Backpacks, notebooks & carry gear",
  Home: "Lighting, drinkware & modern living",
  Workspace: "Keyboards, mats & desk essentials",
};

const BUDGET_BANDS = [
  {
    id: "under-5k",
    badge: "Everyday Essentials",
    title: "Under Rs. 5,000",
    hint: "Smart home & kitchen upgrades",
    min: "",
    max: "5000",
    tint: "border-[#CCE7D8] bg-[#F3FAF6]",
    badgeClass: "bg-[#EAF5EF] text-[#16865B]",
  },
  {
    id: "5k-20k",
    badge: "Sweet Spot",
    title: "Rs. 5,000 - 20,000",
    hint: "Audio gear, gadgets & daily picks",
    min: "5000",
    max: "20000",
    tint: "border-[#D6E6F7] bg-[#EEF5FC]",
    badgeClass: "bg-white text-[#123C70]",
  },
  {
    id: "20k-50k",
    badge: "Home Upgrades",
    title: "Rs. 20,000 - 50,000",
    hint: "Smartphones, TVs & appliances",
    min: "20000",
    max: "50000",
    tint: "border-[#F7E5B7] bg-[#FEFBF2]",
    badgeClass: "bg-[#FEF7E6] text-[#9A6700]",
  },
  {
    id: "above-50k",
    badge: "Flagship Tech",
    title: "Above Rs. 50,000",
    hint: "QLED screens & major appliances",
    min: "50000",
    max: "",
    tint: "border-[#E3D6F5] bg-[#F7F4FC]",
    badgeClass: "bg-[#F3EEFA] text-[#5B3D99]",
  },
] as const;

function takeUniqueProducts(
  candidates: Product[],
  excludeIds: Set<string>,
  count: number,
  fallbackPool: Product[],
): Product[] {
  const picked: Product[] = [];
  const pickedIds = new Set<string>();

  for (const item of candidates) {
    const id = String(item.id);
    if (!excludeIds.has(id) && !pickedIds.has(id)) {
      picked.push(item);
      pickedIds.add(id);
      if (picked.length >= count) return picked;
    }
  }

  for (const item of fallbackPool) {
    const id = String(item.id);
    if (!pickedIds.has(id)) {
      picked.push(item);
      pickedIds.add(id);
      if (picked.length >= count) break;
    }
  }
  return picked;
}

interface ShowcaseProps {
  products: Product[];
  onSelectCategory: (category: string) => void;
  onApplyBudget?: (min: string, max: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  onNotify?: (message: string) => void;
}

export function Showcase({
  products,
  onSelectCategory,
  onApplyBudget,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
  onNotify,
}: ShowcaseProps) {
  const [dealsTab, setDealsTab] = useState<string>("All");
  const trendingTrackRef = useRef<HTMLUListElement>(null);

  const promos = usePromoStore((s) => s.promos);
  const collectedCode = usePromoStore((s) => s.collectedCode);
  const collectPromo = usePromoStore((s) => s.collectPromo);
  const activePromo = promos.find((p) => p.isActive);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
    [products],
  );

  // Interactive category tabs for Featured Deals
  const dealTabs = useMemo(() => ["All", ...categories.slice(0, 5)], [categories]);

  const featuredDeals = useMemo(() => {
    const scoped =
      dealsTab === "All"
        ? products
        : products.filter((p) => p.category === dealsTab);
    return [...scoped]
      .sort((a, b) => {
        const dDiff = offPct(b) - offPct(a);
        if (dDiff !== 0) return dDiff;
        const aStock = getMaxCartQuantity(a) > 0 ? 1 : 0;
        const bStock = getMaxCartQuantity(b) > 0 ? 1 : 0;
        return bStock - aStock;
      })
      .slice(0, 4);
  }, [dealsTab, products]);

  // Distinct items for Best Sellers, Trending Products, Promotional Collection, and Recently Added
  const { bestSellers, trendingProducts, promoCollection, recentlyAdded } =
    useMemo(() => {
      const usedIds = new Set<string>(featuredDeals.map((p) => String(p.id)));

      const bestPool = [...products].sort((a, b) => {
        const scoreA = (a.rating ?? 0) * 1000 + (a.reviewCount ?? 0);
        const scoreB = (b.rating ?? 0) * 1000 + (b.reviewCount ?? 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return b.price - a.price;
      });
      const best = takeUniqueProducts(bestPool, usedIds, 4, products);
      best.forEach((p) => usedIds.add(String(p.id)));

      const categoryInterleaved: Product[] = [];
      const maxCatLen = Math.max(
        1,
        ...categories.map((cat) => products.filter((p) => p.category === cat).length),
      );
      for (let round = 0; round < maxCatLen; round += 1) {
        for (const cat of categories) {
          const itemsInCat = products.filter((p) => p.category === cat);
          if (itemsInCat[round]) {
            categoryInterleaved.push(itemsInCat[round]);
          }
        }
      }
      const trending = takeUniqueProducts(categoryInterleaved, usedIds, 8, products);
      trending.forEach((p) => usedIds.add(String(p.id)));

      const newestFirst = [...products].sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
      });
      const recent = takeUniqueProducts(newestFirst, usedIds, 4, newestFirst);

      const promoSorted = [...products].sort((a, b) => {
        const saveA = a.originalPrice && a.originalPrice > a.price ? a.originalPrice - a.price : 0;
        const saveB = b.originalPrice && b.originalPrice > b.price ? b.originalPrice - b.price : 0;
        if (saveB !== saveA) return saveB - saveA;
        return b.price - a.price;
      });
      const leadPromo = promoSorted[0];
      const promoExcludes = new Set<string>(leadPromo ? [String(leadPromo.id)] : []);
      const supportingPromo = takeUniqueProducts(
        newestFirst,
        promoExcludes,
        3,
        promoSorted.slice(1),
      );

      return {
        bestSellers: best,
        trendingProducts: trending,
        promoCollection: { lead: leadPromo, supporting: supportingPromo },
        recentlyAdded: recent,
      };
    }, [categories, featuredDeals, products]);

  const brands = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const clean = p.brand?.trim();
      if (clean) {
        map.set(clean, (map.get(clean) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [products]);

  const jumpToCatalog = (cat = "") => {
    onSelectCategory(cat);
    document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" });
  };

  const scrollTrending = (direction: -1 | 1) => {
    trendingTrackRef.current?.scrollBy?.({
      left: direction * 340,
      behavior: "smooth",
    });
  };

  const handleCollectHomePromo = (code: string) => {
    collectPromo(code);
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code).catch(() => {});
    }
    onNotify?.(`Promo ${code} collected! It will auto-fill in your cart.`);
  };

  return (
    <div className="min-w-0 space-y-8 sm:space-y-12">
      {/* C. Explore Categories: Top 2 Wide Editorial Feature Tiles + Grid Below */}
      <section aria-label="Explore Categories">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-block rounded-md bg-[#EEF5FC] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#123C70]">
              Departments
            </span>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#202B3C] sm:text-2xl">
              Explore Categories
            </h2>
            <p className="mt-1 text-xs text-[#687386] sm:text-sm">
              Jump directly into the department you are shopping for today.
            </p>
          </div>
          <button
            type="button"
            onClick={() => jumpToCatalog("")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#123C70] hover:underline"
          >
            <span>View All</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-6">
          {categories.map((cat, idx) => {
            const catProducts = products.filter((p) => p.category === cat);
            const sample = catProducts[0];
            const tint = getEntityHighlight(cat);
            const isTopRow = idx < 2 && categories.length >= 2;
            const spanClass = isTopRow
              ? "col-span-2 sm:col-span-1 lg:col-span-3"
              : idx >= categories.length - (Math.max(0, categories.length - 2) % 3) &&
                  (categories.length - 2) % 3 === 1
                ? "col-span-2 lg:col-span-6"
                : idx >= categories.length - (Math.max(0, categories.length - 2) % 3) &&
                    (categories.length - 2) % 3 === 2
                  ? "col-span-1 lg:col-span-3"
                  : "col-span-1 lg:col-span-2";
            const desc =
              CATEGORY_DESCRIPTIONS[cat] ??
              `${catProducts.length} product${catProducts.length === 1 ? "" : "s"}`;

            return (
              <li key={cat} className={spanClass}>
                <button
                  type="button"
                  onClick={() => jumpToCatalog(cat)}
                  className={`group flex h-full w-full items-center justify-between gap-2.5 rounded-xl border ${tint.border} ${tint.card} ${
                    isTopRow ? "min-h-[110px] p-4 sm:min-h-[146px] sm:p-6" : "min-h-[96px] p-3 sm:min-h-[118px] sm:p-4"
                  } text-left transition hover:-translate-y-0.5 hover:shadow-md`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded bg-white/85 px-1.5 py-0.5 text-[10px] font-bold text-[#123C70] sm:px-2">
                      {catProducts.length} {catProducts.length === 1 ? "item" : "items"}
                    </span>
                    <h3
                      className={`mt-1.5 truncate font-extrabold tracking-tight text-[#202B3C] group-hover:text-[#123C70] sm:mt-2 ${
                        isTopRow ? "text-base sm:text-xl" : "text-xs sm:text-base"
                      }`}
                    >
                      {cat}
                    </h3>
                    <p className="mt-0.5 hidden line-clamp-2 text-xs text-[#687386] sm:block">
                      {desc}
                    </p>
                  </div>

                  <div
                    className={`shrink-0 overflow-hidden rounded-lg border border-white bg-white shadow-2xs sm:rounded-xl ${
                      isTopRow ? "h-16 w-16 sm:h-28 sm:w-28" : "h-12 w-12 sm:h-20 sm:w-20"
                    }`}
                  >
                    <img
                      src={sample?.image}
                      alt=""
                      loading="lazy"
                      onError={fallbackFor(sample)}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* D. Featured Deals + Interactive Tabs + Live Promo Collect Strip */}
      {featuredDeals.length > 0 && (
        <section aria-label="Featured Deals" className="rounded-xl border border-[#F7E5B7] bg-[#FEFBF2] p-3.5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-md bg-[#F5B82E]/25 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#9A6700]">
                Deals &amp; Offers
              </span>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#202B3C] sm:text-2xl">
                Featured Deals
              </h2>
              <p className="mt-1 text-xs text-[#687386] sm:text-sm">
                Switch tabs to explore top price drops across departments.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {activePromo && (
                <div className="flex items-center gap-2 rounded-lg border border-[#CCE7D8] bg-white px-3 py-1.5 text-xs">
                  <span className="font-bold text-[#16865B]">{activePromo.code}</span>
                  <span className="hidden text-[#687386] sm:inline">
                    ({activePromo.description})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCollectHomePromo(activePromo.code)}
                    className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold transition ${
                      collectedCode === activePromo.code
                        ? "bg-[#EAF5EF] text-[#16865B]"
                        : "bg-[#16865B] text-white hover:bg-[#126b48]"
                    }`}
                  >
                    {collectedCode === activePromo.code ? "Collected" : "Collect"}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => jumpToCatalog(dealsTab === "All" ? "" : dealsTab)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#123C70] hover:underline"
              >
                <span>View All</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 sm:mb-5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0" role="tablist" aria-label="Deal department tabs">
            {dealTabs.map((tab) => {
              const selected = dealsTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setDealsTab(tab)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition sm:px-3.5 sm:py-1.5 ${
                    selected
                      ? "bg-[#123C70] text-white shadow-2xs"
                      : "border border-[#E5E9F0] bg-white text-[#687386] hover:border-[#123C70]/40 hover:text-[#202B3C]"
                  }`}
                >
                  {tab === "All" ? "All Deals" : tab}
                </button>
              );
            })}
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featuredDeals.map((product) => (
              <ProductCard
                key={`deal-${product.id}`}
                product={product}
                variant="showcase"
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </ul>
        </section>
      )}

      {/* Interactive Shop by Budget Quick Finder */}
      {onApplyBudget && (
        <section aria-label="Shop by Budget">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="inline-block rounded-md bg-[#F3EEFA] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5B3D99]">
                Quick Finder
              </span>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#202B3C] sm:text-2xl">
                Shop by Budget
              </h2>
            </div>
            <span className="text-xs text-[#687386]">
              Jump directly to items within your target Rs. range
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
            {BUDGET_BANDS.map((band) => (
              <button
                key={band.id}
                type="button"
                onClick={() => {
                  onApplyBudget(band.min, band.max);
                  document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" });
                }}
                className={`group flex flex-col justify-between rounded-xl border ${band.tint} p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm sm:p-4`}
              >
                <span className={`inline-block self-start rounded px-2 py-0.5 text-[10px] font-bold ${band.badgeClass}`}>
                  {band.badge}
                </span>
                <div className="mt-2.5 flex items-center justify-between gap-2 sm:mt-3">
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-[#202B3C] group-hover:text-[#123C70] sm:text-base">
                      {band.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[#687386]">{band.hint}</p>
                  </div>
                  <ArrowRightIcon className="h-4 w-4 shrink-0 text-[#123C70] transition group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* E. Best Sellers (Ranked #1 - #4) */}
      {bestSellers.length > 0 && (
        <section aria-label="Best Sellers" className="rounded-xl border border-[#CCE7D8] bg-[#F3FAF6] p-3.5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-block rounded-md bg-[#EAF5EF] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#16865B]">
                Customer Favorites
              </span>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#202B3C] sm:text-2xl">
                Best Sellers
              </h2>
              <p className="mt-1 text-xs text-[#687386] sm:text-sm">
                Ranked top picks across UrbanMarket categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToCatalog("")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#123C70] hover:underline"
            >
              <span>Explore All</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {bestSellers.map((product, index) => (
              <ProductCard
                key={`best-${product.id}`}
                product={product}
                variant="showcase"
                rankBadge={`#${index + 1} Pick`}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </ul>
        </section>
      )}

      {/* F. Trending Products (Horizontal Carousel) */}
      {trendingProducts.length > 0 && (
        <section aria-label="Trending Products" className="min-w-0 rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] p-3.5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-block rounded-md bg-[#F3EEFA] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5B3D99]">
                Trending Carousel
              </span>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#202B3C] sm:text-2xl">
                Trending Products
              </h2>
              <p className="mt-1 text-xs text-[#687386] sm:text-sm">
                Scroll horizontally to discover standout items across categories.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTrending(-1)}
                aria-label="Scroll trending products left"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E9F0] bg-white text-[#202B3C] transition hover:border-[#123C70]"
              >
                &lsaquo;
              </button>
              <button
                type="button"
                onClick={() => scrollTrending(1)}
                aria-label="Scroll trending products right"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E9F0] bg-white text-[#202B3C] transition hover:border-[#123C70]"
              >
                &rsaquo;
              </button>
            </div>
          </div>

          <ul
            ref={trendingTrackRef}
            className="flex w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:gap-4"
          >
            {trendingProducts.map((product) => (
              <ProductCard
                key={`trend-${product.id}`}
                product={product}
                variant="showcase"
                listItemClassName="w-[172px] shrink-0 snap-start sm:w-[275px]"
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </ul>
        </section>
      )}

      {/* G. Promotional Collection (1 Large Feature Card + 3 Supporting Cards) */}
      {promoCollection.lead && (
        <section aria-label="Promotional Collection" className="min-w-0 pt-1 sm:pt-2">
          <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3 sm:mb-5">
            <div>
              <span className="inline-block rounded-md bg-[#FCEEF2] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#A62849]">
                Curated Spotlight
              </span>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-[#202B3C] sm:mt-1.5 sm:text-2xl">
                Promotional Collection
              </h2>
              <p className="mt-0.5 text-xs text-[#687386] sm:mt-1 sm:text-sm">
                Handpicked centerpiece showcase paired with complementary gear.
              </p>
            </div>
          </div>

          <div className="grid min-w-0 gap-3.5 sm:gap-5 lg:grid-cols-[1.05fr_1fr]">
            {(() => {
              const lead = promoCollection.lead;
              const savedRs =
                lead.originalPrice && lead.originalPrice > lead.price
                  ? lead.originalPrice - lead.price
                  : 0;
              const showLeadDesc =
                lead.description &&
                !lead.description.toLowerCase().startsWith(lead.name.toLowerCase());
              return (
                <div className="grid min-w-0 grid-cols-[108px_1fr] items-center gap-x-3.5 gap-y-3 rounded-xl border border-[#123C70]/15 bg-[#123C70] p-3.5 text-white sm:flex sm:flex-col sm:items-stretch sm:justify-between sm:p-7">
                  <div className="col-start-2 row-start-1 min-w-0 sm:order-1">
                    <span className="inline-block rounded-md bg-[#F5B82E] px-2 py-0.5 text-[10px] font-bold text-[#202B3C] sm:px-2.5 sm:text-[11px]">
                      {savedRs > 0 ? `Save ${formatPrice(savedRs)}` : lead.category}
                    </span>
                    <h3 className="mt-1.5 line-clamp-2 text-base font-extrabold leading-snug tracking-tight text-white sm:mt-3 sm:line-clamp-none sm:text-2xl">
                      {lead.name}
                    </h3>
                    {showLeadDesc && (
                      <p className="mt-1 hidden text-xs leading-relaxed text-slate-200 sm:mt-1.5 sm:block sm:text-sm">
                        {lead.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onQuickView(lead)}
                    className="col-start-1 row-start-1 block h-24 w-[108px] overflow-hidden rounded-lg bg-white sm:order-2 sm:my-5 sm:h-auto sm:aspect-[16/9] sm:w-full"
                  >
                    <img
                      src={lead.image}
                      alt={lead.name}
                      onError={fallbackFor(lead)}
                      className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
                    />
                  </button>

                  <div className="col-span-2 row-start-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 sm:order-3 sm:border-t-0 sm:pt-0">
                    <div>
                      <span className="text-lg font-extrabold text-white sm:text-2xl">
                        {formatPrice(lead.price)}
                      </span>
                      {lead.originalPrice && (
                        <span className="ml-2 text-xs text-slate-300 line-through">
                          {formatPrice(lead.originalPrice)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onQuickView(lead)}
                        className="rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 sm:px-4 sm:py-2"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        disabled={getMaxCartQuantity(lead) <= 0}
                        onClick={() => onAddToCart(lead)}
                        className="rounded-lg bg-[#F5B82E] px-3.5 py-1.5 text-xs font-bold text-[#202B3C] transition hover:bg-[#e5a920] disabled:opacity-50 sm:px-4 sm:py-2"
                      >
                        {getMaxCartQuantity(lead) <= 0 ? "Out of stock" : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="grid min-w-0 gap-2.5 sm:grid-cols-1 sm:gap-4">
              {promoCollection.supporting.map((item) => {
                const discount = offPct(item);
                const out = getMaxCartQuantity(item) <= 0;
                const tint = getEntityHighlight(item.category);
                return (
                  <div
                    key={`promo-sup-${item.id}`}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-[#E5E9F0] bg-white p-3 transition hover:border-[#123C70]/35 hover:shadow-xs sm:gap-4 sm:p-4"
                  >
                    <button
                      type="button"
                      onClick={() => onQuickView(item)}
                      className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F5F7FA] sm:h-20 sm:w-24"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={fallbackFor(item)}
                        className="h-full w-full object-cover"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${tint.pill}`}>
                          {item.category}
                        </span>
                        {discount > 0 && (
                          <span className="rounded bg-[#F5B82E] px-1.5 py-0.5 text-[10px] font-bold text-[#202B3C]">
                            -{discount}%
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickView(item)}
                        className="mt-1 block truncate text-left text-sm font-bold text-[#202B3C] hover:text-[#123C70]"
                      >
                        {item.name}
                      </button>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-sm font-extrabold text-[#123C70]">
                          {formatPrice(item.price)}
                        </span>
                        {item.originalPrice && (
                          <span className="text-xs text-[#687386] line-through">
                            {formatPrice(item.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={out}
                      onClick={() => onAddToCart(item)}
                      className="shrink-0 rounded-lg bg-[#123C70] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0E315C] disabled:bg-[#F5F7FA] disabled:text-[#687386]"
                    >
                      {out ? "Out" : "Add"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* H. Shop by Brands (Only rendered when real brand attributes exist in catalog) */}
      {brands.length > 0 && (
        <section aria-label="Shop by Brands" className="border-t border-[#E5E9F0] pt-10">
          <div className="mb-5">
            <span className="inline-block rounded-md bg-[#ECFAF8] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0E746B]">
              Verified Brands
            </span>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#202B3C] sm:text-2xl">
              Shop by Brands
            </h2>
            <p className="mt-1 text-xs text-[#687386] sm:text-sm">
              Brands currently stocked in the UrbanMarket catalog.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {brands.map((brand) => {
              const tint = getEntityHighlight(brand.name);
              return (
                <li key={brand.name}>
                  <button
                    type="button"
                    onClick={() => jumpToCatalog("")}
                    className={`flex w-full flex-col items-center justify-center rounded-xl border ${tint.border} ${tint.card} px-4 py-5 text-center transition hover:border-[#123C70]`}
                  >
                    <span className="text-sm font-extrabold tracking-tight text-[#123C70]">
                      {brand.name}
                    </span>
                    <span className="mt-1 text-[11px] text-[#687386]">
                      {brand.count} {brand.count === 1 ? "item" : "items"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* I. Recently Added */}
      {recentlyAdded.length > 0 && (
        <section aria-label="Recently Added" className="rounded-xl border border-[#CBEFE9] bg-[#F4FBFB] p-3.5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-block rounded-md bg-[#ECFAF8] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0E746B]">
                New Arrivals
              </span>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#202B3C] sm:text-2xl">
                Recently Added
              </h2>
              <p className="mt-1 text-xs text-[#687386] sm:text-sm">
                Latest arrivals added to the store catalog.
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToCatalog("")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#123C70] hover:underline"
            >
              <span>Browse Catalog</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {recentlyAdded.map((product) => (
              <ProductCard
                key={`new-${product.id}`}
                product={product}
                variant="showcase"
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
