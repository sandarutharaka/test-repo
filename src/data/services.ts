import type { ContentImage, Service } from "@/types";

/**
 * Card illustrations in /public/images/services: AI-generated device mockups,
 * decorative only (the card title carries the meaning, so alt is empty).
 */
const illustration = (name: string): ContentImage => ({
  src: `/images/services/${name}-mockup.webp`,
  alt: "",
  width: 1536,
  height: 1024,
});

/**
 * details and includes are drafted copy. Confirm the exact inclusions of each
 * service before launch.
 */
export const services: Service[] = [
  {
    id: "website-development",
    title: "Website Development",
    description:
      "Modern, responsive and high-performing websites designed to represent your brand and connect with your customers.",
    icon: "globe",
    details:
      "Your website is often the first place people meet your business. We design and build it around your brand and your customers, so it loads quickly, reads well on every screen and is easy to find on search engines.",
    includes: [
      "Business and company websites",
      "Landing pages and personal portfolios",
      "Mobile-responsive layouts",
      "Contact forms and enquiry options",
      "Basic SEO setup",
    ],
    image: illustration("website"),
  },
  {
    id: "ecommerce-development",
    title: "E-commerce Development",
    description:
      "User-friendly online stores that make selling products and managing your business easier.",
    icon: "shopping-bag",
    details:
      "We build online stores that are simple for customers to buy from and simple for you to run, from the product pages through to checkout and order handling.",
    includes: [
      "Product catalogue and categories",
      "Shopping cart and checkout",
      "Payment gateway integration",
      "Order and stock management",
      "Mobile-friendly storefront",
    ],
    image: illustration("ecommerce"),
  },
  {
    id: "custom-software-development",
    title: "Custom Software Development",
    description:
      "Tailor-made software solutions that simplify business operations, automate tasks and improve productivity.",
    icon: "blocks",
    details:
      "When off-the-shelf tools do not match the way your business works, we build software that does. We start from your daily operations and design the system around them.",
    includes: [
      "Business management systems",
      "Admin dashboards and reports",
      "Workflow automation",
      "Database design",
      "API and third-party integrations",
    ],
    image: illustration("software"),
  },
  {
    id: "ui-ux-design",
    title: "UI/UX Design",
    description:
      "Beautiful, intuitive and user-focused interfaces that make digital experiences enjoyable and effortless.",
    icon: "pen-tool",
    details:
      "Good design makes a product easy to understand and pleasant to use. We plan the structure, design each screen and refine the details before development begins.",
    includes: [
      "Website and app interface design",
      "Wireframes and page layouts",
      "Interactive prototypes",
      "Consistent colours, type and components",
      "Redesign of existing interfaces",
    ],
    image: illustration("uiux"),
  },
  {
    id: "web-application-development",
    title: "Web Application Development",
    description:
      "Scalable web applications designed around your business requirements and everyday workflows.",
    icon: "app-window",
    details:
      "Web applications run in the browser, so your team and your customers can use them from anywhere without installing anything. We build them around your requirements and the way your people work.",
    includes: [
      "Customer and staff portals",
      "Booking and management tools",
      "User accounts and roles",
      "Dashboards and data views",
      "Integrations with other services",
    ],
    image: illustration("webapp"),
  },
  {
    id: "website-maintenance",
    title: "Website Maintenance",
    description:
      "Keep your website secure, updated and running smoothly with ongoing technical support.",
    icon: "wrench",
    details:
      "A website needs care after it goes live. We keep yours updated, backed up and working properly, and we are there when something needs to change.",
    includes: [
      "Software and security updates",
      "Regular backups",
      "Bug fixes",
      "Content updates",
      "Performance checks",
    ],
    image: illustration("maintenance"),
  },
];
