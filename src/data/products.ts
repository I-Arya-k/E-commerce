import type { Product } from "../types";

// Inline SVG placeholder so the app works offline (no external image hosts).
const placeholder = (label: string, color: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'>
      <rect width='100%' height='100%' fill='${color}'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
        font-family='sans-serif' font-size='28' fill='white'>${label}</text>
    </svg>`,
  )}`;

export const PRODUCTS: Product[] = [
  { id: 1, name: "Wireless Headphones", description: "Over-ear, 30-hour battery.", price: 59.99, category: "Electronics", image: placeholder("Headphones", "#4f46e5") },
  { id: 2, name: "Smart Watch", description: "Fitness and sleep tracking.", price: 99.99, category: "Electronics", image: placeholder("Smart Watch", "#0891b2") },
  { id: 3, name: "Everyday Backpack", description: "20L, water-resistant.", price: 39.99, category: "Accessories", image: placeholder("Backpack", "#15803d") },
  { id: 4, name: "Steel Water Bottle", description: "Keeps drinks cold for 24 hours.", price: 14.99, category: "Home", image: placeholder("Bottle", "#c2410c") },
  { id: 5, name: "LED Desk Lamp", description: "Adjustable brightness and angle.", price: 24.5, category: "Home", image: placeholder("Desk Lamp", "#be185d") },
  { id: 6, name: "Hardcover Notebook", description: "A5, 200 dotted pages.", price: 6.99, category: "Accessories", image: placeholder("Notebook", "#475569") },
];
