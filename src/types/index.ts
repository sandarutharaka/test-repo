export type ServiceIconName =
  | "globe"
  | "shopping-bag"
  | "blocks"
  | "pen-tool"
  | "app-window"
  | "wrench";

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: ServiceIconName;
  /** Longer explanation for the services page. */
  details: string;
  /** What the service typically covers. Proposals: confirm before launch. */
  includes: string[];
  /** Optional illustration shown at the top of the card. */
  image?: ContentImage;
}

export interface ContentImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  /** Used for the future detail route: /portfolio/[slug] */
  slug: string;
  name: string;
  category: string;
  description: string;
  image: ContentImage;
  stack?: string[];
  liveUrl?: string;
  /** Placeholder entry, not real client work. Shows a "Sample" label. */
  sample?: boolean;
  /** Our own design concept, not commissioned work. Shows a "Concept" label. */
  concept?: boolean;
  /** Set to true once /portfolio/[slug] exists for this project. */
  hasDetailPage?: boolean;
}

export interface Product {
  /** Used for the future detail route: /products/[slug] */
  slug: string;
  name: string;
  description: string;
  screenshot: ContentImage;
  features: string[];
  availability: string;
  /** Set to true once /products/[slug] exists for this product. */
  hasDetailPage?: boolean;
  externalUrl?: string;
  /** Placeholder entry, not a real product. Shows a "Sample" label. */
  sample?: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  description: string;
  features: string[];
  cta: { label: string; href: string };
  tone: "ivory" | "dark" | "espresso";
}

export interface Founder {
  name: string;
  role: string;
  /** null renders a neutral placeholder until a photograph is supplied. */
  image: (ContentImage & { objectPosition: string }) | null;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export type ReasonIconName =
  | "wallet"
  | "sliders"
  | "cpu"
  | "messages"
  | "life-buoy";

export interface Reason {
  title: string;
  description: string;
  icon: ReasonIconName;
}
