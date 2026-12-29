import type { OrderStatus, PurchaseOrder } from "../types";

export type FulfillmentStageKey =
  | "placed"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered";

export type FulfillmentStageStatus =
  | "completed"
  | "current"
  | "upcoming"
  | "rejected";

export interface FulfillmentStage {
  key: FulfillmentStageKey;
  label: string;
  detail: string;
  dateText: string;
  status: FulfillmentStageStatus;
}

export interface OrderFulfillmentSchedule {
  status: OrderStatus;
  shipDateIso: string;
  shipDateFormatted: string;
  currentStageLabel: string;
  stages: FulfillmentStage[];
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

export function formatShortDate(isoOrDate: string | Date): string {
  try {
    const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  } catch {
    return String(isoOrDate);
  }
}

export function formatDateInputValue(isoOrDate: string | Date): string {
  try {
    const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  } catch {
    return "";
  }
}

export function computeOrderDates(createdAtIso: string, distanceKm?: number) {
  const created = new Date(createdAtIso);
  const shipOffsetDays = typeof distanceKm === "number" && distanceKm > 25 ? 2 : 1;
  const shipDate = addDays(created, shipOffsetDays);

  return {
    shipDate: shipDate.toISOString(),
  };
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function getOrderFulfillmentSchedule(
  order: Pick<
    PurchaseOrder,
    "createdAt" | "status" | "rejectionReason" | "shipDate" | "shippedAt" | "deliveryLocation"
  >,
): OrderFulfillmentSchedule {
  const status: OrderStatus = order.status ?? "pending";
  const created = new Date(order.createdAt);
  const fallback = computeOrderDates(
    order.createdAt,
    order.deliveryLocation?.distanceKm,
  );
  const shipDateIso = order.shippedAt ?? order.shipDate ?? fallback.shipDate;
  const shipDateFormatted = formatShortDate(shipDateIso);
  const placedDateFormatted = formatShortDate(created);

  if (status === "cancelled") {
    return {
      status,
      shipDateIso,
      shipDateFormatted,
      currentStageLabel: "Cancelled",
      stages: [
        {
          key: "placed",
          label: "Order Placed",
          detail: "Submitted by customer",
          dateText: placedDateFormatted,
          status: "completed",
        },
        {
          key: "confirmed",
          label: "Cancelled",
          detail: order.rejectionReason?.trim() || "Order cancelled and stock restored",
          dateText: placedDateFormatted,
          status: "rejected",
        },
        {
          key: "processing",
          label: "Processing",
          detail: "Cancelled",
          dateText: "N/A",
          status: "upcoming",
        },
        {
          key: "shipped",
          label: "Shipped",
          detail: "Cancelled",
          dateText: "N/A",
          status: "upcoming",
        },
        {
          key: "delivered",
          label: "Delivered",
          detail: "Cancelled",
          dateText: "N/A",
          status: "upcoming",
        },
      ],
    };
  }

  const isConfirmed =
    status === "confirmed" ||
    status === "processing" ||
    status === "shipped" ||
    status === "delivered";
  const isProcessingDone = status === "shipped" || status === "delivered";
  const isShipped = status === "shipped" || status === "delivered";
  const isDelivered = status === "delivered";

  const stages: FulfillmentStage[] = [
    {
      key: "placed",
      label: "Order Placed",
      detail: "Order registered and inventory reserved",
      dateText: placedDateFormatted,
      status: "completed",
    },
    {
      key: "confirmed",
      label: isConfirmed ? "Confirmed" : "Pending",
      detail: isConfirmed
        ? "Confirmed by store"
        : "Waiting for order confirmation",
      dateText: isConfirmed ? placedDateFormatted : "Awaiting review",
      status: isConfirmed ? "completed" : "current",
    },
    {
      key: "processing",
      label: "Processing",
      detail: isProcessingDone
        ? "Packed and quality checked"
        : status === "processing"
          ? "Items are currently being packed"
          : isConfirmed
            ? "Queued for packing"
            : "Starts after confirmation",
      dateText: status === "processing" || isProcessingDone ? placedDateFormatted : "Upcoming",
      status: isProcessingDone
        ? "completed"
        : status === "confirmed" || status === "processing"
          ? "current"
          : "upcoming",
    },
    {
      key: "shipped",
      label: "Shipped",
      detail: isShipped
        ? `Dispatched on ${shipDateFormatted}`
        : `Estimated dispatch: ${shipDateFormatted}`,
      dateText: shipDateFormatted,
      status: isShipped ? "completed" : "upcoming",
    },
    {
      key: "delivered",
      label: "Delivered",
      detail: isDelivered
        ? "Delivered to shipping address"
        : isShipped
          ? "Out for final delivery"
          : "Delivered after shipment",
      dateText: isDelivered ? "Completed" : "Upcoming",
      status: isDelivered ? "completed" : status === "shipped" ? "current" : "upcoming",
    },
  ];

  return {
    status,
    shipDateIso,
    shipDateFormatted,
    currentStageLabel: ORDER_STATUS_LABELS[status],
    stages,
  };
}
