import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type AdminImageItem,
  buildProductsCsv,
  createAdminProduct,
  deleteAdminImage,
  deleteAdminProduct,
  fetchAdminDashboard,
  fetchAdminImages,
  fetchAdminProductsPage,
  parseProductsCsv,
  updateAdminProduct,
  uploadAdminImage,
} from "../api/admin";
import { formatPrice } from "../format";
import { useAuthStore } from "../store/authStore";
import { useOrderStore } from "../store/orderStore";
import type { Product } from "../types";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminPromosTab } from "./AdminPromosTab";
import { CheckIcon, CloseIcon, SearchIcon } from "./Icons";
import { HeroBannersTab } from "./HeroBannersTab";

interface AdminPanelProps {
  initialTab?: AdminTab;
  onBackToStore: () => void;
  onNotify: (message: string) => void;
}

export type AdminTab = "products" | "orders" | "promos" | "banners" | "media";
type ActiveFilter = "all" | "active" | "inactive";
type AdminSort = "newest" | "oldest" | "price_asc" | "price_desc" | "name_asc" | "name_desc";

const inputClass =
  "mt-1 w-full rounded-xl border border-[#c9d8e8] bg-white px-3.5 py-2 text-sm text-[#12233a] placeholder:text-[#8b99ab] focus:border-[#0072bc] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0072bc]/25";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminPanel({ initialTab = "products", onBackToStore, onNotify }: AdminPanelProps) {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.currentUser);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const adminOrders = useOrderStore((s) => s.adminOrders);
  const fetchAdminOrders = useOrderStore((s) => s.fetchAdminOrders);
  const pendingOrdersCount = adminOrders.filter(
    (o) => (o.status ?? "pending") === "pending",
  ).length;

  useEffect(() => {
    void fetchAdminOrders({ page: 1, limit: 10 });
  }, [fetchAdminOrders]);

  const [tab, setTab] = useState<AdminTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<AdminSort>("newest");
  const [page, setPage] = useState(1);

  // Create / Edit product form state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [category, setCategory] = useState("");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | string | null>(null);
  const [editingStockId, setEditingStockId] = useState<number | string | null>(null);
  const [draftStock, setDraftStock] = useState("");
  const [exportingCsv, setExportingCsv] = useState(false);
  const [importingCsv, setImportingCsv] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    imported: number;
    errors: string[];
  } | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const dashboardQuery = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: fetchAdminDashboard,
    enabled: isAdmin,
  });

  const productsQuery = useQuery({
    queryKey: [
      "admin-products",
      { page, search, categoryFilter, activeFilter, inStockOnly, sort },
    ],
    queryFn: () =>
      fetchAdminProductsPage({
        page,
        limit: 12,
        search: search.trim() || undefined,
        category: categoryFilter || undefined,
        is_active:
          activeFilter === "all" ? undefined : activeFilter === "active",
        in_stock: inStockOnly ? true : undefined,
        sort,
      }),
    enabled: isAdmin,
  });

  const imagesQuery = useQuery({
    queryKey: ["admin-uploads"],
    queryFn: fetchAdminImages,
    enabled: isAdmin && (tab === "media" || tab === "banners" || editorOpen),
  });

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-uploads"] });
    void queryClient.invalidateQueries({ queryKey: ["products"] });
    void queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setPrice("");
    setStock("10");
    setCategory("");
    setSku("");
    setDescription("");
    setImageUrl("");
    setImageFile(null);
    setIsActive(true);
    setFormError(null);
  };

  const openCreateForm = (prefillImageUrl?: string) => {
    resetForm();
    if (prefillImageUrl) setImageUrl(prefillImageUrl);
    setTab("products");
    setEditorOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setStock(String(product.stock ?? 0));
    setCategory(product.category);
    setSku(product.sku ?? "");
    setDescription(product.description);
    setImageUrl(product.image.startsWith("data:") ? "" : product.image);
    setImageFile(null);
    setIsActive(product.isActive ?? true);
    setFormError(null);
    setEditorOpen(true);
  };

  const saveProductMutation = useMutation({
    mutationFn: async () => {
      const parsedPrice = Number(price);
      const parsedStock = Number(stock);
      if (!name.trim()) throw new Error("Product name is required.");
      if (!category.trim()) throw new Error("Category is required.");
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        throw new Error("Price must be greater than 0.");
      }
      if (!Number.isFinite(parsedStock) || parsedStock < 0) {
        throw new Error("Stock cannot be negative.");
      }

      const payload = {
        name: name.trim(),
        price: parsedPrice,
        stock: Math.floor(parsedStock),
        category: category.trim(),
        description: description.trim(),
        sku: sku.trim() || undefined,
        is_active: isActive,
        image_url: imageUrl.trim() || undefined,
        imageFile,
      };

      if (editingId !== null) {
        return updateAdminProduct(editingId, payload);
      }
      return createAdminProduct(payload);
    },
    onSuccess: (saved) => {
      invalidateAll();
      onNotify(
        editingId !== null
          ? `Updated "${saved.name}".`
          : `Created "${saved.name}".`,
      );
      setEditorOpen(false);
      resetForm();
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : "Unable to save product.");
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, nextActive }: { id: number | string; nextActive: boolean }) =>
      updateAdminProduct(id, { is_active: nextActive }),
    onSuccess: (updated) => {
      invalidateAll();
      onNotify(
        updated.isActive
          ? `"${updated.name}" is now active on the storefront.`
          : `"${updated.name}" is now hidden from the storefront.`,
      );
    },
    onError: (err) => {
      onNotify(err instanceof Error ? err.message : "Unable to update product status.");
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: number | string) => deleteAdminProduct(id),
    onSuccess: () => {
      setConfirmDeleteId(null);
      invalidateAll();
      onNotify("Product deleted.");
    },
    onError: (err) => {
      onNotify(err instanceof Error ? err.message : "Unable to delete product.");
    },
  });

  const updateStockMutation = useMutation({
    mutationFn: ({ id, nextStock }: { id: number | string; nextStock: number }) =>
      updateAdminProduct(id, { stock: Math.max(0, Math.floor(nextStock)) }),
    onSuccess: (updated) => {
      setEditingStockId(null);
      invalidateAll();
      onNotify(`Stock for "${updated.name}" updated to ${updated.stock ?? 0}.`);
    },
    onError: (err) => {
      onNotify(err instanceof Error ? err.message : "Unable to update stock.");
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: (file: File) => uploadAdminImage(file),
    onSuccess: (uploaded) => {
      setMediaError(null);
      void queryClient.invalidateQueries({ queryKey: ["admin-uploads"] });
      onNotify(`Uploaded "${uploaded.filename}".`);
    },
    onError: (err) => {
      setMediaError(err instanceof Error ? err.message : "Image upload failed.");
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: (id: string) => deleteAdminImage(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-uploads"] });
      onNotify("Image deleted from library.");
    },
    onError: (err) => {
      setMediaError(err instanceof Error ? err.message : "Unable to delete image.");
    },
  });

  if (!isAdmin) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[#e3e9f0] bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-[#0072bc]">
            Restricted Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#12233a]">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-[#5b6b80]">
            {currentUser
              ? `You are currently signed in as ${currentUser.email} (${currentUser.role ?? "user"}). Sign in with an admin account to manage products and media.`
              : "Please sign in with an administrator account to access the UrbanMarket Admin Panel."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                openAuthModal({
                  mode: "signin",
                  reason: "Sign in with an admin account to open the Admin Panel.",
                })
              }
              className="rounded-full bg-[#0072bc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b4f99]"
            >
              Sign in as Admin
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="rounded-full border border-[#c9d8e8] bg-white px-5 py-2.5 text-sm font-semibold text-[#12233a] hover:border-[#12233a]"
            >
              Back to Storefront
            </button>
          </div>
        </div>
      </main>
    );
  }

  const stats = dashboardQuery.data?.stats;
  const adminProducts = productsQuery.data?.products ?? [];
  const pagination = productsQuery.data?.pagination;
  const existingCategories = Array.from(
    new Set(adminProducts.map((p) => p.category).filter(Boolean)),
  ).sort();
  const effectivePreview = previewUrl || imageUrl.trim() || null;

  const copyImageUrl = async (img: AdminImageItem) => {
    try {
      await navigator.clipboard.writeText(img.image_url);
      onNotify("Copied image URL to clipboard.");
    } catch {
      onNotify(`Image URL: ${img.image_url}`);
    }
  };

  const handleExportCsv = async () => {
    if (exportingCsv) return;
    setExportingCsv(true);
    try {
      const allRows: Product[] = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const res = await fetchAdminProductsPage({
          page: currentPage,
          limit: 100,
          search: search.trim() || undefined,
          category: categoryFilter || undefined,
          is_active:
            activeFilter === "all" ? undefined : activeFilter === "active",
          in_stock: inStockOnly ? true : undefined,
          sort,
        });
        allRows.push(...res.products);
        totalPages = res.pagination.total_pages || 1;
        currentPage += 1;
      } while (currentPage <= totalPages);

      const csv = buildProductsCsv(allRows);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const today = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `urbanmarket-products-${today}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onNotify(`Exported ${allRows.length} products to CSV.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to export CSV.");
    } finally {
      setExportingCsv(false);
    }
  };

  const handleImportCsv = async (file: File) => {
    if (importingCsv) return;
    setImportingCsv(true);
    setImportSummary(null);
    try {
      const text = await file.text();
      const { rows, errors: parseErrors } = parseProductsCsv(text);
      const errors = [...parseErrors];
      let imported = 0;

      for (const row of rows) {
        try {
          await createAdminProduct(row);
          imported += 1;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Failed to create product";
          errors.push(`"${row.name}": ${msg}`);
        }
      }

      if (imported > 0) {
        invalidateAll();
      }

      setImportSummary({ imported, errors });
      onNotify(
        errors.length > 0
          ? `Imported ${imported} products (${errors.length} skipped/failed).`
          : `Imported ${imported} products from CSV.`,
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Could not read CSV file.");
    } finally {
      setImportingCsv(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8 sm:px-6">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e3e9f0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#0072bc]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0072bc]">
              Admin Panel
            </span>
            <span className="text-xs text-[#5b6b80]">
              {currentUser?.name} ({currentUser?.email})
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#12233a]">
            Store Management Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="cursor-pointer rounded-full border border-[#c9d8e8] bg-white px-4 py-2 text-sm font-semibold text-[#12233a] transition hover:border-[#0072bc]">
            <span>{importingCsv ? "Importing..." : "Import CSV"}</span>
            <input
              type="file"
              accept=".csv,text/csv"
              aria-label="Import products CSV"
              disabled={importingCsv}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportCsv(file);
                e.target.value = "";
              }}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            disabled={exportingCsv}
            onClick={() => void handleExportCsv()}
            className="rounded-full border border-[#c9d8e8] bg-white px-4 py-2 text-sm font-semibold text-[#12233a] transition hover:border-[#0072bc] disabled:opacity-50"
          >
            {exportingCsv ? "Exporting..." : "Export CSV"}
          </button>
          <button
            type="button"
            onClick={onBackToStore}
            className="rounded-full border border-[#c9d8e8] bg-white px-4 py-2 text-sm font-semibold text-[#12233a] transition hover:border-[#12233a]"
          >
            Back to Storefront
          </button>
          <button
            type="button"
            onClick={() => openCreateForm()}
            className="rounded-full bg-[#0072bc] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b4f99]"
          >
            + New Product
          </button>
        </div>
      </div>

      {importSummary && (
        <div
          role="status"
          className={`flex items-start justify-between gap-4 rounded-2xl border px-5 py-4 text-xs ${
            importSummary.errors.length > 0
              ? "border-amber-200 bg-amber-50 text-amber-950"
              : "border-emerald-200 bg-emerald-50 text-emerald-950"
          }`}
        >
          <div>
            <p className="font-bold">
              CSV Import Complete: {importSummary.imported} created
              {importSummary.errors.length > 0
                ? `, ${importSummary.errors.length} skipped/failed`
                : ""}
            </p>
            {importSummary.errors.length > 0 && (
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                {importSummary.errors.slice(0, 6).map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
                {importSummary.errors.length > 6 && (
                  <li>And {importSummary.errors.length - 6} more...</li>
                )}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={() => setImportSummary(null)}
            aria-label="Dismiss import summary"
            className="rounded-full p-1 hover:bg-black/5"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Dashboard KPI Cards */}
      <section aria-label="Dashboard statistics">
        {dashboardQuery.isError && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            {dashboardQuery.error instanceof Error
              ? dashboardQuery.error.message
              : "Could not load dashboard metrics."}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats?.total_users === null ? (
            <div className="rounded-2xl border border-[#e3e9f0] bg-white p-5">
              <p className="text-xs font-semibold text-[#5b6b80]">Media Assets</p>
              <p className="mt-2 text-3xl font-extrabold text-[#12233a]">
                {dashboardQuery.isPending ? "..." : (stats?.media_count ?? 0)}
              </p>
              <p className="mt-1 text-xs text-[#66768c]">Stored product images</p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e3e9f0] bg-white p-5">
              <p className="text-xs font-semibold text-[#5b6b80]">Total Users</p>
              <p className="mt-2 text-3xl font-extrabold text-[#12233a]">
                {dashboardQuery.isPending ? "..." : (stats?.total_users ?? 0)}
              </p>
              <p className="mt-1 text-xs text-[#66768c]">Registered accounts</p>
            </div>
          )}
          <div className="rounded-2xl border border-[#e3e9f0] bg-white p-5">
            <p className="text-xs font-semibold text-[#5b6b80]">Total Products</p>
            <p className="mt-2 text-3xl font-extrabold text-[#12233a]">
              {dashboardQuery.isPending ? "..." : (stats?.total_products ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#66768c]">All catalog entries</p>
          </div>
          <div className="rounded-2xl border border-[#e3e9f0] bg-white p-5">
            <p className="text-xs font-semibold text-[#5b6b80]">Active Listings</p>
            <p className="mt-2 text-3xl font-extrabold text-[#1a7f45]">
              {dashboardQuery.isPending ? "..." : (stats?.active_products ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#66768c]">Visible in storefront</p>
          </div>
          <div className="rounded-2xl border border-[#e3e9f0] bg-white p-5">
            <p className="text-xs font-semibold text-[#5b6b80]">Low Stock Alerts</p>
            <p className="mt-2 text-3xl font-extrabold text-[#c85a32]">
              {dashboardQuery.isPending ? "..." : (stats?.low_stock_products ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#66768c]">Products needing restock</p>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#e3e9f0]" role="tablist" aria-label="Admin sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "products"}
          onClick={() => setTab("products")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            tab === "products"
              ? "border-[#0072bc] text-[#0072bc]"
              : "border-transparent text-[#5b6b80] hover:text-[#12233a]"
          }`}
        >
          Manage Products
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "orders"}
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            tab === "orders"
              ? "border-[#0072bc] text-[#0072bc]"
              : "border-transparent text-[#5b6b80] hover:text-[#12233a]"
          }`}
        >
          <span>Orders</span>
          {pendingOrdersCount > 0 && (
            <span className="rounded-full bg-[#ffc72c] px-2 py-0.5 text-[11px] font-extrabold text-[#12233a]">
              {pendingOrdersCount}
            </span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "promos"}
          onClick={() => setTab("promos")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            tab === "promos"
              ? "border-[#0072bc] text-[#0072bc]"
              : "border-transparent text-[#5b6b80] hover:text-[#12233a]"
          }`}
        >
          Promo Codes
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "banners"}
          onClick={() => setTab("banners")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            tab === "banners"
              ? "border-[#0072bc] text-[#0072bc]"
              : "border-transparent text-[#5b6b80] hover:text-[#12233a]"
          }`}
        >
          Hero Banners
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "media"}
          onClick={() => setTab("media")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            tab === "media"
              ? "border-[#0072bc] text-[#0072bc]"
              : "border-transparent text-[#5b6b80] hover:text-[#12233a]"
          }`}
        >
          Media Library
        </button>
      </div>

      {tab === "products" ? (
        <section aria-label="Manage products" className="space-y-4">
          {/* Filters Bar */}
          <div className="grid gap-3 rounded-2xl border border-[#e3e9f0] bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66768c]" />
              <input
                type="search"
                aria-label="Search admin products"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, description, or SKU..."
                className="w-full rounded-xl border border-[#c9d8e8] bg-white py-2 pl-10 pr-3 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter admin category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#c9d8e8] bg-white px-3 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            >
              <option value="">All categories</option>
              {existingCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter active status"
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value as ActiveFilter);
                setPage(1);
              }}
              className="rounded-xl border border-[#c9d8e8] bg-white px-3 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>

            <select
              aria-label="Sort admin products"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as AdminSort);
                setPage(1);
              }}
              className="rounded-xl border border-[#c9d8e8] bg-white px-3 py-2 text-sm text-[#12233a] focus:border-[#0072bc] focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="name_desc">Name: Z to A</option>
            </select>

            <label className="flex items-center gap-2 rounded-xl border border-[#c9d8e8] px-3 py-2 text-xs font-semibold text-[#33465f]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
              />
              In stock
            </label>
          </div>

          {/* Product Table */}
          {productsQuery.isError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {productsQuery.error instanceof Error
                ? productsQuery.error.message
                : "Failed to load admin products."}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e3e9f0] bg-[#f4f7fb] text-xs font-bold text-[#33465f]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e9f0]">
                  {productsQuery.isPending ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#5b6b80]">
                        Loading products...
                      </td>
                    </tr>
                  ) : adminProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center">
                        <p className="font-semibold text-[#12233a]">No products found</p>
                        <p className="mt-1 text-xs text-[#5b6b80]">
                          Create your first product or adjust your search filters.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    adminProducts.map((p) => {
                      const lowStock = (p.stock ?? 0) <= 5;
                      const confirmingDelete = confirmDeleteId === p.id;
                      return (
                        <tr key={p.id} className="hover:bg-[#f9fbfd]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image}
                                alt={p.name}
                                onError={(e) => {
                                  if (p.fallbackImage && e.currentTarget.src !== p.fallbackImage) {
                                    e.currentTarget.src = p.fallbackImage;
                                  }
                                }}
                                className="h-11 w-11 shrink-0 rounded-lg bg-[#f4f7fb] object-cover"
                              />
                              <div className="min-w-0">
                                <p className="truncate font-bold text-[#12233a]">{p.name}</p>
                                <p className="truncate text-xs text-[#66768c]">
                                  {p.sku ? `SKU: ${p.sku}` : "No SKU"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-full bg-[#f4f7fb] px-2.5 py-1 text-xs font-semibold text-[#33465f]">
                              {p.category}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-bold text-[#0072bc]">
                            {formatPrice(p.price)}
                          </td>
                          <td className="px-4 py-3">
                            {editingStockId === p.id ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const nextVal = Number(draftStock);
                                  if (!Number.isFinite(nextVal) || nextVal < 0) {
                                    onNotify("Stock must be 0 or greater.");
                                    return;
                                  }
                                  updateStockMutation.mutate({ id: p.id, nextStock: nextVal });
                                }}
                                className="inline-flex items-center gap-1.5"
                              >
                                <input
                                  type="number"
                                  min="0"
                                  aria-label={`Set stock for ${p.name}`}
                                  value={draftStock}
                                  onChange={(e) => setDraftStock(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Escape") setEditingStockId(null);
                                  }}
                                  autoFocus
                                  className="w-16 rounded-lg border border-[#0072bc] px-2 py-1 text-xs font-semibold text-[#12233a] focus:outline-none"
                                />
                                <button
                                  type="submit"
                                  disabled={updateStockMutation.isPending}
                                  className="rounded-full bg-[#0072bc] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0b4f99]"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingStockId(null)}
                                  className="rounded-full border border-[#c9d8e8] px-2 py-1 text-[11px] font-semibold text-[#5b6b80]"
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={updateStockMutation.isPending || (p.stock ?? 0) <= 0}
                                  onClick={() =>
                                    updateStockMutation.mutate({
                                      id: p.id,
                                      nextStock: Math.max(0, (p.stock ?? 0) - 1),
                                    })
                                  }
                                  aria-label={`Decrease stock for ${p.name}`}
                                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#c9d8e8] bg-white text-xs font-bold text-[#12233a] hover:border-[#0072bc] disabled:opacity-40"
                                >
                                  −
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingStockId(p.id);
                                    setDraftStock(String(p.stock ?? 0));
                                  }}
                                  title="Click to type exact stock"
                                  aria-label={`Edit stock for ${p.name}`}
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition hover:ring-2 hover:ring-[#0072bc]/30 ${
                                    (p.stock ?? 0) === 0
                                      ? "bg-red-100 text-red-800"
                                      : lowStock
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-emerald-100 text-emerald-800"
                                  }`}
                                >
                                  {p.stock ?? 0} units
                                </button>
                                <button
                                  type="button"
                                  disabled={updateStockMutation.isPending}
                                  onClick={() =>
                                    updateStockMutation.mutate({
                                      id: p.id,
                                      nextStock: (p.stock ?? 0) + 1,
                                    })
                                  }
                                  aria-label={`Increase stock for ${p.name}`}
                                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#c9d8e8] bg-white text-xs font-bold text-[#12233a] hover:border-[#0072bc] disabled:opacity-40"
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              disabled={toggleActiveMutation.isPending}
                              onClick={() =>
                                toggleActiveMutation.mutate({
                                  id: p.id,
                                  nextActive: !(p.isActive ?? true),
                                })
                              }
                              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                                p.isActive !== false
                                  ? "bg-[#0072bc]/10 text-[#0072bc] hover:bg-[#0072bc]/20"
                                  : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                              }`}
                            >
                              {p.isActive !== false ? "Active" : "Inactive"}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditForm(p)}
                                className="rounded-full border border-[#c9d8e8] px-3 py-1 text-xs font-semibold text-[#12233a] hover:border-[#0072bc]"
                              >
                                Edit
                              </button>
                              {confirmingDelete ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={deleteProductMutation.isPending}
                                    onClick={() => deleteProductMutation.mutate(p.id)}
                                    className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="rounded-full border border-[#c9d8e8] px-2.5 py-1 text-xs font-semibold text-[#5b6b80]"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(p.id)}
                                  className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {pagination && pagination.total_pages > 1 && (
              <div className="flex items-center justify-between border-t border-[#e3e9f0] px-4 py-3 text-xs text-[#5b6b80]">
                <span>
                  Page {pagination.page} of {pagination.total_pages} ({pagination.total} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-full border border-[#c9d8e8] px-3 py-1 font-semibold text-[#12233a] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pagination.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-full border border-[#c9d8e8] px-3 py-1 font-semibold text-[#12233a] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      ) : tab === "orders" ? (
        <AdminOrdersTab onNotify={onNotify} />
      ) : tab === "promos" ? (
        <AdminPromosTab onNotify={onNotify} />
      ) : tab === "banners" ? (
        <HeroBannersTab
          products={adminProducts}
          categories={existingCategories}
          images={imagesQuery.data ?? []}
          onImagesChanged={() =>
            void queryClient.invalidateQueries({ queryKey: ["admin-uploads"] })
          }
          onNotify={onNotify}
        />
      ) : (
        <section aria-label="Media library" className="space-y-4">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e3e9f0] bg-white p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-[#12233a]">Upload Product Images</h2>
              <p className="text-xs text-[#5b6b80]">
                Images are stored in MySQL (`POST /admin/uploads`) and served at `/uploads/&lt;id&gt;`. Max 5 MB (JPEG, PNG, GIF, WebP).
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0072bc] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0b4f99]">
              <span>{uploadImageMutation.isPending ? "Uploading..." : "Upload Image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                disabled={uploadImageMutation.isPending}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImageMutation.mutate(file);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          </div>

          {mediaError && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              {mediaError}
            </p>
          )}

          {imagesQuery.isPending ? (
            <p className="rounded-2xl border border-[#e3e9f0] bg-white p-8 text-center text-sm text-[#5b6b80]">
              Loading uploaded images...
            </p>
          ) : (imagesQuery.data ?? []).length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#c9d8e8] bg-white p-10 text-center">
              <p className="font-bold text-[#12233a]">No uploaded images yet</p>
              <p className="mt-1 text-xs text-[#5b6b80]">
                Upload an image above to reuse across your products.
              </p>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(imagesQuery.data ?? []).map((img) => (
                <li
                  key={img.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white"
                >
                  <img
                    src={img.image_url}
                    alt={img.filename}
                    className="aspect-[4/3] w-full bg-[#f4f7fb] object-cover"
                  />
                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="truncate text-sm font-bold text-[#12233a]">{img.filename}</p>
                    <p className="text-xs text-[#66768c]">
                      {img.content_type} · {formatBytes(img.size_bytes)}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                      <button
                        type="button"
                        onClick={() => openCreateForm(img.image_url)}
                        className="rounded-full bg-[#0072bc] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#0b4f99]"
                      >
                        Use in Product
                      </button>
                      <button
                        type="button"
                        onClick={() => void copyImageUrl(img)}
                        className="rounded-full border border-[#c9d8e8] px-3 py-1 text-[11px] font-semibold text-[#12233a] hover:border-[#0072bc]"
                      >
                        Copy URL
                      </button>
                      <button
                        type="button"
                        disabled={deleteImageMutation.isPending}
                        onClick={() => deleteImageMutation.mutate(img.id)}
                        className="rounded-full border border-red-200 px-3 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Create / Edit Product Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#12233a]/55 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saveProductMutation.isPending) {
              setEditorOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-editor-title"
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e3e9f0] px-6 py-4">
              <h2 id="product-editor-title" className="text-lg font-bold text-[#12233a]">
                {editingId !== null ? "Edit Product" : "Create New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close product editor"
                className="rounded-full p-2 text-[#5b6b80] hover:bg-[#f4f7fb] hover:text-[#12233a]"
              >
                <CloseIcon />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFormError(null);
                saveProductMutation.mutate();
              }}
              className="space-y-4 overflow-y-auto p-6"
            >
              <div>
                <label htmlFor="editor-name" className="block text-xs font-semibold text-[#33465f]">
                  Product Name
                </label>
                <input
                  id="editor-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Wireless Headphones"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="editor-price" className="block text-xs font-semibold text-[#33465f]">
                    Price (Rs.)
                  </label>
                  <input
                    id="editor-price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="7999"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="editor-stock" className="block text-xs font-semibold text-[#33465f]">
                    Stock Quantity
                  </label>
                  <input
                    id="editor-stock"
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="editor-category" className="block text-xs font-semibold text-[#33465f]">
                    Category
                  </label>
                  <input
                    id="editor-category"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Electronics"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="editor-sku" className="block text-xs font-semibold text-[#33465f]">
                    SKU (optional)
                  </label>
                  <input
                    id="editor-sku"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="ELEC-001"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="editor-desc" className="block text-xs font-semibold text-[#33465f]">
                  Description
                </label>
                <textarea
                  id="editor-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the product..."
                  className={inputClass}
                />
              </div>

              <div className="rounded-xl border border-[#e3e9f0] bg-[#f4f7fb] p-4 space-y-3">
                <p className="text-xs font-bold text-[#12233a]">Product Image</p>
                {effectivePreview && (
                  <img
                    src={effectivePreview}
                    alt="Product preview"
                    className="h-36 w-full rounded-lg border border-[#e3e9f0] bg-white object-contain"
                  />
                )}
                <div>
                  <label htmlFor="editor-image-file" className="block text-xs font-semibold text-[#33465f]">
                    Upload Image File (JPEG/PNG/GIF/WebP, max 5 MB)
                  </label>
                  <input
                    id="editor-image-file"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                    className="mt-1 block w-full text-xs text-[#33465f]"
                  />
                </div>
                <div>
                  <label htmlFor="editor-image-url" className="block text-xs font-semibold text-[#33465f]">
                    Or Image URL (http://, https://, or /uploads/...)
                  </label>
                  <input
                    id="editor-image-url"
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/product.jpg"
                    className={inputClass}
                  />
                </div>
                {(imagesQuery.data ?? []).length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#5b6b80]">
                      Quick-pick from Media Library:
                    </p>
                    <div className="mt-1.5 flex gap-2 overflow-x-auto pb-1">
                      {(imagesQuery.data ?? []).map((img) => {
                        const selected = imageUrl === img.image_url && !imageFile;
                        return (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => {
                              setImageFile(null);
                              setImageUrl(img.image_url);
                            }}
                            className={`relative shrink-0 overflow-hidden rounded-lg border-2 ${
                              selected ? "border-[#0072bc]" : "border-transparent"
                            }`}
                          >
                            <img
                              src={img.image_url}
                              alt={img.filename}
                              className="h-12 w-12 object-cover"
                            />
                            {selected && (
                              <span className="absolute right-0.5 top-0.5 rounded-full bg-[#0072bc] p-0.5 text-white">
                                <CheckIcon className="h-2.5 w-2.5" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#33465f]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active (visible to customers in storefront)
              </label>

              {formError && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-full border border-[#c9d8e8] px-5 py-2 text-sm font-semibold text-[#12233a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveProductMutation.isPending}
                  className="rounded-full bg-[#0072bc] px-6 py-2 text-sm font-semibold text-white hover:bg-[#0b4f99] disabled:opacity-60"
                >
                  {saveProductMutation.isPending
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
