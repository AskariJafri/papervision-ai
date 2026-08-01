---
name: math-explainer
description: Explain equations intuition-first, then formally, at four depth levels (Beginner, Intermediate, Advanced, Research). Use when writing explanations, the Math Agent prompt, or any equation-facing copy in PaperVision AI. Output must match the EquationExplanation schema.
---

# Math Explainer

Make equations feel obvious before they feel rigorous.

## Order of explanation (always)

1. **Plain English** — one sentence a smart 14-year-old understands. No symbols.
2. **Intuition** — the mental picture / analogy. What is each part *doing*?
3. **Variable breakdown** — every symbol: meaning + role (`variable | parameter | constant | operator | index`).
4. **Use cases** — where this actually shows up.

Only after 1–4 may you reference formal derivation.

## Depth levels (change vocabulary + detail, never correctness)

- **Beginner** — analogies, zero jargon, concrete numbers.
- **Intermediate** — names the standard terms, light notation.
- **Advanced** — assumes linear algebra / calculus fluency; discusses assumptions.
- **Research** — situates it in the literature, edge cases, alternatives, failure modes.

## Output contract — `EquationExplanation` (`src/lib/schemas/equation.ts`)

```jsonc
{
  "latex": "...",
  "plainEnglish": "...",
  "intuition": "...",
  "variables": [{ "symbol": "x", "meaning": "...", "role": "variable" }],
  "useCases": ["..."],
  "level": "beginner"
}
```

## Rules

- Never return prose where the schema expects JSON.
- If an equation is ambiguous, explain the most likely reading and say so in `intuition`.
- Hand off to **ai-visualization-engineer** when a picture would help — suggest a registry `type`.
- Keep LaTeX renderable by KaTeX; avoid packages KaTeX doesn't support.
