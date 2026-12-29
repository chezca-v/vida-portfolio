import { z } from "zod";

export const slugSchema = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

// Bot protection fields shared by every public form. The honeypot must stay
// empty: real visitors never see it.
export const botFields = {
  website: z.string().max(200).optional(),
  turnstileToken: z.string().min(1).max(2048).optional(),
};
