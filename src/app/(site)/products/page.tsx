import type { Metadata } from "next";
import { ContactSection } from "@/components/home/ContactSection";
import { PageHero } from "@/components/pages/PageHero";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/ui/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { getProducts } from "@/server/content";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Software products from Nexium44, designed to simplify everyday business work.",
  // The products listed are samples. Remove once real products are added.
  robots: { index: false, follow: true },
};

export default async function ProductsPage() {
  const products = await getProducts();
  const hasSamples = products.some((product) => product.sample);

  return (
    <main id="main" className="flex-1">
      <PageHero
        title="Software built by Nexium44."
        lead="Alongside client work, we build our own products: practical tools designed to simplify everyday business work."
      >
        <Button href="/contact">Ask About a Product</Button>
      </PageHero>

      <section aria-label="Products" className="section">
        <div className="shell">
          {hasSamples && (
            <p className="mb-10 max-w-[44rem] text-muted md:mb-14">
              The products marked Sample are examples of what we are working
              towards. Details will be updated as each one is released.
            </p>
          )}
          <div className="space-y-5">
            {products.map((product) => (
              <Reveal key={product.slug}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </main>
  );
}
