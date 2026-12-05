import type { MetadataRoute } from "next";
import { absoluteUrl, SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // /diario/ is private to each browser and carries noindex; it is not
    // disallowed here, since a blocked page never shows crawlers that noindex.
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE.url,
  };
}
