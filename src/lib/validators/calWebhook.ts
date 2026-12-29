import { z } from "zod";

// Only the fields we use. Cal.com adds more, so unknown keys are allowed.
export const calWebhookSchema = z.looseObject({
  triggerEvent: z.string(),
  payload: z
    .looseObject({
      uid: z.string().min(1).max(200),
      title: z.string().max(300).optional(),
      startTime: z.string().max(60).optional(),
      attendees: z
        .array(
          z.looseObject({
            name: z.string().max(300),
            email: z.email().max(254),
          }),
        )
        .min(1),
    })
    .optional(),
});
export type CalWebhook = z.infer<typeof calWebhookSchema>;
