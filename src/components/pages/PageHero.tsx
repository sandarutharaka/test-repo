import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";

interface PageHeroProps {
  title: ReactNode;
  lead: ReactNode;
  /** Buttons shown under the lead. */
  children?: ReactNode;
}

/** Opening panel for inner pages. Stays dark in both themes, like the home hero. */
export function PageHero({ title, lead, children }: PageHeroProps) {
  return (
    <section aria-labelledby="page-title" className="px-3 pt-3 md:px-5 md:pt-5">
      <div className="scope-dark relative isolate overflow-hidden rounded-[28px] border border-line/70 bg-deep md:rounded-[34px]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_95%_at_88%_0%,rgba(244,91,25,0.36),rgba(164,59,13,0.15)_40%,transparent_72%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-[18%] bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-amber/50 to-transparent"
        />

        <Reveal className="shell pb-16 pt-36 md:pb-24 md:pt-48">
          <h1
            id="page-title"
            data-reveal
            className="max-w-[16ch] font-display text-[clamp(2.6rem,6.4vw,5.75rem)] font-medium leading-[1] tracking-[-0.05em]"
          >
            {title}
          </h1>
          <p data-reveal className="lead mt-7 max-w-[40rem] md:mt-9">
            {lead}
          </p>
          {children && (
            <div
              data-reveal
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              {children}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
