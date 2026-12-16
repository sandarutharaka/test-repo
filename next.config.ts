import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();

/**
 * Content Security Policy: the browser only loads scripts, styles, images and
 * connections from the places listed here. Pages stay static, so inline
 * scripts are allowed by keyword rather than by a per-request nonce.
 * 'unsafe-eval' is needed by the development tools only.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Images: this site, plus our own Cloudinary account once it is set up.
  `img-src 'self' blob: data:${cloudName ? ` https://res.cloudinary.com/${cloudName}/` : ""}`,
  "media-src 'self'",
  "font-src 'self'",
  // The dashboard uploads images straight to Cloudinary.
  `connect-src 'self' https://api.cloudinary.com${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Browsers ignore this on plain http, so it is safe to send on localhost.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    // Only our own Cloudinary account may be used as an image source.
    remotePatterns: cloudName
      ? [
          {
            protocol: "https",
            hostname: "res.cloudinary.com",
            port: "",
            pathname: `/${cloudName}/image/upload/**`,
            search: "",
          },
        ]
      : [],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        // The dashboard and the API are never indexed or stored by caches.
        source: "/(admin|api)/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
