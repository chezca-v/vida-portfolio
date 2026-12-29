import "server-only";
import {
  buildAiContext,
  type AiContext,
  type ContextRows,
} from "@/lib/ai/context";
import { visitorQuery } from "./client";

const TTL_MS = 60 * 60 * 1000;
let cached: { value: AiContext; expiresAt: number } | null = null;

// Cached for an hour. The settings screen calls invalidateAiContext() after an
// edit so changes show up sooner.
export function invalidateAiContext() {
  cached = null;
}

export async function getAiContext(): Promise<AiContext> {
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  // Visitor role: RLS already limits every table to published rows.
  const [profile, facts, projects, experiences, services, skills, logs] =
    await Promise.all([
      visitorQuery<NonNullable<ContextRows["profile"]>>(
        "select full_name, headline, affiliation, program from profile limit 1",
      ),
      visitorQuery<ContextRows["facts"][number]>(
        "select label, value, as_of from portfolio_facts order by sort_order",
      ),
      visitorQuery<ContextRows["projects"][number]>(
        "select slug, title, category, stage, summary, tech_stack, status_note, is_fork, contribution_note from projects order by sort_order",
      ),
      visitorQuery<ContextRows["experiences"][number]>(
        "select track, organization, role, highlights from experiences order by sort_order",
      ),
      visitorQuery<ContextRows["services"][number]>(
        "select title, description from services order by sort_order",
      ),
      visitorQuery<ContextRows["skills"][number]>(
        "select name, category from skills order by sort_order",
      ),
      visitorQuery<ContextRows["logs"][number]>(
        "select slug, title, excerpt from build_logs order by published_on desc nulls last limit 20",
      ),
    ]);

  const value = buildAiContext({
    profile: profile.rows[0] ?? null,
    facts: facts.rows,
    projects: projects.rows,
    experiences: experiences.rows,
    services: services.rows,
    skills: skills.rows,
    logs: logs.rows,
  });
  cached = { value, expiresAt: Date.now() + TTL_MS };
  return value;
}
