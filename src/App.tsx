import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCategories, fetchProducts } from "./api/products";
import { AdminPanel, type AdminTab } from "./components/AdminPanel";
import { AuthModal } from "./components/AuthModal";
import { CartDrawer } from "./components/CartDrawer";
import { CompareModal } from "./components/CompareModal";
import { CompareTray } from "./components/CompareTray";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { CheckIcon, CloseIcon, HeartIcon, CartIcon, LockIcon, MapPinIcon, ShieldIcon } from "./components/Icons";
import { OrderHistoryModal } from "./components/OrderHistoryModal";
import { ProductCard } from "./components/ProductCard";
import { QuickViewModal } from "./components/QuickViewModal";
import { SearchFilters } from "./components/SearchFilters";
import { EmptyState, ErrorState, LoadingState } from "./components/States";
import { Showcase } from "./components/Showcase";
import { WishlistModal } from "./components/WishlistModal";
import { formatPrice } from "./format";
import { useAuthStore } from "./store/authStore";
import { getMaxCartQuantity, selectCount, useCartStore } from "./store/cartStore";
import { useRecentStore } from "./store/recentStore";
import { useWishlistStore } from "./store/wishlistStore";
import type { Product, SortOption } from "./types";

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [gridDensity, setGridDensity] = useState<"comfort" | "compact">("comfort");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(() => window.location.hash === "#admin");
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>("products");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);

  const recentIds = useRecentStore((s) => s.recentIds);
  const clearRecent = useRecentStore((s) => s.clearRecent);

  const currentUser = useAuthStore((s) => s.currentUser);
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const consumePendingAction = useAuthStore((s) => s.consumePendingAction);
  const hydrateSession = useAuthStore((s) => s.hydrateSession);
  const addItem = useCartStore((s) => s.addItem);
  const cartCount = useCartStore(selectCount);
  const cartError = useCartStore((s) => s.cartError);
  const clearCartError = useCartStore((s) => s.clearCartError);
  const syncStockFromCatalog = useCartStore((s) => s.syncStockFromCatalog);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const queryClient = useQueryClient();

  const setAdminView = useCallback((open: boolean) => {
    setAdminOpen(open);
    const base = window.location.pathname + window.location.search;
    if (open) {
      if (window.location.hash !== "#admin") {
        window.history.replaceState(null, "", `${base}#admin`);
      }
    } else if (window.location.hash === "#admin") {
      window.history.replaceState(null, "", base);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setAdminOpen(window.location.hash === "#admin");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    void hydrateSession();
  }, [hydrateSession]);

  useEffect(() => {
    if (cartError) {
      setToast(cartError);
      clearCartError();
    }
  }, [cartError, clearCartError]);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetchProducts(),
  });

  useEffect(() => {
    if (data && data.length > 0) {
      syncStockFromCatalog(data);
    }
  }, [data, syncStockFromCatalog]);

  const { data: apiCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await fetchCategories()) ?? [],
  });

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (adminOpen && !isHydrating && currentUser?.role !== "admin") {
      setAdminView(false);
    }
    if (ordersOpen && !isHydrating && !currentUser) {
      setOrdersOpen(false);
    }
  }, [adminOpen, ordersOpen, isHydrating, currentUser, setAdminView]);

  const categories = useMemo(() => {
    const fromProducts = (data ?? []).map((p) => p.category);
    const merged = new Set([...(apiCategories ?? []), ...fromProducts].filter(Boolean));
    return Array.from(merged).sort();
  }, [apiCategories, data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;
    const list = (data ?? []).filter(
      (p) =>
        (!category || p.category === category) &&
        (!inStockOnly || getMaxCartQuantity(p) > 0) &&
        (min === null || !Number.isFinite(min) || p.price >= min) &&
        (max === null || !Number.isFinite(max) || p.price <= max) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)),
    );

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    }
    return list;
  }, [data, query, category, minPrice, maxPrice, inStockOnly, sortBy]);

  const closeCart = useCallback(() => {
    setCartOpen(false);
    cartButtonRef.current?.focus();
  }, []);

  const handleCartClick = () => {
    if (cartOpen) {
      closeCart();
    } else {
      setCartOpen(true);
    }
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    const maxStock = getMaxCartQuantity(product);
    if (maxStock <= 0) {
      setToast(`${product.name} is out of stock.`);
      return;
    }
    const inCart = useCartStore.getState().items.find((i) => i.id === product.id)?.quantity ?? 0;
    if (inCart >= maxStock) {
      setToast(`Only ${maxStock} unit(s) of ${product.name} available in stock.`);
      return;
    }
    addItem(product, quantity);
    setToast(`Added ${product.name} to your bag.`);
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    const maxStock = getMaxCartQuantity(product);
    if (maxStock <= 0) {
      setToast(`${product.name} is out of stock.`);
      return;
    }
    const inCart = useCartStore.getState().items.find((i) => i.id === product.id)?.quantity ?? 0;
    if (inCart < maxStock) {
      addItem(product, quantity);
    }
    setQuickViewProduct(null);
    setCartOpen(true);
  };

  const handleAuthSuccess = (message: string) => {
    const pending = consumePendingAction();
    if (pending?.type === "checkout") {
      setCartOpen(true);
      setToast("Signed in! Click Buy now to complete your order.");
      return;
    }
    setToast(message);
  };

  const handleToggleWishlist = (product: Product) => {
    const added = toggleWishlist(product);
    setToast(
      added
        ? `Saved ${product.name} to your wishlist.`
        : `Removed ${product.name} from saved items.`,
    );
  };

  const resetFilters = () => {
    setQuery("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSortBy("featured");
  };

  const hasActiveFilters = Boolean(
    query.trim() || category || minPrice.trim() || maxPrice.trim() || inStockOnly || sortBy !== "featured",
  );

  return (
    <div id="top" className="flex min-h-screen flex-col bg-white text-[#111827]">
      <Header
        query={query}
        category={category}
        categories={categories}
        products={data}
        onQueryChange={setQuery}
        onCategoryChange={setCategory}
        onQuickView={setQuickViewProduct}
        cartOpen={cartOpen}
        onCartClick={handleCartClick}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        adminView={adminOpen}
        onToggleAdmin={() => {
          setAdminInitialTab("products");
          setAdminView(!adminOpen);
        }}
        cartButtonRef={cartButtonRef}
      />

      {adminOpen && currentUser?.role === "admin" ? (
        <AdminPanel
          initialTab={adminInitialTab}
          onBackToStore={() => setAdminView(false)}
          onNotify={(msg) => setToast(msg)}
        />
      ) : (
        <>
          <Hero
            products={data}
            onQuickView={setQuickViewProduct}
            onSelectCategory={setCategory}
            onOpenCart={handleCartClick}
            onEditHero={() => {
              setAdminInitialTab("banners");
              setAdminView(true);
            }}
          />

          <main id="catalog" className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-8 sm:px-6 sm:py-10">
            <ul
              aria-label="Store services"
              className="grid gap-4 border-b border-slate-100 pb-6 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-slate-200/70"
            >
              <li className="flex items-center gap-3 px-2 lg:justify-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0e3a73]/25 text-[#0e3a73]">
                  <CheckIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#111827]">Genuine products</p>
                  <p className="text-[11px] text-slate-500">Shop trusted brands</p>
                </div>
              </li>
              <li className="flex items-center gap-3 px-2 lg:justify-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0e3a73]/25 text-[#0e3a73]">
                  <ShieldIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#111827]">Warranty support</p>
                  <p className="text-[11px] text-slate-500">Confidence with every purchase</p>
                </div>
              </li>
              <li className="flex items-center gap-3 px-2 lg:justify-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0e3a73]/25 text-[#0e3a73]">
                  <LockIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#111827]">Secure checkout</p>
                  <p className="text-[11px] text-slate-500">eSewa, Khalti, Fonepay &amp; COD</p>
                </div>
              </li>
              <li className="flex items-center gap-3 px-2 lg:justify-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0e3a73]/25 text-[#0e3a73]">
                  <MapPinIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#111827]">Distance delivery</p>
                  <p className="text-[11px] text-slate-500">Live fee from your pinned drop</p>
                </div>
              </li>
            </ul>

            {data && data.length > 0 && !query && !category && !minPrice && !maxPrice && !inStockOnly && (
              <Showcase
                products={data}
                onSelectCategory={setCategory}
                onQuickView={setQuickViewProduct}
                onAddToCart={(prod) => handleAddToCart(prod, 1)}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            <section id="all-products" className="scroll-mt-36 space-y-6 pt-4">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
                    {category ? `${category} products` : "Our products"}
                  </h2>
                  {data && data.length > 0 && (
                    <p role="status" className="mt-1 text-sm text-slate-500">
                      Showing {filtered.length} of {data.length} products
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    role="group"
                    aria-label="Grid density"
                    className="hidden items-center rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-semibold lg:inline-flex"
                  >
                    <button
                      type="button"
                      onClick={() => setGridDensity("comfort")}
                      aria-pressed={gridDensity === "comfort"}
                      className={`rounded-md px-2.5 py-1 transition ${
                        gridDensity === "comfort"
                          ? "bg-[#0e3a73] text-white"
                          : "text-slate-600 hover:text-[#111827]"
                      }`}
                    >
                      3-col
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridDensity("compact")}
                      aria-pressed={gridDensity === "compact"}
                      className={`rounded-md px-2.5 py-1 transition ${
                        gridDensity === "compact"
                          ? "bg-[#0e3a73] text-white"
                          : "text-slate-600 hover:text-[#111827]"
                      }`}
                    >
                      4-col
                    </button>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs font-semibold text-[#0e3a73] hover:underline"
                    >
                      Clear active filters
                    </button>
                  )}
                </div>
              </div>

              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {query.trim() && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-[#111827] hover:border-slate-300"
                    >
                      <span>Search: &ldquo;{query.trim()}&rdquo;</span>
                      <CloseIcon className="h-3 w-3 text-slate-400" />
                    </button>
                  )}
                  {category && (
                    <button
                      type="button"
                      onClick={() => setCategory("")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-[#111827] hover:border-slate-300"
                    >
                      <span>Category: {category}</span>
                      <CloseIcon className="h-3 w-3 text-slate-400" />
                    </button>
                  )}
                  {(minPrice.trim() || maxPrice.trim()) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMinPrice("");
                        setMaxPrice("");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-[#111827] hover:border-slate-300"
                    >
                      <span>
                        Price: {minPrice || "0"} - {maxPrice || "Any"}
                      </span>
                      <CloseIcon className="h-3 w-3 text-slate-400" />
                    </button>
                  )}
                  {inStockOnly && (
                    <button
                      type="button"
                      onClick={() => setInStockOnly(false)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-[#111827] hover:border-slate-300"
                    >
                      <span>In stock only</span>
                      <CloseIcon className="h-3 w-3 text-slate-400" />
                    </button>
                  )}
                </div>
              )}

              <div className="grid items-start gap-8 lg:grid-cols-[232px_minmax(0,1fr)] xl:gap-10">
                <aside aria-label="Catalog filters" className="lg:sticky lg:top-36">
                  <SearchFilters
                    category={category}
                    sortBy={sortBy}
                    minPrice={minPrice}
                    maxPrice={maxPrice}
                    inStockOnly={inStockOnly}
                    categories={categories}
                    hasActiveFilters={hasActiveFilters}
                    onCategoryChange={setCategory}
                    onSortChange={setSortBy}
                    onMinPriceChange={setMinPrice}
                    onMaxPriceChange={setMaxPrice}
                    onInStockChange={setInStockOnly}
                    onResetFilters={resetFilters}
                  />
                </aside>

                <div className="min-w-0">
                  {isPending && <LoadingState />}

                  {isError && (
                    <ErrorState
                      message={error instanceof Error ? error.message : "Unknown error."}
                      onRetry={() => void refetch()}
                    />
                  )}

                  {data && data.length === 0 && (
                    <EmptyState title="No products available" description="Please check back later." />
                  )}

                  {data && data.length > 0 && (
                    <>
                      {filtered.length === 0 ? (
                        <EmptyState
                          title="No products match your search"
                          description="Try adjusting your filters or clearing your search query."
                          action={
                            <button
                              type="button"
                              onClick={resetFilters}
                              className="rounded-full bg-[#0e3a73] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#092952] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e3a73]"
                            >
                              Clear filters
                            </button>
                          }
                        />
                      ) : (
                        <ul
                          className={`grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 ${
                            gridDensity === "compact" ? "lg:grid-cols-4" : "lg:grid-cols-3"
                          }`}
                        >
                          {filtered.map((p) => (
                            <ProductCard
                              key={p.id}
                              product={p}
                              onAddToCart={(prod) => handleAddToCart(prod, 1)}
                              onQuickView={setQuickViewProduct}
                              onToggleWishlist={handleToggleWishlist}
                              onNotify={(msg) => setToast(msg)}
                            />
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
              </div>
            </section>

            {data &&
              recentIds.length > 0 &&
              (() => {
                const recentProducts = recentIds
                  .map((id) => data.find((p) => String(p.id) === id))
                  .filter((p): p is Product => Boolean(p))
                  .slice(0, 4);
                if (recentProducts.length === 0) return null;
                return (
                  <section aria-label="Recently viewed products" className="border-t border-slate-100 pt-8">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold tracking-tight text-[#111827]">
                        Recently viewed
                      </h2>
                      <button
                        type="button"
                        onClick={clearRecent}
                        className="text-xs font-medium text-slate-400 hover:text-[#111827]"
                      >
                        Clear history
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {recentProducts.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setQuickViewProduct(item)}
                          className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-2.5 text-left transition hover:border-slate-300 hover:shadow-xs"
                        >
                          <img
                            src={item.image}
                            alt=""
                            className="h-12 w-12 shrink-0 rounded-lg bg-[#f5f6f8] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#111827] group-hover:text-[#0e3a73]">
                              {item.name}
                            </p>
                            <p className="mt-0.5 text-xs font-bold text-[#0e3a73]">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                );
              })()}

          </main>
        </>
      )}

      <Footer
        categories={categories}
        onSelectCategory={(cat) => {
          setAdminView(false);
          setCategory(cat);
        }}
      />

      {/* Sticky Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[#e3e9f0] bg-white/95 py-2 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => {
            setAdminView(false);
            document.getElementById("all-products")?.scrollIntoView?.({ behavior: "smooth" });
          }}
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-[#33465f]"
        >
          <span>Shop</span>
        </button>
        <button
          type="button"
          onClick={() => setWishlistOpen(true)}
          className="flex items-center gap-1 text-[11px] font-semibold text-[#33465f]"
        >
          <HeartIcon filled={wishlistCount > 0} className="h-3.5 w-3.5 text-[#e11d48]" />
          <span>Saved ({wishlistCount})</span>
        </button>
        {currentUser && (
          <button
            type="button"
            onClick={() => setOrdersOpen(true)}
            className="text-[11px] font-semibold text-[#33465f]"
          >
            Orders
          </button>
        )}
        <button
          type="button"
          onClick={handleCartClick}
          className="inline-flex items-center gap-1 rounded-full bg-[#f4c430] px-3.5 py-1.5 text-[11px] font-bold text-[#111827]"
        >
          <CartIcon className="h-3.5 w-3.5" />
          <span>Cart ({cartCount})</span>
        </button>
      </nav>

      {cartOpen && (
        <CartDrawer
          products={data}
          onClose={closeCart}
          onViewHistory={() => setOrdersOpen(true)}
          onOrderCompleted={() => {
            void queryClient.invalidateQueries({ queryKey: ["products"] });
            void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
          }}
        />
      )}

      <WishlistModal
        open={wishlistOpen}
        products={data}
        onClose={() => setWishlistOpen(false)}
        onAddToCart={(prod) => handleAddToCart(prod, 1)}
        onQuickView={setQuickViewProduct}
        onNotify={(msg) => setToast(msg)}
      />

      <OrderHistoryModal
        open={ordersOpen}
        products={data}
        onClose={() => setOrdersOpen(false)}
        onNotify={(msg) => setToast(msg)}
        onOpenCart={() => setCartOpen(true)}
      />

      <QuickViewModal
        product={quickViewProduct}
        allProducts={data}
        onClose={() => setQuickViewProduct(null)}
        onSelectProduct={setQuickViewProduct}
        onSelectCategory={setCategory}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onToggleWishlist={handleToggleWishlist}
        onNotify={(msg) => setToast(msg)}
      />

      <AuthModal onSuccess={handleAuthSuccess} />

      {data && !adminOpen && <CompareTray products={data} />}

      {data && (
        <CompareModal
          products={data}
          onAddToCart={(prod) => handleAddToCart(prod, 1)}
          onQuickView={setQuickViewProduct}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0072bc] px-5 py-2.5 text-xs font-semibold text-white shadow-xl md:bottom-5"
        >
          <CheckIcon className="h-3.5 w-3.5 text-[#ffc72c]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
