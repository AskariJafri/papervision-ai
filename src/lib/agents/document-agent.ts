import "server-only";
import { z } from "zod";
import { getProvider, completeJson, type ChatMessage } from "@/lib/ai";
import { uid } from "@/lib/utils";
import type { ParsedDocument, DocumentSummary } from "@/lib/schemas/document";
import type { ConceptGraph } from "@/lib/schemas/concept";

export interface DocumentAnalysis {
  summary: DocumentSummary;
  conceptGraph: ConceptGraph;
}

const llmSchema = z.object({
  title: z.string(),
  abstract: z.string(),
  domain: z.string(),
  outline: z.array(z.object({ heading: z.string(), summary: z.string() })).default([]),
  concepts: z
    .array(
      z.object({
        label: z.string(),
        summary: z.string().default(""),
        weight: z.number().min(0).max(1).default(0.5),
      })
    )
    .default([]),
  edges: z
    .array(z.object({ source: z.string(), target: z.string(), relation: z.string().default("relates to") }))
    .default([]),
});

function buildMessages(doc: ParsedDocument): ChatMessage[] {
  const outline = doc.sections
    .slice(0, 40)
    .map((s) => `${"#".repeat(s.level)} ${s.heading}`)
    .join("\n");
  const excerpt = doc.fullText.slice(0, 6000);

  const system = `You are the Document Agent in PaperVision AI. Read a parsed paper and return ONLY JSON:
{
  "title": string,
  "abstract": string,            // 2-3 sentence plain summary
  "domain": string,              // e.g. "Deep Learning", "Statistics", "Quantitative Finance"
  "outline": { "heading": string, "summary": string }[],
  "concepts": { "label": string, "summary": string, "weight": number }[],  // 6-12 key concepts, weight 0..1 by importance
  "edges": { "source": string, "target": string, "relation": string }[]    // how concepts connect (use concept labels)
}`;

  const user = `Title (best guess): ${doc.title}
Section outline:
${outline}

Text excerpt:
${excerpt}`;

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export async function analyzeDocument(doc: ParsedDocument): Promise<DocumentAnalysis> {
  const provider = getProvider();

  if (provider) {
    const json = await completeJson<unknown>(provider, buildMessages(doc), {
      temperature: 0.3,
      maxTokens: 1600,
    });
    const parsed = llmSchema.safeParse(json);
    if (parsed.success) return fromLlm(parsed.data);
  }

  return localAnalyze(doc);
}

function fromLlm(data: z.infer<typeof llmSchema>): DocumentAnalysis {
  const idByLabel = new Map<string, string>();
  const nodes = data.concepts.map((c) => {
    const id = uid("c");
    idByLabel.set(c.label.toLowerCase(), id);
    return { id, label: c.label, summary: c.summary, weight: c.weight };
  });
  const edges = data.edges
    .map((e) => ({
      source: idByLabel.get(e.source.toLowerCase()),
      target: idByLabel.get(e.target.toLowerCase()),
      relation: e.relation,
    }))
    .filter((e): e is { source: string; target: string; relation: string } => !!e.source && !!e.target);

  return {
    summary: {
      title: data.title,
      abstract: data.abstract,
      domain: data.domain,
      outline: data.outline,
      keyConcepts: nodes.map((n) => n.label),
    },
    conceptGraph: { nodes, edges },
  };
}

// ───────────────────────── Local deterministic analysis ─────────────────────────

const STOPWORDS = new Set(
  `the a an and or of to in for with on at by from as is are be this that these those we our it its their they can will may such using use used based both than then thus also into over under between within about which while where when what how why each per via given let figure table section paper model method results result approach show shows shown propose proposed present presented data set sets value values function functions equation equations`.split(
    /\s+/
  )
);

function extractTerms(doc: ParsedDocument): { label: string; weight: number; sections: Set<number> }[] {
  // Candidate phrases: capitalized sequences + frequent significant words.
  const freq = new Map<string, { count: number; sections: Set<number> }>();

  doc.sections.forEach((sec, idx) => {
    const text = `${sec.heading} ${sec.text}`;
    // Capitalized multi-word phrases (e.g. "Positional Encoding").
    const phrases = text.match(/\b([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,}){0,2})\b/g) ?? [];
    for (const raw of phrases) {
      const key = raw.toLowerCase();
      if (STOPWORDS.has(key)) continue;
      const entry = freq.get(key) ?? { count: 0, sections: new Set<number>() };
      entry.count += 2; // phrases weigh more than bare words
      entry.sections.add(idx);
      freq.set(key, entry);
    }
    // Significant lowercase words.
    const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) ?? [];
    for (const w of words) {
      if (STOPWORDS.has(w)) continue;
      const entry = freq.get(w) ?? { count: 0, sections: new Set<number>() };
      entry.count += 1;
      entry.sections.add(idx);
      freq.set(w, entry);
    }
  });

  const ranked = [...freq.entries()]
    .filter(([, v]) => v.count >= 3)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10);

  const max = ranked[0]?.[1].count ?? 1;
  return ranked.map(([label, v]) => ({
    label: label.replace(/\b\w/g, (c) => c.toUpperCase()),
    weight: Math.max(0.2, Math.min(1, v.count / max)),
    sections: v.sections,
  }));
}

export function localAnalyze(doc: ParsedDocument): DocumentAnalysis {
  const terms = extractTerms(doc);

  const nodes = terms.map((t) => ({
    id: uid("c"),
    label: t.label,
    summary: `Appears across ${t.sections.size} section${t.sections.size === 1 ? "" : "s"} of the paper.`,
    weight: t.weight,
  }));

  // Edge when two concepts co-occur in a section.
  const edges: ConceptGraph["edges"] = [];
  for (let i = 0; i < terms.length; i++) {
    for (let j = i + 1; j < terms.length; j++) {
      const shared = [...terms[i].sections].filter((s) => terms[j].sections.has(s));
      if (shared.length > 0) {
        edges.push({ source: nodes[i].id, target: nodes[j].id, relation: "co-occurs with" });
      }
    }
  }

  const firstPara = doc.sections.find((s) => s.text.length > 80)?.text ?? doc.fullText;

  return {
    summary: {
      title: doc.title,
      abstract: firstPara.slice(0, 320).trim() + (firstPara.length > 320 ? "…" : ""),
      domain: guessDomain(doc.fullText),
      outline: doc.sections
        .filter((s) => s.level <= 2)
        .slice(0, 12)
        .map((s) => ({ heading: s.heading, summary: s.text.slice(0, 140) })),
      keyConcepts: nodes.map((n) => n.label),
    },
    conceptGraph: { nodes, edges },
  };
}

function guessDomain(text: string): string {
  const t = text.toLowerCase();
  const has = (...words: string[]) => words.some((w) => t.includes(w));
  if (has("attention", "transformer", "embedding", "neural")) return "Deep Learning";
  if (has("gradient", "loss", "optimization", "convex")) return "Optimization / ML";
  if (has("portfolio", "volatility", "asset", "risk-free")) return "Quantitative Finance";
  if (has("quantum", "hamiltonian", "particle")) return "Physics";
  if (has("theorem", "proof", "lemma")) return "Mathematics";
  return "Technical / Research";
}
