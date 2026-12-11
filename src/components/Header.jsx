import { useCart } from "../context/CartContext";

export default function Header() {
  const { count } = useCart();
  return (
    <header className="header">
      <h1>E-Commerce Store</h1>
      <span data-testid="cart-count">Cart ({count})</span>
    </header>
  );
}
