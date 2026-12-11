import { useCart } from "../context/CartContext";
import CartItem from "./CartItem";

export default function Cart() {
  const { cart, total, dispatch } = useCart();
  return (
    <aside className="cart" data-testid="cart">
      <h2>Your Cart</h2>
      {cart.length === 0 ? (
        <p data-testid="cart-empty">Your cart is empty.</p>
      ) : (
        <>
          {cart.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
          <button className="clear" onClick={() => dispatch({ type: "CLEAR" })}>
            Clear cart
          </button>
        </>
      )}
      <h3 data-testid="cart-total">Total: ${total.toFixed(2)}</h3>
    </aside>
  );
}
