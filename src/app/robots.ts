import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

// Private routes are hidden with noindex metadata, not listed here, so this
// file never names them.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${env.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
