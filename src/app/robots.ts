import type { MetadataRoute } from "next";

/** Search engines may read the public pages, never the dashboard or the API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
  };
}
