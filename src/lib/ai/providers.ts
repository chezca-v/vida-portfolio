import type { Provider } from "./router.ts";

// Free-tier models change often. Update the names here, nowhere else.
const MODELS = {
  gemini: "gemini-2.5-flash",
  groq: "llama-3.3-70b-versatile",
  openrouter: "meta-llama/llama-3.3-70b-instruct:free",
} as const;

const MAX_OUTPUT_TOKENS = 700;

type Keys = { gemini?: string; groq?: string; openrouter?: string };

async function postJson(
  fetchImpl: typeof fetch,
  url: string,
  headers: Record<string, string>,
  body: unknown,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetchImpl(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new Error(`provider status ${response.status}`);
  return response.json();
}

function openAiCompatible(
  name: "groq" | "openrouter",
  url: string,
  key: string,
  fetchImpl: typeof fetch,
): Provider {
  return {
    name,
    async generate(request, signal) {
      const data = (await postJson(
        fetchImpl,
        url,
        { Authorization: `Bearer ${key}` },
        {
          model: MODELS[name],
          temperature: 0.3,
          max_tokens: MAX_OUTPUT_TOKENS,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: request.system },
            { role: "user", content: request.user },
          ],
        },
        signal,
      )) as { choices?: { message?: { content?: string } }[] };
      const text = data.choices?.[0]?.message?.content;
      if (!text) throw new Error("empty provider response");
      return text;
    },
  };
}

// Providers without a key are skipped, so the chain is whatever is configured.
export function createProviders(
  keys: Keys,
  fetchImpl: typeof fetch = fetch,
): Provider[] {
  const providers: Provider[] = [];

  if (keys.gemini) {
    const key = keys.gemini;
    providers.push({
      name: "gemini",
      async generate(request, signal) {
        const data = (await postJson(
          fetchImpl,
          `https://generativelanguage.googleapis.com/v1beta/models/${MODELS.gemini}:generateContent`,
          { "x-goog-api-key": key },
          {
            systemInstruction: { parts: [{ text: request.system }] },
            contents: [{ role: "user", parts: [{ text: request.user }] }],
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: MAX_OUTPUT_TOKENS,
              responseMimeType: "application/json",
            },
          },
          signal,
        )) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error("empty provider response");
        return text;
      },
    });
  }
  if (keys.groq) {
    providers.push(
      openAiCompatible(
        "groq",
        "https://api.groq.com/openai/v1/chat/completions",
        keys.groq,
        fetchImpl,
      ),
    );
  }
  if (keys.openrouter) {
    providers.push(
      openAiCompatible(
        "openrouter",
        "https://openrouter.ai/api/v1/chat/completions",
        keys.openrouter,
        fetchImpl,
      ),
    );
  }
  return providers;
}
