// Prompt logs must hold no personal data, so strip it before anything is stored.
const MAX_LENGTH = 4000;

const rules: [RegExp, string][] = [
  [/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email]"],
  [/https?:\/\/\S+/gi, "[url]"],
  [/\+?\d[\d\s().-]{7,}\d/g, "[number]"],
  // Long unbroken strings are usually keys or tokens.
  [/\b[A-Za-z0-9_-]{32,}\b/g, "[secret]"],
];

export function redactPrompt(text: string): string {
  let result = text;
  for (const [pattern, replacement] of rules) {
    result = result.replace(pattern, replacement);
  }
  return result.trim().slice(0, MAX_LENGTH);
}
