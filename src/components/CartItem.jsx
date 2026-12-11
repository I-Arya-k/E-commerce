import { useCart } from "../context/CartContext";

export default function CartItem({ item }) {
  const { dispatch } = useCart();
  return (
    <div className="cart-item" data-testid={`cart-item-${item.id}`}>
      <span className="cart-item-name">{item.name}</span>
      <div className="qty">
        <button onClick={() => dispatch({ type: "DECREASE", id: item.id })}>-</button>
        <span data-testid={`qty-${item.id}`}>{item.qty}</span>
        <button onClick={() => dispatch({ type: "INCREASE", id: item.id })}>+</button>
      </div>
      <span>${(item.price * item.qty).toFixed(2)}</span>
      <button className="remove" onClick={() => dispatch({ type: "REMOVE", id: item.id })}>
        Remove
      </button>
    </div>
  );
}
