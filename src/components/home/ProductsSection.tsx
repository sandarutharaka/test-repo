import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { VideoReel } from "@/components/home/VideoReel";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/cn";
import { getProducts } from "@/server/content";

export async function ProductsSection() {
  const products = await getProducts();
  const hasProducts = products.length > 0;

  return (
    <section aria-labelledby="products-title" className="section pt-0!">
      <div className="shell">
        {/* One cinematic stage: the introduction now, product screens later */}
        <div className="scope-dark relative overflow-hidden rounded-[30px] border border-line bg-deep">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(244,91,25,0.26),rgba(164,59,13,0.12)_38%,transparent_72%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[18%] top-0 h-px bg-gradient-to-r from-transparent via-amber/70 to-transparent"
          />

          <Reveal
            className={cn(
              "relative mx-auto flex max-w-[50rem] flex-col items-center px-7 pt-20 text-center md:px-12 md:pt-28",
              hasProducts ? "pb-20 md:pb-28" : "pb-14 md:pb-16",
            )}
          >
            <h2 id="products-title" data-reveal className="display-section">
              Built by Nexium44.
            </h2>
            <p
              data-reveal
              className="mt-7 font-display text-xl font-medium leading-snug tracking-[-0.02em] text-foreground md:text-2xl"
            >
              We don&rsquo;t just develop software for clients. We also build
              our own digital products designed to solve everyday business
              challenges.
            </p>
            <p data-reveal className="lead mt-5 max-w-[40rem]">
              Discover practical software solutions created to simplify work,
              improve productivity and support business growth.
            </p>
            <div data-reveal className="mt-10">
              <Button href="/products" variant="contrast">
                Discover Our Products
              </Button>
            </div>
          </Reveal>

          {/* Illustrative interface, shown only until product cards exist */}
          {!hasProducts && (
            <div className="relative mx-auto aspect-[16/8] w-[90%] max-w-[1040px] overflow-hidden rounded-t-[18px] border border-b-0 border-foreground/10 shadow-[0_-40px_120px_-40px_rgba(244,91,25,0.45)]">
              <Image
                src="/images/products/showcase.webp"
                alt="Illustration of a business software dashboard"
                fill
                sizes="(min-width: 1200px) 1040px, 90vw"
                className="object-cover object-top"
              />
            </div>
          )}
        </div>
      </div>

      <VideoReel />
    </section>
  );
}
