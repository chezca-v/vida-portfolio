import { z } from "zod";
import { slugSchema } from "./common.ts";

// Only these counters can be written from the browser.
export const publicMetrics = [
  "project_view",
  "architecture_open",
  "cv_download",
  "cta_click",
  "booking_click",
] as const;

export const metricRequestSchema = z.object({
  metric: z.enum(publicMetrics),
  projectSlug: slugSchema.optional(),
});
