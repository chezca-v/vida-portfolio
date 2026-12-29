import "server-only";
import { z } from "zod";

const optionalSecret = z.string().min(1).optional();

// Integration keys stay optional until the wave that uses them. Make a key
// required in the same change that adds its first use.
const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.url().optional(),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),

  // DATABASE_URL is left out on purpose: it belongs to migrations, not the app.
  DATABASE_VISITOR_URL: z.url().optional(),
  DATABASE_ADMIN_URL: z.url().optional(),
  NEON_AUTH_BASE_URL: z.url().optional(),
  NEON_AUTH_COOKIE_SECRET: z.string().min(32).optional(),
  OWNER_USER_ID: z.uuid().optional(),
  AWS_ENDPOINT_URL_S3: z.url().optional(),
  AWS_REGION: optionalSecret,
  AWS_ACCESS_KEY_ID: optionalSecret,
  AWS_SECRET_ACCESS_KEY: optionalSecret,
  GEMINI_API_KEY: optionalSecret,
  GROQ_API_KEY: optionalSecret,
  OPENROUTER_API_KEY: optionalSecret,
  TELEGRAM_BOT_TOKEN: optionalSecret,
  TELEGRAM_CHAT_ID: optionalSecret,
  // Forum topic ids (message_thread_id). A missing id posts to General.
  TELEGRAM_TOPIC_LEADS: z.coerce.number().int().positive().optional(),
  TELEGRAM_TOPIC_BOOKINGS: z.coerce.number().int().positive().optional(),
  TELEGRAM_TOPIC_PROPOSAL_VIEWS: z.coerce.number().int().positive().optional(),
  TELEGRAM_TOPIC_ERRORS: z.coerce.number().int().positive().optional(),
  TELEGRAM_TOPIC_INBOX: z.coerce.number().int().positive().optional(),
  TELEGRAM_WEBHOOK_SECRET: optionalSecret,
  GITHUB_TOKEN: optionalSecret,
  TURNSTILE_SECRET_KEY: optionalSecret,
  CAL_WEBHOOK_SECRET: optionalSecret,
});

// Unfilled lines in .env.local arrive as empty strings, so treat them as unset.
const definedValues = Object.fromEntries(
  Object.entries(process.env).filter(([, value]) => value !== ""),
);

const result = envSchema.safeParse(definedValues);

if (!result.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(result.error)}`,
  );
}

export const env = result.data;
