import { useEffect, useMemo, useRef, useState } from "react";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import { getMaxCartQuantity, useCartStore } from "../store/cartStore";
import { useCompareStore } from "../store/compareStore";
import { useOrderStore } from "../store/orderStore";
import { usePromoStore } from "../store/promoStore";
import { useRecentStore } from "../store/recentStore";
import { useReviewStore } from "../store/reviewStore";
import { useWishlistStore } from "../store/wishlistStore";
import type { Product } from "../types";
import {
  MAP_PRESET_LOCATIONS,
  buildDeliveryLocation,
  calculateShippingFee,
  getDeliveryZone,
} from "../utils/shippingDistance";
import {
  CartIcon,
  CheckIcon,
  CloseIcon,
  HeartIcon,
  MapPinIcon,
  SearchIcon,
  ShieldIcon,
  StarIcon,
} from "./Icons";

interface QuickViewModalProps {
  product: Product | null;
  allProducts?: Product[];
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
  onSelectCategory?: (category: string) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow?: (product: Product, quantity: number) => void;
  onToggleWishlist?: (product: Product) => void;
  onNotify?: (message: string) => void;
}

interface SpecRow {
  label: string;
  value: string;
}

const QUICK_DELIVERY_PRESETS = MAP_PRESET_LOCATIONS.filter((loc) =>
  ["ktm-center", "lalitpur", "bhaktapur", "pokhara"].includes(loc.id),
);

type DetailTab = "overview" | "specifications" | "warranty" | "reviews";
type ReviewSort = "newest" | "highest" | "lowest";

const GALLERY_VIEWS = [
  { id: "front", label: "Main view", imgClass: "object-cover scale-100" },
  { id: "detail", label: "Close-up detail", imgClass: "object-cover scale-110 object-center" },
  { id: "profile", label: "Studio frame", imgClass: "object-contain p-3 bg-white" },
] as const;

function buildProductSpecs(product: Product): SpecRow[] {
  const rows: SpecRow[] = [
    { label: "Category", value: product.category },
    { label: "Brand", value: "UrbanMarket Nepal" },
    { label: "SKU", value: product.sku ?? `UM-${product.id}` },
    { label: "Price", value: formatPrice(product.price) },
    {
      label: "Availability",
      value:
        product.stock === undefined
          ? "In stock"
          : product.stock > 0
            ? `${product.stock} units available`
            : "Out of stock",
    },
  ];

  if (product.colorway) {
    rows.push({ label: "Colorway / Finish", value: product.colorway });
  }

  (product.specs ?? []).forEach((entry, index) => {
    const colonIdx = entry.indexOf(":");
    if (colonIdx > 0 && colonIdx < 28) {
      rows.push({
        label: entry.slice(0, colonIdx).trim(),
        value: entry.slice(colonIdx + 1).trim(),
      });
    } else {
      rows.push({
        label: `Key Spec ${index + 1}`,
        value: entry.trim(),
      });
    }
  });

  rows.push({ label: "Warranty", value: "1 Year UrbanMarket Coverage" });
  rows.push({ label: "Delivery", value: "Distance-based across Nepal" });

  return rows;
}

function buildProductHighlights(product: Product): string[] {
  const points: string[] = [];
  if (product.specs && product.specs.length > 0) {
    points.push(...product.specs);
  }
  const copy = product.longDescription || product.description || "";
  copy
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10)
    .forEach((sentence) => {
      if (!points.some((p) => p.toLowerCase() === sentence.toLowerCase())) {
        points.push(sentence);
      }
    });
  if (points.length < 4) {
    points.push("Genuine product inspected before dispatch from Kathmandu hub");
    points.push("1 Year UrbanMarket warranty with local service support");
  }
  return points.slice(0, 8);
}

export function QuickViewModal({
  product,
  allProducts = [],
  onClose,
  onSelectProduct,
  onSelectCategory,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onNotify,
}: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [emiOpen, setEmiOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const [specSearch, setSpecSearch] = useState("");
  const [reviewSort, setReviewSort] = useState<ReviewSort>("newest");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const currentUser = useAuthStore((s) => s.currentUser);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const inCart = useCartStore((s) =>
    product ? (s.items.find((i) => i.id === product.id)?.quantity ?? 0) : 0,
  );
  const deliveryLocation = useCartStore((s) => s.deliveryLocation);
  const setDeliveryLocation = useCartStore((s) => s.setDeliveryLocation);
  const isSaved = useWishlistStore((s) =>
    product ? s.items.some((i) => String(i.id) === String(product.id)) : false,
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isComparing = useCompareStore((s) =>
    product ? s.compareIds.includes(String(product.id)) : false,
  );
  const toggleCompare = useCompareStore((s) => s.toggleCompare);
  const recordView = useRecentStore((s) => s.recordView);
  const orders = useOrderStore((s) => s.orders);
  const allReviews = useReviewStore((s) => s.reviews);
  const addReview = useReviewStore((s) => s.addReview);
  const promos = usePromoStore((s) => s.promos);
  const collectedCode = usePromoStore((s) => s.collectedCode);
  const collectPromo = usePromoStore((s) => s.collectPromo);

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setActiveImageIdx(0);
    setLightboxOpen(false);
    setIsZooming(false);
    setEmiOpen(false);
    setActiveTab("overview");
    setSpecSearch("");
    setReviewSort("newest");
    setReviewRating(5);
    setReviewComment("");
    recordView(product.id);
    scrollContainerRef.current?.scrollTo?.({ top: 0 });
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [product, recordView]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [product, lightboxOpen, onClose]);

  const productReviews = useMemo(() => {
    if (!product) return [];
    const list = allReviews.filter((r) => String(r.productId) === String(product.id));
    if (reviewSort === "highest") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (reviewSort === "lowest") {
      return [...list].sort((a, b) => a.rating - b.rating);
    }
    return list;
  }, [allReviews, product, reviewSort]);

  const ratingBreakdown = useMemo(() => {
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = productReviews.filter((r) => r.rating === stars).length;
      const pct = productReviews.length > 0 ? Math.round((count / productReviews.length) * 100) : 0;
      return { stars, count, pct };
    });
  }, [productReviews]);

  const activePromos = useMemo(
    () => promos.filter((p) => p.isActive).slice(0, 2),
    [promos],
  );

  const allSpecs = useMemo(() => {
    if (!product) return [];
    return buildProductSpecs(product);
  }, [product]);

  const filteredSpecs = useMemo(() => {
    const q = specSearch.trim().toLowerCase();
    if (!q) return allSpecs;
    return allSpecs.filter(
      (row) =>
        row.label.toLowerCase().includes(q) || row.value.toLowerCase().includes(q),
    );
  }, [allSpecs, specSearch]);

  const highlights = useMemo(() => {
    if (!product) return [];
    return buildProductHighlights(product);
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product || allProducts.length === 0) return [];
    return allProducts
      .filter(
        (p) =>
          String(p.id) !== String(product.id) &&
          p.category.toLowerCase() === product.category.toLowerCase(),
      )
      .slice(0, 3);
  }, [allProducts, product]);

  if (!product) return null;

  const maxStock = getMaxCartQuantity(product);
  const remainingAvailable = Number.isFinite(maxStock)
    ? Math.max(0, maxStock - inCart)
    : Number.POSITIVE_INFINITY;
  const outOfStock = maxStock <= 0;
  const atMaxInCart = !outOfStock && remainingAvailable <= 0;

  const hasSavings =
    typeof product.originalPrice === "number" && product.originalPrice > product.price;
  const savingsAmount = hasSavings ? product.originalPrice! - product.price : 0;
  const savingsPercent =
    hasSavings && product.originalPrice
      ? Math.round((savingsAmount / product.originalPrice) * 100)
      : 0;

  const emi12Monthly = Math.max(100, Math.round(product.price / 12));
  const atAGlanceSpecs = allSpecs.slice(0, 6);

  const totalReviewsCount = productReviews.length + (product.reviewCount ?? 0);
  const averageRating =
    productReviews.length > 0
      ? (
          productReviews.reduce((acc, item) => acc + item.rating, 0) / productReviews.length
        ).toFixed(1)
      : product.rating?.toFixed(1);

  const isVerifiedBuyer = Boolean(
    currentUser &&
      orders.some(
        (o) =>
          o.status !== "cancelled" &&
          o.items.some((item) => String(item.id) === String(product.id)),
      ),
  );

  const jumpToSection = (tab: DetailTab, elementId: string) => {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      document.getElementById(elementId)?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    });
  };

  const handleCollectCoupon = (code: string) => {
    collectPromo(code);
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code).catch(() => {});
    }
    onNotify?.(`Coupon ${code} collected and ready in your cart.`);
  };

  const handleShareProduct = () => {
    const shareText = `${product.name} (${formatPrice(product.price)}) on UrbanMarket`;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(shareText).catch(() => {});
    }
    onNotify?.(`Copied "${product.name}" details to share.`);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal({
        mode: "signin",
        reason: "Sign in to post a product review.",
      });
      return;
    }
    if (!reviewComment.trim()) return;
    addReview({
      productId: product.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      rating: reviewRating,
      comment: reviewComment,
      verifiedBuyer: isVerifiedBuyer,
    });
    setReviewComment("");
    setReviewRating(5);
    onNotify?.("Review posted. Thank you for your feedback!");
  };

  const currentView = GALLERY_VIEWS[activeImageIdx] ?? GALLERY_VIEWS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/60 p-3 backdrop-blur-sm sm:p-5"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={scrollContainerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Top breadcrumb & close bar */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur-md sm:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <button
              type="button"
              onClick={() => {
                onSelectCategory?.("");
                onClose();
              }}
              className="font-medium text-slate-600 transition hover:text-[#0e3a73]"
            >
              Home
            </button>
            <span aria-hidden="true" className="text-slate-300">
              &gt;
            </span>
            <button
              type="button"
              onClick={() => {
                onSelectCategory?.(product.category);
                onClose();
              }}
              className="font-medium text-slate-600 transition hover:text-[#0e3a73]"
            >
              {product.category}
            </button>
            <span aria-hidden="true" className="text-slate-300">
              &gt;
            </span>
            <span className="max-w-[220px] truncate font-semibold text-[#111827] sm:max-w-sm">
              {product.name}
            </span>
          </nav>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-[#111827]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Main 2-column Fold */}
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)] xl:gap-10">
            {/* Left Column: Gallery + At a glance */}
            <div className="space-y-8">
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start">
                {/* Thumbnail Strip */}
                <div className="flex flex-row gap-2.5 sm:flex-col">
                  {GALLERY_VIEWS.map((view, idx) => {
                    const selected = idx === activeImageIdx;
                    return (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`${product.name} - ${view.label}`}
                        aria-pressed={selected}
                        className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-[#f4f7fb] transition ${
                          selected
                            ? "border-[#0e3a73] ring-2 ring-[#0e3a73]/20"
                            : "border-slate-200 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={product.image}
                          alt=""
                          onError={(e) => {
                            if (
                              product.fallbackImage &&
                              e.currentTarget.src !== product.fallbackImage
                            ) {
                              e.currentTarget.src = product.fallbackImage;
                            }
                          }}
                          className={`h-full w-full ${view.imgClass}`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Main Viewer */}
                <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#f4f7fb] p-5 sm:p-8">
                  {product.badge && (
                    <span className="absolute left-4 top-4 z-10 rounded-full bg-[#0e3a73] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                      {product.badge}
                    </span>
                  )}

                  <div
                    onMouseEnter={() => setIsZooming(true)}
                    onMouseLeave={() => setIsZooming(false)}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = ((e.clientX - rect.left) / rect.width) * 100;
                      const y = ((e.clientY - rect.top) / rect.height) * 100;
                      setZoomOrigin({
                        x: Math.max(0, Math.min(100, x)),
                        y: Math.max(0, Math.min(100, y)),
                      });
                    }}
                    className="aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl bg-white"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(e) => {
                        if (
                          product.fallbackImage &&
                          e.currentTarget.src !== product.fallbackImage
                        ) {
                          e.currentTarget.src = product.fallbackImage;
                        }
                      }}
                      style={
                        isZooming
                          ? {
                              transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                              transform: "scale(1.85)",
                            }
                          : undefined
                      }
                      className={`h-full w-full transition-transform duration-200 ${currentView.imgClass}`}
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {activeImageIdx + 1}/{GALLERY_VIEWS.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="hidden text-[11px] text-slate-400 sm:inline">
                        Hover image to zoom
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <SearchIcon className="h-3.5 w-3.5 text-slate-600" />
                        View larger
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* At a glance */}
              <section className="space-y-4 border-t border-slate-200 pt-6">
                <h3 className="text-base font-bold text-[#111827]">At a glance</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                  {atAGlanceSpecs.map((spec) => (
                    <div key={spec.label} className="border-t border-slate-200 pt-2.5">
                      <p className="text-[11px] font-medium text-slate-500">{spec.label}</p>
                      <p className="mt-0.5 text-xs font-bold text-[#111827]">{spec.value}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => jumpToSection("specifications", "pdp-specifications")}
                  className="inline-flex items-center rounded-full bg-[#e8f1fb] px-4 py-2 text-xs font-semibold text-[#0e3a73] transition hover:bg-[#dce9f8]"
                >
                  See all {allSpecs.length} specifications
                </button>
              </section>
            </div>

            {/* Right Column: Purchase & Offers */}
            <div className="flex flex-col">
              {/* Brand / SKU / Wishlist / Share */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold tracking-wide text-[#0e3a73]">
                    UrbanMarket
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {product.sku ?? `UM-${product.id}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const res = toggleCompare(product);
                      if (res.limitReached) {
                        onNotify?.("You can compare up to 3 products at a time.");
                      } else if (res.added) {
                        onNotify?.(`Added ${product.name} to comparison.`);
                      }
                    }}
                    aria-pressed={isComparing}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                      isComparing
                        ? "border-[#0e3a73] bg-[#0e3a73] text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#111827]"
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
                    aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                    aria-pressed={isSaved}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white transition hover:border-rose-300"
                  >
                    <HeartIcon
                      filled={isSaved}
                      className={`h-4 w-4 ${isSaved ? "text-rose-600" : "text-slate-500"}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleShareProduct}
                    aria-label={`Share ${product.name}`}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-[#111827]"
                  >
                    Share
                  </button>
                </div>
              </div>

              <h2
                id="quick-view-title"
                className="mt-2.5 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl"
              >
                {product.name}
              </h2>

              {/* Reviews & Stock status */}
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => jumpToSection("reviews", "pdp-reviews")}
                  className="inline-flex items-center gap-1 font-semibold text-[#0072bc] hover:underline"
                >
                  {averageRating ? (
                    <>
                      <StarIcon className="h-3.5 w-3.5 text-[#f59e0b]" />
                      <span>
                        {averageRating} ({totalReviewsCount} review
                        {totalReviewsCount === 1 ? "" : "s"})
                      </span>
                    </>
                  ) : (
                    <span>Be the first to review</span>
                  )}
                </button>

                <span aria-hidden="true" className="text-slate-300">
                  |
                </span>

                {outOfStock ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                    Out of stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    In stock{product.stock !== undefined ? ` (${product.stock})` : ""}
                  </span>
                )}

                {inCart > 0 && (
                  <span className="rounded-full bg-[#e8f1fb] px-2.5 py-0.5 text-[11px] font-semibold text-[#0e3a73]">
                    {inCart} in cart
                  </span>
                )}
              </div>

              {/* Price & Discount Badge */}
              <div className="mt-5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-extrabold tracking-tight text-[#111827]">
                    {formatPrice(product.price)}
                  </span>
                  {hasSavings && product.originalPrice && (
                    <span className="text-sm font-medium text-slate-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>
                {hasSavings && (
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md bg-[#ffc72c] px-2.5 py-0.5 text-xs font-bold text-[#111827]">
                      Save {formatPrice(savingsAmount)} ({savingsPercent}%)
                    </span>
                    <span className="text-xs text-slate-500">
                      Earn store rewards on completed orders
                    </span>
                  </div>
                )}
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Distance shipping fee is calculated from your pinned location at checkout.
                </p>
              </div>

              {/* Expandable EMI row */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setEmiOpen((prev) => !prev)}
                  aria-expanded={emiOpen}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-medium text-[#111827]"
                >
                  <span>
                    EMI from{" "}
                    <strong className="font-bold">Rs. {emi12Monthly.toLocaleString("en-IN")}</strong>{" "}
                    a month
                  </span>
                  <span className="text-slate-500">{emiOpen ? "Hide" : "View plans"}</span>
                </button>
                {emiOpen && (
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[11px] sm:grid-cols-4">
                    {[3, 6, 9, 12].map((months) => (
                      <div key={months} className="rounded-lg bg-white p-2 text-center shadow-2xs">
                        <p className="font-semibold text-slate-500">{months} mo</p>
                        <p className="font-bold text-[#111827]">
                          Rs. {Math.round(product.price / months).toLocaleString("en-IN")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quantity Stepper + Add to Cart + Buy Now */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={outOfStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-[#111827] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    -
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-[2.25rem] text-center text-sm font-bold text-[#111827]"
                  >
                    {outOfStock ? 0 : quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Number.isFinite(remainingAvailable)
                          ? Math.min(remainingAvailable, q + 1)
                          : q + 1,
                      )
                    }
                    disabled={
                      outOfStock ||
                      atMaxInCart ||
                      (Number.isFinite(remainingAvailable) && quantity >= remainingAvailable)
                    }
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-[#111827] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock || atMaxInCart}
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#0e3a73] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#092954] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  <CartIcon className="h-4 w-4" />
                  {outOfStock
                    ? "Out of stock"
                    : atMaxInCart
                      ? `Max in cart (${maxStock})`
                      : "Add to cart"}
                </button>

                <button
                  type="button"
                  disabled={outOfStock || atMaxInCart}
                  onClick={() => {
                    if (onBuyNow) {
                      onBuyNow(product, quantity);
                    } else {
                      onAddToCart(product, quantity);
                      onClose();
                    }
                  }}
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-[#ffc72c] px-5 py-2.5 text-sm font-bold text-[#111827] transition hover:bg-[#f0b917] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  Buy now
                </button>
              </div>

              {(outOfStock || atMaxInCart) && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
                  {outOfStock
                    ? "This product is currently out of stock and cannot be ordered."
                    : `You already have all ${maxStock} available unit(s) in your cart.`}
                </p>
              )}

              {/* Available coupons */}
              {activePromos.length > 0 && (
                <div className="mt-5 rounded-xl border border-[#cce4d4] bg-[#eaf5ee] p-4">
                  <p className="text-xs font-bold text-[#14532d]">Available coupons</p>
                  <div className="mt-2.5 space-y-2.5">
                    {activePromos.map((promo) => {
                      const isCollected = collectedCode === promo.code;
                      const discountTag =
                        promo.discountType === "percent"
                          ? `${promo.value}% OFF`
                          : `Rs. ${promo.value} OFF`;
                      return (
                        <div
                          key={promo.code}
                          className="flex items-center justify-between gap-3 border-b border-[#d4e9db] pb-2 last:border-b-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-extrabold text-[#111827]">
                                {promo.code}
                              </span>
                              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#15803d]">
                                {discountTag}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-[#3f624d]">
                              {promo.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCollectCoupon(promo.code)}
                            className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-bold transition ${
                              isCollected
                                ? "bg-white text-[#14532d] ring-1 ring-[#14532d]"
                                : "bg-[#14532d] text-white hover:bg-[#0f3f22]"
                            }`}
                          >
                            {isCollected ? "Collected" : "Collect"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] text-[#3f624d]">
                    Apply collected promo codes directly inside your shopping cart at checkout.
                  </p>
                </div>
              )}

              {/* Service / Delivery Estimator / Warranty Rows */}
              <div className="mt-5 divide-y divide-slate-200 border-t border-slate-200 text-xs">
                <div className="flex items-start gap-3 py-3.5">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#0e3a73]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-[#111827]">
                        Pre-purchase delivery &amp; fee check
                      </p>
                      {deliveryLocation && (
                        <span className="rounded-full bg-[#eef4fb] px-2.5 py-0.5 text-[11px] font-bold text-[#0e3a73]">
                          Est. Rs. {calculateShippingFee(deliveryLocation.distanceKm).toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {QUICK_DELIVERY_PRESETS.map((preset) => {
                        const selected = deliveryLocation?.label === preset.label;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setDeliveryLocation(
                                buildDeliveryLocation(preset.lat, preset.lng, preset.label),
                              )
                            }
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                              selected
                                ? "border-[#0e3a73] bg-[#0e3a73] text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      {deliveryLocation
                        ? `${deliveryLocation.label} (${deliveryLocation.distanceKm} km, ${getDeliveryZone(deliveryLocation.distanceKm).label}). Ships in ${deliveryLocation.distanceKm > 25 ? "2 days" : "24 hours"}.`
                        : "Tap a city to preview exact distance shipping before ordering."}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 py-3">
                  <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#0e3a73]" />
                  <div>
                    <p className="font-bold text-[#111827]">
                      Warranty: 1 Year UrbanMarket Service Coverage
                    </p>
                    <button
                      type="button"
                      onClick={() => jumpToSection("warranty", "pdp-warranty")}
                      className="mt-0.5 text-[11px] font-semibold text-[#0072bc] hover:underline"
                    >
                      See what is covered
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => jumpToSection("warranty", "pdp-warranty")}
                  className="rounded-full border border-slate-200 px-3.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-[#111827]"
                >
                  Delivery &amp; warranty
                </button>
                <button
                  type="button"
                  onClick={handleShareProduct}
                  className="rounded-full border border-slate-200 px-3.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:text-[#111827]"
                >
                  Share product
                </button>
              </div>
            </div>
          </div>

          {/* Lower Section Tabs */}
          <div className="mt-10 border-b border-slate-200">
            <div role="tablist" aria-label="Product sections" className="flex flex-wrap gap-6">
              {(
                [
                  { id: "overview", label: "Overview", target: "pdp-overview" },
                  { id: "specifications", label: "Specifications", target: "pdp-specifications" },
                  { id: "warranty", label: "Warranty & delivery", target: "pdp-warranty" },
                  {
                    id: "reviews",
                    label: `Reviews (${productReviews.length})`,
                    target: "pdp-reviews",
                  },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => jumpToSection(tab.id, tab.target)}
                    className={`border-b-2 pb-3 text-sm font-semibold transition ${
                      selected
                        ? "border-[#ffc72c] text-[#111827]"
                        : "border-transparent text-slate-500 hover:text-[#111827]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* About this product */}
          <section id="pdp-overview" className="grid gap-6 border-b border-slate-200 py-8 md:grid-cols-[220px_minmax(0,1fr)]">
            <h3 className="text-lg font-bold text-[#111827]">About this product</h3>
            <div>
              {product.description && (
                <p className="mb-4 text-sm leading-relaxed text-slate-600">
                  {product.longDescription || product.description}
                </p>
              )}
              <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700">
                    <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Specifications */}
          <section
            id="pdp-specifications"
            className="grid gap-6 border-b border-slate-200 py-8 md:grid-cols-[220px_minmax(0,1fr)]"
          >
            <h3 className="text-lg font-bold text-[#111827]">Specifications</h3>
            <div className="space-y-4">
              <div className="max-w-xs">
                <input
                  type="search"
                  value={specSearch}
                  onChange={(e) => setSpecSearch(e.target.value)}
                  placeholder="Find a specification"
                  aria-label="Find a specification"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-slate-400 focus:border-[#0e3a73] focus:outline-none"
                />
              </div>

              {filteredSpecs.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No specifications match &ldquo;{specSearch}&rdquo;.
                </p>
              ) : (
                <div className="grid gap-x-8 sm:grid-cols-2">
                  {filteredSpecs.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-baseline justify-between gap-4 border-b border-slate-200 py-2.5 text-xs"
                    >
                      <span className="text-slate-500">{row.label}</span>
                      <span className="text-right font-semibold text-[#111827]">{row.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Warranty & delivery */}
          <section
            id="pdp-warranty"
            className="grid gap-6 border-b border-slate-200 py-8 md:grid-cols-[220px_minmax(0,1fr)]"
          >
            <h3 className="text-lg font-bold text-[#111827]">Warranty &amp; delivery</h3>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                <p className="text-sm font-bold text-[#111827]">Warranty</p>
                <p className="font-semibold text-[#111827]">
                  1 Year Comprehensive UrbanMarket Warranty
                </p>
                <p>Covers manufacturing defects and functional hardware faults from invoice date.</p>
                <p className="text-slate-500">
                  Keep your UrbanMarket receipt for rapid service support in Kathmandu or partner hubs.
                </p>
              </div>
              <div className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                <p className="text-sm font-bold text-[#111827]">Delivery and help</p>
                <p className="font-semibold text-[#111827]">
                  Choose your delivery pin at checkout to see live distance shipping.
                </p>
                <p>
                  Flat base rate within Kathmandu Ring Road; distance-adjusted courier rates outside Ring Road and across Nepal.
                </p>
              </div>
            </div>
          </section>

          {/* Customer Reviews */}
          <section id="pdp-reviews" className="grid gap-6 py-8 md:grid-cols-[220px_minmax(0,1fr)]">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#111827]">
                Reviews ({productReviews.length})
              </h3>
              {productReviews.length > 0 && (
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-[11px]">
                  {ratingBreakdown.map((row) => (
                    <div key={row.stars} className="flex items-center gap-2">
                      <span className="w-7 font-semibold text-[#111827]">{row.stars} ★</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-[#f59e0b]"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-5 text-right text-slate-500">{row.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-5">
              {productReviews.length > 1 && (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-500">
                    Showing {productReviews.length} customer reviews
                  </span>
                  <label className="inline-flex items-center gap-2 font-medium text-slate-600">
                    <span>Sort:</span>
                    <select
                      aria-label="Sort product reviews"
                      value={reviewSort}
                      onChange={(e) => setReviewSort(e.target.value as ReviewSort)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-[#111827]"
                    >
                      <option value="newest">Most recent</option>
                      <option value="highest">Highest rating</option>
                      <option value="lowest">Lowest rating</option>
                    </select>
                  </label>
                </div>
              )}
              <form
                onSubmit={handleSubmitReview}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#111827]">
                    {currentUser
                      ? `Write a review as ${currentUser.name}`
                      : "Sign in to review this product"}
                  </span>
                  <div className="flex items-center gap-1" role="group" aria-label="Select rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
                        className="p-0.5 transition hover:scale-110"
                      >
                        <StarIcon
                          className={`h-4 w-4 ${
                            star <= reviewRating ? "text-[#f59e0b]" : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={2}
                  placeholder={
                    currentUser
                      ? "Share your experience with build quality, value, or delivery..."
                      : "Sign in first to leave feedback..."
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-slate-400 focus:border-[#0e3a73] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-full bg-[#0e3a73] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#092954]"
                  >
                    {currentUser ? "Post review" : "Sign in to post"}
                  </button>
                </div>
              </form>

              {productReviews.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No written customer reviews yet. Be the first to review {product.name}.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {productReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#111827]">{rev.userName}</span>
                          {rev.verifiedBuyer && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-0.5 font-semibold text-[#111827]">
                          <StarIcon className="h-3.5 w-3.5 text-[#f59e0b]" />
                          {rev.rating}
                        </span>
                      </div>
                      <p className="mt-2 leading-relaxed text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Related Products */}
          {relatedProducts.length > 0 && onSelectProduct && (
            <section className="border-t border-slate-200 pt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                More in {product.category}
              </p>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {relatedProducts.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProduct(rel)}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-[#0e3a73] hover:shadow-xs"
                  >
                    <img
                      src={rel.image}
                      alt={rel.name}
                      onError={(e) => {
                        if (rel.fallbackImage && e.currentTarget.src !== rel.fallbackImage) {
                          e.currentTarget.src = rel.fallbackImage;
                        }
                      }}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover bg-slate-50"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#111827]">{rel.name}</p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#0e3a73]">
                        {formatPrice(rel.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Lightbox overlay */}
        {lightboxOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            role="presentation"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close enlarged preview"
                className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-[#111827] shadow hover:bg-white"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
              <img
                src={product.image}
                alt={product.name}
                className="max-h-[82vh] w-full rounded-xl object-contain"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
