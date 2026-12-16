import type { PricingPlan } from "@/types";

/**
 * Package features are proposals. Confirm the exact inclusions before launch.
 */
export const pricingPlans: PricingPlan[] = [
  {
    id: "basic-website",
    name: "Basic Website",
    price: "Rs. 12,000",
    description:
      "Perfect for individuals, startups and small businesses looking to establish their online presence.",
    features: [
      "Landing page or personal portfolio",
      "Modern website design",
      "Mobile-responsive layout",
      "Contact integration",
      "Basic SEO setup",
    ],
    cta: { label: "Get Started", href: "/contact?service=basic-website" },
    tone: "ivory",
  },
  {
    id: "custom-website",
    name: "Custom Website",
    price: "Contact Us",
    description:
      "A professionally developed website tailored to your brand and business requirements.",
    features: [
      "Multi-page business websites",
      "E-commerce websites",
      "Custom features",
      "Content management",
      "Third-party integrations",
    ],
    cta: { label: "Get a Quote", href: "/contact?service=custom-website" },
    tone: "dark",
  },
  {
    id: "custom-software",
    name: "Custom Software",
    price: "Contact Us",
    description:
      "Powerful software solutions designed around your business operations.",
    features: [
      "Business management systems",
      "Custom web applications",
      "Admin dashboards",
      "Workflow automation",
      "Database and API integrations",
    ],
    cta: {
      label: "Discuss Your Project",
      href: "/contact?service=custom-software",
    },
    tone: "espresso",
  },
];

export const pricingNote =
  "Final pricing and project scope are confirmed before development begins.";
