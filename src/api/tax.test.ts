import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchCartApi } from "./cart";
import { fetchOrdersApi } from "./orders";
import { normalizeProduct } from "./products";
import {
  applyGlobalTaxApi,
  createAdminTaxRateApi,
  fetchAdminTaxRatesApi,
  fetchPublicTaxSettingsApi,
  updateAdminTaxSettingsApi,
} from "./tax";
import { clearTokens, setTokens } from "./tokens";

describe("Tax Management API & normalizers", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setTokens("admin-acc", "admin-ref");
  });

  afterEach(() => {
    clearTokens();
    vi.restoreAllMocks();
  });

  it("loads public tax settings and updates admin tax settings & rates", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              tax_enabled: true,
              default_tax_rate_id: "rate-1",
              default_tax_rate: 13.0,
              price_includes_tax: false,
            },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: [
              { id: "rate-1", name: "VAT", rate: 13.0, is_default: true, is_active: true },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              tax_enabled: true,
              default_tax_rate_id: "rate-1",
              default_tax_rate: 13.0,
              price_includes_tax: true,
            },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, message: "Applied globally" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: { id: "rate-2", name: "Luxury", rate: 5.0, is_default: false, is_active: true },
          }),
          { status: 201 },
        ),
      );

    const settings = await fetchPublicTaxSettingsApi();
    expect(settings).toMatchObject({
      taxEnabled: true,
      defaultTaxRateId: "rate-1",
      defaultTaxRate: 13,
      priceIncludesTax: false,
    });

    const rates = await fetchAdminTaxRatesApi();
    expect(rates).toHaveLength(1);
    expect(rates[0].name).toBe("VAT");

    const updated = await updateAdminTaxSettingsApi({
      tax_enabled: true,
      default_tax_rate_id: "rate-1",
      default_tax_rate: 13,
      price_includes_tax: true,
    });
    expect(updated.priceIncludesTax).toBe(true);

    const applied = await applyGlobalTaxApi({
      tax_enabled: true,
      tax_rate_id: "rate-1",
      tax_type: "VAT",
      tax_percentage: 13,
      price_includes_tax: true,
    });
    expect(applied.message).toBe("Applied globally");

    const created = await createAdminTaxRateApi({
      name: "Luxury",
      rate: 5,
      is_default: false,
      is_active: true,
    });
    expect(created.rate).toBe(5);
    expect(fetchSpy).toHaveBeenCalledTimes(5);
  });

  it("normalizes product, cart, and order tax fields cleanly", async () => {
    const product = normalizeProduct({
      id: "p-1",
      name: "4K Monitor",
      price: 1000,
      tax_enabled: true,
      tax_rate_id: "rate-1",
      tax_type: "VAT",
      tax_percentage: 13,
      price_includes_tax: false,
    });
    expect(product).toMatchObject({
      taxEnabled: true,
      taxRateId: "rate-1",
      taxType: "VAT",
      taxPercentage: 13,
      priceIncludesTax: false,
    });

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              items: [
                {
                  id: "ci-1",
                  product_id: "p-1",
                  name: "4K Monitor",
                  price: 1000,
                  quantity: 1,
                  subtotal: 1000,
                  tax_enabled: true,
                  tax_name: "VAT",
                  tax_rate: 13,
                  price_includes_tax: false,
                  tax_amount: 130,
                  line_total: 1130,
                },
              ],
              subtotal: 1000,
              tax_amount: 130,
              total: 1130,
            },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                id: "ord-1",
                order_number: "UM-100100",
                status: "confirmed",
                subtotal_amount: 1000,
                tax_amount: 130,
                discount_amount: 0,
                total_amount: 1130,
                items: [
                  {
                    id: "oi-1",
                    product_id: "p-1",
                    product_name: "4K Monitor",
                    unit_price: 1000,
                    quantity: 1,
                    tax_enabled: true,
                    tax_name: "VAT",
                    tax_rate: 13,
                    price_includes_tax: false,
                    subtotal: 1000,
                    tax_amount: 130,
                    line_total: 1130,
                  },
                ],
              },
            ],
          }),
          { status: 200 },
        ),
      );

    const cart = await fetchCartApi();
    expect(cart.subtotal).toBe(1000);
    expect(cart.taxAmount).toBe(130);
    expect(cart.total).toBe(1130);
    expect(cart.items[0]).toMatchObject({
      taxName: "VAT",
      taxRate: 13,
      taxAmount: 130,
      lineTotal: 1130,
    });

    const ordersRes = await fetchOrdersApi();
    expect(ordersRes.orders[0]).toMatchObject({
      subtotal: 1000,
      taxAmount: 130,
      total: 1130,
    });
    expect(ordersRes.orders[0].items[0]).toMatchObject({
      taxName: "VAT",
      taxRate: 13,
      taxAmount: 130,
      lineTotal: 1130,
    });
  });
});
