import "server-only";
import { adminQuery } from "./client";
import {
  generateVouchToken,
  hashVouchToken,
} from "@/lib/security/vouchToken";
import type { FitAnalysis, Intent } from "@/lib/validators/contact";
import type { VouchSubmission } from "@/lib/validators/vouch";

export async function insertLead(lead: {
  source: "contact" | "fit_analyzer";
  intent: Intent;
  name: string;
  email: string;
  message: string;
  analysis?: FitAnalysis;
}): Promise<string> {
  const { rows } = await adminQuery<{ id: string }>(
    `insert into leads (source, intent, name, email, message, analysis)
     values ($1, $2, $3, $4, $5, $6) returning id`,
    [
      lead.source,
      lead.intent,
      lead.name,
      lead.email,
      lead.message,
      lead.analysis ? JSON.stringify(lead.analysis) : null,
    ],
  );
  return rows[0].id;
}

// Returns false when this booking was already stored, so a retried webhook
// does not notify twice.
export async function insertBookingLead(booking: {
  externalRef: string;
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  const { rowCount } = await adminQuery(
    `insert into leads (source, name, email, message, external_ref)
     values ('booking', $1, $2, $3, $4)
     on conflict (external_ref) do nothing`,
    [
      booking.name.slice(0, 120),
      booking.email,
      booking.message.slice(0, 5000),
      booking.externalRef,
    ],
  );
  return rowCount === 1;
}

export async function isVouchLinkUsable(token: string): Promise<boolean> {
  const { rowCount } = await adminQuery(
    "select 1 from vouch_tokens where token_hash = $1 and redeemed_at is null and expires_at > now()",
    [hashVouchToken(token)],
  );
  return rowCount === 1;
}

// Atomic: marks the link used and stores the unapproved testimonial together.
// Returns null when the link is unknown, expired or already used.
export async function redeemVouch(
  submission: VouchSubmission,
): Promise<string | null> {
  const { rows } = await adminQuery<{ id: string | null }>(
    "select public.redeem_vouch_token($1, $2, $3, $4, $5) as id",
    [
      hashVouchToken(submission.token),
      submission.authorName,
      submission.quote,
      submission.authorRole ?? null,
      submission.relationship,
    ],
  );
  return rows[0]?.id ?? null;
}

// For the console's vouch-link screen. The caller must have checked the owner.
export async function createVouchLink(
  recipientLabel: string,
  validDays = 14,
): Promise<{ token: string }> {
  const { token, hash } = generateVouchToken();
  await adminQuery(
    "insert into vouch_tokens (token_hash, recipient_label, expires_at) values ($1, $2, now() + make_interval(days => $3))",
    [hash, recipientLabel, validDays],
  );
  return { token };
}

// Unknown or unpublished slugs are ignored: counters never reveal what exists.
export async function incrementMetric(
  metric: string,
  projectSlug?: string,
): Promise<boolean> {
  if (!projectSlug) {
    await adminQuery("select public.increment_project_metric($1, null)", [
      metric,
    ]);
    return true;
  }
  const { rowCount } = await adminQuery(
    `select public.increment_project_metric($1, p.id)
     from projects p where p.slug = $2 and p.is_published`,
    [metric, projectSlug],
  );
  return rowCount === 1;
}

export async function logPrompt(entry: {
  redactedPrompt: string;
  provider: string;
  latencyMs: number;
}) {
  await adminQuery(
    "insert into vida_prompt_logs (redacted_prompt, provider, latency_ms) values ($1, $2, $3)",
    [entry.redactedPrompt, entry.provider, entry.latencyMs],
  );
}

export async function telegramAlertsEnabled(): Promise<boolean> {
  const { rows } = await adminQuery<{ enabled: boolean }>(
    "select telegram_alerts_enabled as enabled from site_config limit 1",
  );
  return rows[0]?.enabled ?? false;
}
