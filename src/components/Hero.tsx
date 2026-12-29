import { useCallback, useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import { useHeroStore } from "../store/heroStore";
import type { Product } from "../types";
import { ArrowRightIcon } from "./Icons";

interface HeroProps {
  products?: Product[];
  onQuickView: (product: Product) => void;
  onSelectCategory: (category: string) => void;
  onOpenCart: () => void;
  onEditHero?: () => void;
}

export function Hero({
  products = [],
  onQuickView,
  onSelectCategory,
  onOpenCart,
  onEditHero,
}: HeroProps) {
  const slides = useHeroStore((s) => s.slides);
  const currentUser = useAuthStore((s) => s.currentUser);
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
      className="relative mx-auto mt-6 w-[calc(100%-2rem)] max-w-7xl overflow-hidden rounded-xl bg-[#0b3563] text-white sm:w-[calc(100%-3rem)]"
    >
      {/* Background Slide Image + Contrast Scrim */}
      <div className="relative min-h-[380px] sm:min-h-[400px] lg:min-h-[430px]">
        <img
          key={slide.id}
          src={slide.image}
          alt={slide.imageAlt}
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#082b55] via-[#082b55]/75 to-transparent"
        />

        {currentUser?.role === "admin" && onEditHero && (
          <button
            type="button"
            onClick={onEditHero}
            className="absolute right-4 top-4 z-20 rounded-full border border-white/35 bg-[#12233a]/75 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-[#12233a]"
          >
            Edit Banners
          </button>
        )}

        {/* Slide Content */}
        <div className="relative z-10 mx-auto flex min-h-[380px] max-w-6xl flex-col justify-center px-14 py-14 sm:min-h-[400px] sm:px-16 lg:min-h-[430px] lg:px-20">
          <div className="max-w-2xl">
            <p className="text-lg font-bold text-[#ffc72c]">{slide.discountBadge}</p>

            <h1 className="mt-4 text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-5xl">
              <span className="block">{slide.titleLine1}</span>
              <span className="block text-[#ffffff]">{slide.titleLine2}</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#e3e9f0] sm:text-base lg:text-lg">
              {slide.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePrimaryClick}
                className="inline-flex items-center gap-2 rounded-full bg-[#ffc72c] px-6 py-3 text-sm font-semibold text-[#12233a] hover:bg-[#f0b814] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>{slide.primaryLabel}</span>
                <ArrowRightIcon />
              </button>

              <button
                type="button"
                onClick={handleSecondaryClick}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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

        {/* Left / Right Carousel Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#12233a]/45 text-white backdrop-blur-sm transition hover:bg-[#12233a]/80 focus-visible:outline-2 focus-visible:outline-white sm:left-5 sm:h-11 sm:w-11"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#12233a]/45 text-white backdrop-blur-sm transition hover:bg-[#12233a]/80 focus-visible:outline-2 focus-visible:outline-white sm:right-5 sm:h-11 sm:w-11"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>

            {/* Bottom Slide Dots */}
            <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${s.titleLine1}`}
                  aria-current={idx === safeIndex}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex
                      ? "w-7 bg-[#ffc72c]"
                      : "w-2 bg-white/45 hover:bg-white/75"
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
