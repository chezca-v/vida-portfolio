import type { AiContext, Citation } from "./context.ts";
import { resolveCitations } from "./context.ts";
import type { FitAnalysis } from "../validators/contact.ts";

const STOP_WORDS = new Set(["the","and","for","with","that","this","you","are","was","can","how","what","does","about","have","has","your","her","she","who","any","from","into","need","want","looking"]);

function tokens(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9+#.]{3,}/g) ?? []).filter((t) => !STOP_WORDS.has(t));
}

function rank<T>(items: T[], haystack: (item: T) => string, words: string[]): T[] {
  return items
    .map((item) => {
      const text = haystack(item).toLowerCase();
      return { item, score: words.filter((w) => text.includes(w)).length };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

// Deterministic answer used when every AI provider is unavailable.
export function offlineVidaAnswer(
  question: string,
  context: AiContext,
): { answer: string; citations: Citation[] } {
  const words = tokens(question);
  const projects = rank(context.projects, (p) => `${p.title} ${p.summary ?? ""} ${p.techStack.join(" ")}`, words).slice(0, 3);
  const experiences = rank(context.experiences, (e) => `${e.organization} ${e.role ?? ""} ${e.highlights.join(" ")}`, words).slice(0, 2);
  const logs = rank(context.logs, (l) => `${l.title} ${l.excerpt ?? ""}`, words).slice(0, 2);

  const refs = [...projects.map((p) => p.ref), ...experiences.map((e) => e.ref), ...logs.map((l) => l.ref)];
  const names = [...projects.map((p) => p.title), ...experiences.map((e) => e.organization), ...logs.map((l) => l.title)];

  const answer = names.length
    ? `The AI assistant is offline right now, so here is a quick match from the portfolio: ${names.join(", ")}. Open the links for details, or use the contact section to reach out directly.`
    : `The AI assistant is offline right now and I could not match your question to the portfolio. ${context.profile.name} is a ${context.profile.program ?? "computer engineering"} student${context.profile.affiliation ? ` at ${context.profile.affiliation}` : ""}. Try browsing the Work section or use the contact section.`;

  return { answer, citations: resolveCitations(refs, context) };
}

const DEFAULT_ROADMAP: FitAnalysis["roadmap"] = [
  { title: "Share context", detail: "Send your brief and constraints through the contact form so scope can be confirmed." },
  { title: "Discovery call", detail: "Book a short discovery call to agree on goals, timeline and what to build first." },
  { title: "Scoped plan", detail: "Receive a written plan with milestones before any work starts." },
];

// Keyword overlap between the brief and published skills and projects.
export function offlineFitAnalysis(brief: string, context: AiContext): FitAnalysis {
  const words = tokens(brief);
  const skills = rank(context.skills, (s) => s.name, words).slice(0, 8);
  const projects = rank(context.projects, (p) => `${p.title} ${p.summary ?? ""} ${p.techStack.join(" ")}`, words).slice(0, 3);
  const score = skills.length + projects.length;

  return {
    summary:
      score === 0
        ? "The automated match found no clear overlap with published skills or projects. A conversation is the best way to judge fit."
        : `The brief overlaps with ${skills.length} listed skills and ${projects.length} published projects. This is a keyword match, not a full review.`,
    fitLevel: score >= 5 ? "strong" : score >= 2 ? "partial" : "stretch",
    matchedSkills: skills.map((s) => s.name),
    projectSlugs: projects.map((p) => p.slug),
    roadmap: DEFAULT_ROADMAP,
  };
}
