import type { PdfLine } from "./pdf-parser";

const GREEK = /[Ͱ-Ͽ]/;
const MATH_OPS = /[=∑∫∏∂√≤≥≈≠±×·÷∇∞∈∉⊂⊆∪∩→←↔∀∃∝⊗⊕⟨⟩‖|]/;
const SUPSUB = /[\^_]|[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/;
const EQ_TAG = /\(\s*\d+(?:\.\d+)?\s*\)\s*$/; // trailing "(3)" / "(2.1)"
const WORD = /\b[a-zA-Z]{4,}\b/g;

export interface EquationCandidate {
  latex: string;
  score: number;
}

/**
 * Heuristic score that a line is (part of) a displayed equation.
 * Combines math-symbol density, an equals sign, sub/superscripts, an equation
 * tag, and an *absence* of normal prose.
 */
export function equationScore(text: string): number {
  if (!text || text.length < 2) return 0;

  let score = 0;
  const symbols = (text.match(new RegExp(MATH_OPS, "g")) ?? []).length;
  const greek = (text.match(new RegExp(GREEK, "g")) ?? []).length;
  const supsub = (text.match(new RegExp(SUPSUB, "g")) ?? []).length;
  const words = (text.match(WORD) ?? []).length;
  const letters = (text.match(/[a-zA-Z]/g) ?? []).length;

  if (/[=≈≤≥<>]/.test(text)) score += 2;
  score += Math.min(symbols, 4);
  score += Math.min(greek, 3);
  score += Math.min(supsub, 3) * 0.5;
  if (EQ_TAG.test(text)) score += 2;

  // Structural math signals: parentheses, fraction slashes, exponent carets.
  const structural = (text.match(/[()/^]/g) ?? []).length;
  score += Math.min(structural, 4) * 0.4;
  // Known function names that almost always indicate a formula.
  if (/\b(softmax|sigmoid|argmin|argmax|sqrt|exp|log|sum|tanh)\b/i.test(text)) score += 1.5;

  // Math lines are symbol-dense and word-sparse.
  const density = (symbols + greek + supsub) / Math.max(text.length, 1);
  if (density > 0.08) score += 2;

  // Penalize prose: many long words, or sentence punctuation.
  score -= Math.min(words, 6) * 0.6;
  if (/[.,;:]\s/.test(text) && words > 4) score -= 1.5;
  // A line that is mostly letters with no operators is almost certainly prose.
  if (letters > 12 && symbols === 0 && greek === 0) score -= 2;

  return score;
}

export function isEquationLine(text: string): boolean {
  return equationScore(text) >= 3;
}

/** Best-effort conversion of a detected line into LaTeX-ish source. */
export function toLatex(text: string): string {
  return text
    .replace(EQ_TAG, "")
    .replace(/\s+/g, " ")
    .replace(/×/g, " \\times ")
    .replace(/÷/g, " \\div ")
    .replace(/·/g, " \\cdot ")
    .replace(/∑/g, " \\sum ")
    .replace(/∏/g, " \\prod ")
    .replace(/∫/g, " \\int ")
    .replace(/√/g, " \\sqrt ")
    .replace(/∂/g, " \\partial ")
    .replace(/∇/g, " \\nabla ")
    .replace(/∞/g, " \\infty ")
    .replace(/≤/g, " \\leq ")
    .replace(/≥/g, " \\geq ")
    .replace(/≈/g, " \\approx ")
    .replace(/≠/g, " \\neq ")
    .replace(/∈/g, " \\in ")
    .replace(/→/g, " \\to ")
    .replace(/±/g, " \\pm ")
    .replace(/∝/g, " \\propto ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Scan parsed lines and return equation candidates with their source line. */
export function detectEquations(lines: PdfLine[]): { line: PdfLine; candidate: EquationCandidate }[] {
  const out: { line: PdfLine; candidate: EquationCandidate }[] = [];
  for (const line of lines) {
    const score = equationScore(line.text);
    if (score >= 3) {
      out.push({ line, candidate: { latex: toLatex(line.text), score } });
    }
  }
  return out;
}
