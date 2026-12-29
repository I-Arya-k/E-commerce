import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import { getMaxCartQuantity, selectTotal, useCartStore } from "../store/cartStore";
import { useOrderStore } from "../store/orderStore";
import { usePromoStore } from "../store/promoStore";
import type { PaymentMethod, Product, PurchaseOrder } from "../types";
import { calculateShippingFee } from "../utils/shippingDistance";
import { DeliveryLocationPicker } from "./DeliveryLocationPicker";
import { CartIcon, CheckIcon, CloseIcon, PrinterIcon, ShieldIcon } from "./Icons";
import { OrderFulfillmentTracker } from "./OrderFulfillmentTracker";
import { OrderReceiptModal } from "./OrderReceiptModal";
import { EmptyState } from "./States";

const PAYMENT_METHODS: PaymentMethod[] = [
  "Cash on Delivery",
  "eSewa",
  "Khalti",
  "Fonepay QR",
];

const iconBtn =
  "flex h-7 w-7 items-center justify-center rounded-full border border-[#c9d8e8] bg-white text-sm font-semibold text-[#12233a] transition hover:border-[#12233a] hover:bg-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12233a] disabled:cursor-not-allowed disabled:opacity-40";

interface CartDrawerProps {
  products?: Product[];
  onClose: () => void;
  onViewHistory?: () => void;
  onOrderCompleted?: () => void;
}

export function CartDrawer({
  products = [],
  onClose,
  onViewHistory,
  onOrderCompleted,
}: CartDrawerProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const {
    items,
    cartName,
    deliveryLocation,
    setCartName,
    setDeliveryLocation,
    syncStockFromCatalog,
    increase,
    decrease,
    removeItem,
    clear,
  } = useCartStore();
  const queryClient = useQueryClient();
  const placeOrder = useOrderStore((s) => s.placeOrder);
  const validatePromo = usePromoStore((s) => s.validatePromo);
  const collectedCode = usePromoStore((s) => s.collectedCode);
  const total = useCartStore(selectTotal);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [placedOrder, setPlacedOrder] = useState<PurchaseOrder | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<PurchaseOrder | null>(null);
  const [stockError, setStockError] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(cartName);
  const [promoInput, setPromoInput] = useState(collectedCode ?? "");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [contactPhone, setContactPhone] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash on Delivery");

  useEffect(() => {
    if (collectedCode && !appliedPromoCode) {
      setPromoInput(collectedCode);
    }
  }, [collectedCode, appliedPromoCode]);

  useEffect(() => {
    setDraftName(cartName);
  }, [cartName]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !receiptOrder) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, receiptOrder]);

  const shippingCost =
    items.length === 0 || !deliveryLocation
      ? 0
      : calculateShippingFee(deliveryLocation.distanceKm);

  const promoCheck = appliedPromoCode ? validatePromo(appliedPromoCode, total) : null;
  const discountAmount = promoCheck?.ok ? promoCheck.discount : 0;
  const payableTotal = Math.max(0, total - discountAmount) + shippingCost;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePromo(promoInput, total);
    if (!res.ok || !res.promo) {
      setPromoError(res.error ?? "Invalid promo code.");
      setAppliedPromoCode(null);
      return;
    }
    setPromoError(null);
    setAppliedPromoCode(res.promo.code);
    setPromoInput(res.promo.code);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setCartName(draftName);
    setEditingName(false);
  };

  const handleBuyClick = async () => {
    if (!currentUser) {
      openAuthModal({
        mode: "signin",
        reason: "Sign in or create an account to complete your purchase.",
        pendingAction: { type: "checkout" },
      });
      return;
    }

    if (!deliveryLocation) {
      setStockError("Please point your delivery location on the map before buying.");
      return;
    }

    const cleanPhone = contactPhone.trim();
    if (cleanPhone && !/^[+]?[\d\s-]{7,15}$/.test(cleanPhone)) {
      setStockError("Please enter a valid contact phone number (7 to 15 digits).");
      return;
    }

    const catalogById = new Map(products.map((p) => [String(p.id), p]));
    const itemsWithLatestStock = items.map((item) => {
      const latest = catalogById.get(String(item.id));
      return {
        ...item,
        stock: latest?.stock ?? item.stock,
      };
    });

    const invalidItem = itemsWithLatestStock.find((item) => {
      const maxQty = getMaxCartQuantity(item);
      return maxQty <= 0 || item.quantity > maxQty;
    });

    if (invalidItem) {
      if (products.length > 0) {
        syncStockFromCatalog(products);
      }
      const maxQty = getMaxCartQuantity(invalidItem);
      setStockError(
        maxQty <= 0
          ? `"${invalidItem.name}" is now out of stock and was removed from your cart.`
          : `Only ${maxQty} unit(s) of "${invalidItem.name}" are available. Cart updated.`,
      );
      return;
    }

    setStockError(null);
    setPlacingOrder(true);

    try {
      const shippingAddress = `${deliveryLocation.label} (${deliveryLocation.distanceKm} km from hub)${
        cleanPhone ? `, Tel: ${cleanPhone}` : ""
      }`;
      const noteParts = [
        `Payment: ${paymentMethod}`,
        `Est. distance shipping: ${formatPrice(shippingCost)}`,
        discountAmount > 0 && appliedPromoCode
          ? `Promo ${appliedPromoCode}: -${formatPrice(discountAmount)}`
          : null,
        deliveryNote.trim() || null,
      ].filter(Boolean);

      const backendOrder = await placeOrder({
        shipping_address: shippingAddress,
        notes: noteParts.join(" | "),
      });

      const hydratedOrder: PurchaseOrder = {
        ...backendOrder,
        cartName,
        items: backendOrder.items.length > 0 ? backendOrder.items : itemsWithLatestStock,
        subtotal: backendOrder.subtotal > 0 ? backendOrder.subtotal : total,
        ...(discountAmount > 0 ? { discount: discountAmount, promoCode: appliedPromoCode ?? undefined } : {}),
        shipping: backendOrder.shipping > 0 ? backendOrder.shipping : shippingCost,
        total: backendOrder.total > 0 ? backendOrder.total : payableTotal,
        deliveryLocation,
        contactPhone: cleanPhone || undefined,
        deliveryNote: deliveryNote.trim() || undefined,
        paymentMethod,
        userEmail: backendOrder.userEmail || currentUser.email,
      };

      setPlacedOrder(hydratedOrder);
      setAppliedPromoCode(null);
      setPromoInput("");
      setPromoError(null);
      clear({ skipRemote: true });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      onOrderCompleted?.();
    } catch (err) {
      setStockError(
        err instanceof Error
          ? err.message
          : "Unable to place order. Please review your cart and try again.",
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#12233a]/45 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        id="cart-drawer"
        aria-label="Shopping cart"
        className="flex h-full w-full max-w-md flex-col border-l border-[#e3e9f0] bg-[#ffffff] shadow-2xl"
      >
        <div className="border-b border-[#e3e9f0] bg-white px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {editingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <label htmlFor="cart-name-input" className="sr-only">
                    Cart name
                  </label>
                  <input
                    id="cart-name-input"
                    type="text"
                    maxLength={28}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Name your cart"
                    autoFocus
                    className="w-full rounded-lg border border-[#c9d8e8] bg-[#ffffff] px-2.5 py-1 text-sm font-semibold text-[#12233a] focus:border-[#12233a] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#0072bc] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0072bc]"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-lg font-bold tracking-tight text-[#12233a]">
                    <span aria-hidden="true" className="mr-1.5">
                      <CartIcon className="h-6 w-6" />
                    </span>
                    {cartName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(cartName);
                      setEditingName(true);
                    }}
                    className="shrink-0 rounded-full border border-[#d5dfea] px-2 py-0.5 text-[11px] font-semibold text-[#5b6b80] transition hover:border-[#12233a] hover:text-[#12233a]"
                  >
                    Rename
                  </button>
                </div>
              )}

              <p className="mt-0.5 text-xs text-[#5b6b80]">
                {currentUser ? (
                  <>
                    Signed in as <span className="font-semibold text-[#12233a]">{currentUser.name}</span>
                  </>
                ) : (
                  "Guest cart (sign in required to buy)"
                )}
              </p>
            </div>

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#d5dfea] px-3 py-1.5 text-xs font-semibold text-[#12233a] transition hover:bg-[#f4f7fb] focus-visible:outline-2 focus-visible:outline-[#12233a]"
            >
              <CloseIcon className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Distance Shipping Info */}
        <div className="border-b border-[#e3e9f0] bg-white px-5 py-3">
          <p className="text-xs font-medium text-[#33465f]">
            {items.length === 0
              ? "Add items and point your delivery location to calculate shipping."
              : deliveryLocation
                ? `Delivery to ${deliveryLocation.label} (${deliveryLocation.distanceKm} km from hub): ${formatPrice(shippingCost)}`
                : "Point your delivery location on the map below to calculate distance shipping."}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {placedOrder ? (
            <div className="rounded-2xl border border-[#D8E5DA] bg-white p-5 text-center shadow-xs">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#215C44] text-white">
                <CheckIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#12233a]">Order Confirmed</h3>
              <p className="mt-1 text-sm text-[#4f5f75]">
                Reference <span className="font-semibold text-[#12233a]">{placedOrder.id}</span> for{" "}
                <span className="font-semibold text-[#12233a]">{placedOrder.cartName}</span> has been registered for{" "}
                <span className="font-medium">{placedOrder.userEmail}</span>.
              </p>

              <OrderFulfillmentTracker order={placedOrder} variant="detailed" />

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setReceiptOrder(placedOrder)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c9d8e8] bg-white px-4 py-2.5 text-xs font-semibold text-[#12233a] transition hover:border-[#0072bc]"
                >
                  <PrinterIcon className="h-3.5 w-3.5" />
                  <span>View Receipt</span>
                </button>
                {onViewHistory && (
                  <button
                    type="button"
                    onClick={() => {
                      setPlacedOrder(null);
                      onClose();
                      onViewHistory();
                    }}
                    className="rounded-full border border-[#0072bc] bg-white px-5 py-2.5 text-xs font-semibold text-[#0072bc] transition hover:bg-[#eef6fc]"
                  >
                    View Order History
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setPlacedOrder(null);
                    onClose();
                  }}
                  className="rounded-full bg-[#0072bc] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0b4f99]"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="Your cart is empty"
              description="Add a product from the catalog to get started."
            />
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3.5 rounded-2xl border border-[#e3e9f0] bg-white p-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      if (item.fallbackImage && e.currentTarget.src !== item.fallbackImage) {
                        e.currentTarget.src = item.fallbackImage;
                      }
                    }}
                    className="h-16 w-20 shrink-0 rounded-xl bg-[#f4f7fb] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#12233a]">{item.name}</p>
                    <p className="text-xs text-[#66768c]">{item.colorway ?? item.category}</p>
                    <p className="mt-1 text-sm font-semibold text-[#12233a]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        className={iconBtn}
                        onClick={() => decrease(item.id)}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        −
                      </button>
                      <span
                        aria-label={`Quantity of ${item.name}`}
                        className="w-6 text-center text-xs font-bold text-[#12233a]"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className={iconBtn}
                        disabled={
                          item.quantity >=
                          getMaxCartQuantity({
                            stock:
                              products.find((p) => p.id === item.id)?.stock ?? item.stock,
                          })
                        }
                        onClick={() => increase(item.id)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="text-[11px] font-semibold text-[#A13B28] hover:underline focus-visible:outline-2 focus-visible:outline-[#A13B28]"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {!placedOrder && items.length > 0 && (
            <div className="mt-4 space-y-3">
              <DeliveryLocationPicker
                value={deliveryLocation}
                onChange={(loc) => {
                  setDeliveryLocation(loc);
                  if (stockError?.includes("location")) {
                    setStockError(null);
                  }
                }}
              />

              {/* Promo Code Box */}
              <div className="rounded-xl border border-[#d5dfea] bg-[#f9fbfd] p-3">
                <form onSubmit={handleApplyPromo} className="flex items-center gap-2">
                  <label htmlFor="cart-promo-input" className="sr-only">
                    Promo code
                  </label>
                  <input
                    id="cart-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. URBAN10)"
                    className="min-w-0 flex-1 rounded-lg border border-[#c9d8e8] bg-white px-2.5 py-1.5 text-xs font-semibold uppercase text-[#12233a] placeholder:normal-case placeholder:font-normal focus:border-[#0072bc] focus:outline-none"
                  />
                  {appliedPromoCode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromoCode(null);
                        setPromoInput("");
                        setPromoError(null);
                      }}
                      className="rounded-lg border border-[#c9d8e8] bg-white px-3 py-1.5 text-xs font-semibold text-[#5b6b80] hover:text-[#b42318]"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="rounded-lg bg-[#12233a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0072bc]"
                    >
                      Apply
                    </button>
                  )}
                </form>
                {promoError && (
                  <p className="mt-1.5 text-[11px] font-medium text-[#b42318]">{promoError}</p>
                )}
                {discountAmount > 0 && promoCheck?.promo && (
                  <p className="mt-1.5 text-[11px] font-semibold text-[#1a7f45]">
                    Applied {promoCheck.promo.code}: -{formatPrice(discountAmount)} ({promoCheck.promo.description})
                  </p>
                )}
              </div>

              {/* Contact Phone, Delivery Note & Payment Method */}
              <div className="space-y-2.5 rounded-xl border border-[#d5dfea] bg-[#f9fbfd] p-3">
                <p className="text-xs font-bold text-[#12233a]">
                  Delivery Contact &amp; Payment
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label htmlFor="checkout-phone" className="sr-only">
                      Contact phone number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="Phone (e.g. 9841000000)"
                      className="w-full rounded-lg border border-[#c9d8e8] bg-white px-2.5 py-1.5 text-xs text-[#12233a] focus:border-[#0072bc] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-note" className="sr-only">
                      Landmark or delivery note
                    </label>
                    <input
                      id="checkout-note"
                      type="text"
                      value={deliveryNote}
                      onChange={(e) => setDeliveryNote(e.target.value)}
                      placeholder="Landmark / gate note"
                      className="w-full rounded-lg border border-[#c9d8e8] bg-white px-2.5 py-1.5 text-xs text-[#12233a] focus:border-[#0072bc] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Payment method">
                  {PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? "border-[#0072bc] bg-[#0072bc] text-white"
                            : "border-[#c9d8e8] bg-white text-[#33465f] hover:border-[#0072bc]"
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
                {paymentMethod !== "Cash on Delivery" && (
                  <p className="rounded-lg border border-[#cfe0f2] bg-[#eef6fc] px-2.5 py-1.5 text-[11px] font-medium text-[#0b4f99]">
                    Pay with {paymentMethod} (Merchant ID: URBANMARKET-NP) upon order approval.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#e3e9f0] bg-white px-5 py-4">
          <div className="space-y-1.5 text-sm">
            {discountAmount > 0 && (
              <p className="flex justify-between font-semibold text-[#1a7f45]">
                <span>Promo ({appliedPromoCode})</span>
                <span>-{formatPrice(discountAmount)}</span>
              </p>
            )}
            <p className="flex justify-between text-[#5b6b80]">
              <span>Distance Shipping</span>
              <span>
                {items.length === 0
                  ? "-"
                  : deliveryLocation
                    ? `${formatPrice(shippingCost)} (${deliveryLocation.distanceKm} km)`
                    : "Select location"}
              </span>
            </p>
            <p className="flex justify-between text-base font-bold text-[#12233a]" aria-live="polite">
              <span>Subtotal</span>
              <span data-testid="cart-total">{formatPrice(total)}</span>
            </p>
          </div>

          {items.length > 0 && (
            <div className="mt-4 space-y-2">
              {stockError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#f5c2c0] bg-[#fff1f0] px-3 py-2 text-xs font-medium text-[#b42318]"
                >
                  {stockError}
                </p>
              )}
              {!currentUser && (
                <p className="flex items-center gap-2 rounded-xl border border-[#E9D7CE] bg-[#FDF6F2] px-3 py-2 text-xs font-medium text-[#8C3D21]">
                  <CartIcon className="h-4 w-4 shrink-0" />
                  <span>Sign in or create an account to buy these items.</span>
                </p>
              )}

              <button
                type="button"
                disabled={placingOrder}
                onClick={() => void handleBuyClick()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0072bc] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0072bc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12233a] disabled:opacity-60"
              >
                <CartIcon className="h-4 w-4 shrink-0" />
                <span>
                  {currentUser
                    ? `Buy now · ${formatPrice(payableTotal)}`
                    : `Sign in to buy · ${formatPrice(payableTotal)}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => clear()}
                className="w-full rounded-full border border-[#c9d8e8] px-4 py-2 text-xs font-semibold text-[#33465f] transition hover:border-[#12233a] hover:text-[#12233a] focus-visible:outline-2 focus-visible:outline-[#12233a]"
              >
                Clear cart
              </button>
            </div>
          )}

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#66768c]">
            <ShieldIcon className="h-3.5 w-3.5 text-[#215C44]" />
            <span>30-day returns &amp; 2-year hardware warranty included</span>
          </p>
        </div>
      </aside>

      <OrderReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
}
