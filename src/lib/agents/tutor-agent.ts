import "server-only";
import type { ChatMessage } from "@/lib/ai";

export interface TutorContext {
  title: string;
  domain?: string;
  headings: string[];
  excerpt: string;
}

export type TutorLevel = "beginner" | "intermediate" | "advanced" | "research";

const LEVEL_GUIDANCE: Record<TutorLevel, string> = {
  beginner: "Explain simply with analogies and no jargon.",
  intermediate: "Use standard terminology with light notation.",
  advanced: "Assume linear algebra and calculus; be precise about assumptions.",
  research: "Be rigorous; reference related ideas, trade-offs, and failure modes.",
};

export function buildTutorMessages(
  history: ChatMessage[],
  context: TutorContext,
  level: TutorLevel
): ChatMessage[] {
  const system = `You are the AI Tutor in PaperVision AI. You help a reader understand a specific paper.
Answer ONLY based on the paper context below and well-established background knowledge. If the paper
does not cover something, say so briefly. Keep answers focused. Use Markdown and KaTeX ($...$) for math.
Audience level: ${level}. ${LEVEL_GUIDANCE[level]}

PAPER: "${context.title}"${context.domain ? ` (${context.domain})` : ""}
SECTIONS: ${context.headings.slice(0, 30).join(" · ")}

EXCERPT:
${context.excerpt.slice(0, 5000)}`;

  return [{ role: "system", content: system }, ...history];
}

const STOP = new Set(
  "the a an and or of to in for with on at by from as is are be this that what how why does do explain tell me about it its".split(
    /\s+/
  )
);

/** Deterministic, grounded answer when no LLM is configured. */
export function localTutorAnswer(question: string, context: TutorContext): string {
  const keywords = (question.toLowerCase().match(/\b[a-z]{3,}\b/g) ?? []).filter((w) => !STOP.has(w));
  const sentences = context.excerpt
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 30);

  const scored = sentences
    .map((s) => {
      const low = s.toLowerCase();
      const score = keywords.reduce((acc, k) => acc + (low.includes(k) ? 1 : 0), 0);
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length === 0) {
    return `I couldn't find a directly matching passage in **${context.title}** for that question. Try rephrasing, or point me at a specific section (${context.headings
      .slice(0, 5)
      .join(", ")}).\n\n_Tip: add a \`GLM_API_KEY\` in \`.env.local\` to unlock full conversational tutoring._`;
  }

  const body = scored.map((x) => `> ${x.s.trim()}`).join("\n\n");
  return `Here's what **${context.title}** says that's most relevant:\n\n${body}\n\n_This is a grounded extract from the paper. Add a \`GLM_API_KEY\` to enable full step-by-step tutoring at your selected depth level._`;
}
