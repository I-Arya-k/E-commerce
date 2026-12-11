interface SearchFiltersProps {
  query: string;
  category: string;
  categories: string[];
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
}

const fieldClass =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export function SearchFilters({
  query,
  category,
  categories,
  onQueryChange,
  onCategoryChange,
}: SearchFiltersProps) {
  return (
    <form
      role="search"
      aria-label="Filter products"
      onSubmit={(e) => e.preventDefault()}
      className="grid gap-4 sm:grid-cols-[2fr_1fr]"
    >
      <div>
        <label htmlFor="search" className="block text-sm font-medium text-slate-700">
          Search products
        </label>
        <input
          id="search"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="e.g. headphones"
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-slate-700">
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
    </form>
  );
}
