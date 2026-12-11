import { products } from "../data/products";
import ProductCard from "./ProductCard";

export default function ProductList() {
  return (
    <section>
      <h2>Catalog</h2>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
