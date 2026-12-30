export interface ProductSpecEntry {
  label: string;
  value: string;
}

export interface ParsedProductDetails {
  summary: string;
  brand?: string;
  highlights: string[];
  specs: string[];
  warranty?: string;
  deliveryInfo?: string;
}

const SECTION_RE = /^\[(Brand|Features|Highlights|Specifications|Warranty|Delivery)\]\s*$/i;

export function splitSpecLine(entry: string): ProductSpecEntry {
  const trimmed = entry.trim();
  const colonIdx = trimmed.indexOf(":");
  if (colonIdx > 0) {
    return {
      label: trimmed.slice(0, colonIdx).trim(),
      value: trimmed.slice(colonIdx + 1).trim(),
    };
  }
  return {
    label: "Feature",
    value: trimmed,
  };
}

export function parseProductDescription(raw?: string | null): ParsedProductDetails {
  const source = (raw ?? "").replace(/\r\n/g, "\n").trim();
  if (!source) {
    return { summary: "", highlights: [], specs: [] };
  }

  const lines = source.split("\n");
  const summaryLines: string[] = [];
  let brand: string | undefined;
  const highlights: string[] = [];
  const specs: string[] = [];
  const warrantyLines: string[] = [];
  const deliveryLines: string[] = [];

  type Section = "summary" | "brand" | "highlights" | "specifications" | "warranty" | "delivery";
  let current: Section = "summary";

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    const headerMatch = SECTION_RE.exec(trimmed);
    if (headerMatch) {
      const key = headerMatch[1].toLowerCase();
      if (key === "brand") current = "brand";
      else if (key === "features" || key === "highlights") current = "highlights";
      else if (key === "specifications") current = "specifications";
      else if (key === "warranty") current = "warranty";
      else if (key === "delivery") current = "delivery";
      continue;
    }

    if (current === "summary") {
      summaryLines.push(rawLine);
      continue;
    }

    if (!trimmed) continue;

    if (current === "brand") {
      if (!brand) brand = trimmed;
    } else if (current === "highlights") {
      const clean = trimmed.replace(/^[-*•]\s*/, "").trim();
      if (clean) highlights.push(clean);
    } else if (current === "specifications") {
      const clean = trimmed.replace(/^[-*•]\s*/, "").trim();
      if (clean) specs.push(clean);
    } else if (current === "warranty") {
      warrantyLines.push(trimmed);
    } else if (current === "delivery") {
      deliveryLines.push(trimmed);
    }
  }

  return {
    summary: summaryLines.join("\n").trim(),
    ...(brand ? { brand } : {}),
    highlights,
    specs,
    ...(warrantyLines.length > 0 ? { warranty: warrantyLines.join(" ") } : {}),
    ...(deliveryLines.length > 0 ? { deliveryInfo: deliveryLines.join(" ") } : {}),
  };
}

export interface SerializeProductDetailsInput {
  summary: string;
  brand?: string;
  highlights?: string[];
  specs?: Array<string | ProductSpecEntry>;
  warranty?: string;
  deliveryInfo?: string;
}

export function serializeProductDetails(input: SerializeProductDetailsInput): string {
  const parts: string[] = [];
  const cleanSummary = input.summary.trim();
  if (cleanSummary) {
    parts.push(cleanSummary);
  }

  const cleanBrand = input.brand?.trim();
  if (cleanBrand) {
    parts.push(`[Brand]\n${cleanBrand}`);
  }

  const cleanHighlights = (input.highlights ?? [])
    .map((item) => item.trim())
    .filter(Boolean);
  if (cleanHighlights.length > 0) {
    parts.push(`[Highlights]\n${cleanHighlights.map((item) => `- ${item}`).join("\n")}`);
  }

  const cleanSpecs = (input.specs ?? [])
    .map((entry) => {
      if (typeof entry === "string") return entry.trim();
      const label = entry.label.trim();
      const value = entry.value.trim();
      if (!label && !value) return "";
      if (label && value) return `${label}: ${value}`;
      return label || value;
    })
    .filter(Boolean);
  if (cleanSpecs.length > 0) {
    parts.push(`[Specifications]\n${cleanSpecs.join("\n")}`);
  }

  const cleanWarranty = input.warranty?.trim();
  if (cleanWarranty) {
    parts.push(`[Warranty]\n${cleanWarranty}`);
  }

  const cleanDelivery = input.deliveryInfo?.trim();
  if (cleanDelivery) {
    parts.push(`[Delivery]\n${cleanDelivery}`);
  }

  return parts.join("\n\n").trim();
}
