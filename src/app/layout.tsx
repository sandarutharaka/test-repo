import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { company } from "@/lib/company";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const title = "Nexium44 | Website & Software Development Company in Sri Lanka";
const description =
  "Nexium44 develops modern websites, e-commerce platforms and custom software solutions for businesses in Sri Lanka. Basic websites starting from Rs. 12,000.";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL once the production domain is known.
  ...(company.siteUrl ? { metadataBase: new URL(company.siteUrl) } : {}),
  title: {
    default: title,
    template: "%s | Nexium44",
  },
  description,
  applicationName: company.name,
  keywords: [
    "Website development Sri Lanka",
    "Software development Sri Lanka",
    "Web design Sri Lanka",
    "Custom software development",
    "Affordable website development",
    "E-commerce development",
    "UI/UX design",
    "Nexium44",
  ],
  openGraph: {
    type: "website",
    siteName: company.name,
    locale: "en_LK",
    title,
    description,
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export const viewport: Viewport = {
  themeColor: "#100906",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${manrope.variable} antialiased`}
    >
      <head>
        {/* Applies a saved theme before first paint, so there is no flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ivory focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-ink"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
