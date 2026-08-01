import "server-only";
import { createOpenAICompatibleProvider } from "./openai-compatible";
import type { ChatMessage, CompleteOptions, LLMProvider } from "./types";

export type { ChatMessage, CompleteOptions, LLMProvider } from "./types";

/**
 * Resolve the active remote LLM provider from env, or `null` when no keys are
 * configured (in which case callers use their deterministic local fallback).
 *
 * Order: PV_AI_PROVIDER override → GLM → OpenRouter → null (local).
 */
export function getProvider(): LLMProvider | null {
  const pref = process.env.PV_AI_PROVIDER?.trim().toLowerCase();

  const glmKey = process.env.GLM_API_KEY?.trim();
  const orKey = process.env.OPENROUTER_API_KEY?.trim();

  const glm = (): LLMProvider | null =>
    glmKey
      ? createOpenAICompatibleProvider({
          id: "glm",
          baseUrl: process.env.GLM_BASE_URL?.trim() || "https://api.z.ai/api/paas/v4",
          apiKey: glmKey,
          model: process.env.GLM_MODEL?.trim() || "glm-4.5",
        })
      : null;

  const openrouter = (): LLMProvider | null =>
    orKey
      ? createOpenAICompatibleProvider({
          id: "openrouter",
          baseUrl: "https://openrouter.ai/api/v1",
          apiKey: orKey,
          model: process.env.OPENROUTER_MODEL?.trim() || "z-ai/glm-4.5",
          extraHeaders: {
            "HTTP-Referer": "https://papervision.ai",
            "X-Title": "PaperVision AI",
          },
        })
      : null;

  if (pref === "local") return null;
  if (pref === "glm") return glm();
  if (pref === "openrouter") return openrouter();

  return glm() ?? openrouter();
}

export function hasRemoteProvider(): boolean {
  return getProvider() !== null;
}

/**
 * Call the provider and parse a JSON object out of the response. Tolerates
 * code fences / surrounding prose by extracting the first balanced `{...}`.
 * Returns `null` on any failure so callers can fall back deterministically.
 */
export async function completeJson<T = unknown>(
  provider: LLMProvider,
  messages: ChatMessage[],
  opts?: CompleteOptions
): Promise<T | null> {
  try {
    const raw = await provider.complete(messages, { ...opts, json: true });
    const parsed = extractJson(raw);
    return parsed as T;
  } catch (err) {
    console.error(`[ai] completeJson failed via ${provider.id}:`, err);
    return null;
  }
}

function extractJson(raw: string): unknown {
  const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("No JSON object found in completion");
  }
}
