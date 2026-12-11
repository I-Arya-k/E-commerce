import { CartProvider } from "./context/CartContext";
import Header from "./components/Header";
import ProductList from "./components/ProductList";
import Cart from "./components/Cart";
import "./App.css";

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main className="layout">
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
