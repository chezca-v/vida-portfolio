import { z } from "zod";
import { botFields, slugSchema } from "./common.ts";

export const intents = ["hire", "build", "collaborate", "consult"] as const;
export const intentSchema = z.enum(intents);
export type Intent = z.infer<typeof intentSchema>;

export const fitAnalysisSchema = z.object({
  summary: z.string().trim().min(1).max(600),
  fitLevel: z.enum(["strong", "partial", "stretch"]),
  matchedSkills: z.array(z.string().trim().min(1).max(60)).max(12),
  projectSlugs: z.array(slugSchema).max(5),
  roadmap: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        detail: z.string().trim().min(1).max(400),
      }),
    )
    .length(3),
});
export type FitAnalysis = z.infer<typeof fitAnalysisSchema>;

export const analyzeFitRequestSchema = z.object({
  intent: intentSchema,
  brief: z.string().trim().min(20).max(4000),
  ...botFields,
});

export const contactRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  intent: intentSchema,
  message: z.string().trim().min(10).max(5000),
  // Present when the visitor sends the brief after running the fit analyzer.
  analysis: fitAnalysisSchema.optional(),
  ...botFields,
});
export type ContactRequest = z.infer<typeof contactRequestSchema>;
