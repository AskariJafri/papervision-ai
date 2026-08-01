import type { ParsedDocument, DocumentSummary } from "@/lib/schemas/document";
import type { EquationExplanation } from "@/lib/schemas/equation";

export type MovieStepKind = "title" | "abstract" | "section" | "equation" | "concepts" | "outro";

export interface MovieStep {
  id: string;
  kind: MovieStepKind;
  title: string;
  /** Spoken narration for this step. */
  narration: string;
  /** Optional on-screen body text. */
  body?: string;
  latex?: string;
  explanation?: EquationExplanation;
}

function clip(text: string, n: number) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n).replace(/[,;:]?\s+\S*$/, "") + "…" : t;
}

/**
 * Assemble a narrated walkthrough from the parsed document, its summary, and any
 * equation explanations already fetched. Pure + deterministic.
 */
export function buildMovieScript(
  doc: ParsedDocument,
  summary: DocumentSummary | null,
  explanationsByEqId: Record<string, EquationExplanation>
): MovieStep[] {
  const steps: MovieStep[] = [];

  steps.push({
    id: "title",
    kind: "title",
    title: doc.title,
    narration: `Welcome. Let's walk through ${doc.title}.${
      summary?.domain ? ` This is a paper in ${summary.domain}.` : ""
    }`,
    body: summary?.domain,
  });

  if (summary?.abstract) {
    steps.push({
      id: "abstract",
      kind: "abstract",
      title: "The big picture",
      narration: `Here's the big picture. ${clip(summary.abstract, 480)}`,
      body: summary.abstract,
    });
  }

  // Up to 4 top-level sections with real content.
  const sections = doc.sections.filter((s) => s.level <= 2 && s.text.length > 60).slice(0, 4);
  for (const s of sections) {
    steps.push({
      id: `sec-${s.id}`,
      kind: "section",
      title: s.heading,
      narration: `${s.heading}. ${clip(s.text, 420)}`,
      body: clip(s.text, 600),
    });
  }

  // Up to 3 equations, narrating the intuition when available.
  const equations = doc.equations.slice(0, 3);
  for (const eq of equations) {
    const ex = explanationsByEqId[eq.id];
    const narration = ex
      ? `Now an equation. ${ex.plainEnglish} ${ex.intuition}`
      : `Now an equation from the paper: ${eq.context}`;
    steps.push({
      id: `eq-${eq.id}`,
      kind: "equation",
      title: "Key equation",
      narration,
      latex: eq.latex,
      explanation: ex,
    });
  }

  if (summary && summary.keyConcepts.length > 0) {
    steps.push({
      id: "concepts",
      kind: "concepts",
      title: "How the ideas connect",
      narration: `The core ideas in this paper are ${summary.keyConcepts.slice(0, 6).join(", ")}. They connect to form the paper's contribution.`,
      body: summary.keyConcepts.slice(0, 8).join(" · "),
    });
  }

  steps.push({
    id: "outro",
    kind: "outro",
    title: "That's the paper",
    narration: `That's the essence of ${doc.title}. Open the tutor to go deeper on anything you saw.`,
  });

  return steps;
}
