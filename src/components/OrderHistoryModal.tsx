import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import { getMaxCartQuantity, useCartStore } from "../store/cartStore";
import { useOrderStore } from "../store/orderStore";
import type { OrderStatus, Product, PurchaseOrder } from "../types";
import { ORDER_STATUS_LABELS } from "../utils/orderFulfillment";
import { CartIcon, CloseIcon, PrinterIcon } from "./Icons";
import { OrderFulfillmentTracker } from "./OrderFulfillmentTracker";
import { OrderReceiptModal } from "./OrderReceiptModal";

interface OrderHistoryModalProps {
  open: boolean;
  products?: Product[];
  onClose: () => void;
  onNotify: (message: string) => void;
  onOpenCart: () => void;
}

type StatusFilter = "all" | OrderStatus;

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-[#fff8e6] text-[#8c5a00]",
  confirmed: "bg-[#eef6fc] text-[#0072bc]",
  processing: "bg-[#e8f0fe] text-[#1d4ed8]",
  shipped: "bg-[#eaf7ef] text-[#215C44]",
  delivered: "bg-[#d1fae5] text-[#065f46]",
  cancelled: "bg-[#fff1f0] text-[#b42318]",
};

function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function OrderHistoryModal({
  open,
  products = [],
  onClose,
  onNotify,
  onOpenCart,
}: OrderHistoryModalProps) {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.currentUser);
  const {
    orders,
    ordersPagination,
    ordersLoading,
    ordersError,
    orderDetails,
    fetchMyOrders,
    fetchMyOrderDetail,
    cancelMyOrder,
  } = useOrderStore();
  const cartItems = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const closeRef = useRef<HTMLButtonElement>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<PurchaseOrder | null>(null);

  useEffect(() => {
    if (!open || !currentUser) return;
    void fetchMyOrders({
      page,
      limit: 10,
      ...(statusFilter !== "all" ? { status: statusFilter } : {}),
    });
  }, [open, currentUser, page, statusFilter, fetchMyOrders]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !receiptOrder) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, receiptOrder]);

  if (!open || !currentUser) return null;

  const totalSpent = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const totalItemsPurchased = orders.reduce(
    (sum, o) => sum + o.items.reduce((s, item) => s + item.quantity, 0),
    0,
  );

  const catalogById = new Map(products.map((p) => [String(p.id), p]));

  const handleToggleDetails = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    setBusyOrderId(orderId);
    try {
      await fetchMyOrderDetail(orderId);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Could not load full order details.");
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setBusyOrderId(orderId);
    try {
      await cancelMyOrder(orderId);
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      onNotify(`Order ${orderId} cancelled and product stock restored.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Could not cancel order.");
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleReorderAll = (order: PurchaseOrder) => {
    let addedLines = 0;
    let skippedOrCapped = 0;
    for (const item of order.items) {
      const cat = catalogById.get(String(item.id));
      const latestStock = cat?.stock ?? item.stock;
      const maxQty = getMaxCartQuantity({ stock: latestStock });
      const inCartQty = cartItems.find((c) => String(c.id) === String(item.id))?.quantity ?? 0;
      const remaining = Number.isFinite(maxQty)
        ? Math.max(0, maxQty - inCartQty)
        : item.quantity;
      const qtyToAdd = Math.min(item.quantity, remaining);
      if (qtyToAdd > 0) {
        addItem({ ...item, image: cat?.image ?? item.image, stock: latestStock }, qtyToAdd);
        addedLines += 1;
        if (qtyToAdd < item.quantity) skippedOrCapped += 1;
      } else {
        skippedOrCapped += 1;
      }
    }
    if (addedLines === 0) {
      onNotify("All items in this order are out of stock or already at max in your cart.");
      return;
    }
    onClose();
    onOpenCart();
    onNotify(
      skippedOrCapped > 0
        ? `Added ${addedLines} item(s) from ${order.orderNumber ?? order.id} (some items capped by available stock).`
        : `Added ${addedLines} item(s) from ${order.orderNumber ?? order.id} to your cart.`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12233a]/55 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-history-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#e3e9f0] bg-[#f4f7fb] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e3e9f0] bg-white px-6 py-4">
          <div>
            <p className="text-xs font-bold text-[#0072bc]">
              {currentUser.name} ({currentUser.email})
            </p>
            <h2 id="order-history-title" className="mt-0.5 text-xl font-extrabold text-[#12233a]">
              Purchase History
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close purchase history"
            className="rounded-full p-2 text-[#5b6b80] hover:bg-[#f4f7fb] hover:text-[#12233a]"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-3 border-b border-[#e3e9f0] bg-white px-6 py-3.5 text-center sm:text-left">
          <div>
            <p className="text-[11px] font-semibold text-[#5b6b80]">Orders Shown</p>
            <p className="text-lg font-extrabold text-[#12233a]">{ordersPagination.total}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#5b6b80]">Items Purchased</p>
            <p className="text-lg font-extrabold text-[#12233a]">{totalItemsPurchased}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#5b6b80]">Active Spend</p>
            <p className="text-lg font-extrabold text-[#0072bc]">{formatPrice(totalSpent)}</p>
          </div>
        </div>

        {/* Status filter pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#e3e9f0] bg-[#f9fbfd] px-6 py-2.5">
          {(
            [
              "all",
              "pending",
              "confirmed",
              "processing",
              "shipped",
              "delivered",
              "cancelled",
            ] as StatusFilter[]
          ).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setStatusFilter(key);
                setPage(1);
              }}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                statusFilter === key
                  ? "border-[#0072bc] bg-[#0072bc] text-white"
                  : "border-[#c9d8e8] bg-white text-[#33465f] hover:border-[#0072bc]"
              }`}
            >
              {key === "all" ? "All" : ORDER_STATUS_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {ordersError && (
            <div
              role="alert"
              className="rounded-xl border border-[#f5c2c0] bg-[#fff1f0] px-4 py-3 text-xs font-medium text-[#b42318]"
            >
              {ordersError}
            </div>
          )}

          {ordersLoading && orders.length === 0 ? (
            <div className="rounded-2xl border border-[#e3e9f0] bg-white p-10 text-center text-sm text-[#5b6b80]">
              Loading your order history...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#c9d8e8] bg-white p-10 text-center">
              <p className="text-base font-bold text-[#12233a]">No orders found</p>
              <p className="mt-1 text-sm text-[#5b6b80]">
                Items you buy from your cart will appear here with order references, live status tracking, and quick reorder options.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-full bg-[#0072bc] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0b4f99]"
              >
                Browse Products
              </button>
            </div>
          ) : (
            orders.map((baseOrder) => {
              const order = orderDetails[baseOrder.id] ?? baseOrder;
              const status = order.status ?? "pending";
              const canCancel = status === "pending" || status === "confirmed";
              const isExpanded = expandedOrderId === order.id;
              const isBusy = busyOrderId === order.id;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef3f9] bg-[#f9fbfd] px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#0072bc]/10 px-3 py-0.5 text-xs font-bold text-[#0072bc]">
                        {order.orderNumber ?? order.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[status]}`}
                      >
                        {ORDER_STATUS_LABELS[status]}
                      </span>
                      <span className="text-xs text-[#5b6b80]">
                        {formatOrderDate(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleDetails(order.id)}
                        className="rounded-full border border-[#c9d8e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#12233a] transition hover:border-[#0072bc]"
                      >
                        {isExpanded ? "Hide History" : "Details & History"}
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleCancelOrder(order.id)}
                          className="rounded-full border border-[#f5c2c0] bg-white px-3 py-1.5 text-xs font-semibold text-[#b42318] transition hover:bg-[#fff1f0] disabled:opacity-50"
                        >
                          {isBusy ? "Cancelling..." : "Cancel Order"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReceiptOrder(order)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#c9d8e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#12233a] transition hover:border-[#0072bc]"
                      >
                        <PrinterIcon className="h-3.5 w-3.5" />
                        <span>Receipt</span>
                      </button>
                      {order.items.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleReorderAll(order)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0072bc] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b4f99]"
                        >
                          <CartIcon className="h-3.5 w-3.5" />
                          <span>Buy all again</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <OrderFulfillmentTracker order={order} variant="compact" />

                  {isExpanded && (
                    <div className="border-b border-[#eef3f9] bg-[#f8fafd] px-4 py-3 text-xs">
                      <p className="font-bold text-[#12233a]">Status History</p>
                      {isBusy && !order.statusHistory?.length ? (
                        <p className="mt-1 text-[#5b6b80]">Loading timeline...</p>
                      ) : order.statusHistory && order.statusHistory.length > 0 ? (
                        <ul className="mt-2 space-y-1.5">
                          {order.statusHistory.map((entry, idx) => (
                            <li
                              key={entry.id ?? `${order.id}-hist-${idx}`}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-1.5 border border-[#e3e9f0]"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_BADGE[entry.status]}`}
                                >
                                  {ORDER_STATUS_LABELS[entry.status]}
                                </span>
                                {entry.note && (
                                  <span className="text-[#33465f]">{entry.note}</span>
                                )}
                              </div>
                              <span className="text-[11px] text-[#5b6b80]">
                                {formatOrderDate(entry.createdAt)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-[#5b6b80]">
                          Current status: {ORDER_STATUS_LABELS[status]} ({formatOrderDate(order.createdAt)})
                        </p>
                      )}
                    </div>
                  )}

                  {order.items.length > 0 && (
                    <ul className="divide-y divide-[#eef3f9] px-4">
                      {order.items.map((item) => {
                        const cat = catalogById.get(String(item.id));
                        const latestStock = cat?.stock ?? item.stock;
                        const maxQty = getMaxCartQuantity({ stock: latestStock });
                        const inCartQty =
                          cartItems.find((c) => String(c.id) === String(item.id))?.quantity ?? 0;
                        const outOfStock = maxQty <= 0;
                        const atMax = !outOfStock && inCartQty >= maxQty;
                        return (
                          <li key={`${order.id}-${item.itemId ?? item.id}`} className="flex items-center gap-3 py-3">
                            <img
                              src={cat?.image ?? item.image}
                              alt={item.name}
                              onError={(e) => {
                                if (item.fallbackImage && e.currentTarget.src !== item.fallbackImage) {
                                  e.currentTarget.src = item.fallbackImage;
                                }
                              }}
                              className="h-12 w-14 shrink-0 rounded-lg bg-[#f4f7fb] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold text-[#12233a]">{item.name}</p>
                              <p className="text-xs text-[#5b6b80]">
                                Qty: {item.quantity} &times; {formatPrice(item.price)}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-bold text-[#12233a]">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                              <button
                                type="button"
                                disabled={outOfStock || atMax}
                                onClick={() => {
                                  addItem(
                                    { ...item, image: cat?.image ?? item.image, stock: latestStock },
                                    1,
                                  );
                                  onNotify(`Added ${item.name} to your cart.`);
                                }}
                                className="rounded-full border border-[#c9d8e8] px-3 py-1 text-[11px] font-semibold text-[#12233a] hover:border-[#0072bc] disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                {outOfStock ? "Out of stock" : atMax ? "Max in cart" : "Buy again"}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eef3f9] bg-[#f9fbfd] px-4 py-2.5 text-xs">
                    <span className="text-[#5b6b80]">
                      Subtotal: {formatPrice(order.subtotal)}
                      {order.taxAmount && order.taxAmount > 0
                        ? ` | Tax: ${formatPrice(order.taxAmount)}`
                        : ""}
                      {order.shippingAddress ? ` | Address: ${order.shippingAddress}` : ""}
                      {order.notes ? ` | ${order.notes}` : ""}
                    </span>
                    <span className="text-sm font-extrabold text-[#12233a]">
                      Total: {formatPrice(order.total)}
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e3e9f0] bg-white px-6 py-3">
          <div className="flex items-center gap-2 text-xs text-[#5b6b80]">
            <span>
              Page {ordersPagination.page} of {Math.max(1, ordersPagination.total_pages)}
            </span>
            {ordersPagination.total_pages > 1 && (
              <>
                <button
                  type="button"
                  disabled={page <= 1 || ordersLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-full border border-[#c9d8e8] px-3 py-1 text-xs font-semibold text-[#12233a] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= ordersPagination.total_pages || ordersLoading}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-full border border-[#c9d8e8] px-3 py-1 text-xs font-semibold text-[#12233a] disabled:opacity-40"
                >
                  Next
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            disabled={ordersLoading}
            onClick={() =>
              void fetchMyOrders({
                page,
                limit: 10,
                ...(statusFilter !== "all" ? { status: statusFilter } : {}),
              })
            }
            className="rounded-full border border-[#c9d8e8] px-3.5 py-1.5 text-xs font-semibold text-[#12233a] hover:border-[#0072bc] disabled:opacity-50"
          >
            {ordersLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      <OrderReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
}
