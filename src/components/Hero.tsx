import { useCallback, useEffect, useState } from "react";
import { useCartStore } from "../store/cartStore";
import type { HeroSlide, Product } from "../types";
import { ArrowRightIcon } from "./Icons";

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "audio-sale",
    discountBadge: "Save up to 25%",
    titleLine1: "Upgrade your sound.",
    titleLine2: "Save 25% today.",
    description:
      "Wireless Headphones now Rs. 7,999 (was Rs. 10,500) and Studio Monitor Speakers Rs. 19,999 (was Rs. 23,500). Crafted for quiet focus.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Black over-ear wireless studio headphones",
    primaryLabel: "Shop Audio Deals",
    categoryFilter: "Electronics",
    secondaryLabel: "Inspect Headphones",
    secondaryAction: "product",
    featuredProductId: 1,
    featuredProductName: "Wireless Headphones",
  },
  {
    id: "workspace-shipping",
    discountBadge: "Workspace Essentials",
    titleLine1: "Build a calmer desk.",
    titleLine2: "Curated studio gear.",
    description:
      "Pair our tactile 65% Mechanical Keyboard with the Merino Desk Mat for comfortable daily productivity.",
    image:
      "https://images.unsplash.com/photo-1787112824762-8554bbcc9847?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Minimalist desk workspace setup with keyboard and mat",
    primaryLabel: "Shop Workspace",
    categoryFilter: "Workspace",
    secondaryLabel: "View Cart",
    secondaryAction: "cart",
  },
  {
    id: "home-lighting",
    discountBadge: "23% Off Desk Lamp",
    titleLine1: "Warm studio light.",
    titleLine2: "Designed to last.",
    description:
      "Articulated LED Desk Lamp now Rs. 3,299 (was Rs. 4,299) plus double-wall insulated Steel Water Bottles for everyday hydration.",
    image:
      "https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Minimal black LED desk lamp on wooden desk",
    primaryLabel: "Shop Home Deals",
    categoryFilter: "Home",
    secondaryLabel: "View All Products",
    secondaryAction: "all",
  },
];

interface HeroProps {
  products?: Product[];
  onQuickView: (product: Product) => void;
  onSelectCategory: (category: string) => void;
  onOpenCart: () => void;
}

export function Hero({
  products = [],
  onQuickView,
  onSelectCategory,
  onOpenCart,
}: HeroProps) {
  const slides = HERO_SLIDES;
  const cartName = useCartStore((s) => s.cartName);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  const goNext = useCallback(() => {
    if (slides.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    if (slides.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(goNext, 6500);
    return () => window.clearInterval(timer);
  }, [paused, goNext, slides.length]);

  const slide = slides[safeIndex];
  if (!slide) return null;

  const handlePrimaryClick = () => {
    onSelectCategory(slide.categoryFilter);
    document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" }) ??
      document.getElementById("catalog")?.scrollIntoView?.({ behavior: "smooth" });
  };

  const handleSecondaryClick = () => {
    if (slide.secondaryAction === "cart") {
      onOpenCart();
      return;
    }
    if (slide.secondaryAction === "product") {
      const target =
        products.find((p) => String(p.id) === String(slide.featuredProductId)) ??
        (slide.featuredProductName
          ? products.find(
              (p) => p.name.toLowerCase() === slide.featuredProductName?.toLowerCase(),
            )
          : undefined) ??
        products[0];
      if (target) {
        onQuickView(target);
        return;
      }
    }
    onSelectCategory("");
    document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" }) ??
      document.getElementById("catalog")?.scrollIntoView?.({ behavior: "smooth" });
  };

  return (
    <section
      id="top"
      aria-roledescription="carousel"
      aria-label="Featured promotions and discounts"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="relative mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-7xl overflow-hidden rounded-xl bg-[#0b3563] text-white shadow-sm sm:mt-6 sm:w-[calc(100%-3rem)]"
    >
      {/* Responsive Banner: clean top photo + compact bar on mobile; full-bleed overlay on desktop */}
      <div className="relative flex flex-col sm:block sm:min-h-[400px] lg:min-h-[430px]">
        <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#082b55] sm:static sm:h-auto">
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.imageAlt}
            className="h-full w-full object-cover object-center transition-opacity duration-500 sm:absolute sm:inset-0"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b3563]/65 via-transparent to-black/15 sm:bg-gradient-to-r sm:from-[#082b55] sm:via-[#082b55]/75 sm:to-transparent"
          />
        </div>

        {/* Slide Content */}
        <div className="z-10 flex flex-col justify-center bg-[#0b3563] px-4 pb-3.5 pt-3 sm:relative sm:mx-auto sm:min-h-[400px] sm:max-w-6xl sm:bg-transparent sm:px-16 sm:py-14 lg:min-h-[430px] lg:px-20">
          <div className="max-w-2xl">
            <p className="absolute left-3 top-3 z-20 rounded-md bg-[#ffc72c] px-2.5 py-0.5 text-[11px] font-bold text-[#12233a] shadow-xs sm:static sm:rounded-none sm:bg-transparent sm:p-0 sm:text-lg sm:text-[#ffc72c] sm:shadow-none">
              {slide.discountBadge}
            </p>

            <h1 className="text-lg font-extrabold leading-snug tracking-tight text-white sm:mt-4 sm:text-5xl sm:leading-[1.12]">
              <span className="sm:block">{slide.titleLine1} </span>
              <span className="text-[#ffffff]">{slide.titleLine2}</span>
            </h1>

            <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-relaxed text-[#d7e2ef] sm:mt-4 sm:line-clamp-none sm:text-base sm:text-[#e3e9f0] lg:text-lg">
              {slide.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-7 sm:gap-3">
              <button
                type="button"
                onClick={handlePrimaryClick}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ffc72c] px-4 py-1.5 text-xs font-bold text-[#12233a] hover:bg-[#f0b814] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-6 sm:py-3 sm:text-sm sm:font-semibold"
              >
                <span>{slide.primaryLabel}</span>
                <ArrowRightIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>

              <button
                type="button"
                onClick={handleSecondaryClick}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6 sm:py-3 sm:text-sm"
              >
                <span>
                  {slide.secondaryAction === "cart" && slide.secondaryLabel === "View Cart"
                    ? `View ${cartName}`
                    : slide.secondaryLabel}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Left / Right Carousel Arrows: centered on mobile photo strip, centered vertically on desktop */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-2.5 top-[88px] z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#12233a]/65 text-white backdrop-blur-sm transition hover:bg-[#12233a]/90 focus-visible:outline-2 focus-visible:outline-white sm:left-5 sm:top-1/2 sm:h-11 sm:w-11"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-2.5 top-[88px] z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#12233a]/65 text-white backdrop-blur-sm transition hover:bg-[#12233a]/90 focus-visible:outline-2 focus-visible:outline-white sm:right-5 sm:top-1/2 sm:h-11 sm:w-11"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>

            {/* Bottom Slide Dots */}
            <div className="flex items-center justify-center gap-2 bg-[#0b3563] pb-3 sm:absolute sm:bottom-5 sm:left-1/2 sm:z-20 sm:-translate-x-1/2 sm:bg-transparent sm:pb-0">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${s.titleLine1}`}
                  aria-current={idx === safeIndex}
                  className={`h-1.5 rounded-full transition-all sm:h-2 ${
                    idx === safeIndex
                      ? "w-5 bg-[#ffc72c] sm:w-7"
                      : "w-1.5 bg-white/45 hover:bg-white/75 sm:w-2"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
