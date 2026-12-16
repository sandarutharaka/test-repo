export interface NavLink {
  label: string;
  href: string;
}

export const mainNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Products", href: "/products" },
  { label: "Pricing", href: "/pricing" },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Our Products", href: "/products" },
    ],
  },
  {
    heading: "Services",
    links: [
      { label: "Website Development", href: "/services" },
      { label: "E-commerce Development", href: "/services" },
      { label: "Custom Software", href: "/services" },
      { label: "UI/UX Design", href: "/services" },
      { label: "Web Applications", href: "/services" },
    ],
  },
  {
    heading: "Quick Links",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Contact Us", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms and Conditions", href: "/terms" },
    ],
  },
];

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
