import {
  Cpu,
  LifeBuoy,
  MessagesSquare,
  SlidersHorizontal,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { reasons } from "@/data/reasons";
import type { ReasonIconName } from "@/types";

const icons: Record<ReasonIconName, LucideIcon> = {
  wallet: Wallet,
  sliders: SlidersHorizontal,
  cpu: Cpu,
  messages: MessagesSquare,
  "life-buoy": LifeBuoy,
};

export function WhyChooseUs() {
  return (
    <section
      aria-labelledby="why-title"
      className="section relative overflow-hidden border-t border-line/70"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_0%_30%,rgba(164,59,13,0.18),rgba(74,30,12,0.08)_42%,transparent_72%)]"
      />
      <div className="shell relative grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
        <Reveal className="lg:col-span-5">
          <h2
            id="why-title"
            data-reveal
            className="display-section lg:sticky lg:top-32"
          >
            Built Around Your Business.
          </h2>
        </Reveal>

        <Reveal stagger={0.07} className="lg:col-span-6 lg:col-start-7">
          <ul className="border-t border-line">
            {reasons.map((reason) => {
              const Icon = icons[reason.icon];
              return (
                <li
                  key={reason.title}
                  data-reveal
                  className="group grid grid-cols-[auto_1fr] gap-x-5 border-b border-line py-7 md:gap-x-7 md:py-9"
                >
                  <Icon
                    aria-hidden
                    className="mt-1 size-6 text-accent-soft transition-colors duration-500 group-hover:text-accent md:size-7"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h3 className="card-title">{reason.title}</h3>
                    <p className="mt-2 max-w-[46ch] text-muted">
                      {reason.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
