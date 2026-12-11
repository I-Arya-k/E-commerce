import { useCallback, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "./api/products";
import { CartDrawer } from "./components/CartDrawer";
import { Header } from "./components/Header";
import { ProductCard } from "./components/ProductCard";
import { SearchFilters } from "./components/SearchFilters";
import { EmptyState, ErrorState, LoadingState } from "./components/States";

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const cartButtonRef = useRef<HTMLButtonElement>(null);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const categories = useMemo(
    () => Array.from(new Set((data ?? []).map((p) => p.category))).sort(),
    [data],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter(
      (p) =>
        (!category || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
    );
  }, [data, query, category]);

  const closeCart = useCallback(() => {
    setCartOpen(false);
    cartButtonRef.current?.focus();
  }, []);

  const resetFilters = () => {
    setQuery("");
    setCategory("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        cartOpen={cartOpen}
        onToggleCart={() => (cartOpen ? closeCart() : setCartOpen(true))}
        cartButtonRef={cartButtonRef}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <h2 className="text-2xl font-bold">Catalog</h2>

        <SearchFilters
          query={query}
          category={category}
          categories={categories}
          onQueryChange={setQuery}
          onCategoryChange={setCategory}
        />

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
            <p role="status" className="text-sm text-slate-600">
              Showing {filtered.length} of {data.length} products
            </p>
            {filtered.length === 0 ? (
              <EmptyState
                title="No products match your search"
                description="Try a different search term or category."
                action={
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    Clear filters
                  </button>
                }
              />
            ) : (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </ul>
            )}
          </>
        )}
      </main>

      {cartOpen && <CartDrawer onClose={closeCart} />}
    </div>
  );
}
