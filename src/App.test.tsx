import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import * as api from "./api/products";
import { PRODUCTS } from "./data/products";
import { useCartStore } from "./store/cartStore";

vi.mock("./api/products");

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe("App", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
    vi.mocked(api.fetchProducts).mockResolvedValue(PRODUCTS);
  });

  it("shows a loading state and then the product cards", async () => {
    renderApp();
    expect(screen.getByText(/loading products/i)).toBeInTheDocument();
    expect(await screen.findAllByRole("article")).toHaveLength(PRODUCTS.length);
  });

  it("shows an error state and can retry", async () => {
    vi.mocked(api.fetchProducts).mockRejectedValueOnce(new Error("Service down"));
    const user = userEvent.setup();
    renderApp();

    expect(await screen.findByRole("alert")).toHaveTextContent("Service down");
    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findAllByRole("article")).toHaveLength(PRODUCTS.length);
  });

  it("shows an empty state when there are no products", async () => {
    vi.mocked(api.fetchProducts).mockResolvedValue([]);
    renderApp();
    expect(await screen.findByText(/no products available/i)).toBeInTheDocument();
  });

  it("filters by search text and shows an empty result state", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.type(screen.getByLabelText(/search products/i), "headphones");
    expect(screen.getAllByRole("article")).toHaveLength(1);

    await user.clear(screen.getByLabelText(/search products/i));
    await user.type(screen.getByLabelText(/search products/i), "zzzz");
    expect(screen.getByText(/no products match/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(screen.getAllByRole("article")).toHaveLength(PRODUCTS.length);
  });

  it("filters by category", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.selectOptions(screen.getByLabelText(/category/i), "Home");
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("adds to cart, changes quantity and removes items", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(screen.getByRole("button", { name: /add wireless headphones to cart/i }));
    await user.click(screen.getByRole("button", { name: /add wireless headphones to cart/i }));
    expect(screen.getByRole("button", { name: /^cart, 2 items/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^cart, 2 items/i }));
    const cart = screen.getByRole("complementary", { name: /shopping cart/i });
    expect(within(cart).getByLabelText(/^quantity of wireless headphones$/i)).toHaveTextContent("2");
    expect(within(cart).getByTestId("cart-total")).toHaveTextContent("$119.98");

    await user.click(within(cart).getByRole("button", { name: /decrease quantity of wireless headphones/i }));
    expect(within(cart).getByLabelText(/^quantity of wireless headphones$/i)).toHaveTextContent("1");

    await user.click(within(cart).getByRole("button", { name: /remove wireless headphones/i }));
    expect(within(cart).getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it("closes the cart with Escape and returns focus to the cart button", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    const cartButton = screen.getByRole("button", { name: /^cart, 0 items/i });
    await user.click(cartButton);
    expect(screen.getByRole("complementary", { name: /shopping cart/i })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("complementary", { name: /shopping cart/i })).not.toBeInTheDocument();
    expect(cartButton).toHaveFocus();
  });
});
