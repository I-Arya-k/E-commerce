import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import { selectCount, useCartStore } from "../store/cartStore";
import { useOrderStore } from "../store/orderStore";
import { useWishlistStore } from "../store/wishlistStore";
import type { Product } from "../types";
import { CartIcon, HeartIcon, SearchIcon, UserIcon } from "./Icons";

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
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSuggestionsOpen(false);
      }
    };
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSuggestionsOpen(true);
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
    <div className="sticky top-0 z-30 bg-white">
      {/* Main Store Header */}
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            className="text-2xl font-extrabold tracking-tight text-[#0e3a73]"
          >
            Urban<span className="font-semibold text-[#111827]">Market</span>
          </a>

          <div
            ref={searchBoxRef}
            className="relative order-last w-full md:order-none md:max-w-lg md:flex-1"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSuggestionsOpen(false);
                showCatalog();
              }}
              className="flex w-full items-center rounded-full border border-slate-200 bg-white p-1 pl-4 shadow-2xs transition focus-within:border-[#0e3a73]"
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
                placeholder="Search TV, inverter AC, headphones, appliances..."
                className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-[#111827] placeholder:text-slate-400 outline-none"
              />
              <kbd className="mr-2 hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 lg:inline-block">
                Ctrl K
              </kbd>
              <button
                type="submit"
                aria-label="Search"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0e3a73] text-white transition hover:bg-[#092952]"
              >
                <SearchIcon className="h-4 w-4" />
              </button>
            </form>

            {showDropdown && (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
              >
                {matchingCategories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-[#f7f8fa] px-4 py-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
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
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#111827] transition hover:border-slate-400"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                {matchingProducts.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-slate-500">
                    No quick suggestions for &ldquo;{query.trim()}&rdquo;.
                  </p>
                ) : (
                  <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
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
                              isHighlighted ? "bg-slate-100" : "hover:bg-[#f7f8fa]"
                            }`}
                          >
                            <img
                              src={product.image}
                              alt=""
                              className="h-11 w-11 shrink-0 rounded-md border border-slate-100 bg-[#f7f8fa] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-[#111827]">
                                {product.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {product.category}
                                {outOfStock ? " · Out of stock" : ""}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-[#111827]">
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
                  className="flex w-full items-center justify-between border-t border-slate-100 bg-[#f7f8fa] px-4 py-2.5 text-xs font-semibold text-[#111827] hover:bg-slate-100"
                >
                  <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                  <span>&rarr;</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={`Saved items (${wishlistCount})`}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <HeartIcon
                  filled={wishlistCount > 0}
                  className={`h-4 w-4 ${wishlistCount > 0 ? "text-[#d9232d]" : "text-slate-500"}`}
                />
                <span className="hidden sm:inline">Saved</span>
                {wishlistCount > 0 && (
                  <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-[#111827]">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="hidden items-center gap-2 rounded-full bg-slate-100 py-1 pl-1.5 pr-3 sm:flex">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0e3a73] text-[10px] font-bold text-white">
                    {initials || <UserIcon className="h-3 w-3" />}
                  </span>
                  <span className="max-w-[110px] truncate text-xs font-semibold text-[#111827]">
                    {currentUser.name}
                  </span>
                </div>
                {onOpenOrders && (
                  <button
                    type="button"
                    onClick={onOpenOrders}
                    className="rounded-full px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                  >
                    Orders{orderCount > 0 ? ` (${orderCount})` : ""}
                  </button>
                )}
                {currentUser.role === "admin" && onToggleAdmin && (
                  <button
                    type="button"
                    onClick={onToggleAdmin}
                    aria-pressed={adminView}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      adminView
                        ? "border-[#0e3a73] bg-[#0e3a73] text-white"
                        : "border-[#0e3a73] bg-white text-[#0e3a73] hover:bg-[#eef4fb]"
                    }`}
                  >
                    {adminView ? "Storefront" : "Admin Panel"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-full px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-[#111827]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: "signin" })}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 sm:text-sm"
                >
                  <UserIcon className="h-4 w-4 text-slate-500" />
                  <span>Sign in</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal({ mode: "signup" })}
                  className="hidden rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] transition hover:border-slate-300 sm:inline-flex"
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
              className="inline-flex items-center gap-2 rounded-full bg-[#f4c430] px-4 py-2 text-xs font-bold text-[#111827] shadow-2xs transition hover:bg-[#eab822] sm:text-sm"
            >
              <CartIcon className="h-4 w-4" />
              <span aria-hidden="true" className="max-w-[120px] truncate">
                {cartName} ({count})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Deep Navy CG Digital-Style Department Bar */}
      <nav aria-label="Departments" className="bg-[#0e3a73] text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:gap-2 sm:px-6">
          {["", ...categories].map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onCategoryChange(c);
                  showCatalog();
                }}
                className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition sm:text-[13px] ${
                  active
                    ? "bg-white/20 font-semibold text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                {c || "All products"}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
