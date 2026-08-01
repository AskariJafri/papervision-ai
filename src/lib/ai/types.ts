export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface CompleteOptions {
  temperature?: number;
  maxTokens?: number;
  /** Request strict JSON object output where the provider supports it. */
  json?: boolean;
  signal?: AbortSignal;
}

export type ProviderId = "glm" | "openrouter";

export interface LLMProvider {
  id: ProviderId;
  model: string;
  complete(messages: ChatMessage[], opts?: CompleteOptions): Promise<string>;
  stream(messages: ChatMessage[], opts?: CompleteOptions): AsyncIterable<string>;
}
