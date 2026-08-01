import "server-only";
import { getProvider, completeJson, type ChatMessage } from "@/lib/ai";
import {
  equationExplanationSchema,
  type EquationExplanation,
  type ExplanationLevel,
  type VariableBreakdown,
} from "@/lib/schemas/equation";

interface ExplainInput {
  latex: string;
  context?: string;
  level: ExplanationLevel;
}

const LEVEL_GUIDANCE: Record<ExplanationLevel, string> = {
  beginner: "Use everyday analogies and zero jargon. Assume no math background beyond arithmetic.",
  intermediate: "Use standard terminology with light notation. Assume high-school math.",
  advanced: "Assume linear algebra and calculus fluency. Note assumptions and edge cases.",
  research:
    "Situate it in the literature; discuss alternatives, failure modes, and subtle assumptions.",
};

function buildMessages({ latex, context, level }: ExplainInput): ChatMessage[] {
  const system = `You are the Math Agent in PaperVision AI. Explain equations intuition-first, then formally.
Return ONLY a JSON object matching this TypeScript type:
{
  "latex": string,            // cleaned, KaTeX-renderable LaTeX of the equation
  "plainEnglish": string,     // one sentence, no symbols
  "intuition": string,        // the mental picture / analogy; what each part does
  "variables": { "symbol": string, "meaning": string, "role": "variable"|"parameter"|"constant"|"operator"|"index"|"function" }[],
  "useCases": string[],       // 2-4 concrete places this shows up
  "level": "${level}"
}
Audience level: ${level}. ${LEVEL_GUIDANCE[level]}`;

  const user = `Equation (best-effort LaTeX from a PDF): ${latex}
${context ? `Context from the paper: ${context}` : ""}
Explain it. If the LaTeX is malformed, infer the intended equation and clean it up in the "latex" field.`;

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

/** Explain an equation via the LLM, falling back to a deterministic local explainer. */
export async function explainEquation(input: ExplainInput): Promise<EquationExplanation> {
  const provider = getProvider();

  if (provider) {
    const json = await completeJson<unknown>(provider, buildMessages(input), {
      temperature: 0.3,
      maxTokens: 1100,
    });
    const parsed = equationExplanationSchema.safeParse(json);
    if (parsed.success) return parsed.data;
    // fall through to local on malformed output
  }

  return localExplain(input);
}

// ───────────────────────── Local deterministic explainer ─────────────────────────

const SYMBOL_MEANINGS: Record<string, { meaning: string; role: VariableBreakdown["role"] }> = {
  x: { meaning: "an input / feature value", role: "variable" },
  y: { meaning: "the output / target value", role: "variable" },
  z: { meaning: "an intermediate quantity (often a pre-activation)", role: "variable" },
  m: { meaning: "the slope — how fast the output changes", role: "parameter" },
  b: { meaning: "the intercept / bias — a constant offset", role: "parameter" },
  w: { meaning: "a weight applied to an input", role: "parameter" },
  W: { meaning: "a weight matrix", role: "parameter" },
  n: { meaning: "a count, e.g. number of samples", role: "index" },
  i: { meaning: "an index over elements", role: "index" },
  j: { meaning: "a second index over elements", role: "index" },
  k: { meaning: "an index or dimension size", role: "index" },
  t: { meaning: "a time step or iteration", role: "index" },
  L: { meaning: "a loss / objective to minimize", role: "function" },
  Q: { meaning: "the query matrix (attention)", role: "variable" },
  K: { meaning: "the key matrix (attention)", role: "variable" },
  V: { meaning: "the value matrix (attention)", role: "variable" },
  e: { meaning: "Euler's number (~2.718)", role: "constant" },
  alpha: { meaning: "a coefficient or learning rate", role: "parameter" },
  beta: { meaning: "a coefficient / momentum term", role: "parameter" },
  gamma: { meaning: "a scaling or discount factor", role: "parameter" },
  theta: { meaning: "the model parameters", role: "parameter" },
  eta: { meaning: "the learning rate (step size)", role: "parameter" },
  lambda: { meaning: "a regularization strength", role: "parameter" },
  sigma: { meaning: "a standard deviation, or the sigmoid function", role: "function" },
  mu: { meaning: "a mean / average", role: "parameter" },
  phi: { meaning: "a feature map or basis function", role: "function" },
  pi: { meaning: "a probability distribution or policy", role: "function" },
  epsilon: { meaning: "a small constant for numerical stability", role: "constant" },
  delta: { meaning: "a small change / error term", role: "variable" },
  nabla: { meaning: "the gradient operator (direction of steepest ascent)", role: "operator" },
};

const GREEK_NAMES = Object.keys(SYMBOL_MEANINGS).filter((k) => k.length > 1);

interface Pattern {
  test: (s: string) => boolean;
  plain: string;
  intuition: string;
  useCases: string[];
}

const PATTERNS: Pattern[] = [
  {
    test: (s) => /softmax|\\frac\{e\^|attention|QK\^?\\?top|QK\^T/i.test(s),
    plain: "It turns raw scores into a set of probabilities that sum to one.",
    intuition:
      "Exponentiating makes big scores dominate; dividing by the total normalizes them into a probability distribution. In attention, this decides how much each token attends to every other token.",
    useCases: ["Attention weights in Transformers", "Classifier output layers", "Policy distributions in RL"],
  },
  {
    test: (s) => /argmin|argmax|\\min|\\max/i.test(s),
    plain: "It picks the input that makes a quantity as small (or large) as possible.",
    intuition:
      "You sweep over candidates and keep the best one. Training a model is exactly this: search parameters that minimize a loss.",
    useCases: ["Training objectives", "Maximum-likelihood estimation", "Decoding the most likely output"],
  },
  {
    test: (s) => /\\nabla|gradient|\\partial/i.test(s),
    plain: "It measures how the output changes as you nudge each input.",
    intuition:
      "The gradient points uphill in the steepest direction. Optimization steps the opposite way to go downhill toward a minimum.",
    useCases: ["Gradient descent", "Backpropagation", "Sensitivity analysis"],
  },
  {
    test: (s) => /\\sum/i.test(s),
    plain: "It adds up a collection of terms.",
    intuition:
      "Summation aggregates many small contributions into one number — like totaling per-example losses into an overall loss.",
    useCases: ["Averaging losses", "Expected values", "Dot products and weighted sums"],
  },
  {
    test: (s) => /\\int/i.test(s),
    plain: "It accumulates a quantity continuously over a range.",
    intuition:
      "An integral is a sum taken to the limit of infinitely many tiny pieces — the area under a curve.",
    useCases: ["Continuous probabilities", "Expected values over densities", "Physics quantities"],
  },
  {
    test: (s) => /\\mathbb\{E\}|E\s*\[|expectation/i.test(s),
    plain: "It's the average value you'd get over many random draws.",
    intuition:
      "Weight each possible outcome by its probability and add them up — the long-run mean of a random quantity.",
    useCases: ["Expected loss / risk", "Policy value in RL", "Variance and bias analysis"],
  },
  {
    test: (s) => /\\log|\\ln/i.test(s),
    plain: "It compresses large ranges and turns products into sums.",
    intuition:
      "Logs make multiplicative effects additive and tame huge numbers — which is why likelihoods are optimized in log-space.",
    useCases: ["Cross-entropy loss", "Log-likelihood", "Information / entropy"],
  },
];

function extractVariables(latex: string): VariableBreakdown[] {
  const found = new Map<string, VariableBreakdown>();

  for (const name of GREEK_NAMES) {
    if (new RegExp(`\\\\?${name}\\b`, "i").test(latex)) {
      const m = SYMBOL_MEANINGS[name];
      found.set(name, { symbol: `\\${name}`, meaning: m.meaning, role: m.role });
    }
  }

  const singles = latex.match(/(?<![\\a-zA-Z])[a-zA-Z](?![a-zA-Z])/g) ?? [];
  for (const s of singles) {
    if (found.has(s)) continue;
    const known = SYMBOL_MEANINGS[s];
    if (known) found.set(s, { symbol: s, meaning: known.meaning, role: known.role });
    else if (found.size < 8)
      found.set(s, { symbol: s, meaning: "a quantity in the equation", role: "variable" });
  }

  return Array.from(found.values()).slice(0, 8);
}

/** Deterministic, genuinely useful explanation when no LLM is available. */
export function localExplain({ latex, context, level }: ExplainInput): EquationExplanation {
  const haystack = `${latex} ${context ?? ""}`;
  const pattern = PATTERNS.find((p) => p.test(haystack));
  const variables = extractVariables(latex);
  const isEquality = /=/.test(latex);

  const plainEnglish =
    pattern?.plain ??
    (isEquality
      ? "It defines one quantity in terms of the others on the right-hand side."
      : "It relates the quantities shown, describing how they combine.");

  const intuition =
    pattern?.intuition ??
    (isEquality
      ? "Read it left-to-right: the symbol on the left is computed by combining the pieces on the right. Each symbol is a knob or input that shapes the result."
      : "Think of each symbol as a dial; the expression describes how turning those dials changes the overall value.");

  const useCases =
    pattern?.useCases ??
    ["Modeling relationships between quantities", "A building block in larger derivations"];

  const levelNote: Record<ExplanationLevel, string> = {
    beginner: " (Explained simply — ask the tutor to go deeper anytime.)",
    intermediate: "",
    advanced: " Assumptions and domain of validity depend on the surrounding derivation.",
    research: " For rigorous treatment, add a GLM API key to enable the full LLM explanation.",
  };

  return {
    latex,
    plainEnglish: plainEnglish + levelNote[level],
    intuition,
    variables,
    useCases,
    level,
  };
}
