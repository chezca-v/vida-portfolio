// Compact JSON snapshot of published content. It is the only knowledge VIDA and
// the fit analyzer get, so unpublished rows never reach a third-party model.
export type AiContext = {
  profile: { name: string; headline: string | null; affiliation: string | null; program: string | null };
  facts: { label: string; value: string; asOf: string }[];
  projects: {
    ref: string;
    slug: string;
    title: string;
    category: string;
    stage: string;
    summary: string | null;
    techStack: string[];
    statusNote: string | null;
    isFork: boolean;
    contributionNote: string | null;
  }[];
  experiences: {
    ref: string;
    track: string;
    organization: string;
    role: string | null;
    highlights: string[];
  }[];
  services: { title: string; description: string | null }[];
  skills: { name: string; category: string }[];
  logs: { ref: string; slug: string; title: string; excerpt: string | null }[];
};

export type Citation = { ref: string; label: string; href: string };

const clip = (text: string | null, max = 280) =>
  text && text.length > max ? `${text.slice(0, max - 1)}…` : text;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type ContextRows = {
  profile: { full_name: string; headline: string | null; affiliation: string | null; program: string | null } | null;
  facts: { label: string; value: string | null; as_of: string | Date | null }[];
  projects: {
    slug: string; title: string; category: string; stage: string;
    summary: string | null; tech_stack: string[]; status_note: string | null;
    is_fork: boolean; contribution_note: string | null;
  }[];
  experiences: {
    track: string; organization: string; role: string | null; highlights: string[];
  }[];
  services: { title: string; description: string | null }[];
  skills: { name: string; category: string }[];
  logs: { slug: string; title: string; excerpt: string | null }[];
};

export function buildAiContext(rows: ContextRows): AiContext {
  return {
    profile: {
      name: rows.profile?.full_name ?? "Franchezca Natividad Z. Banayad",
      headline: rows.profile?.headline ?? null,
      affiliation: rows.profile?.affiliation ?? null,
      program: rows.profile?.program ?? null,
    },
    // Unconfirmed figures are never published, but check again here.
    facts: rows.facts.flatMap((fact) =>
      fact.value && fact.as_of
        ? [{
            label: fact.label,
            value: fact.value,
            asOf: new Date(fact.as_of).toISOString().slice(0, 10),
          }]
        : [],
    ),
    projects: rows.projects.map((p) => ({
      ref: `project:${p.slug}`,
      slug: p.slug,
      title: p.title,
      category: p.category,
      stage: p.stage,
      summary: clip(p.summary),
      techStack: p.tech_stack,
      statusNote: clip(p.status_note),
      isFork: p.is_fork,
      contributionNote: clip(p.contribution_note),
    })),
    experiences: rows.experiences.map((e) => ({
      ref: `experience:${slugify(e.organization)}`,
      track: e.track,
      organization: e.organization,
      role: e.role,
      highlights: e.highlights.slice(0, 3).map((h) => clip(h, 160) ?? ""),
    })),
    services: rows.services.map((s) => ({ title: s.title, description: clip(s.description, 200) })),
    skills: rows.skills,
    logs: rows.logs.map((l) => ({
      ref: `log:${l.slug}`,
      slug: l.slug,
      title: l.title,
      excerpt: clip(l.excerpt, 200),
    })),
  };
}

// Turns model-supplied refs into links. Refs the snapshot does not contain are
// dropped, so a model cannot invent a destination.
export function resolveCitations(refs: string[], context: AiContext): Citation[] {
  const found = new Map<string, Citation>();
  for (const project of context.projects)
    found.set(project.ref, { ref: project.ref, label: project.title, href: `/case-study/${project.slug}` });
  for (const log of context.logs)
    found.set(log.ref, { ref: log.ref, label: log.title, href: `/logs/${log.slug}` });
  for (const exp of context.experiences)
    found.set(exp.ref, { ref: exp.ref, label: exp.organization, href: "/#journey" });

  const seen = new Set<string>();
  return refs.flatMap((ref) => {
    const citation = found.get(ref);
    if (!citation || seen.has(ref)) return [];
    seen.add(ref);
    return [citation];
  });
}
