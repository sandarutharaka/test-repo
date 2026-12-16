import type { Metadata } from "next";
import { ContactForm } from "@/components/pages/ContactForm";
import { PageHero } from "@/components/pages/PageHero";
import { services } from "@/data/services";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Tell Nexium44 about your website or software project and get a reply by email.",
};

const steps = [
  "You send us a few lines about what you need.",
  "We reply by email, usually within one working day.",
  "We agree on the scope and give you a clear price.",
];

export default function ContactPage() {
  const { email, phone, whatsapp } = company.contact;
  const linkClass =
    "font-medium underline decoration-line underline-offset-4 transition-colors duration-200 hover:decoration-primary";

  return (
    <main id="main" className="flex-1">
      <PageHero
        title="Tell us about your project."
        lead="A website, an online store or a custom system: send a few lines and we will reply by email."
      />

      <section aria-label="Contact form" className="section">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="relative lg:col-span-7">
            <ContactForm services={services.map((service) => service.title)} />
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
              What happens next
            </h2>
            <ol className="mt-5 space-y-4">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-4 text-muted">
                  <span className="font-display text-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            {(email || phone || whatsapp) && (
              <div className="mt-10 border-t border-line pt-8">
                <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
                  Or reach us directly
                </h2>
                <ul className="mt-4 space-y-2">
                  {email && (
                    <li>
                      <a href={`mailto:${email}`} className={linkClass}>
                        {email}
                      </a>
                    </li>
                  )}
                  {phone && (
                    <li>
                      <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                        {phone}
                      </a>
                    </li>
                  )}
                  {whatsapp && (
                    <li>
                      <a
                        href={`https://wa.me/${whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                      >
                        WhatsApp
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
