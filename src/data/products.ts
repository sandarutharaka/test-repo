import type { Product } from "@/types";

/**
 * SAMPLE DATA. These three products are placeholders, not released software.
 * Replace them with real Nexium44 products (and remove `sample: true`)
 * before launch. Photographs are free stock images from Unsplash.
 */
const photo = (name: string, alt: string) => ({
  src: `/images/products/${name}.webp`,
  alt,
  width: 1600,
  height: 1000,
});

export const products: Product[] = [
  {
    slug: "point-of-sale",
    name: "Point of Sale",
    description:
      "A billing system for shops and restaurants that records sales, prints receipts and tracks daily income.",
    screenshot: photo("pos", "Customer paying at a shop counter"),
    features: ["Fast billing", "Receipts", "Daily sales summary"],
    availability: "Concept",
    sample: true,
  },
  {
    slug: "stock-manager",
    name: "Stock Manager",
    description:
      "An inventory system that keeps track of stock levels, suppliers and incoming and outgoing goods.",
    screenshot: photo("stock", "Warehouse with stacked goods"),
    features: ["Stock levels", "Supplier records", "Low-stock alerts"],
    availability: "Concept",
    sample: true,
  },
  {
    slug: "business-reports",
    name: "Business Reports",
    description:
      "A dashboard that brings sales, expenses and customer figures together in one clear view.",
    screenshot: photo("reports", "Laptop showing charts on a dashboard"),
    features: ["Sales charts", "Expense tracking", "Exportable reports"],
    availability: "Concept",
    sample: true,
  },
];

export const productHref = (slug: string) => `/products/${slug}`;
