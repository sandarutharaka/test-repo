import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { listProducts } from "@/server/content";
import { requireMember } from "@/server/session";

export const metadata: Metadata = { title: "Products" };

export default async function Page() {
  await requireMember();
  return <ProductsManager products={await listProducts()} />;
}
