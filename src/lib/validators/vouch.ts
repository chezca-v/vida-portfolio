import { z } from "zod";

// 32 random bytes as base64url, see security/vouchToken.ts.
export const vouchTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export const vouchSubmissionSchema = z.object({
  token: vouchTokenSchema,
  authorName: z.string().trim().min(1).max(120),
  authorRole: z.string().trim().min(1).max(160).optional(),
  relationship: z.string().trim().min(1).max(160),
  quote: z.string().trim().min(20).max(2000),
});
export type VouchSubmission = z.infer<typeof vouchSubmissionSchema>;
