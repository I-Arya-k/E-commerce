import { useEffect, useRef } from "react";
import { formatPrice } from "../format";
import { selectTotal, useCartStore } from "../store/cartStore";
import { EmptyState } from "./States";

const iconBtn =
  "h-8 w-8 rounded-md border border-slate-300 bg-white font-bold hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export function CartDrawer({ onClose }: { onClose: () => void }) {
  const { items, increase, decrease, removeItem, clear } = useCartStore();
  const total = useCartStore(selectTotal);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Move focus into the drawer when it opens and close on Escape.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside
      id="cart-drawer"
      aria-label="Shopping cart"
      className="fixed inset-y-0 right-0 z-10 flex w-full max-w-md flex-col bg-white shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-slate-200 p-4">
        <h2 className="text-lg font-bold">Your cart</h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="rounded-md px-3 py-1 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          Close cart
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {items.length === 0 ? (
          <EmptyState title="Your cart is empty" description="Add a product from the catalog to get started." />
        ) : (
          <ul className="divide-y divide-slate-200">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-slate-600">{formatPrice(item.price * item.quantity)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className={iconBtn}
                    onClick={() => decrease(item.id)}
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    −
                  </button>
                  <span aria-label={`Quantity of ${item.name}`} className="w-6 text-center">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    className={iconBtn}
                    onClick={() => increase(item.id)}
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="rounded-md px-2 py-1 text-sm text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-slate-200 p-4">
        <p className="flex justify-between text-lg font-bold" aria-live="polite">
          <span>Total</span>
          <span data-testid="cart-total">{formatPrice(total)}</span>
        </p>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="mt-3 w-full rounded-md border border-slate-300 px-4 py-2 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            Clear cart
          </button>
        )}
        <p className="mt-3 text-xs text-slate-500">Checkout is not part of this starter task.</p>
      </div>
    </aside>
  );
}
