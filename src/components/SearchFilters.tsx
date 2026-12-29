import type { SortOption } from "../types";

interface SearchFiltersProps {
  category: string;
  sortBy: SortOption;
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
  categories: string[];
  hasActiveFilters?: boolean;
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onInStockChange: (value: boolean) => void;
  onResetFilters?: () => void;
}

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#111827] transition focus:border-[#0e3a73] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e3a73]/15";

const PRICE_PRESETS = [
  { label: "Under Rs. 5,000", min: "", max: "5000" },
  { label: "Rs. 5,000 - 20,000", min: "5000", max: "20000" },
  { label: "Above Rs. 20,000", min: "20000", max: "" },
];

export function SearchFilters({
  category,
  sortBy,
  minPrice,
  maxPrice,
  inStockOnly,
  categories,
  hasActiveFilters = false,
  onCategoryChange,
  onSortChange,
  onMinPriceChange,
  onMaxPriceChange,
  onInStockChange,
  onResetFilters,
}: SearchFiltersProps) {
  return (
    <form
      aria-label="Filter products"
      onSubmit={(e) => e.preventDefault()}
      className="space-y-6 lg:border-r lg:border-slate-200/70 lg:pr-8"
    >
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
        <h3 className="text-sm font-semibold text-[#111827]">Filters</h3>
        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-medium text-[#0e3a73] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {/* Category */}
      <div className="space-y-2">
        <label
          htmlFor="category"
          className="block text-xs font-medium text-slate-500"
        >
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className={fieldClass}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <p className="text-xs font-medium text-slate-500">Price (Rs.)</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price (Rs.)
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => onMinPriceChange(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price (Rs.)
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <ul className="space-y-1 pt-1">
          {PRICE_PRESETS.map((preset) => {
            const active = minPrice === preset.min && maxPrice === preset.max;
            return (
              <li key={preset.label}>
                <button
                  type="button"
                  onClick={() => {
                    onMinPriceChange(preset.min);
                    onMaxPriceChange(preset.max);
                  }}
                  className={`flex w-full items-center gap-2 rounded-md py-1 text-left text-xs transition ${
                    active
                      ? "font-semibold text-[#0e3a73]"
                      : "text-slate-600 hover:text-[#111827]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? "bg-[#0e3a73]" : "bg-slate-300"
                    }`}
                  />
                  {preset.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Availability */}
      <div className="border-t border-slate-100 pt-5">
        <p className="mb-2.5 text-xs font-medium text-slate-500">
          Availability
        </p>
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#111827]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#0e3a73]"
          />
          <span>In stock only</span>
        </label>
      </div>

      {/* Sort By */}
      <div className="space-y-2 border-t border-slate-100 pt-5">
        <label
          htmlFor="sort"
          className="block text-xs font-medium text-slate-500"
        >
          Sort by
        </label>
        <select
          id="sort"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className={fieldClass}
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>
    </form>
  );
}
