import { formatPrice } from "../format";
import { useCartStore } from "../store/cartStore";
import type { Product } from "../types";

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const inCart = useCartStore((s) => s.items.find((i) => i.id === product.id)?.quantity ?? 0);
  const headingId = `product-${product.id}-name`;

  return (
    <li>
      <article
        aria-labelledby={headingId}
        className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
      >
        <img src={product.image} alt={product.name} className="aspect-[4/3] w-full object-cover" />
        <div className="flex flex-1 flex-col gap-1 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">{product.category}</p>
          <h3 id={headingId} className="font-semibold">
            {product.name}
          </h3>
          <p className="text-sm text-slate-600">{product.description}</p>
          <p className="mt-auto pt-2 text-lg font-bold">{formatPrice(product.price)}</p>
          <button
            type="button"
            onClick={() => addItem(product)}
            aria-label={`Add ${product.name} to cart`}
            className="mt-2 rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Add to cart{inCart > 0 ? ` (${inCart} in cart)` : ""}
          </button>
        </div>
      </article>
    </li>
  );
}
