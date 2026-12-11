// Dummy data for now. Later, replace with a fetch() to the backend API
// (Sishir & Dhanraj's API and database foundation).
// Product shape: { id, name, price, image }

const placeholder = (label, color) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='160'>
      <rect width='100%' height='100%' fill='${color}'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
        font-family='sans-serif' font-size='18' fill='white'>${label}</text>
    </svg>`
  )}`;

export const products = [
  { id: 1, name: "Wireless Headphones", price: 59.99, image: placeholder("Headphones", "#4f46e5") },
  { id: 2, name: "Smart Watch", price: 99.99, image: placeholder("Smart Watch", "#0891b2") },
  { id: 3, name: "Backpack", price: 39.99, image: placeholder("Backpack", "#16a34a") },
  { id: 4, name: "Water Bottle", price: 14.99, image: placeholder("Bottle", "#ea580c") },
  { id: 5, name: "Desk Lamp", price: 24.5, image: placeholder("Desk Lamp", "#be185d") },
  { id: 6, name: "Notebook", price: 6.99, image: placeholder("Notebook", "#475569") },
];
