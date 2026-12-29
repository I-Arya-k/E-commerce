import { create } from "zustand";
import type { PaginationMeta } from "../api/admin";
import {
  cancelOrderApi,
  createOrderApi,
  deleteAdminOrderItemApi,
  fetchAdminOrderDetailApi,
  fetchAdminOrdersApi,
  fetchOrderDetailApi,
  fetchOrdersApi,
  updateAdminOrderItemApi,
  updateAdminOrderStatusApi,
  type AdminOrderListQuery,
  type OrderListQuery,
} from "../api/orders";
import { getAccessToken, getRefreshToken } from "../api/tokens";
import type { OrderStatus, PurchaseOrder } from "../types";

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  total_pages: 0,
};

interface OrderState {
  orders: PurchaseOrder[];
  ordersPagination: PaginationMeta;
  ordersLoading: boolean;
  ordersError: string | null;

  adminOrders: PurchaseOrder[];
  adminPagination: PaginationMeta;
  adminLoading: boolean;
  adminError: string | null;

  orderDetails: Record<string, PurchaseOrder>;
  ownerEmail: string | null;

  syncForUser: (email: string | null) => Promise<void>;
  fetchMyOrders: (query?: OrderListQuery) => Promise<void>;
  fetchMyOrderDetail: (orderId: string) => Promise<PurchaseOrder>;
  placeOrder: (input: { shipping_address: string; notes?: string }) => Promise<PurchaseOrder>;
  cancelMyOrder: (orderId: string) => Promise<PurchaseOrder>;

  fetchAdminOrders: (query?: AdminOrderListQuery) => Promise<void>;
  fetchAdminOrderDetail: (orderId: string) => Promise<PurchaseOrder>;
  updateAdminOrderStatus: (
    orderId: string,
    status: OrderStatus,
    note?: string,
  ) => Promise<PurchaseOrder>;
  updateAdminOrderItemQty: (
    orderId: string,
    itemId: string | number,
    quantity: number,
  ) => Promise<PurchaseOrder>;
  removeAdminOrderItem: (orderId: string, itemId: string | number) => Promise<PurchaseOrder>;
}

function hasSession(): boolean {
  return Boolean(getAccessToken() || getRefreshToken());
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  ordersPagination: EMPTY_PAGINATION,
  ordersLoading: false,
  ordersError: null,

  adminOrders: [],
  adminPagination: EMPTY_PAGINATION,
  adminLoading: false,
  adminError: null,

  orderDetails: {},
  ownerEmail: null,

  syncForUser: async (email) => {
    if (!email) {
      set({
        orders: [],
        ordersPagination: EMPTY_PAGINATION,
        ordersError: null,
        adminOrders: [],
        adminPagination: EMPTY_PAGINATION,
        adminError: null,
        orderDetails: {},
        ownerEmail: null,
      });
      return;
    }

    const cleanEmail = email.toLowerCase();
    set({ ownerEmail: cleanEmail });
    if (hasSession()) {
      await get().fetchMyOrders({ page: 1, limit: 20 });
    }
  },

  fetchMyOrders: async (query = { page: 1, limit: 20 }) => {
    if (!hasSession()) {
      set({ orders: [], ordersPagination: EMPTY_PAGINATION, ordersLoading: false });
      return;
    }
    set({ ordersLoading: true, ordersError: null });
    try {
      const res = await fetchOrdersApi(query);
      set({
        orders: res.orders,
        ordersPagination: res.pagination,
        ordersLoading: false,
        ordersError: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not load your orders.";
      set({ ordersLoading: false, ordersError: message });
    }
  },

  fetchMyOrderDetail: async (orderId) => {
    const detailed = await fetchOrderDetailApi(orderId);
    set((state) => ({
      orderDetails: { ...state.orderDetails, [orderId]: detailed },
      orders: state.orders.map((o) => (o.id === orderId ? { ...o, ...detailed } : o)),
    }));
    return detailed;
  },

  placeOrder: async (input) => {
    const created = await createOrderApi(input);
    set((state) => ({
      orders: [created, ...state.orders.filter((o) => o.id !== created.id)],
      orderDetails: { ...state.orderDetails, [created.id]: created },
    }));
    return created;
  },

  cancelMyOrder: async (orderId) => {
    const cancelled = await cancelOrderApi(orderId);
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? cancelled : o)),
      adminOrders: state.adminOrders.map((o) => (o.id === orderId ? cancelled : o)),
      orderDetails: { ...state.orderDetails, [orderId]: cancelled },
    }));
    return cancelled;
  },

  fetchAdminOrders: async (query = { page: 1, limit: 20 }) => {
    if (!hasSession()) {
      set({ adminOrders: [], adminPagination: EMPTY_PAGINATION, adminLoading: false });
      return;
    }
    set({ adminLoading: true, adminError: null });
    try {
      const res = await fetchAdminOrdersApi(query);
      set({
        adminOrders: res.orders,
        adminPagination: res.pagination,
        adminLoading: false,
        adminError: null,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load customer orders.";
      set({ adminLoading: false, adminError: message });
    }
  },

  fetchAdminOrderDetail: async (orderId) => {
    const detailed = await fetchAdminOrderDetailApi(orderId);
    set((state) => ({
      orderDetails: { ...state.orderDetails, [orderId]: detailed },
      adminOrders: state.adminOrders.map((o) =>
        o.id === orderId ? { ...o, ...detailed } : o,
      ),
    }));
    return detailed;
  },

  updateAdminOrderStatus: async (orderId, status, note) => {
    const updated = await updateAdminOrderStatusApi(orderId, { status, note });
    set((state) => ({
      adminOrders: state.adminOrders.map((o) => (o.id === orderId ? updated : o)),
      orders: state.orders.map((o) => (o.id === orderId ? updated : o)),
      orderDetails: { ...state.orderDetails, [orderId]: updated },
    }));
    return updated;
  },

  updateAdminOrderItemQty: async (orderId, itemId, quantity) => {
    const updated = await updateAdminOrderItemApi(orderId, itemId, quantity);
    set((state) => ({
      adminOrders: state.adminOrders.map((o) => (o.id === orderId ? updated : o)),
      orders: state.orders.map((o) => (o.id === orderId ? updated : o)),
      orderDetails: { ...state.orderDetails, [orderId]: updated },
    }));
    return updated;
  },

  removeAdminOrderItem: async (orderId, itemId) => {
    const updated = await deleteAdminOrderItemApi(orderId, itemId);
    set((state) => ({
      adminOrders: state.adminOrders.map((o) => (o.id === orderId ? updated : o)),
      orders: state.orders.map((o) => (o.id === orderId ? updated : o)),
      orderDetails: { ...state.orderDetails, [orderId]: updated },
    }));
    return updated;
  },
}));
