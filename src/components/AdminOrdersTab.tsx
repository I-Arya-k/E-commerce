import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "../format";
import { useOrderStore } from "../store/orderStore";
import type { OrderStatus } from "../types";
import {
  ORDER_STATUS_LABELS,
  formatShortDate,
  getOrderFulfillmentSchedule,
} from "../utils/orderFulfillment";
import { OrderFulfillmentTracker } from "./OrderFulfillmentTracker";

interface AdminOrdersTabProps {
  onNotify: (message: string) => void;
}

type OrderFilter = "all" | OrderStatus;

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-[#fff8e6] text-[#8c5a00]",
  confirmed: "bg-[#eef6fc] text-[#0072bc]",
  processing: "bg-[#e8f0fe] text-[#1d4ed8]",
  shipped: "bg-[#eaf7ef] text-[#215C44]",
  delivered: "bg-[#d1fae5] text-[#065f46]",
  cancelled: "bg-[#fff1f0] text-[#b42318]",
};

export function AdminOrdersTab({ onNotify }: AdminOrdersTabProps) {
  const queryClient = useQueryClient();
  const {
    adminOrders,
    adminPagination,
    adminLoading,
    adminError,
    orderDetails,
    fetchAdminOrders,
    fetchAdminOrderDetail,
    updateAdminOrderStatus,
    updateAdminOrderItemQty,
    removeAdminOrderItem,
  } = useOrderStore();

  const [filter, setFilter] = useState<OrderFilter>("all");
  const [userIdFilter, setUserIdFilter] = useState("");
  const [page, setPage] = useState(1);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const loadOrders = () =>
    fetchAdminOrders({
      page,
      limit: 10,
      ...(filter !== "all" ? { status: filter } : {}),
      ...(userIdFilter.trim() ? { user_id: userIdFilter.trim() } : {}),
    });

  useEffect(() => {
    void loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filter]);

  const invalidateCatalog = () => {
    void queryClient.invalidateQueries({ queryKey: ["products"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const handleStatusChange = async (
    orderId: string,
    nextStatus: OrderStatus,
    note?: string,
  ) => {
    setBusyKey(`${orderId}-status`);
    try {
      await updateAdminOrderStatus(orderId, nextStatus, note);
      if (nextStatus === "cancelled") {
        invalidateCatalog();
      }
      onNotify(
        `Order ${orderId} updated to ${ORDER_STATUS_LABELS[nextStatus]}.`,
      );
      setCancellingOrderId(null);
      setStatusNote("");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Could not update order status.",
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleItemQtyUpdate = async (
    orderId: string,
    itemId: string | number,
    nextQty: number,
  ) => {
    if (nextQty < 1) return;
    setBusyKey(`${orderId}-${itemId}`);
    try {
      await updateAdminOrderItemQty(orderId, itemId, nextQty);
      invalidateCatalog();
      onNotify(`Updated item quantity in order ${orderId}.`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Could not update order item quantity.",
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveOrderItem = async (
    orderId: string,
    itemId: string | number,
    itemName: string,
  ) => {
    setBusyKey(`${orderId}-${itemId}`);
    try {
      await removeAdminOrderItem(orderId, itemId);
      invalidateCatalog();
      onNotify(`Removed ${itemName} from order ${orderId} and restored stock.`);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Could not remove order item.",
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleDetail = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    setBusyKey(`${orderId}-detail`);
    try {
      await fetchAdminOrderDetail(orderId);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Could not load order history.");
    } finally {
      setBusyKey(null);
    }
  };

  const counts = {
    pending: adminOrders.filter((o) => (o.status ?? "pending") === "pending").length,
    inProgress: adminOrders.filter(
      (o) =>
        o.status === "confirmed" ||
        o.status === "processing" ||
        o.status === "shipped",
    ).length,
    delivered: adminOrders.filter((o) => o.status === "delivered").length,
  };

  const pageRevenue = adminOrders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <section aria-label="Manage customer orders" className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e3e9f0] bg-white p-4">
          <p className="text-xs font-semibold text-[#5b6b80]">Orders Revenue (Page)</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#12233a]">
            {formatPrice(pageRevenue)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#66768c]">
            Excludes cancelled orders ({adminPagination.total} total)
          </p>
        </div>
        <div className="rounded-2xl border border-[#e3e9f0] bg-white p-4">
          <p className="text-xs font-semibold text-[#5b6b80]">Pending Orders</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#8c5a00]">
            {counts.pending}
          </p>
          <p className="mt-0.5 text-[11px] text-[#66768c]">
            Waiting to confirm or cancel
          </p>
        </div>
        <div className="rounded-2xl border border-[#e3e9f0] bg-white p-4">
          <p className="text-xs font-semibold text-[#5b6b80]">Active Fulfillment</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#0072bc]">
            {counts.inProgress}
          </p>
          <p className="mt-0.5 text-[11px] text-[#66768c]">
            Confirmed, processing, or shipped
          </p>
        </div>
        <div className="rounded-2xl border border-[#e3e9f0] bg-white p-4">
          <p className="text-xs font-semibold text-[#5b6b80]">Delivered</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#215C44]">
            {counts.delivered}
          </p>
          <p className="mt-0.5 text-[11px] text-[#66768c]">
            Completed customer deliveries
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-[#e3e9f0] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#12233a]">
              Customer Orders &amp; Fulfillment
            </h2>
            <p className="text-xs text-[#5b6b80]">
              Advance order status through confirmed, processing, shipped, and delivered, or edit items while pending or confirmed.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              void loadOrders();
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={userIdFilter}
              onChange={(e) => setUserIdFilter(e.target.value)}
              placeholder="Filter by user ID..."
              aria-label="Filter orders by user ID"
              className="rounded-xl border border-[#c9d8e8] bg-white px-3 py-1.5 text-xs text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#0072bc] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0b4f99]"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="rounded-full border border-[#c9d8e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#12233a] hover:border-[#0072bc]"
            >
              Refresh
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "All"],
              ["pending", "Pending"],
              ["confirmed", "Confirmed"],
              ["processing", "Processing"],
              ["shipped", "Shipped"],
              ["delivered", "Delivered"],
              ["cancelled", "Cancelled"],
            ] as Array<[OrderFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setFilter(key);
                setPage(1);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                filter === key
                  ? "border-[#0072bc] bg-[#0072bc] text-white"
                  : "border-[#c9d8e8] bg-white text-[#33465f] hover:border-[#0072bc]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {adminError && (
        <div
          role="alert"
          className="rounded-xl border border-[#f5c2c0] bg-[#fff1f0] px-4 py-3 text-xs font-medium text-[#b42318]"
        >
          {adminError}
        </div>
      )}

      {adminLoading && adminOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#e3e9f0] bg-white px-6 py-12 text-center text-sm text-[#5b6b80]">
          Loading customer orders...
        </div>
      ) : adminOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#e3e9f0] bg-white px-6 py-12 text-center">
          <p className="text-sm font-bold text-[#12233a]">No orders found</p>
          <p className="mt-1 text-xs text-[#5b6b80]">
            Customer orders from `/admin/orders` will appear here once placed.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {adminOrders.map((baseOrder) => {
            const order = orderDetails[baseOrder.id] ?? baseOrder;
            const status: OrderStatus = order.status ?? "pending";
            const schedule = getOrderFulfillmentSchedule(order);
            const isCancelling = cancellingOrderId === order.id;
            const isExpanded = expandedOrderId === order.id;
            const itemsEditable = status === "pending" || status === "confirmed";
            const statusBusy = busyKey === `${order.id}-status`;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef3f9] bg-[#f9fbfd] px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-full bg-[#0072bc]/10 px-3 py-0.5 text-xs font-bold text-[#0072bc]">
                      {order.orderNumber ?? order.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[status]}`}
                    >
                      {schedule.currentStageLabel}
                    </span>
                    <span className="text-xs font-semibold text-[#12233a]">
                      {order.userEmail}
                    </span>
                    <span className="text-xs text-[#5b6b80]">
                      {formatShortDate(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleToggleDetail(order.id)}
                      className="rounded-full border border-[#c9d8e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#12233a] transition hover:border-[#0072bc]"
                    >
                      {isExpanded ? "Hide History" : "Inspect History"}
                    </button>

                    {status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={statusBusy}
                          onClick={() => void handleStatusChange(order.id, "confirmed")}
                          className="rounded-full bg-[#0072bc] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b4f99] disabled:opacity-50"
                        >
                          Confirm Order
                        </button>
                        <button
                          type="button"
                          disabled={statusBusy}
                          onClick={() => {
                            setCancellingOrderId(isCancelling ? null : order.id);
                            setStatusNote("");
                          }}
                          className="rounded-full border border-[#f5c2c0] bg-white px-4 py-1.5 text-xs font-semibold text-[#b42318] transition hover:bg-[#fff1f0] disabled:opacity-50"
                        >
                          Cancel Order
                        </button>
                      </>
                    )}

                    {status === "confirmed" && (
                      <>
                        <button
                          type="button"
                          disabled={statusBusy}
                          onClick={() => void handleStatusChange(order.id, "processing")}
                          className="rounded-full bg-[#0072bc] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b4f99] disabled:opacity-50"
                        >
                          Start Processing
                        </button>
                        <button
                          type="button"
                          disabled={statusBusy}
                          onClick={() => {
                            setCancellingOrderId(isCancelling ? null : order.id);
                            setStatusNote("");
                          }}
                          className="rounded-full border border-[#f5c2c0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#b42318] transition hover:bg-[#fff1f0] disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {status === "processing" && (
                      <button
                        type="button"
                        disabled={statusBusy}
                        onClick={() => void handleStatusChange(order.id, "shipped")}
                        className="rounded-full bg-[#215C44] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#184734] disabled:opacity-50"
                      >
                        Mark as Shipped
                      </button>
                    )}

                    {status === "shipped" && (
                      <button
                        type="button"
                        disabled={statusBusy}
                        onClick={() => void handleStatusChange(order.id, "delivered")}
                        className="rounded-full bg-[#065f46] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#044e39] disabled:opacity-50"
                      >
                        Mark as Delivered
                      </button>
                    )}
                  </div>
                </div>

                {isCancelling && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleStatusChange(order.id, "cancelled", statusNote);
                    }}
                    className="flex flex-wrap items-center gap-2 border-b border-[#f5c2c0] bg-[#fff5f5] px-4 py-3"
                  >
                    <label
                      htmlFor={`cancel-note-${order.id}`}
                      className="sr-only"
                    >
                      Cancellation note
                    </label>
                    <input
                      id={`cancel-note-${order.id}`}
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Optional note for order cancellation (stock will be restored)"
                      className="min-w-[240px] flex-1 rounded-xl border border-[#f5c2c0] bg-white px-3 py-1.5 text-xs text-[#12233a] focus:border-[#b42318] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={statusBusy}
                      className="rounded-full bg-[#b42318] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#931c12] disabled:opacity-50"
                    >
                      Confirm Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancellingOrderId(null)}
                      className="rounded-full border border-[#c9d8e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#33465f]"
                    >
                      Keep Order
                    </button>
                  </form>
                )}

                <OrderFulfillmentTracker order={order} variant="compact" />

                {isExpanded && (
                  <div className="border-b border-[#eef3f9] bg-[#f8fafd] px-4 py-3 text-xs">
                    <p className="font-bold text-[#12233a]">Order Audit &amp; Status History</p>
                    {order.statusHistory && order.statusHistory.length > 0 ? (
                      <ul className="mt-2 space-y-1.5">
                        {order.statusHistory.map((entry, idx) => (
                          <li
                            key={entry.id ?? `${order.id}-admin-hist-${idx}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e3e9f0] bg-white px-3 py-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[entry.status]}`}
                              >
                                {ORDER_STATUS_LABELS[entry.status]}
                              </span>
                              {entry.note && <span className="text-[#33465f]">{entry.note}</span>}
                            </div>
                            <span className="text-[11px] text-[#5b6b80]">
                              {formatShortDate(entry.createdAt)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[#5b6b80]">
                        No status history events returned yet for this order.
                      </p>
                    )}
                  </div>
                )}

                <div className="divide-y divide-[#eef3f9] px-4">
                  {order.items.map((item) => {
                    const itemKey = item.itemId ?? item.id;
                    const itemBusy = busyKey === `${order.id}-${itemKey}`;
                    return (
                      <div
                        key={`${order.id}-${itemKey}`}
                        className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-9 w-11 shrink-0 rounded-lg bg-[#f4f7fb] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#12233a]">
                              {item.name}
                            </p>
                            <p className="text-[#5b6b80]">
                              Qty: {item.quantity} &times; {formatPrice(item.price)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {itemsEditable && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={itemBusy || item.quantity <= 1}
                                aria-label={`Decrease ${item.name} quantity in order`}
                                onClick={() =>
                                  void handleItemQtyUpdate(order.id, itemKey, item.quantity - 1)
                                }
                                className="flex h-6 w-6 items-center justify-center rounded-full border border-[#c9d8e8] bg-white font-bold text-[#12233a] disabled:opacity-40"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                disabled={itemBusy}
                                aria-label={`Increase ${item.name} quantity in order`}
                                onClick={() =>
                                  void handleItemQtyUpdate(order.id, itemKey, item.quantity + 1)
                                }
                                className="flex h-6 w-6 items-center justify-center rounded-full border border-[#c9d8e8] bg-white font-bold text-[#12233a] disabled:opacity-40"
                              >
                                +
                              </button>
                              {order.items.length > 1 && (
                                <button
                                  type="button"
                                  disabled={itemBusy}
                                  onClick={() =>
                                    void handleRemoveOrderItem(order.id, itemKey, item.name)
                                  }
                                  className="ml-1 rounded-full border border-[#f5c2c0] px-2.5 py-0.5 text-[11px] font-semibold text-[#b42318] hover:bg-[#fff1f0] disabled:opacity-40"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          )}
                          <span className="font-bold text-[#12233a]">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef3f9] bg-[#f9fbfd] px-4 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-3 text-[#5b6b80]">
                    <span>
                      Subtotal: {formatPrice(order.subtotal)}
                      {order.shipping > 0 ? ` | Shipping: ${formatPrice(order.shipping)}` : ""}
                      {order.shippingAddress ? ` | Shipping to: ${order.shippingAddress}` : ""}
                      {order.notes ? ` | ${order.notes}` : ""}
                    </span>
                  </div>
                  <span className="text-sm font-extrabold text-[#12233a]">
                    Total: {formatPrice(order.total)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {adminPagination.total_pages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-[#e3e9f0] bg-white px-4 py-3 text-xs text-[#5b6b80]">
          <span>
            Page {adminPagination.page} of {adminPagination.total_pages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || adminLoading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-full border border-[#c9d8e8] px-3 py-1 font-semibold text-[#12233a] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= adminPagination.total_pages || adminLoading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-full border border-[#c9d8e8] px-3 py-1 font-semibold text-[#12233a] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
