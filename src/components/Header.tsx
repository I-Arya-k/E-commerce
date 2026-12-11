import type { RefObject } from "react";
import { selectCount, useCartStore } from "../store/cartStore";

interface HeaderProps {
  cartOpen: boolean;
  onToggleCart: () => void;
  cartButtonRef: RefObject<HTMLButtonElement | null>;
}

export function Header({ cartOpen, onToggleCart, cartButtonRef }: HeaderProps) {
  const count = useCartStore(selectCount);

  return (
    <header className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <h1 className="text-xl font-bold">NExRT Store</h1>
        <button
          ref={cartButtonRef}
          type="button"
          onClick={onToggleCart}
          aria-expanded={cartOpen}
          aria-controls="cart-drawer"
          aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
          className="rounded-md bg-indigo-600 px-4 py-2 font-medium hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span aria-hidden="true">Cart ({count})</span>
        </button>
      </div>
    </header>
  );
}
