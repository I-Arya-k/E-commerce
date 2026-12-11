# Catalog & Cart Shell (React + Vite)

Frontend starter task: product catalog and cart shell.

## Run
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Structure
- `src/data/products.js`: dummy products (swap for API later)
- `src/context/CartContext.jsx`: cart state (useReducer)
- `src/components/`: Header, ProductList, ProductCard, Cart, CartItem

## For QA (Playwright)
Test IDs: `product-{id}`, `add-{id}`, `cart-item-{id}`, `qty-{id}`, `cart-count`, `cart-total`, `cart-empty`
