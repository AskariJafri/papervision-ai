import type { ChatMessage, CompleteOptions, LLMProvider, ProviderId } from "./types";

interface FactoryConfig {
  id: ProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
  extraHeaders?: Record<string, string>;
}

/**
 * Build an LLMProvider against any OpenAI-compatible /chat/completions endpoint.
 * GLM-4.5 (Z.ai / BigModel) and OpenRouter both speak this shape.
 */
export function createOpenAICompatibleProvider(config: FactoryConfig): LLMProvider {
  const { id, baseUrl, apiKey, model, extraHeaders } = config;
  const url = `${baseUrl.replace(/\/$/, "")}/chat/completions`;

  const headers = (): Record<string, string> => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    ...extraHeaders,
  });

  return {
    id,
    model,

    async complete(messages: ChatMessage[], opts: CompleteOptions = {}) {
      const res = await fetch(url, {
        method: "POST",
        headers: headers(),
        signal: opts.signal,
        body: JSON.stringify({
          model,
          messages,
          temperature: opts.temperature ?? 0.4,
          max_tokens: opts.maxTokens ?? 1400,
          ...(opts.json ? { response_format: { type: "json_object" } } : {}),
        }),
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`${id} completion failed (${res.status}): ${detail.slice(0, 300)}`);
      }

      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error(`${id} returned an empty completion`);
      return content;
    },

    async *stream(messages: ChatMessage[], opts: CompleteOptions = {}) {
      const res = await fetch(url, {
        method: "POST",
        headers: headers(),
        signal: opts.signal,
        body: JSON.stringify({
          model,
          messages,
          temperature: opts.temperature ?? 0.5,
          max_tokens: opts.maxTokens ?? 1400,
          stream: true,
        }),
      });

      if (!res.ok || !res.body) {
        const detail = await res.text().catch(() => "");
        throw new Error(`${id} stream failed (${res.status}): ${detail.slice(0, 300)}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") return;
          try {
            const json = JSON.parse(payload) as {
              choices?: { delta?: { content?: string } }[];
            };
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) yield delta;
          } catch {
            // Ignore keep-alive / partial frames.
          }
        }
      }
    },
  };
}
