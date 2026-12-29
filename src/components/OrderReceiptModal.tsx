import { useEffect, useRef } from "react";
import { formatPrice } from "../format";
import type { PurchaseOrder } from "../types";
import { formatShortDate, getOrderFulfillmentSchedule } from "../utils/orderFulfillment";
import { CloseIcon, PrinterIcon } from "./Icons";

interface OrderReceiptModalProps {
  order: PurchaseOrder | null;
  onClose: () => void;
}

function buildReceiptHtmlDocument(order: PurchaseOrder): string {
  const schedule = getOrderFulfillmentSchedule(order);
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #e3e9f0;">${item.name}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e3e9f0;text-align:center;">${item.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e3e9f0;text-align:right;">${formatPrice(item.price)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e3e9f0;text-align:right;"><strong>${formatPrice(item.price * item.quantity)}</strong></td>
      </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>UrbanMarket Receipt ${order.id}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;color:#12233a;max-width:680px;margin:32px auto;padding:24px;border:1px solid #e3e9f0;border-radius:12px;">
  <h1 style="margin:0 0 4px;font-size:22px;color:#0072bc;">UrbanMarket Invoice &amp; Receipt</h1>
  <p style="margin:0 0 18px;color:#5b6b80;font-size:13px;">Order ${order.id} &bull; ${formatShortDate(order.createdAt)} &bull; Stage: ${schedule.currentStageLabel}</p>
  <div style="background:#f9fbfd;padding:12px 16px;border-radius:8px;margin-bottom:16px;font-size:13px;">
    <p style="margin:4px 0;"><strong>Customer:</strong> ${order.userEmail}</p>
    ${order.contactPhone ? `<p style="margin:4px 0;"><strong>Phone:</strong> ${order.contactPhone}</p>` : ""}
    ${order.deliveryLocation ? `<p style="margin:4px 0;"><strong>Delivery Address:</strong> ${order.deliveryLocation.label} (${order.deliveryLocation.distanceKm} km)</p>` : ""}
    ${order.deliveryNote ? `<p style="margin:4px 0;"><strong>Landmark / Note:</strong> ${order.deliveryNote}</p>` : ""}
    <p style="margin:4px 0;"><strong>Payment Method:</strong> ${order.paymentMethod ?? "Cash on Delivery"}</p>
    <p style="margin:4px 0;"><strong>Scheduled Ship Date:</strong> ${schedule.shipDateFormatted}</p>
  </div>
  <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
    <thead>
      <tr style="border-bottom:2px solid #12233a;text-align:left;">
        <th style="padding:8px 0;">Item</th>
        <th style="padding:8px 0;text-align:center;">Qty</th>
        <th style="padding:8px 0;text-align:right;">Price</th>
        <th style="padding:8px 0;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div style="text-align:right;font-size:14px;">
    <p style="margin:4px 0;">Subtotal: ${formatPrice(order.subtotal)}</p>
    ${order.taxAmount && order.taxAmount > 0 ? `<p style="margin:4px 0;">Tax: ${formatPrice(order.taxAmount)}</p>` : ""}
    ${order.discount ? `<p style="margin:4px 0;color:#1a7f45;">Promo (${order.promoCode ?? "Discount"}): -${formatPrice(order.discount)}</p>` : ""}
    <p style="margin:4px 0;">Delivery Fee: ${formatPrice(order.shipping)}</p>
    <p style="margin:8px 0 0;font-size:18px;"><strong>Total: ${formatPrice(order.total)}</strong></p>
  </div>
</body>
</html>`;
}

export function OrderReceiptModal({ order, onClose }: OrderReceiptModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!order) return;
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [order, onClose]);

  if (!order) return null;

  const schedule = getOrderFulfillmentSchedule(order);

  const handleDownloadHtml = () => {
    const html = buildReceiptHtmlDocument(order);
    const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `UrbanMarket-Receipt-${order.id}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12233a]/60 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#e3e9f0] px-6 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0072bc]">
              UrbanMarket Official Receipt
            </p>
            <h2 id="receipt-title" className="text-lg font-extrabold text-[#12233a]">
              Order {order.id}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="rounded-full p-2 text-[#5b6b80] hover:bg-[#f4f7fb] hover:text-[#12233a]"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
          <div className="grid gap-2 rounded-xl border border-[#e3e9f0] bg-[#f9fbfd] p-4 sm:grid-cols-2">
            <div>
              <p className="text-[#5b6b80]">Customer</p>
              <p className="font-bold text-[#12233a]">{order.userEmail}</p>
            </div>
            <div>
              <p className="text-[#5b6b80]">Order Date &amp; Status</p>
              <p className="font-bold text-[#12233a]">
                {formatShortDate(order.createdAt)} &middot; {schedule.currentStageLabel}
              </p>
            </div>
            {order.deliveryLocation && (
              <div>
                <p className="text-[#5b6b80]">Delivery Address</p>
                <p className="font-bold text-[#12233a]">
                  {order.deliveryLocation.label} ({order.deliveryLocation.distanceKm} km)
                </p>
              </div>
            )}
            <div>
              <p className="text-[#5b6b80]">Payment Method</p>
              <p className="font-bold text-[#12233a]">
                {order.paymentMethod ?? "Cash on Delivery"}
              </p>
            </div>
            {order.contactPhone && (
              <div>
                <p className="text-[#5b6b80]">Contact Phone</p>
                <p className="font-bold text-[#12233a]">{order.contactPhone}</p>
              </div>
            )}
            {order.deliveryNote && (
              <div>
                <p className="text-[#5b6b80]">Landmark / Note</p>
                <p className="font-bold text-[#12233a]">{order.deliveryNote}</p>
              </div>
            )}
          </div>

          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#e3e9f0] text-[#5b6b80]">
                <th className="py-2 font-semibold">Item</th>
                <th className="py-2 text-center font-semibold">Qty</th>
                <th className="py-2 text-right font-semibold">Unit</th>
                <th className="py-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3f9]">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 font-semibold text-[#12233a]">{item.name}</td>
                  <td className="py-2.5 text-center text-[#33465f]">{item.quantity}</td>
                  <td className="py-2.5 text-right text-[#33465f]">
                    {formatPrice(item.price)}
                  </td>
                  <td className="py-2.5 text-right font-bold text-[#12233a]">
                    {formatPrice(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="space-y-1.5 border-t border-[#e3e9f0] pt-3 text-right">
            <p className="text-[#5b6b80]">Subtotal: {formatPrice(order.subtotal)}</p>
            {order.taxAmount && order.taxAmount > 0 ? (
              <p className="text-[#5b6b80]">Tax: {formatPrice(order.taxAmount)}</p>
            ) : null}
            {order.discount && order.discount > 0 ? (
              <p className="font-semibold text-[#1a7f45]">
                Promo ({order.promoCode ?? "Applied"}): -{formatPrice(order.discount)}
              </p>
            ) : null}
            <p className="text-[#5b6b80]">
              Delivery Fee: {formatPrice(order.shipping)}
            </p>
            <p className="text-base font-extrabold text-[#12233a]">
              Total: {formatPrice(order.total)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#e3e9f0] bg-[#f9fbfd] px-6 py-3">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="rounded-full border border-[#c9d8e8] bg-white px-4 py-2 text-xs font-semibold text-[#12233a] hover:border-[#0072bc]"
          >
            Download Receipt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0072bc] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b4f99]"
          >
            <PrinterIcon className="h-3.5 w-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
