import { beforeEach, describe, expect, it, vi } from "vitest";
import * as ordersApi from "../api/orders";
import { setTokens, clearTokens } from "../api/tokens";
import { PRODUCTS } from "../data/products";
import type { PurchaseOrder } from "../types";
import { useOrderStore } from "./orderStore";

vi.mock("../api/orders");

const [firstProduct] = PRODUCTS;

const sampleOrder: PurchaseOrder = {
  id: "ord-1001",
  orderNumber: "UM-1001",
  cartName: "Order",
  items: [{ ...firstProduct, itemId: "item-1", productId: firstProduct.id, quantity: 2 }],
  subtotal: firstProduct.price * 2,
  shipping: 0,
  total: firstProduct.price * 2,
  createdAt: "2026-12-28T10:00:00.000Z",
  status: "pending",
  shippingAddress: "Kathmandu Center (1.1 km from hub)",
  userEmail: "user1@example.com",
  statusHistory: [
    {
      id: "hist-1",
      status: "pending",
      note: "Order placed",
      createdAt: "2026-12-28T10:00:00.000Z",
    },
  ],
};

describe("orderStore", () => {
  beforeEach(() => {
    clearTokens();
    vi.clearAllMocks();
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
  });

  it("places an order via backend API, loads user orders, and supports cancellation", async () => {
    setTokens("acc-1", "ref-1");
    vi.mocked(ordersApi.createOrderApi).mockResolvedValueOnce(sampleOrder);
    vi.mocked(ordersApi.fetchOrdersApi).mockResolvedValueOnce({
      orders: [sampleOrder],
      pagination: { page: 1, limit: 20, total: 1, total_pages: 1 },
    });
    vi.mocked(ordersApi.cancelOrderApi).mockResolvedValueOnce({
      ...sampleOrder,
      status: "cancelled",
      rejectionReason: "Cancelled by customer",
    });

    const created = await useOrderStore.getState().placeOrder({
      shipping_address: "Kathmandu Center (1.1 km from hub)",
      notes: "Call on arrival",
    });
    expect(created.id).toBe("ord-1001");
    expect(ordersApi.createOrderApi).toHaveBeenCalledWith({
      shipping_address: "Kathmandu Center (1.1 km from hub)",
      notes: "Call on arrival",
    });

    await useOrderStore.getState().fetchMyOrders();
    expect(useOrderStore.getState().orders).toHaveLength(1);

    const cancelled = await useOrderStore.getState().cancelMyOrder("ord-1001");
    expect(cancelled.status).toBe("cancelled");
    expect(useOrderStore.getState().orders[0].status).toBe("cancelled");
  });

  it("supports admin order listing, status transitions, and item quantity updates", async () => {
    setTokens("admin-acc", "admin-ref");
    vi.mocked(ordersApi.fetchAdminOrdersApi).mockResolvedValueOnce({
      orders: [sampleOrder],
      pagination: { page: 1, limit: 20, total: 1, total_pages: 1 },
    });
    vi.mocked(ordersApi.updateAdminOrderStatusApi).mockResolvedValueOnce({
      ...sampleOrder,
      status: "confirmed",
    });
    vi.mocked(ordersApi.updateAdminOrderItemApi).mockResolvedValueOnce({
      ...sampleOrder,
      status: "confirmed",
      items: [{ ...sampleOrder.items[0], quantity: 3 }],
      subtotal: firstProduct.price * 3,
      total: firstProduct.price * 3,
    });

    await useOrderStore.getState().fetchAdminOrders({ page: 1, limit: 10 });
    expect(useOrderStore.getState().adminOrders).toHaveLength(1);

    const confirmed = await useOrderStore
      .getState()
      .updateAdminOrderStatus("ord-1001", "confirmed", "Ready to pack");
    expect(confirmed.status).toBe("confirmed");

    const updated = await useOrderStore
      .getState()
      .updateAdminOrderItemQty("ord-1001", "item-1", 3);
    expect(updated.items[0].quantity).toBe(3);
  });
});
