import type { Metadata } from "next";
import { ContactSection } from "@/components/home/ContactSection";
import { FAQSection } from "@/components/home/FAQSection";
import { PricingPlans } from "@/components/home/PricingSection";
import { PageHero } from "@/components/pages/PageHero";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Nexium44 pricing: basic websites from Rs. 12,000. Custom websites and custom software are quoted for your requirements.",
};

/** General factors only. No figures here: real quotes are given per project. */
const quoteFactors = [
  {
    title: "Size of the project",
    description:
      "The number of pages or screens, and how much each one has to do.",
  },
  {
    title: "Features",
    description:
      "Online payments, bookings, user accounts, dashboards and other functions each add development work.",
  },
  {
    title: "Integrations",
    description:
      "Connecting your website or system to payment gateways, other software or existing data.",
  },
  {
    title: "Design and content",
    description:
      "Whether your branding, text and photographs are ready, or need to be prepared as part of the project.",
  },
];

const extras = [
  {
    title: "Domain and hosting",
    description:
      "We can assist you with domain registration and hosting setup. Any associated costs are discussed before development.",
  },
  {
    title: "Support after launch",
    description:
      "Maintenance and technical support options are available, based on what your project needs.",
  },
];

export default function PricingPage() {
  return (
    <main id="main" className="flex-1">
      <PageHero
        title="Clear pricing, agreed before we start."
        lead="Basic websites start at Rs. 12,000. Larger websites and custom software are quoted for your requirements, and development begins only after you approve the price and the scope."
      >
        <Button href="/contact">Get a Quote</Button>
      </PageHero>

      <section aria-labelledby="plans-title" className="section">
        <div className="shell">
          <Reveal className="max-w-[44rem]">
            <h2 id="plans-title" data-reveal className="display-section">
              Three ways to work with us.
            </h2>
            <p data-reveal className="lead mt-5">
              Choose the package closest to what you need. We&rsquo;ll confirm
              the details with you before any work begins.
            </p>
          </Reveal>
          <PricingPlans className="mt-12 md:mt-16" />
        </div>
      </section>

      <section
        aria-labelledby="quote-title"
        className="section border-y border-line/70 bg-deep"
      >
        <div className="shell grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
          <Reveal className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <h2 id="quote-title" data-reveal className="display-section">
                What shapes a quote.
              </h2>
              <p data-reveal className="lead mt-6 max-w-[30rem]">
                Every custom project is different, so we price it after
                understanding what you need. These are the things that make
                the most difference.
              </p>
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal stagger={0.07}>
              <ul className="border-t border-line">
                {quoteFactors.map((factor) => (
                  <li
                    key={factor.title}
                    data-reveal
                    className="border-b border-line py-7 md:py-8"
                  >
                    <h3 className="card-title">{factor.title}</h3>
                    <p className="mt-2 max-w-[46ch] text-muted">
                      {factor.description}
                    </p>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="mt-10 grid gap-5 sm:grid-cols-2">
              {extras.map((extra) => (
                <div
                  key={extra.title}
                  data-reveal
                  className="rounded-[22px] border border-line bg-[image:var(--gradient-card)] p-6 md:p-7"
                >
                  <h3 className="font-display text-lg font-medium tracking-[-0.02em]">
                    {extra.title}
                  </h3>
                  <p className="mt-2 text-[0.9375rem] text-muted">
                    {extra.description}
                  </p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <div className="pt-[clamp(5rem,10vw,9rem)]">
        <FAQSection />
      </div>
      <ContactSection />
    </main>
  );
}
