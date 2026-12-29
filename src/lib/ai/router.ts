export type ProviderName = "gemini" | "groq" | "openrouter";

export type GenerateRequest = { system: string; user: string };

export type Provider = {
  name: ProviderName;
  generate(request: GenerateRequest, signal: AbortSignal): Promise<string>;
};

export type RouterResult<T> = {
  value: T;
  provider: ProviderName | "offline";
  latencyMs: number;
};

// Models answer JSON wrapped in code fences often enough to handle it here.
export function extractJson(raw: string): unknown {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return JSON.parse((fenced?.[1] ?? raw).trim());
}

// Tries each provider in order. A provider that errors, times out, is rate
// limited or returns output that fails `parse` hands over to the next one. When
// all fail, the deterministic `offline` answer is used, so a visitor always
// gets a response.
export async function generateWithFallback<T>(options: {
  providers: Provider[];
  request: GenerateRequest;
  parse: (raw: string) => T;
  offline: () => T;
  timeoutMs?: number;
}): Promise<RouterResult<T>> {
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);

  for (const provider of options.providers) {
    try {
      const raw = await provider.generate(
        options.request,
        AbortSignal.timeout(options.timeoutMs ?? 8000),
      );
      return {
        value: options.parse(raw),
        provider: provider.name,
        latencyMs: elapsed(),
      };
    } catch {
      // Fall through to the next provider.
    }
  }
  return { value: options.offline(), provider: "offline", latencyMs: elapsed() };
}
