/**
 * Central company configuration.
 *
 * Leave a value as an empty string until the real one is confirmed.
 * The footer only renders contact details and social links that are filled in.
 */
interface Company {
  name: string;
  tagline: string;
  location: string;
  siteUrl: string;
  contact: { email: string; phone: string; whatsapp: string };
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
    github: string;
  };
}

export const company: Company = {
  name: "Nexium44",
  tagline:
    "Building modern websites and software solutions for growing businesses.",
  location: "Sri Lanka",

  /** Production URL, e.g. https://example.com. Set NEXT_PUBLIC_SITE_URL once the domain is known. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "",

  contact: {
    email: "",
    /** Display format, e.g. "+94 77 123 4567" */
    phone: "",
    /** Digits only with country code, e.g. "94771234567" */
    whatsapp: "",
  },

  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
    github: "",
  },
};

export const socialLabels: Record<keyof Company["social"], string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  github: "GitHub",
};
