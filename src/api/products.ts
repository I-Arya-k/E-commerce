import { PRODUCTS } from "../data/products";
import type { Product } from "../types";

/**
 * Mocked product API. Replace the body with a real fetch() once the
 * backend is ready; the rest of the app will not need to change.
 *
 * Try the states in the browser:
 *   /?mock=error  -> error state
 *   /?mock=empty  -> empty catalog
 */
export async function fetchProducts(): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 700));

  const mode = new URLSearchParams(window.location.search).get("mock");
  if (mode === "error") throw new Error("Could not reach the product service.");
  if (mode === "empty") return [];
  return PRODUCTS;
}
