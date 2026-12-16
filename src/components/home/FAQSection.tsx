import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";
import { faqs } from "@/data/faq";

export function FAQSection() {
  return (
    <section aria-labelledby="faq-title" className="section pt-0!">
      <div className="shell grid gap-y-10 lg:grid-cols-12 lg:gap-x-10">
        <Reveal className="lg:col-span-4">
          <h2
            id="faq-title"
            className="display-section lg:sticky lg:top-32 lg:text-[clamp(2.5rem,3.9vw,3.5rem)]"
          >
            Frequently Asked Questions
          </h2>
        </Reveal>
        <Reveal className="lg:col-span-7 lg:col-start-6">
          <Accordion items={faqs} />
        </Reveal>
      </div>
    </section>
  );
}
