import { useState } from "react";
import { type AdminImageItem, uploadAdminImage } from "../api/admin";
import { useHeroStore } from "../store/heroStore";
import type { HeroSecondaryAction, HeroSlide, Product } from "../types";
import { CloseIcon } from "./Icons";

interface HeroBannersTabProps {
  products: Product[];
  categories: string[];
  images: AdminImageItem[];
  onImagesChanged: () => void;
  onNotify: (message: string) => void;
}

const inputClass =
  "mt-1 w-full rounded-xl border border-[#c9d8e8] bg-white px-3.5 py-2 text-sm text-[#12233a] placeholder:text-[#8b99ab] focus:border-[#0072bc] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0072bc]/25";

export function HeroBannersTab({
  products,
  categories,
  images,
  onImagesChanged,
  onNotify,
}: HeroBannersTabProps) {
  const { slides, addSlide, updateSlide, deleteSlide, moveSlide, resetSlides } = useHeroStore();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [discountBadge, setDiscountBadge] = useState("");
  const [titleLine1, setTitleLine1] = useState("");
  const [titleLine2, setTitleLine2] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [primaryLabel, setPrimaryLabel] = useState("Shop Deals");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [secondaryLabel, setSecondaryLabel] = useState("Browse All");
  const [secondaryAction, setSecondaryAction] = useState<HeroSecondaryAction>("all");
  const [featuredProductId, setFeaturedProductId] = useState<string>("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setDiscountBadge("Limited Offer");
    setTitleLine1("New arrival spotlight.");
    setTitleLine2("Save today.");
    setDescription("Explore our latest curated arrivals with express delivery across Nepal.");
    setImage(images[0]?.image_url ?? "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=80");
    setImageAlt("Promotional store banner");
    setPrimaryLabel("Shop Now");
    setCategoryFilter(categories[0] ?? "");
    setSecondaryLabel("Browse All");
    setSecondaryAction("all");
    setFeaturedProductId(products[0] ? String(products[0].id) : "");
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (slide: HeroSlide) => {
    setEditingId(slide.id);
    setDiscountBadge(slide.discountBadge);
    setTitleLine1(slide.titleLine1);
    setTitleLine2(slide.titleLine2);
    setDescription(slide.description);
    setImage(slide.image);
    setImageAlt(slide.imageAlt);
    setPrimaryLabel(slide.primaryLabel);
    setCategoryFilter(slide.categoryFilter);
    setSecondaryLabel(slide.secondaryLabel);
    setSecondaryAction(slide.secondaryAction);
    setFeaturedProductId(slide.featuredProductId !== undefined ? String(slide.featuredProductId) : "");
    setError(null);
    setEditorOpen(true);
  };

  const handleUploadBannerImage = async (file: File) => {
    setUploadingImage(true);
    setError(null);
    try {
      const uploaded = await uploadAdminImage(file);
      setImage(uploaded.image_url);
      if (!imageAlt.trim()) setImageAlt(uploaded.filename);
      onImagesChanged();
      onNotify(`Uploaded banner image "${uploaded.filename}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload banner image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!titleLine1.trim()) {
      setError("Headline line 1 is required.");
      return;
    }
    if (!image.trim()) {
      setError("Banner image URL is required.");
      return;
    }
    if (!primaryLabel.trim()) {
      setError("Primary button label is required.");
      return;
    }

    const selectedProduct = products.find((p) => String(p.id) === featuredProductId);
    const slideData: Omit<HeroSlide, "id"> = {
      discountBadge: discountBadge.trim(),
      titleLine1: titleLine1.trim(),
      titleLine2: titleLine2.trim(),
      description: description.trim(),
      image: image.trim(),
      imageAlt: imageAlt.trim() || titleLine1.trim(),
      primaryLabel: primaryLabel.trim(),
      categoryFilter: categoryFilter.trim(),
      secondaryLabel: secondaryLabel.trim() || "View",
      secondaryAction,
      featuredProductId:
        secondaryAction === "product" && selectedProduct ? selectedProduct.id : undefined,
      featuredProductName:
        secondaryAction === "product" && selectedProduct ? selectedProduct.name : undefined,
    };

    if (editingId) {
      updateSlide(editingId, slideData);
      onNotify(`Updated banner "${slideData.titleLine1}".`);
    } else {
      addSlide(slideData);
      onNotify(`Added banner "${slideData.titleLine1}".`);
    }
    setEditorOpen(false);
  };

  return (
    <section aria-label="Hero banners" className="space-y-4">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e3e9f0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-[#12233a]">Hero Carousel Banners</h2>
          <p className="text-xs text-[#5b6b80]">
            Customize the promotional slides, discount callouts, background photos, and CTA buttons shown on the storefront.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              resetSlides();
              onNotify("Reset hero banners to defaults.");
            }}
            className="rounded-full border border-[#c9d8e8] bg-white px-4 py-2 text-xs font-semibold text-[#12233a] hover:border-[#12233a]"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="rounded-full bg-[#0072bc] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b4f99]"
          >
            + Add Banner
          </button>
        </div>
      </div>

      <ul className="space-y-3">
        {slides.map((slide, idx) => (
          <li
            key={slide.id}
            className="flex flex-col gap-4 rounded-2xl border border-[#e3e9f0] bg-white p-4 sm:flex-row sm:items-center"
          >
            <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-[#082b55] sm:w-48">
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#082b55]/85 via-[#082b55]/50 to-transparent" />
              <div className="absolute inset-x-3 bottom-2.5 text-white">
                <p className="truncate text-[10px] font-bold text-[#ffc72c]">
                  {slide.discountBadge}
                </p>
                <p className="truncate text-xs font-extrabold">{slide.titleLine1}</p>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#f4f7fb] px-2.5 py-0.5 text-[11px] font-bold text-[#33465f]">
                  Slide #{idx + 1}
                </span>
                {slide.discountBadge && (
                  <span className="rounded-full bg-[#ffc72c]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#12233a]">
                    {slide.discountBadge}
                  </span>
                )}
                <span className="text-xs text-[#5b6b80]">
                  Category: <strong className="text-[#12233a]">{slide.categoryFilter || "All"}</strong>
                </span>
              </div>
              <h3 className="text-base font-bold text-[#12233a]">
                {slide.titleLine1} {slide.titleLine2}
              </h3>
              <p className="line-clamp-2 text-xs text-[#5b6b80]">{slide.description}</p>
              <p className="text-[11px] text-[#66768c]">
                Buttons: <strong>{slide.primaryLabel}</strong> &bull; <strong>{slide.secondaryLabel}</strong> ({slide.secondaryAction})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveSlide(slide.id, "up")}
                aria-label={`Move slide ${idx + 1} up`}
                className="rounded-full border border-[#c9d8e8] px-2.5 py-1 text-xs font-semibold text-[#12233a] disabled:opacity-40"
              >
                &uarr;
              </button>
              <button
                type="button"
                disabled={idx === slides.length - 1}
                onClick={() => moveSlide(slide.id, "down")}
                aria-label={`Move slide ${idx + 1} down`}
                className="rounded-full border border-[#c9d8e8] px-2.5 py-1 text-xs font-semibold text-[#12233a] disabled:opacity-40"
              >
                &darr;
              </button>
              <button
                type="button"
                onClick={() => openEdit(slide)}
                className="rounded-full border border-[#c9d8e8] px-3 py-1 text-xs font-semibold text-[#12233a] hover:border-[#0072bc]"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={slides.length <= 1}
                onClick={() => {
                  deleteSlide(slide.id);
                  onNotify("Removed hero banner.");
                }}
                className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#12233a]/55 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="banner-editor-title"
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#e3e9f0] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e3e9f0] px-6 py-4">
              <h2 id="banner-editor-title" className="text-lg font-bold text-[#12233a]">
                {editingId ? "Edit Hero Banner" : "Add Hero Banner"}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close banner editor"
                className="rounded-full p-2 text-[#5b6b80] hover:bg-[#f4f7fb] hover:text-[#12233a]"
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 overflow-y-auto p-6">
              {/* Live Mini Preview */}
              <div className="relative overflow-hidden rounded-xl bg-[#082b55] p-5 text-white">
                {image.trim() && (
                  <img
                    src={image}
                    alt={imageAlt || "Banner preview"}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#082b55] via-[#082b55]/80 to-transparent" />
                <div className="relative z-10 max-w-md">
                  <p className="text-xs font-bold text-[#ffc72c]">{discountBadge || "Offer badge"}</p>
                  <p className="mt-1 text-lg font-extrabold leading-tight">
                    {titleLine1 || "Headline line 1"}
                    {titleLine2 ? <span className="block">{titleLine2}</span> : null}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#e3e9f0]">
                    {description || "Banner description preview"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-full bg-[#ffc72c] px-3 py-1 text-[11px] font-semibold text-[#12233a]">
                      {primaryLabel || "Primary CTA"}
                    </span>
                    <span className="rounded-full border border-white/40 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white">
                      {secondaryLabel || "Secondary CTA"}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="banner-badge" className="block text-xs font-semibold text-[#33465f]">
                  Discount / Offer Highlight
                </label>
                <input
                  id="banner-badge"
                  value={discountBadge}
                  onChange={(e) => setDiscountBadge(e.target.value)}
                  placeholder="Save up to 25%"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="banner-title1" className="block text-xs font-semibold text-[#33465f]">
                    Headline Line 1
                  </label>
                  <input
                    id="banner-title1"
                    required
                    value={titleLine1}
                    onChange={(e) => setTitleLine1(e.target.value)}
                    placeholder="Upgrade your sound."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="banner-title2" className="block text-xs font-semibold text-[#33465f]">
                    Headline Line 2
                  </label>
                  <input
                    id="banner-title2"
                    value={titleLine2}
                    onChange={(e) => setTitleLine2(e.target.value)}
                    placeholder="Save 25% today."
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="banner-desc" className="block text-xs font-semibold text-[#33465f]">
                  Description
                </label>
                <textarea
                  id="banner-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-3 rounded-xl border border-[#e3e9f0] bg-[#f4f7fb] p-4">
                <div>
                  <label htmlFor="banner-image-url" className="block text-xs font-semibold text-[#33465f]">
                    Banner Image URL
                  </label>
                  <input
                    id="banner-image-url"
                    required
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="banner-image-file" className="block text-xs font-semibold text-[#33465f]">
                    Or Upload Banner Photo to Media Library
                  </label>
                  <input
                    id="banner-image-file"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    disabled={uploadingImage}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleUploadBannerImage(file);
                      e.target.value = "";
                    }}
                    className="mt-1 block w-full text-xs text-[#33465f]"
                  />
                </div>

                {images.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-[#5b6b80]">
                      Pick from Media Library:
                    </p>
                    <div className="mt-1.5 flex gap-2 overflow-x-auto pb-1">
                      {images.map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setImage(img.image_url)}
                          className={`shrink-0 overflow-hidden rounded-lg border-2 ${
                            image === img.image_url ? "border-[#0072bc]" : "border-transparent"
                          }`}
                        >
                          <img
                            src={img.image_url}
                            alt={img.filename}
                            className="h-11 w-16 object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="banner-primary-label" className="block text-xs font-semibold text-[#33465f]">
                    Primary Button Text
                  </label>
                  <input
                    id="banner-primary-label"
                    required
                    value={primaryLabel}
                    onChange={(e) => setPrimaryLabel(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="banner-category" className="block text-xs font-semibold text-[#33465f]">
                    Filter Category on Click
                  </label>
                  <input
                    id="banner-category"
                    list="banner-category-options"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    placeholder="Leave blank for All"
                    className={inputClass}
                  />
                  <datalist id="banner-category-options">
                    {categories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="banner-secondary-label" className="block text-xs font-semibold text-[#33465f]">
                    Secondary Button Text
                  </label>
                  <input
                    id="banner-secondary-label"
                    value={secondaryLabel}
                    onChange={(e) => setSecondaryLabel(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="banner-secondary-action" className="block text-xs font-semibold text-[#33465f]">
                    Secondary Button Action
                  </label>
                  <select
                    id="banner-secondary-action"
                    value={secondaryAction}
                    onChange={(e) => setSecondaryAction(e.target.value as HeroSecondaryAction)}
                    className={inputClass}
                  >
                    <option value="all">Browse All Products</option>
                    <option value="cart">Open Cart Drawer</option>
                    <option value="product">Inspect Featured Product</option>
                  </select>
                </div>
              </div>

              {secondaryAction === "product" && (
                <div>
                  <label htmlFor="banner-featured-product" className="block text-xs font-semibold text-[#33465f]">
                    Featured Product to Inspect
                  </label>
                  <select
                    id="banner-featured-product"
                    value={featuredProductId}
                    onChange={(e) => setFeaturedProductId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">First available product</option>
                    {products.map((p) => (
                      <option key={p.id} value={String(p.id)}>
                        {p.name} ({p.category})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
                  {error}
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
                  className="rounded-full bg-[#0072bc] px-6 py-2 text-sm font-semibold text-white hover:bg-[#0b4f99]"
                >
                  {editingId ? "Save Banner" : "Add Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
