import type { Product } from "../types";

const svgFallback = (label: string, bg = "#EFECE6"): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'>
      <rect width='100%' height='100%' fill='${bg}'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
        font-family='sans-serif' font-size='24' font-weight='600' fill='#141413'>${label}</text>
    </svg>`,
  )}`;

const DRAWINGS: Record<string, string> = {
  tv: "<rect x='60' y='80' width='480' height='270' rx='10' fill='#22344f'/><rect x='72' y='92' width='456' height='246' fill='#0072bc'/><path d='M220 390h160M300 350v40' stroke='#22344f' stroke-width='14'/>",
  speaker: "<rect x='200' y='50' width='200' height='350' rx='30' fill='#22344f'/><circle cx='300' cy='290' r='70' fill='#0072bc'/><circle cx='300' cy='140' r='35' fill='#0072bc'/>",
  fridge: "<rect x='200' y='35' width='200' height='385' rx='14' fill='#c9d3df'/><path d='M200 180h200' stroke='#22344f' stroke-width='6'/><path d='M225 100v55M225 205v80' stroke='#22344f' stroke-width='10'/>",
  washer: "<rect x='155' y='60' width='290' height='340' rx='18' fill='#c9d3df'/><circle cx='300' cy='260' r='95' fill='#0072bc' stroke='#22344f' stroke-width='16'/><path d='M185 105h110' stroke='#22344f' stroke-width='14'/>",
  phone: "<rect x='210' y='40' width='180' height='370' rx='32' fill='#22344f'/><rect x='222' y='56' width='156' height='338' rx='22' fill='#0072bc'/>",
  pot: "<rect x='180' y='170' width='240' height='210' rx='40' fill='#22344f'/><rect x='170' y='140' width='260' height='38' rx='18' fill='#c9d3df'/><circle cx='300' cy='285' r='30' fill='#0072bc'/>",
};
const drawing = (key: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><rect width='600' height='450' fill='#fff'/>${DRAWINGS[key]}</svg>`)}`;

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Wireless Headphones",
    description: "Over-ear acoustic clarity, 30-hour battery.",
    longDescription:
      "Engineered with custom 40mm beryllium drivers, breathable memory-foam earcups, and adaptive active noise cancellation for uninterrupted focus.",
    price: 7999,
    originalPrice: 10500,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Wireless Headphones"),
    badge: "Best Seller",
    rating: 4.9,
    reviewCount: 318,
    colorway: "Matte Charcoal / Rust",
    specs: ["30h battery life", "USB-C fast charge", "Active noise canceling"],
  },
  {
    id: 2,
    name: "Smart Watch",
    description: "Sapphire display with sleep & recovery tracking.",
    longDescription:
      "Precision CNC-machined aluminum case paired with continuous heart-rate, HRV, and circadian sleep insights in a distraction-free interface.",
    price: 13499,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Smart Watch"),
    badge: "New Arrival",
    rating: 4.8,
    reviewCount: 184,
    colorway: "Obsidian Anodized",
    specs: ["7-day battery", "5ATM water resistant", "Sapphire crystal"],
  },
  {
    id: 3,
    name: "Everyday Backpack",
    description: "20L weatherproof waxed canvas & recycled lining.",
    longDescription:
      "Thoughtfully compartmented for daily transit with a suspended 16-inch laptop sleeve, hidden passport pocket, and solid brass hardware.",
    price: 5299,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Everyday Backpack"),
    rating: 4.7,
    reviewCount: 242,
    colorway: "Forest Moss",
    specs: ["20L capacity", "16\" laptop sleeve", "Water-resistant shell"],
  },
  {
    id: 4,
    name: "Steel Water Bottle",
    description: "Double-wall vacuum insulated, 24h cold retention.",
    longDescription:
      "Spun from 18/8 surgical-grade stainless steel with a ceramic interior coating so every sip tastes pure without metallic transfer.",
    price: 1999,
    category: "Home",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Steel Water Bottle"),
    rating: 4.9,
    reviewCount: 412,
    colorway: "Terracotta Clay",
    specs: ["600ml volume", "24h cold / 12h hot", "Leakproof cap"],
  },
  {
    id: 5,
    name: "LED Desk Lamp",
    description: "Architectural articulated arm with stepless dimmer.",
    longDescription:
      "High-CRI 95+ warm-to-daylight illumination housed in a weighted cast-iron base and precision friction-hinged aluminum arm.",
    price: 3299,
    originalPrice: 4299,
    category: "Home",
    image: "https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("LED Desk Lamp"),
    badge: "Editor's Pick",
    rating: 4.8,
    reviewCount: 156,
    colorway: "Satin Graphite",
    specs: ["2700K–5000K CRI 95+", "Touch dimmer", "Weighted base"],
  },
  {
    id: 6,
    name: "Hardcover Notebook",
    description: "A5 lay-flat binding, 200 archival dotted pages.",
    longDescription:
      "Bound in Belgian linen with 120gsm acid-free Japanese cream paper that handles fountain pen ink with zero bleed-through.",
    price: 899,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1508873699372-7aeab60b44ab?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Hardcover Notebook"),
    rating: 4.9,
    reviewCount: 529,
    colorway: "Ink & Sienna",
    specs: ["120gsm archival paper", "Lay-flat thread stitch", "200 dotted pages"],
  },
  {
    id: 7,
    name: "Mechanical Keyboard",
    description: "65% tactile wireless board with PBT keycaps.",
    longDescription:
      "Gasket-mounted aluminum frame with hot-swappable tactile switches and dye-sublimated PBT keycaps for a muted, resonant typing feel.",
    price: 15999,
    category: "Workspace",
    image: "https://images.unsplash.com/photo-1623278060437-297008661a47?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Mechanical Keyboard"),
    badge: "Limited Drop",
    rating: 4.9,
    reviewCount: 97,
    colorway: "Warm Stone / Charcoal",
    specs: ["Tri-mode wireless", "Hot-swappable PCB", "PBT double-shot caps"],
  },
  {
    id: 8,
    name: "Studio Monitor Speaker",
    description: "Compact bookshelf acoustics with warm analog tone.",
    longDescription:
      "Hand-tuned acoustic chamber delivers balanced low-end warmth and crisp vocal clarity for desks, studios, and living spaces.",
    price: 19999,
    originalPrice: 23500,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1546518449-3826f84350e9?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Studio Monitor Speaker"),
    rating: 4.8,
    reviewCount: 121,
    colorway: "Brushed Espresso",
    specs: ["60W Class-D amp", "Bluetooth 5.3 + Aux", "Solid walnut baffle"],
  },
  {
    id: 9,
    name: "Merino Desk Mat",
    description: "Full-grain leather & German merino wool pad.",
    longDescription:
      "Defines your workspace with naturally antimicrobial 3mm merino felt that cushions wrists and glides effortlessly under a mouse.",
    price: 5899,
    category: "Workspace",
    image: "https://images.unsplash.com/photo-1787112824762-8554bbcc9847?auto=format&fit=crop&w=900&q=80",
    fallbackImage: svgFallback("Merino Desk Mat"),
    rating: 4.7,
    reviewCount: 204,
    colorway: "Saddle Tan",
    specs: ["900 × 400 mm", "3mm Merino wool", "Anti-slip backing"],
  },
  { id: 101, name: "43-inch 4K Smart TV", category: "TV & Audio", price: 38999, originalPrice: 46999, image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80", fallbackImage: drawing("tv"), description: "43-inch 4K Smart TV for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 102, name: "55-inch QLED TV", category: "TV & Audio", price: 72999, originalPrice: 89999, image: "https://images.unsplash.com/photo-1646861039459-fd9e3aabf3fb?auto=format&fit=crop&w=900&q=80", fallbackImage: drawing("tv"), description: "55-inch QLED TV for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 103, name: "Bluetooth Tower Speaker", category: "TV & Audio", price: 11499, originalPrice: 13999, image: "https://unsplash.com/photos/eeEsmrTVH7Q/download?force=true&w=900", fallbackImage: drawing("speaker"), description: "Bluetooth Tower Speaker for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 104, name: "Double Door Refrigerator", category: "Appliances", price: 45999, originalPrice: 52999, image: "https://unsplash.com/photos/MP0bgaS_d1c/download?force=true&w=900", fallbackImage: drawing("fridge"), description: "Double Door Refrigerator for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 105, name: "Single Door Refrigerator", category: "Appliances", price: 26499, image: "https://images.unsplash.com/photo-1722603929403-de9e80c46a9a?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D", fallbackImage: drawing("fridge"), description: "Single Door Refrigerator for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 106, name: "8 kg Front Load Washer", category: "Appliances", price: 48999, originalPrice: 57999, image: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=80", fallbackImage: drawing("washer"), description: "8 kg Front Load Washer for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 107, name: "7 kg Front Load Washer", category: "Appliances", price: 29999, originalPrice: 34999, image: "https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?auto=format&fit=crop&w=900&q=80", fallbackImage: drawing("washer"), description: "7 kg Front Load Washer for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 108, name: "5G Smartphone 128GB", category: "Mobiles", price: 27999, originalPrice: 31999, image: "https://unsplash.com/photos/PK4ZfdrhWbA/download?force=true&w=900", fallbackImage: drawing("phone"), description: "5G Smartphone 128GB for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 109, name: "Budget Smartphone 64GB", category: "Mobiles", price: 12999, image: "https://unsplash.com/photos/VD9Hsvg3DVQ/download?force=true&w=900", fallbackImage: drawing("phone"), description: "Budget Smartphone 64GB for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 110, name: "Electric Rice Cooker", category: "Kitchen", price: 3499, originalPrice: 4299, image: "https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?auto=format&fit=crop&w=900&q=80", fallbackImage: drawing("pot"), description: "Electric Rice Cooker for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
  { id: 111, name: "Stainless Steel Cookware Set", category: "Kitchen", price: 8999, originalPrice: 10999, image: "https://images.unsplash.com/photo-1580929753603-10519c6e480a?auto=format&fit=crop&w=900&q=80", fallbackImage: drawing("pot"), description: "Stainless Steel Cookware Set for everyday home use.", longDescription: "Sample listing. Replace with the real model details and specifications.", specs: [] },
];
