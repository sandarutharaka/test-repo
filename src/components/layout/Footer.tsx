import Link from "next/link";
import { company, socialLabels } from "@/lib/company";
import { footerNav } from "@/lib/navigation";
import { Wordmark } from "@/components/ui/Wordmark";

/** Cached so the year can be read without making every page dynamic. */
async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

const linkClass =
  "text-[0.9375rem] text-muted transition-colors duration-300 hover:text-foreground";
const headingClass = "font-sans text-sm font-medium text-foreground";

export function Footer() {
  const { email, phone, whatsapp } = company.contact;

  const socials = (
    Object.keys(company.social) as Array<keyof typeof company.social>
  )
    .map((key) => ({ label: socialLabels[key], href: company.social[key] }))
    .filter((item) => item.href);

  return (
    <footer className="mt-auto border-t border-line bg-deep">
      <div className="shell pb-10 pt-16 md:pt-20">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-4">
            <Link href="/" aria-label="Nexium44 home" className="rounded-md">
              <Wordmark className="text-[1.75rem]" />
            </Link>
            <p className="mt-4 max-w-[30ch] text-muted">{company.tagline}</p>
          </div>

          {footerNav.map((group) => (
            <nav
              key={group.heading}
              aria-label={group.heading}
              className="lg:col-span-2"
            >
              <h2 className={headingClass}>{group.heading}</h2>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="lg:col-span-2">
            <h2 className={headingClass}>Get in Touch</h2>
            <ul className="mt-4 space-y-2.5">
              {email && (
                <li>
                  <a href={`mailto:${email}`} className={linkClass}>
                    {email}
                  </a>
                </li>
              )}
              {phone && (
                <li>
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    className={linkClass}
                  >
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
              <li className="text-[0.9375rem] text-muted">
                {company.location}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-7 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <CopyrightYear /> {company.name}. All rights reserved.
          </p>
          {socials.length > 0 && (
            <ul aria-label="Social media" className="flex flex-wrap gap-x-6 gap-y-2">
              {socials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors duration-300 hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
