import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import { DEFAULT_CART_NAME, selectCount, useCartStore } from "../store/cartStore";
import { useOrderStore } from "../store/orderStore";
import { useWishlistStore } from "../store/wishlistStore";
import type { Product } from "../types";
import { ArrowRightIcon, CartIcon, CategoryStickerIcon, CloseIcon, HeartIcon, SearchIcon, UserIcon } from "./Icons";

interface HeaderProps {
  query: string;
  category: string;
  categories: string[];
  products?: Product[];
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onQuickView?: (product: Product) => void;
  cartOpen: boolean;
  onCartClick: () => void;
  onOpenWishlist?: () => void;
  onOpenOrders?: () => void;
  adminView?: boolean;
  onToggleAdmin?: () => void;
  cartButtonRef: RefObject<HTMLButtonElement | null>;
}

export function Header({
  query,
  category,
  categories,
  products = [],
  onQueryChange,
  onCategoryChange,
  onQuickView,
  cartOpen,
  onCartClick,
  onOpenWishlist,
  onOpenOrders,
  adminView = false,
  onToggleAdmin,
  cartButtonRef,
}: HeaderProps) {
  const count = useCartStore(selectCount);
  const cartName = useCartStore((s) => s.cartName);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const orderCount = useOrderStore((s) => s.orders.length);
  const currentUser = useAuthStore((s) => s.currentUser);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const signOut = useAuthStore((s) => s.signOut);

  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSuggestionsOpen(false);
      }
      if (
        navWrapperRef.current &&
        !navWrapperRef.current.contains(e.target as Node)
      ) {
        setHoveredDept(null);
      }
    };
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSuggestionsOpen(true);
      }
      if (e.key === "Escape") {
        setHoveredDept(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onGlobalKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onGlobalKeyDown);
    };
  }, []);

  const trimmedQuery = query.trim().toLowerCase();

  const matchingCategories = useMemo(() => {
    if (!trimmedQuery) return [];
    return categories
      .filter((c) => c.toLowerCase().includes(trimmedQuery))
      .slice(0, 3);
  }, [categories, trimmedQuery]);

  const matchingProducts = useMemo(() => {
    if (!trimmedQuery) return [];
    const startsWithMatches: Product[] = [];
    const containsMatches: Product[] = [];

    for (const p of products) {
      const nameLower = p.name.toLowerCase();
      const catLower = p.category.toLowerCase();
      const skuLower = (p.sku ?? "").toLowerCase();
      const descLower = p.description.toLowerCase();
      if (nameLower.startsWith(trimmedQuery)) {
        startsWithMatches.push(p);
      } else if (
        nameLower.includes(trimmedQuery) ||
        catLower.includes(trimmedQuery) ||
        skuLower.includes(trimmedQuery) ||
        descLower.includes(trimmedQuery)
      ) {
        containsMatches.push(p);
      }
    }

    return [...startsWithMatches, ...containsMatches].slice(0, 6);
  }, [products, trimmedQuery]);

  const megaMenuProducts = useMemo(() => {
    if (!hoveredDept) return [];
    return products
      .filter((p) => p.category === hoveredDept)
      .slice(0, 4);
  }, [hoveredDept, products]);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [trimmedQuery]);

  const showDropdown = suggestionsOpen && trimmedQuery.length > 0;

  const initials = currentUser
    ? currentUser.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "";

  const showCatalog = () =>
    document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" }) ??
    document.getElementById("catalog")?.scrollIntoView?.({ behavior: "smooth" });

  const cartAriaLabel = `Cart, ${count} ${count === 1 ? "item" : "items"}`;

  const handleSelectProductOption = (product: Product) => {
    setSuggestionsOpen(false);
    setHoveredDept(null);
    if (onQuickView) {
      onQuickView(product);
    } else {
      onQueryChange(product.name);
      showCatalog();
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;
    if (e.key === "Escape") {
      setSuggestionsOpen(false);
      return;
    }
    if (matchingProducts.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((idx) => (idx + 1) % matchingProducts.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((idx) =>
        idx <= 0 ? matchingProducts.length - 1 : idx - 1,
      );
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      const chosen = matchingProducts[highlightedIndex];
      if (chosen) handleSelectProductOption(chosen);
    }
  };

  return (
    <div
      className={`sticky top-0 z-30 text-white transition-all duration-200 ${
        scrolled
          ? "bg-[#123C70]/85 shadow-md backdrop-blur-md"
          : "bg-[#123C70] shadow-sm"
      }`}
    >
      {/* Row 1: Brand + Search + Account / Wishlist / Cart */}
      <header>
        <div
          className={`mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-2.5 px-3.5 transition-all duration-200 sm:gap-x-5 sm:gap-y-3 sm:px-6 ${
            scrolled ? "py-2 sm:py-2.5" : "py-2.5 sm:py-3"
          }`}
        >
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle departments menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:bg-white/10 sm:h-9 sm:w-9 md:hidden"
            >
              {mobileMenuOpen ? (
                <CloseIcon className="h-4 w-4" />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>

            <a
              href="#top"
              onClick={() => onCategoryChange("")}
              className="text-lg font-extrabold tracking-tight text-white sm:text-2xl"
            >
              Urban<span className="font-bold text-[#F5B82E]">Market</span>
            </a>
          </div>

          <div
            ref={searchBoxRef}
            className="relative order-last w-full md:order-none md:max-w-xl md:flex-1"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSuggestionsOpen(false);
                showCatalog();
              }}
              className="flex w-full items-center rounded-xl border border-white/15 bg-white p-1 pl-4 shadow-xs transition focus-within:ring-2 focus-within:ring-[#F5B82E]"
            >
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Search products"
                aria-autocomplete="list"
                aria-expanded={showDropdown}
                value={query}
                onFocus={() => setSuggestionsOpen(true)}
                onKeyDown={handleSearchKeyDown}
                onChange={(e) => {
                  onQueryChange(e.target.value);
                  setSuggestionsOpen(true);
                }}
                placeholder="Search appliances, TVs, mobiles..."
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-[#202B3C] placeholder:text-[#687386] outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="flex h-9 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F5B82E] text-[#202B3C] transition hover:bg-[#e5a920]"
              >
                <SearchIcon className="h-4 w-4" />
              </button>
            </form>

            {showDropdown && (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#E5E9F0] bg-white text-[#202B3C] shadow-xl"
              >
                {matchingCategories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E5E9F0] bg-[#F5F7FA] px-4 py-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#687386]">
                      Categories:
                    </span>
                    {matchingCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onCategoryChange(cat);
                          onQueryChange("");
                          setSuggestionsOpen(false);
                          showCatalog();
                        }}
                        className="rounded-md border border-[#E5E9F0] bg-white px-2.5 py-1 text-xs font-medium text-[#202B3C] transition hover:border-[#123C70]"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                {matchingProducts.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-[#687386]">
                    No quick suggestions for &ldquo;{query.trim()}&rdquo;.
                  </p>
                ) : (
                  <ul className="max-h-72 divide-y divide-[#E5E9F0] overflow-y-auto">
                    {matchingProducts.map((product, index) => {
                      const outOfStock =
                        typeof product.stock === "number" && product.stock <= 0;
                      const isHighlighted = index === highlightedIndex;
                      return (
                        <li key={product.id} role="option" aria-selected={isHighlighted}>
                          <button
                            type="button"
                            onClick={() => handleSelectProductOption(product)}
                            className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition ${
                              isHighlighted ? "bg-[#F5F7FA]" : "hover:bg-[#F5F7FA]"
                            }`}
                          >
                            <img
                              src={product.image}
                              alt=""
                              className="h-11 w-11 shrink-0 rounded-md border border-[#E5E9F0] bg-[#F5F7FA] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-[#202B3C]">
                                {product.name}
                              </p>
                              <p className="text-[11px] text-[#687386]">
                                {product.category}
                                {outOfStock ? " | Out of stock" : ""}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-[#123C70]">
                              {formatPrice(product.price)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSuggestionsOpen(false);
                    showCatalog();
                  }}
                  className="flex w-full items-center justify-between border-t border-[#E5E9F0] bg-[#F5F7FA] px-4 py-2.5 text-xs font-semibold text-[#123C70] hover:bg-[#e9eef5]"
                >
                  <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                  <span>&rarr;</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={`Saved items (${wishlistCount})`}
                className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/10 hover:text-white sm:inline-flex"
              >
                <HeartIcon
                  filled={wishlistCount > 0}
                  className={`h-4 w-4 ${wishlistCount > 0 ? "text-[#F5B82E]" : "text-white/85"}`}
                />
                <span className="hidden lg:inline">Saved</span>
                {wishlistCount > 0 && (
                  <span className="rounded-full bg-[#F5B82E] px-1.5 py-0.5 text-[10px] font-bold text-[#202B3C]">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <div className="hidden items-center gap-2 rounded-lg bg-white/10 py-1 pl-1.5 pr-2.5 lg:flex">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F5B82E] text-[10px] font-bold text-[#202B3C]">
                    {initials || <UserIcon className="h-3 w-3" />}
                  </span>
                  <span className="max-w-[95px] truncate text-xs font-semibold text-white">
                    {currentUser.name}
                  </span>
                </div>
                {onOpenOrders && (
                  <button
                    type="button"
                    onClick={onOpenOrders}
                    className="hidden rounded-lg px-2.5 py-2 text-xs font-medium text-white/90 transition hover:bg-white/10 hover:text-white sm:inline-flex"
                  >
                    Orders{orderCount > 0 ? ` (${orderCount})` : ""}
                  </button>
                )}
                {currentUser.role === "admin" && onToggleAdmin && (
                  <button
                    type="button"
                    onClick={onToggleAdmin}
                    aria-pressed={adminView}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 sm:py-1.5 sm:text-xs ${
                      adminView
                        ? "border-[#F5B82E] bg-[#F5B82E] text-[#202B3C]"
                        : "border-white/30 bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {adminView ? "Storefront" : "Admin Panel"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-lg px-2 py-1.5 text-[11px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white sm:px-2.5 sm:py-2 sm:text-xs"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: "signin" })}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/10 hover:text-white sm:gap-1.5 sm:px-2.5 sm:py-2 sm:text-sm"
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Sign in</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: "signup" })}
                  className="hidden rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 sm:inline-flex"
                >
                  Sign up
                </button>
              </div>
            )}

            <button
              ref={cartButtonRef}
              type="button"
              onClick={onCartClick}
              aria-expanded={cartOpen}
              aria-controls="cart-drawer"
              aria-label={cartAriaLabel}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5B82E] px-2.5 py-1.5 text-xs font-bold text-[#202B3C] shadow-xs transition hover:bg-[#e5a920] sm:px-3 sm:py-2 sm:text-sm"
            >
              <CartIcon className="h-4 w-4 shrink-0" />
              {cartName === DEFAULT_CART_NAME ? (
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#123C70] px-1.5 text-[11px] font-bold text-white"
                >
                  {count}
                </span>
              ) : (
                <span aria-hidden="true" className="max-w-[82px] truncate sm:max-w-[110px]">
                  {cartName} ({count})
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Row 2: Deep Blue Department Navigation + Flipkart-Style Sticker Icons */}
      <div
        ref={navWrapperRef}
        onMouseLeave={() => setHoveredDept(null)}
        className={`relative hidden border-t border-white/10 transition-colors duration-200 md:block ${
          scrolled ? "bg-[#0E315C]/75" : "bg-[#0E315C]"
        }`}
      >
        <nav aria-label="Departments" className="mx-auto flex max-w-7xl items-center justify-between gap-3 overflow-x-auto px-4 py-1.5 sm:px-6 lg:gap-4">
          {["", ...categories].map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onMouseEnter={() => setHoveredDept(c || null)}
                onFocus={() => setHoveredDept(c || null)}
                onClick={() => {
                  setHoveredDept(null);
                  onCategoryChange(c);
                  showCatalog();
                }}
                className={`group flex shrink-0 flex-col items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                  active
                    ? "bg-white/10 text-[#F5B82E]"
                    : "text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg shadow-2xs transition group-hover:-translate-y-0.5 ${
                    active
                      ? "bg-[#F5B82E] ring-2 ring-[#F5B82E]/40"
                      : "bg-white/95"
                  }`}
                >
                  <CategoryStickerIcon category={c} active={active} className="h-[18px] w-[18px]" />
                </span>
                <span>{c || "All Products"}</span>
              </button>
            );
          })}
        </nav>

        {/* Department Mega-Menu Preview */}
        {hoveredDept && megaMenuProducts.length > 0 && (
          <div className="absolute inset-x-0 top-full z-40 border-b border-[#E5E9F0] bg-white text-[#202B3C] shadow-xl">
            <div className="mx-auto max-w-7xl px-6 py-5">
              <div className="mb-3 flex items-center justify-between border-b border-[#E5E9F0] pb-2.5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#123C70]">
                    {hoveredDept}
                  </p>
                  <p className="text-xs text-[#687386]">
                    Popular picks in {hoveredDept}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onCategoryChange(hoveredDept);
                    setHoveredDept(null);
                    showCatalog();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#123C70] hover:underline"
                >
                  <span>Shop all {hoveredDept}</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {megaMenuProducts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectProductOption(item)}
                    className="group flex items-center gap-3 rounded-lg border border-[#E5E9F0] bg-white p-2.5 text-left transition hover:border-[#123C70]/40 hover:bg-[#F5F7FA]"
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-md bg-[#F5F7FA] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#202B3C] group-hover:text-[#123C70]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-[#123C70]">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile departments"
          className="border-t border-white/10 bg-[#0E315C] px-4 py-3 md:hidden"
        >
          <div className="flex flex-wrap gap-1.5">
            {["", ...categories].map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    onCategoryChange(c);
                    setMobileMenuOpen(false);
                    showCatalog();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#F5B82E] font-bold text-[#202B3C]"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded ${
                      active ? "bg-white/90" : "bg-white/95"
                    }`}
                  >
                    <CategoryStickerIcon category={c} active={false} className="h-3.5 w-3.5" />
                  </span>
                  <span>{c || "All Products"}</span>
                </button>
              );
            })}
          </div>
          {(onOpenWishlist || (currentUser && onOpenOrders)) && (
            <div className="mt-2.5 flex flex-wrap gap-2 border-t border-white/10 pt-2.5">
              {onOpenWishlist && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenWishlist();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                >
                  <HeartIcon filled={wishlistCount > 0} className="h-3.5 w-3.5 text-[#F5B82E]" />
                  <span>Saved ({wishlistCount})</span>
                </button>
              )}
              {currentUser && onOpenOrders && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenOrders();
                  }}
                  className="rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                >
                  My Orders{orderCount > 0 ? ` (${orderCount})` : ""}
                </button>
              )}
            </div>
          )}
        </nav>
      )}
    </div>
  );
}
