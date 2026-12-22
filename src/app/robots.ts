import type { MetadataRoute } from "next";
import { indexable } from "@/lib/env";
import { absolute } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return indexable
    ? {
        rules: {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/api", "/newsletter"],
        },
        sitemap: absolute("/sitemap.xml"),
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
