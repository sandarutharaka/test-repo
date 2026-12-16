import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { pricingNote, pricingPlans } from "@/data/pricing";
import { cn } from "@/lib/cn";
import type { PricingPlan } from "@/types";

const tones: Record<
  PricingPlan["tone"],
  {
    card: string;
    muted: string;
    rule: string;
    check: string;
    button: "primary" | "outline" | "contrast";
  }
> = {
  ivory: {
    card: "bg-contrast text-contrast-fg hover:shadow-[0_40px_90px_-50px_rgba(244,91,25,0.5)]",
    muted: "text-contrast-fg/70",
    rule: "border-contrast-fg/12",
    check: "bg-contrast-fg text-contrast",
    button: "primary",
  },
  dark: {
    card: "border border-line bg-[image:var(--gradient-card)] text-foreground hover:border-muted/50",
    muted: "text-muted",
    rule: "border-line",
    check: "bg-foreground/10 text-accent-soft",
    button: "outline",
  },
  espresso: {
    card: "border border-primary-dark/50 bg-surface text-foreground hover:border-primary/70",
    muted: "text-muted",
    rule: "border-line",
    check: "bg-foreground/10 text-accent-soft",
    button: "contrast",
  },
};

function PricingCard({ plan }: { plan: PricingPlan }) {
  const tone = tones[plan.tone];

  return (
    <article
      data-reveal
      aria-labelledby={`plan-${plan.id}`}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[28px] p-8 transition duration-500 ease-out hover:-translate-y-1.5 md:p-9",
        tone.card,
      )}
    >
      {plan.tone === "espresso" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_100%_0%,rgba(244,91,25,0.3),rgba(164,59,13,0.12)_42%,transparent_72%)]"
        />
      )}

      <div className="relative flex flex-1 flex-col">
        <h3 id={`plan-${plan.id}`} className="font-sans text-base font-medium">
          {plan.name}
        </h3>
        <p className="mt-6 font-display text-[clamp(2.5rem,3.6vw,3.25rem)] font-medium leading-none tracking-[-0.045em]">
          {plan.price}
        </p>
        <p className={cn("mt-5 min-h-[4.5em]", tone.muted)}>
          {plan.description}
        </p>

        <ul className={cn("mt-7 space-y-3.5 border-t pt-7", tone.rule)}>
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3">
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                  tone.check,
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className="text-[0.9375rem] leading-snug">{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-10">
          <Button href={plan.cta.href} variant={tone.button} className="w-full">
            {plan.cta.label}
          </Button>
        </div>
      </div>
    </article>
  );
}

/** Plan cards and the scope note. Shared by the home section and /pricing. */
export function PricingPlans({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Reveal className="grid gap-5 lg:grid-cols-3">
        {pricingPlans.map((plan) => (
          <PricingCard key={plan.id} plan={plan} />
        ))}
      </Reveal>
      <p className="mt-8 text-sm text-muted">{pricingNote}</p>
    </div>
  );
}

export function PricingSection() {
  return (
    <section aria-labelledby="pricing-title" className="section">
      <div className="shell">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h2
            id="pricing-title"
            data-reveal
            className="display-section lg:col-span-7"
          >
            Great Websites.
            <br />
            Fair Pricing.
          </h2>
          <p data-reveal className="lead lg:col-span-4 lg:col-start-9 lg:pb-2">
            Whether you&rsquo;re starting your online journey or building a
            complete digital platform, we have a solution that fits your
            business needs.
          </p>
        </Reveal>

        <PricingPlans className="mt-12 md:mt-16" />
      </div>
    </section>
  );
}
