import { z } from "zod";

export const vidaRequestSchema = z.object({
  message: z.string().trim().min(1).max(1000),
});

// What the model must return. Citations are refs from the context snapshot and
// are checked against it before they reach the visitor.
export const vidaModelOutputSchema = z.object({
  answer: z.string().trim().min(1).max(1500),
  citations: z
    .array(z.object({ ref: z.string().min(1).max(120) }))
    .max(5)
    .default([]),
});
export type VidaModelOutput = z.infer<typeof vidaModelOutputSchema>;
