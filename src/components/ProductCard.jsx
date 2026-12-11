import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { dispatch } = useCart();
  return (
    <div className="product-card" data-testid={`product-${product.id}`}>
      <img src={product.image} alt={product.name} />
      <h3>{product.name}</h3>
      <p>${product.price.toFixed(2)}</p>
      <button
        data-testid={`add-${product.id}`}
        onClick={() => dispatch({ type: "ADD", product })}
      >
        Add to cart
      </button>
    </div>
  );
}
