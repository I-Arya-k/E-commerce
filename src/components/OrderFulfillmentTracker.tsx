import { formatPrice } from "../format";
import type { PurchaseOrder } from "../types";
import { getOrderFulfillmentSchedule } from "../utils/orderFulfillment";
import { CheckIcon, CloseIcon } from "./Icons";

interface OrderFulfillmentTrackerProps {
  order: PurchaseOrder;
  variant?: "detailed" | "compact";
}

export function OrderFulfillmentTracker({
  order,
  variant = "detailed",
}: OrderFulfillmentTrackerProps) {
  const schedule = getOrderFulfillmentSchedule(order);
  const isRejected = schedule.status === "cancelled";

  if (variant === "compact") {
    return (
      <div className="border-b border-[#eef3f9] bg-[#f9fbfd] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              isRejected ? "text-[#b42318]" : "text-[#12233a]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isRejected
                  ? "bg-[#b42318]"
                  : schedule.status === "shipped" || schedule.status === "delivered"
                    ? "bg-[#215C44]"
                    : "bg-[#0072bc]"
              }`}
            />
            Stage: {schedule.currentStageLabel}
          </span>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4f5f75]">
            {(order.shippingAddress || order.deliveryLocation) && (
              <span className="max-w-[260px] truncate">
                Ship to:{" "}
                <strong className="font-semibold text-[#12233a]">
                  {order.deliveryLocation
                    ? `${order.deliveryLocation.label} (${order.deliveryLocation.distanceKm} km)`
                    : order.shippingAddress}
                </strong>
              </span>
            )}
            {!isRejected && (
              <span>
                {schedule.status === "shipped" || schedule.status === "delivered"
                  ? "Shipped:"
                  : "Ships:"}{" "}
                <strong className="font-semibold text-[#215C44]">
                  {schedule.shipDateFormatted}
                </strong>
              </span>
            )}
          </div>
        </div>

        {isRejected && order.rejectionReason && (
          <p className="mt-2 rounded-lg border border-[#f5c2c0] bg-[#fff1f0] px-2.5 py-1.5 text-[11px] font-medium text-[#b42318]">
            Reason: {order.rejectionReason}
          </p>
        )}

        <ol className="mt-2.5 grid grid-cols-5 gap-1.5" aria-label="Order fulfillment steps">
          {schedule.stages.map((stage) => {
            const isCompleted = stage.status === "completed";
            const isCurrent = stage.status === "current";
            const stageRejected = stage.status === "rejected";
            return (
              <li key={stage.key} className="min-w-0">
                <div
                  className={`h-1.5 w-full rounded-full ${
                    stageRejected
                      ? "bg-[#b42318]"
                      : isCompleted
                        ? "bg-[#215C44]"
                        : isCurrent
                          ? "bg-[#0072bc]"
                          : "bg-[#dce5ef]"
                  }`}
                />
                <p
                  className={`mt-1 truncate text-[10px] font-semibold ${
                    stageRejected
                      ? "text-[#b42318]"
                      : isCompleted
                        ? "text-[#215C44]"
                        : isCurrent
                          ? "text-[#0072bc]"
                          : "text-[#66768c]"
                  }`}
                >
                  {stage.label}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-[#e3e9f0] bg-[#f9fbfd] p-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e9f0] pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0072bc]">
            {schedule.currentStageLabel}
          </p>
          {order.deliveryLocation && (
            <p className="mt-0.5 text-xs text-[#4f5f75]">
              Drop pin:{" "}
              <strong className="font-semibold text-[#12233a]">
                {order.deliveryLocation.label} ({order.deliveryLocation.distanceKm} km)
              </strong>{" "}
              &middot; Shipping {formatPrice(order.shipping)}
            </p>
          )}
        </div>
        {!isRejected && (
          <div className="rounded-lg bg-[#eaf7ef] px-2.5 py-1 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#215C44]">
              Scheduled Ship Date
            </p>
            <p className="text-xs font-bold text-[#12233a]">
              {schedule.shipDateFormatted}
            </p>
          </div>
        )}
      </div>

      <ol className="mt-3 space-y-3" aria-label="Order fulfillment timeline">
        {schedule.stages.map((stage, index) => {
          const isCompleted = stage.status === "completed";
          const isCurrent = stage.status === "current";
          const stageRejected = stage.status === "rejected";
          const isLast = index === schedule.stages.length - 1;

          return (
            <li key={stage.key} className="relative flex gap-3">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute left-3 top-6 bottom-[-12px] w-0.5 ${
                    isCompleted ? "bg-[#215C44]/40" : "bg-[#dce5ef]"
                  }`}
                />
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  stageRejected
                    ? "bg-[#b42318] text-white"
                    : isCompleted
                      ? "bg-[#215C44] text-white"
                      : isCurrent
                        ? "border-2 border-[#0072bc] bg-white text-[#0072bc]"
                        : "border border-[#c9d8e8] bg-white text-[#718096]"
                }`}
              >
                {stageRejected ? (
                  <CloseIcon className="h-3.5 w-3.5" />
                ) : isCompleted ? (
                  <CheckIcon className="h-3.5 w-3.5" />
                ) : (
                  index + 1
                )}
              </span>

              <div className="min-w-0 flex-1 pb-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p
                    className={`text-xs font-bold ${
                      stageRejected
                        ? "text-[#b42318]"
                        : isCurrent
                          ? "text-[#0072bc]"
                          : isCompleted
                            ? "text-[#12233a]"
                            : "text-[#5b6b80]"
                    }`}
                  >
                    {stage.label}
                    {isCurrent && (
                      <span className="ml-1.5 rounded-full bg-[#0072bc]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0072bc]">
                        Next step
                      </span>
                    )}
                  </p>
                  <span className="text-[11px] font-medium text-[#5b6b80]">
                    {stage.dateText}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#5b6b80]">{stage.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
