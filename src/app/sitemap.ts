import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

// Static public pages only. Never add /vida-console, /vouch or /for here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: env.NEXT_PUBLIC_SITE_URL, changeFrequency: "monthly" }];
}
