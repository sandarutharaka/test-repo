import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { productHref } from "@/data/products";
import { SampleTag } from "./ProjectCard";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { screenshot } = product;

  return (
    <article
      data-reveal
      className="group relative overflow-hidden rounded-[28px] border border-line bg-[image:var(--gradient-card)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_100%,rgba(244,91,25,0.22),rgba(74,30,12,0.1)_45%,transparent_75%)]"
      />

      <div className="relative mx-auto max-w-[46rem] px-7 pt-12 text-center md:px-12 md:pt-16">
        <p className="text-sm text-accent-small">
          {product.availability}
          {product.sample && <SampleTag />}
        </p>
        <h3 className="display-sub mt-3">{product.name}</h3>
        <p className="mt-4 text-muted md:text-lg">{product.description}</p>

        {product.features.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1.5 text-sm text-foreground/80">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        )}

        {(product.hasDetailPage || product.externalUrl) && (
          <div className="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-3 text-[0.9375rem] font-medium">
            {product.hasDetailPage && (
              <Link
                href={productHref(product.slug)}
                className="text-foreground underline decoration-line underline-offset-8 transition-colors duration-300 hover:decoration-primary"
              >
                Learn more
                <span className="sr-only"> about {product.name}</span>
              </Link>
            )}
            {product.externalUrl && (
              <a
                href={product.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-foreground underline decoration-line underline-offset-8 transition-colors duration-300 hover:decoration-primary"
              >
                Visit website
                <span className="sr-only">
                  : {product.name} (opens in a new tab)
                </span>
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Screenshot rises out of the bottom edge of the card */}
      <div className="relative mx-auto mt-12 w-[88%] max-w-[980px] overflow-hidden rounded-t-[18px] border border-b-0 border-foreground/10 shadow-[0_-40px_120px_-40px_rgba(244,91,25,0.4)] md:mt-14">
        <Image
          src={screenshot.src}
          alt={screenshot.alt}
          width={screenshot.width}
          height={screenshot.height}
          sizes="(min-width: 1200px) 980px, 88vw"
          className="aspect-[16/9] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.02]"
        />
      </div>
    </article>
  );
}
