import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildProductsCsv, fetchAdminDashboard, parseProductsCsv } from "./admin";
import { clearTokens, setTokens } from "./tokens";

describe("admin API dashboard fallback", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setTokens("admin-token", "refresh-token");
  });

  afterEach(() => {
    clearTokens();
    vi.restoreAllMocks();
  });

  it("derives live catalog stats when /admin/dashboard returns 500", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ success: false, message: "An internal database error occurred" }),
          { status: 500 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: [
              { id: "1", name: "Watch", price: 1000, stock: 2, category: "Tech", is_active: true },
              { id: "2", name: "Lamp", price: 2000, stock: 12, category: "Home", is_active: true },
              { id: "3", name: "Bag", price: 1500, stock: 1, category: "Carry", is_active: false },
            ],
            pagination: { page: 1, limit: 100, total: 3, total_pages: 1 },
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, data: [] }), { status: 200 }),
      );

    const dashboard = await fetchAdminDashboard();
    expect(dashboard.stats).toMatchObject({
      total_users: null,
      total_products: 3,
      active_products: 2,
      low_stock_products: 1,
      media_count: 0,
    });

    fetchSpy.mockRestore();
  });

  it("formats RFC-4180 CSV rows with escaped commas and quotes", () => {
    const csv = buildProductsCsv([
      {
        id: "p1",
        name: 'Studio "Pro" Speaker',
        description: "Rich sound, deep bass",
        price: 19999,
        stock: 8,
        category: "Electronics",
        sku: "ELEC-003",
        image: "https://example.com/speaker.jpg",
        isActive: true,
      },
    ]);

    const lines = csv.split("\r\n");
    expect(lines[0]).toBe("ID,Name,SKU,Category,Price (Rs.),Stock,Status,Image URL,Description");
    expect(lines[1]).toBe(
      'p1,"Studio ""Pro"" Speaker",ELEC-003,Electronics,19999,8,Active,https://example.com/speaker.jpg,"Rich sound, deep bass"',
    );
  });

  it("parses exported CSV and reports invalid rows", () => {
    const csv = [
      "\uFEFFID,Name,SKU,Category,Price (Rs.),Stock,Status,Image URL,Description",
      '1,"Studio ""Pro"" Speaker",ELEC-003,Electronics,19999,8,Active,https://example.com/speaker.jpg,"Rich sound, deep bass"',
      '2,Hidden Lamp,HOME-002,Home,"3,299",0,Inactive,https://example.com/lamp.jpg,Desk lamp',
      '3,Bad Price,BAD-001,Home,0,5,Active,,Invalid zero price',
    ].join("\r\n");

    const parsed = parseProductsCsv(csv);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]).toMatchObject({
      name: 'Studio "Pro" Speaker',
      sku: "ELEC-003",
      category: "Electronics",
      price: 19999,
      stock: 8,
      is_active: true,
      image_url: "https://example.com/speaker.jpg",
      description: "Rich sound, deep bass",
    });
    expect(parsed.rows[1]).toMatchObject({
      name: "Hidden Lamp",
      price: 3299,
      stock: 0,
      is_active: false,
    });
    expect(parsed.errors).toHaveLength(1);
    expect(parsed.errors[0]).toMatch(/bad price/i);
  });
});
