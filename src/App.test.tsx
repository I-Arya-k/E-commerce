import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import * as adminApi from "./api/admin";
import * as authApi from "./api/auth";
import * as cartApi from "./api/cart";
import * as ordersApi from "./api/orders";
import * as api from "./api/products";
import { clearTokens, setTokens } from "./api/tokens";
import { PRODUCTS } from "./data/products";
import { useAuthStore } from "./store/authStore";
import { DEFAULT_CART_NAME, useCartStore } from "./store/cartStore";
import { useCompareStore } from "./store/compareStore";
import { useHeroStore } from "./store/heroStore";
import { useOrderStore } from "./store/orderStore";
import { usePromoStore } from "./store/promoStore";
import { useRecentStore } from "./store/recentStore";
import { useReviewStore } from "./store/reviewStore";
import { useWishlistStore } from "./store/wishlistStore";
import type { CartItem, OrderStatus, PurchaseOrder } from "./types";

vi.mock("./api/products");
vi.mock("./api/auth");
vi.mock("./api/admin");
vi.mock("./api/cart");
vi.mock("./api/orders");

function renderApp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

describe("App", () => {
  let mockServerCart: CartItem[] = [];
  let mockServerOrders: PurchaseOrder[] = [];

  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/");
    clearTokens();
    mockServerCart = [];
    mockServerOrders = [];
    useHeroStore.getState().resetSlides();
    useOrderStore.setState({
      orders: [],
      ordersPagination: { page: 1, limit: 20, total: 0, total_pages: 0 },
      ordersLoading: false,
      ordersError: null,
      adminOrders: [],
      adminPagination: { page: 1, limit: 20, total: 0, total_pages: 0 },
      adminLoading: false,
      adminError: null,
      orderDetails: {},
      ownerEmail: null,
    });
    usePromoStore.getState().resetPromos();
    useCompareStore.getState().clearCompare();
    useRecentStore.setState({ recentIds: [] });
    useReviewStore.setState({ reviews: [] });
    useWishlistStore.setState({ items: [], ownerEmail: null });
    useCartStore.setState({
      items: [],
      catalogProducts: [],
      cartName: DEFAULT_CART_NAME,
      deliveryLocation: null,
      ownerEmail: null,
      cartSyncing: false,
      cartError: null,
    });
    useAuthStore.setState({
      currentUser: null,
      isHydrating: false,
      modalOpen: false,
      modalMode: "signin",
      modalReason: null,
      pendingAction: null,
    });
    vi.clearAllMocks();
    vi.mocked(api.fetchProducts).mockResolvedValue(PRODUCTS);
    vi.mocked(api.fetchCategories).mockResolvedValue([]);

    const cartSnapshot = () => {
      const subtotal = mockServerCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      return { items: mockServerCart.map((i) => ({ ...i })), subtotal, total: subtotal };
    };
    vi.mocked(cartApi.fetchCartApi).mockImplementation(async () => cartSnapshot());
    vi.mocked(cartApi.addCartItemApi).mockImplementation(async (productId, quantity) => {
      const catalog = useCartStore.getState().catalogProducts;
      const prod = catalog.find((p) => String(p.id) === String(productId)) ??
        PRODUCTS.find((p) => String(p.id) === String(productId)) ?? {
          ...PRODUCTS[0],
          id: productId,
        };
      const existing = mockServerCart.find((i) => String(i.id) === String(productId));
      if (existing) {
        existing.quantity += quantity;
      } else {
        mockServerCart.push({ ...prod, productId, itemId: `ci-${productId}`, quantity });
      }
      return cartSnapshot();
    });
    vi.mocked(cartApi.updateCartItemApi).mockImplementation(async (productId, quantity) => {
      mockServerCart = mockServerCart.map((i) =>
        String(i.id) === String(productId) ? { ...i, quantity } : i,
      );
      return cartSnapshot();
    });
    vi.mocked(cartApi.removeCartItemApi).mockImplementation(async (productId) => {
      mockServerCart = mockServerCart.filter((i) => String(i.id) !== String(productId));
      return cartSnapshot();
    });
    vi.mocked(cartApi.clearCartApi).mockImplementation(async () => {
      mockServerCart = [];
      return cartSnapshot();
    });

    vi.mocked(ordersApi.createOrderApi).mockImplementation(async ({ shipping_address, notes }) => {
      const subtotal = mockServerCart.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const created: PurchaseOrder = {
        id: `UM-${100000 + mockServerOrders.length + 1}`,
        orderNumber: `UM-${100000 + mockServerOrders.length + 1}`,
        cartName: "Order",
        items: mockServerCart.map((i, idx) => ({ ...i, itemId: `oi-${idx + 1}` })),
        subtotal,
        shipping: 0,
        total: subtotal,
        createdAt: new Date().toISOString(),
        status: "pending",
        shippingAddress: shipping_address,
        notes,
        userEmail: useAuthStore.getState().currentUser?.email ?? "customer@example.com",
        statusHistory: [
          { id: "h-1", status: "pending", note: "Order placed", createdAt: new Date().toISOString() },
        ],
      };
      mockServerOrders = [created, ...mockServerOrders];
      mockServerCart = [];
      return created;
    });
    vi.mocked(ordersApi.fetchOrdersApi).mockImplementation(async (params) => {
      const list = params?.status
        ? mockServerOrders.filter((o) => o.status === params.status)
        : mockServerOrders;
      return {
        orders: list,
        pagination: { page: 1, limit: 20, total: list.length, total_pages: list.length > 0 ? 1 : 0 },
      };
    });
    vi.mocked(ordersApi.fetchOrderDetailApi).mockImplementation(async (orderId) => {
      const found = mockServerOrders.find((o) => o.id === orderId);
      if (!found) throw new Error("Order not found");
      return found;
    });
    vi.mocked(ordersApi.cancelOrderApi).mockImplementation(async (orderId) => {
      mockServerOrders = mockServerOrders.map((o) =>
        o.id === orderId ? { ...o, status: "cancelled" as OrderStatus } : o,
      );
      return mockServerOrders.find((o) => o.id === orderId)!;
    });
    vi.mocked(ordersApi.fetchAdminOrdersApi).mockImplementation(async (params) => {
      const list = params?.status
        ? mockServerOrders.filter((o) => o.status === params.status)
        : mockServerOrders;
      return {
        orders: list,
        pagination: { page: 1, limit: 20, total: list.length, total_pages: list.length > 0 ? 1 : 0 },
      };
    });
    vi.mocked(ordersApi.fetchAdminOrderDetailApi).mockImplementation(async (orderId) => {
      const found = mockServerOrders.find((o) => o.id === orderId);
      if (!found) throw new Error("Order not found");
      return found;
    });
    vi.mocked(ordersApi.updateAdminOrderStatusApi).mockImplementation(
      async (orderId, { status, note }) => {
        mockServerOrders = mockServerOrders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                statusHistory: [
                  ...(o.statusHistory ?? []),
                  { id: `h-${Date.now()}`, status, note: note ?? null, createdAt: new Date().toISOString() },
                ],
              }
            : o,
        );
        return mockServerOrders.find((o) => o.id === orderId)!;
      },
    );
    vi.mocked(ordersApi.updateAdminOrderItemApi).mockImplementation(
      async (orderId, itemId, quantity) => {
        mockServerOrders = mockServerOrders.map((o) => {
          if (o.id !== orderId) return o;
          const nextItems = o.items.map((item) =>
            String(item.itemId ?? item.id) === String(itemId) ? { ...item, quantity } : item,
          );
          const subtotal = nextItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
          return { ...o, items: nextItems, subtotal, total: subtotal + o.shipping };
        });
        return mockServerOrders.find((o) => o.id === orderId)!;
      },
    );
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

  it("allows guests to add to cart, view cart, change quantity and remove items", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(screen.getByRole("button", { name: /add wireless headphones to cart/i }));
    await user.click(screen.getByRole("button", { name: /add wireless headphones to cart/i }));
    expect(screen.getByRole("button", { name: /^cart, 2 items/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^cart, 2 items/i }));
    const cart = screen.getByRole("complementary", { name: /shopping cart/i });
    expect(within(cart).getByLabelText(/^quantity of wireless headphones$/i)).toHaveTextContent("2");
    expect(within(cart).getByTestId("cart-total")).toHaveTextContent("Rs. 15,998");
    expect(within(cart).getByRole("button", { name: /sign in to buy/i })).toBeInTheDocument();

    await user.click(within(cart).getByRole("button", { name: /decrease quantity of wireless headphones/i }));
    expect(within(cart).getByLabelText(/^quantity of wireless headphones$/i)).toHaveTextContent("1");

    await user.click(within(cart).getByRole("button", { name: /remove wireless headphones/i }));
    expect(within(cart).getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it("requires sign in or sign up to buy, preserves guest cart items, and allows checkout", async () => {
    vi.mocked(authApi.registerApi).mockImplementationOnce(async () => {
      setTokens("jordan-acc", "jordan-ref");
      return {
        id: "usr-99",
        name: "Jordan Vale",
        email: "jordan@example.com",
        role: "customer",
      };
    });

    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    // Add item as guest and open cart
    await user.click(screen.getByRole("button", { name: /add wireless headphones to cart/i }));
    await user.click(screen.getByRole("button", { name: /^cart, 1 item/i }));

    const cart = screen.getByRole("complementary", { name: /shopping cart/i });
    await user.click(within(cart).getByRole("button", { name: /sign in to buy/i }));

    // Auth modal opens; sign up as a new user
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/complete your purchase/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole("tab", { name: /sign up/i }));
    await user.type(within(dialog).getByLabelText(/full name/i), "Jordan Vale");
    await user.type(within(dialog).getByLabelText(/email address/i), "jordan@example.com");
    await user.type(within(dialog).getByLabelText(/^password$/i), "secret123");
    await user.type(within(dialog).getByLabelText(/confirm password/i), "secret123");
    await user.click(within(dialog).getByRole("button", { name: /create account & continue/i }));

    expect(authApi.registerApi).toHaveBeenCalledWith({
      name: "Jordan Vale",
      email: "jordan@example.com",
      password: "secret123",
    });

    // Guest cart item is preserved; require choosing delivery region/city/area before buying
    const unlockedCart = screen.getByRole("complementary", { name: /shopping cart/i });
    expect(within(unlockedCart).getByText("Wireless Headphones")).toBeInTheDocument();
    await user.click(within(unlockedCart).getByRole("button", { name: /proceed to pay/i }));
    expect(
      within(unlockedCart).getByText(/choose your delivery region, city, and area before buying/i),
    ).toBeInTheDocument();

    // Select Bagmati Province -> Kathmandu -> Kathmandu Center (New Road) and verify fee
    await user.selectOptions(within(unlockedCart).getByLabelText(/^region$/i), "Bagmati Province");
    await user.selectOptions(within(unlockedCart).getByLabelText(/^city$/i), "Kathmandu");
    await user.selectOptions(within(unlockedCart).getByLabelText(/^area$/i), "Kathmandu Center (New Road)");
    expect(within(unlockedCart).getByText(/delivery fee: rs\. 60/i)).toBeInTheDocument();

    await user.click(within(unlockedCart).getByRole("button", { name: /proceed to pay/i }));

    expect(await within(unlockedCart).findByText(/order confirmed/i)).toBeInTheDocument();

    // Open Purchase History directly from confirmation card and test Buy again
    await user.click(within(unlockedCart).getByRole("button", { name: /view order history/i }));
    const historyDialog = await screen.findByRole("dialog", { name: /purchase history/i });
    expect(await within(historyDialog).findByText("Wireless Headphones")).toBeInTheDocument();
    expect(within(historyDialog).getByText(/active spend/i)).toBeInTheDocument();

    await user.click(within(historyDialog).getByRole("button", { name: /buy all again/i }));
    expect(screen.getByRole("button", { name: /^cart, 1 item/i })).toBeInTheDocument();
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

  it("requires sign in again to buy after signing out", async () => {
    setTokens("acc-1", "ref-1");
    const demoUser = {
      id: "usr-1",
      name: "Aarav Gurung",
      email: "demo@urbanmarket.store",
      role: "customer",
    };
    vi.mocked(authApi.loginApi).mockResolvedValueOnce(demoUser);
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(demoUser);
    await useAuthStore.getState().signIn({
      email: "demo@urbanmarket.store",
      password: "password123",
    });
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(await screen.findByRole("button", { name: /sign out/i }));
    await user.click(screen.getByRole("button", { name: /add wireless headphones to cart/i }));
    await user.click(screen.getByRole("button", { name: /^cart, 1 item/i }));

    const cart = screen.getByRole("complementary", { name: /shopping cart/i });
    expect(within(cart).getByRole("button", { name: /sign in to buy/i })).toBeInTheDocument();
  });

  it("shows Admin Panel button for admin users, loads dashboard metrics & products, and switches tabs", async () => {
    setTokens("admin-acc", "admin-ref");
    const adminUser = {
      id: "usr-admin",
      name: "Admin User",
      email: "admin@urbanmarket.store",
      role: "admin",
    };
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(adminUser);
    vi.mocked(adminApi.fetchAdminDashboard).mockResolvedValue({
      message: "Welcome",
      admin: adminUser,
      stats: {
        total_users: 14,
        total_products: 9,
        active_products: 8,
        low_stock_products: 2,
      },
    });
    vi.mocked(adminApi.fetchAdminProductsPage).mockResolvedValue({
      products: PRODUCTS,
      pagination: { page: 1, limit: 12, total: PRODUCTS.length, total_pages: 1 },
    });
    vi.mocked(adminApi.fetchAdminImages).mockResolvedValue([
      {
        id: "img-1",
        filename: "headphones.jpg",
        content_type: "image/jpeg",
        size_bytes: 24576,
        image_url: "/uploads/img-1",
        uploaded_by: "usr-admin",
        created_at: "2026-12-25T00:00:00Z",
      },
    ]);
    vi.mocked(adminApi.createAdminProduct).mockResolvedValueOnce({
      id: "prod-new",
      name: "Ceramic Mug",
      description: "Matte stoneware mug",
      price: 1200,
      stock: 15,
      category: "Home",
      image: "/uploads/img-1",
      isActive: true,
    });

    useAuthStore.setState({ currentUser: adminUser });

    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(screen.getByRole("button", { name: /^admin panel$/i }));
    expect(await screen.findByText(/store management dashboard/i)).toBeInTheDocument();
    expect(await screen.findByText("14")).toBeInTheDocument();

    // Open New Product dialog and submit
    await user.click(screen.getByRole("button", { name: /\+ new product/i }));
    const dialog = screen.getByRole("dialog", { name: /create new product/i });
    await user.type(within(dialog).getByLabelText(/product name/i), "Ceramic Mug");
    await user.type(within(dialog).getByLabelText(/price/i), "1200");
    await user.type(within(dialog).getByLabelText(/category/i), "Home");
    await user.click(within(dialog).getByRole("button", { name: /create product/i }));

    expect(adminApi.createAdminProduct).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Ceramic Mug",
        price: 1200,
        category: "Home",
      }),
    );

    // Switch to Media Library tab
    await user.click(screen.getByRole("tab", { name: /media library/i }));
    expect(await screen.findByText("headphones.jpg")).toBeInTheDocument();

    // Switch back to Products and test inline stock increment + #admin hash persistence
    await user.click(screen.getByRole("tab", { name: /manage products/i }));
    expect(window.location.hash).toBe("#admin");

    vi.mocked(adminApi.updateAdminProduct).mockResolvedValueOnce({
      ...PRODUCTS[0],
      stock: 1,
    });
    await user.click(await screen.findByRole("button", { name: /increase stock for wireless headphones/i }));
    expect(adminApi.updateAdminProduct).toHaveBeenCalledWith(PRODUCTS[0].id, { stock: 1 });

    // Import CSV file
    vi.mocked(adminApi.parseProductsCsv).mockReturnValueOnce({
      rows: [
        {
          name: "Travel Pouch",
          price: 1499,
          stock: 10,
          category: "Accessories",
          is_active: true,
        },
      ],
      errors: [],
    });
    vi.mocked(adminApi.createAdminProduct).mockResolvedValueOnce({
      id: "prod-csv",
      name: "Travel Pouch",
      description: "",
      price: 1499,
      stock: 10,
      category: "Accessories",
      image: "https://example.com/pouch.jpg",
      isActive: true,
    });
    const csvFile = new File(
      ["Name,Category,Price (Rs.),Stock\nTravel Pouch,Accessories,1499,10"],
      "products.csv",
      { type: "text/csv" },
    );
    Object.defineProperty(csvFile, "text", {
      value: () => Promise.resolve("Name,Category,Price (Rs.),Stock\nTravel Pouch,Accessories,1499,10"),
    });
    await user.upload(screen.getByLabelText(/import products csv/i), csvFile);
    expect(await screen.findByText(/csv import complete: 1 created/i)).toBeInTheDocument();

    // Return to Storefront clears #admin hash
    await user.click(screen.getByRole("button", { name: /back to storefront/i }));
    expect(window.location.hash).toBe("");
    expect(screen.getByRole("heading", { name: /our products/i })).toBeInTheDocument();
  }, 15000);

  it("stays in Admin Panel on page reload when #admin hash is present", async () => {
    window.history.replaceState(null, "", "/#admin");
    setTokens("admin-acc", "admin-ref");
    const adminUser = {
      id: "usr-admin",
      name: "Admin User",
      email: "admin@urbanmarket.store",
      role: "admin",
    };
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(adminUser);
    vi.mocked(adminApi.fetchAdminDashboard).mockResolvedValueOnce({
      message: "Welcome",
      admin: adminUser,
      stats: { total_users: 2, total_products: 0, active_products: 0, low_stock_products: 0 },
    });
    vi.mocked(adminApi.fetchAdminProductsPage).mockResolvedValueOnce({
      products: [],
      pagination: { page: 1, limit: 12, total: 0, total_pages: 0 },
    });
    useAuthStore.setState({ currentUser: adminUser });

    renderApp();
    expect(await screen.findByText(/store management dashboard/i)).toBeInTheDocument();
  });

  it("allows admins to edit Hero banners from the storefront and see changes live", async () => {
    setTokens("admin-acc", "admin-ref");
    const adminUser = {
      id: "usr-admin",
      name: "Admin User",
      email: "admin@urbanmarket.store",
      role: "admin",
    };
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(adminUser);
    vi.mocked(adminApi.fetchAdminDashboard).mockResolvedValue({
      message: "Welcome",
      admin: adminUser,
      stats: { total_users: 1, total_products: 0, active_products: 0, low_stock_products: 0 },
    });
    vi.mocked(adminApi.fetchAdminProductsPage).mockResolvedValue({
      products: [],
      pagination: { page: 1, limit: 12, total: 0, total_pages: 0 },
    });
    vi.mocked(adminApi.fetchAdminImages).mockResolvedValue([]);
    useAuthStore.setState({ currentUser: adminUser });

    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(screen.getByRole("button", { name: /edit banners/i }));
    expect(await screen.findByRole("heading", { name: /hero carousel banners/i })).toBeInTheDocument();

    const editButtons = screen.getAllByRole("button", { name: /^edit$/i });
    await user.click(editButtons[0]);

    const dialog = screen.getByRole("dialog", { name: /edit hero banner/i });
    const badgeInput = within(dialog).getByLabelText(/discount \/ offer highlight/i);
    await user.clear(badgeInput);
    await user.type(badgeInput, "Dashain Sale 40% Off");

    const headline1 = within(dialog).getByLabelText(/headline line 1/i);
    await user.clear(headline1);
    await user.type(headline1, "Festival Audio Drop.");

    await user.click(within(dialog).getByRole("button", { name: /save banner/i }));

    await user.click(screen.getByRole("button", { name: /back to storefront/i }));
    expect(screen.getByText("Dashain Sale 40% Off")).toBeInTheDocument();
    expect(screen.getByText("Festival Audio Drop.")).toBeInTheDocument();
  });

  it("allows naming the cart and displays the custom name in the header and drawer", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(screen.getByRole("button", { name: /^cart, 0 items/i }));
    const cart = screen.getByRole("complementary", { name: /shopping cart/i });

    await user.click(within(cart).getByRole("button", { name: /rename/i }));
    const input = within(cart).getByLabelText(/cart name/i);
    await user.clear(input);
    await user.type(input, "Desk Setup");
    await user.click(within(cart).getByRole("button", { name: /save/i }));

    expect(within(cart).getByRole("heading", { name: /desk setup/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^cart, 0 items/i })).toHaveTextContent("Desk Setup (0)");
  });

  it("navigates hero discount slides with next and previous arrows", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    expect(screen.getByText(/save up to 25%/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next slide/i }));
    expect(screen.getByText(/free shipping rs\. 10,000\+/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /previous slide/i }));
    expect(screen.getByText(/save up to 25%/i)).toBeInTheDocument();
  });

  it("caps quantities at available stock and marks items out of stock after purchase", async () => {
    let speakerStock = 3;
    const buildSpeaker = () => ({
      ...PRODUCTS[0],
      id: 301,
      name: "Bluetooth Tower Speaker",
      price: 11499,
      stock: speakerStock,
      sku: "TVAU-003",
    });

    const buyer = { id: "u1", name: "Arya", email: "arya@example.com", role: "user" };
    setTokens("buyer-acc", "buyer-ref");
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(buyer);
    vi.mocked(api.fetchProducts).mockImplementation(async () => [buildSpeaker()]);
    vi.mocked(ordersApi.createOrderApi).mockImplementationOnce(async ({ shipping_address, notes }) => {
      speakerStock = 0;
      const created: PurchaseOrder = {
        id: "UM-301001",
        orderNumber: "UM-301001",
        cartName: "Order",
        items: [{ ...buildSpeaker(), stock: 3, quantity: 3 }],
        subtotal: 11499 * 3,
        shipping: 0,
        total: 11499 * 3,
        createdAt: new Date().toISOString(),
        status: "pending",
        shippingAddress: shipping_address,
        notes,
        userEmail: buyer.email,
      };
      mockServerOrders = [created, ...mockServerOrders];
      mockServerCart = [];
      return created;
    });
    useAuthStore.setState({ currentUser: buyer });

    const user = userEvent.setup();
    renderApp();

    const addBtn = await screen.findByRole("button", {
      name: /add bluetooth tower speaker to cart/i,
    });
    await user.click(addBtn);
    await user.click(addBtn);
    await user.click(addBtn);

    expect(addBtn).toBeDisabled();
    expect(addBtn).toHaveTextContent(/max in cart \(3\/3\)/i);

    await user.click(screen.getByRole("button", { name: /^cart, 3 items/i }));
    const cart = screen.getByRole("complementary", { name: /shopping cart/i });
    const increaseBtn = within(cart).getByRole("button", {
      name: /increase quantity of bluetooth tower speaker/i,
    });
    expect(increaseBtn).toBeDisabled();

    await user.selectOptions(within(cart).getByLabelText(/^region$/i), "Gandaki Province");
    await user.selectOptions(within(cart).getByLabelText(/^city$/i), "Pokhara");
    await user.selectOptions(within(cart).getByLabelText(/^area$/i), "Lakeside (Baidam)");
    expect(within(cart).getByText(/delivery to lakeside/i)).toBeInTheDocument();

    await user.click(within(cart).getByRole("button", { name: /proceed to pay/i }));
    expect(await within(cart).findByText(/order confirmed/i)).toBeInTheDocument();
    expect(within(cart).getByText(/scheduled ship date/i)).toBeInTheDocument();
    expect(
      within(cart).getByRole("list", { name: /order fulfillment timeline/i }),
    ).toBeInTheDocument();
    expect(within(cart).getByText(/processing/i)).toBeInTheDocument();

    await user.click(within(cart).getByRole("button", { name: /view order history/i }));
    const historyDialog = await screen.findByRole("dialog", { name: /purchase history/i });
    expect(await within(historyDialog).findByText(/stage: pending/i)).toBeInTheDocument();
    expect(within(historyDialog).getByText(/ships:/i)).toBeInTheDocument();
    await user.click(within(historyDialog).getByRole("button", { name: /close purchase history/i }));

    const refreshedBtn = await screen.findByRole("button", {
      name: /add bluetooth tower speaker to cart/i,
    });
    expect(refreshedBtn).toBeDisabled();
    expect(refreshedBtn).toHaveTextContent(/out of stock/i);
  });

  it("allows admins to confirm, advance through processing and shipped to delivered, or edit items", async () => {
    mockServerOrders = [
      {
        id: "UM-555001",
        orderNumber: "UM-555001",
        cartName: "Order",
        items: [{ ...PRODUCTS[0], itemId: "item-1", productId: PRODUCTS[0].id, quantity: 1 }],
        subtotal: PRODUCTS[0].price,
        shipping: 60,
        total: PRODUCTS[0].price + 60,
        createdAt: new Date().toISOString(),
        status: "pending",
        shippingAddress: "Lalitpur (Patan)",
        userEmail: "buyer@example.com",
      },
    ];

    setTokens("admin-acc", "admin-ref");
    const adminUser = {
      id: "usr-admin",
      name: "Admin User",
      email: "admin@urbanmarket.store",
      role: "admin",
    };
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(adminUser);
    vi.mocked(adminApi.fetchAdminDashboard).mockResolvedValue({
      message: "Welcome",
      admin: adminUser,
      stats: { total_users: 2, total_products: 0, active_products: 0, low_stock_products: 0 },
    });
    vi.mocked(adminApi.fetchAdminProductsPage).mockResolvedValue({
      products: [],
      pagination: { page: 1, limit: 12, total: 0, total_pages: 0 },
    });
    useAuthStore.setState({ currentUser: adminUser });

    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(screen.getByRole("button", { name: /admin panel/i }));
    await user.click(await screen.findByRole("tab", { name: /orders/i }));

    expect(await screen.findByText("UM-555001")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /confirm order/i }));
    expect(await screen.findByText(/stage: confirmed/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /start processing/i }));
    expect(await screen.findByText(/stage: processing/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /mark as shipped/i }));
    expect(await screen.findByText(/stage: shipped/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /mark as delivered/i }));
    expect(await screen.findByText(/stage: delivered/i)).toBeInTheDocument();
  });

  it("filters by price range & stock, saves to wishlist, applies promo & payment method, and opens receipt", async () => {
    const inStockExpensive = {
      ...PRODUCTS[0],
      id: 901,
      name: "Studio Monitor",
      price: 15000,
      stock: 5,
    };
    const outOfStockCheap = {
      ...PRODUCTS[1],
      id: 902,
      name: "Desk Pad",
      price: 900,
      stock: 0,
    };
    vi.mocked(api.fetchProducts).mockResolvedValue([inStockExpensive, outOfStockCheap]);

    const buyer = { id: "u2", name: "Sita", email: "sita@example.com", role: "user" };
    setTokens("sita-acc", "sita-ref");
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(buyer);
    useAuthStore.setState({ currentUser: buyer });

    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    // Price filter & In-stock filter
    await user.type(screen.getByLabelText(/minimum price/i), "5000");
    expect(screen.getByRole("heading", { name: "Studio Monitor" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Desk Pad" })).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/minimum price/i));
    await user.click(screen.getByLabelText(/in stock only/i));
    expect(screen.getByRole("heading", { name: "Studio Monitor" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Desk Pad" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^reset$/i }));

    // Save to wishlist and move to cart
    await user.click(screen.getByRole("button", { name: /save studio monitor/i }));
    await user.click(screen.getByRole("button", { name: /saved items \(1\)/i }));
    const wishlistDialog = screen.getByRole("dialog", { name: /saved items/i });
    await user.click(within(wishlistDialog).getByRole("button", { name: /move to cart/i }));
    await user.click(within(wishlistDialog).getByRole("button", { name: /close saved items/i }));

    // Checkout with Daraz-style Delivery Information, promo code, payment method, and receipt
    await user.click(screen.getByRole("button", { name: /^cart, 1 item/i }));
    const cart = screen.getByRole("complementary", { name: /shopping cart/i });
    await user.type(within(cart).getByLabelText(/phone number/i), "9841000000");
    await user.selectOptions(within(cart).getByLabelText(/^region$/i), "Bagmati Province");
    await user.selectOptions(within(cart).getByLabelText(/^city$/i), "Kathmandu");
    await user.selectOptions(within(cart).getByLabelText(/^area$/i), "Kathmandu Center (New Road)");
    await user.type(within(cart).getByLabelText(/^address$/i), "House 12, New Road");
    await user.click(within(cart).getByRole("radio", { name: /office/i }));
    await user.click(within(cart).getByRole("button", { name: /^save$/i }));

    await user.type(within(cart).getByLabelText(/promo code/i), "URBAN10");
    await user.click(within(cart).getByRole("button", { name: /apply/i }));
    expect(within(cart).getByText(/applied urban10: -rs\. 1,500/i)).toBeInTheDocument();

    await user.click(within(cart).getByRole("radio", { name: /esewa/i }));
    await user.click(within(cart).getByRole("button", { name: /proceed to pay/i }));

    expect(await within(cart).findByText(/order confirmed/i)).toBeInTheDocument();
    await user.click(within(cart).getByRole("button", { name: /view receipt/i }));
    const receiptDialog = screen.getByRole("dialog", { name: /order um-/i });
    expect(within(receiptDialog).getByText(/esewa/i)).toBeInTheDocument();
    expect(within(receiptDialog).getByText(/9841000000/)).toBeInTheDocument();
  });

  it("allows admins to view order revenue KPIs and manage promo codes", async () => {
    mockServerOrders = [
      {
        id: "UM-888001",
        orderNumber: "UM-888001",
        cartName: "Buyer Bag",
        items: [{ ...PRODUCTS[0], quantity: 1 }],
        subtotal: 7999,
        shipping: 60,
        total: 8059,
        createdAt: new Date().toISOString(),
        status: "confirmed",
        userEmail: "buyer@example.com",
      },
    ];

    setTokens("admin-acc", "admin-ref");
    const adminUser = {
      id: "usr-admin",
      name: "Admin User",
      email: "admin@urbanmarket.store",
      role: "admin",
    };
    vi.mocked(authApi.getProfileApi).mockResolvedValueOnce(adminUser);
    vi.mocked(adminApi.fetchAdminDashboard).mockResolvedValue({
      message: "Welcome",
      admin: adminUser,
      stats: { total_users: 2, total_products: 0, active_products: 0, low_stock_products: 0 },
    });
    vi.mocked(adminApi.fetchAdminProductsPage).mockResolvedValue({
      products: [],
      pagination: { page: 1, limit: 12, total: 0, total_pages: 0 },
    });
    useAuthStore.setState({ currentUser: adminUser });

    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    await user.click(screen.getByRole("button", { name: /admin panel/i }));
    await user.click(await screen.findByRole("tab", { name: /orders/i }));
    expect(await screen.findByText(/orders revenue/i)).toBeInTheDocument();
    expect(await screen.findByText("Rs. 8,059")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /promo codes/i }));
    await user.type(screen.getByLabelText(/^code$/i), "NEPAL20");
    await user.click(screen.getByRole("button", { name: /add promo/i }));
    expect(screen.getByText("NEPAL20")).toBeInTheDocument();
  });

  it("shows clickable product and category options while typing in the search bar", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    const searchInput = screen.getByLabelText(/search products/i);
    await user.type(searchInput, "wireless");

    const suggestions = screen.getByRole("listbox", { name: /search suggestions/i });
    const optionBtn = within(suggestions).getByRole("button", {
      name: /wireless headphones/i,
    });
    expect(optionBtn).toBeInTheDocument();

    await user.click(optionBtn);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Wireless Headphones" })).toBeInTheDocument();
  });

  it("supports the CG Digital product detail view tabs, spec filter, coupon collect, and Buy now", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    const card = screen
      .getAllByRole("article")
      .find((el) => within(el).queryByRole("heading", { name: "Wireless Headphones" }));
    expect(card).toBeDefined();
    await user.click(within(card!).getByRole("button", { name: /quick view wireless headphones/i }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("At a glance")).toBeInTheDocument();
    expect(within(dialog).getByText("Available coupons")).toBeInTheDocument();

    const specInput = within(dialog).getByLabelText("Find a specification");
    await user.type(specInput, "Warranty");
    expect(within(dialog).getByText("1 Year UrbanMarket Coverage")).toBeInTheDocument();

    const collectBtns = within(dialog).getAllByRole("button", { name: /^Collect$/i });
    await user.click(collectBtns[0]);
    expect(within(dialog).getByRole("button", { name: /^Collected$/i })).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: /^Buy now$/i }));
    const cartDrawer = await screen.findByLabelText(/shopping cart/i);
    expect(within(cartDrawer).getByText("Wireless Headphones")).toBeInTheDocument();
    const promoField = within(cartDrawer).getByPlaceholderText(/promo code/i);
    expect((promoField as HTMLInputElement).value).not.toBe("");
  });

  it("supports side-by-side product comparison, pre-purchase shipping check, and recently viewed", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findAllByRole("article");

    // Add two products to Compare tray and open Side-by-Side Comparison modal
    await user.click(screen.getByRole("button", { name: /compare wireless headphones/i }));
    await user.click(screen.getByRole("button", { name: /compare bluetooth tower speaker/i }));
    const tray = screen.getByRole("complementary", { name: /product comparison tray/i });
    await user.click(within(tray).getByRole("button", { name: /compare 2 items/i }));

    const compareDialog = screen.getByRole("dialog", { name: /side-by-side comparison/i });
    expect(within(compareDialog).getByText("Best value")).toBeInTheDocument();
    await user.click(within(compareDialog).getByRole("button", { name: /close comparison/i }));

    // Open product detail, check pre-purchase delivery fee, close and see Recently viewed shelf
    const cards = screen.getAllByRole("article");
    const targetCard = cards.find((el) =>
      within(el).queryByRole("heading", { name: "Wireless Headphones" }),
    );
    await user.click(within(targetCard!).getByRole("button", { name: /quick view wireless headphones/i }));

    const pdp = screen.getByRole("dialog");
    await user.click(within(pdp).getByRole("button", { name: /^Pokhara$/i }));
    expect(within(pdp).getByText(/est\. rs\./i)).toBeInTheDocument();
    await user.click(within(pdp).getByRole("button", { name: /close quick view/i }));

    const recentSection = screen.getByRole("region", { name: /recently viewed products/i });
    expect(within(recentSection).getByText("Wireless Headphones")).toBeInTheDocument();
  });
});
