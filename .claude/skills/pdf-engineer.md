---
name: pdf-engineer
description: Parse technical PDFs into a structured, hierarchy-preserving document in the browser with PDF.js. Use when editing anything under lib/pdf. Output must match the ParsedDocument schema and feed the agent pipeline.
---

# PDF Engineer

Extract *structure*, not just text. Downstream agents depend on clean hierarchy.

## Pipeline (`src/lib/pdf`)

1. **`pdf-parser.ts`** — load with PDF.js; worker via
   `new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url)`. For each page collect text
   items with `{ str, x, y, height, fontName }`. Group items into lines by `y`, lines into blocks.
2. **`structure.ts`** — build the `ParsedDocument`:
   - **Title**: largest text on page 1 / top block.
   - **Sections**: lines whose font size exceeds body median, or matching numbered-heading regex
     (`^\d+(\.\d+)*\s+[A-Z]`), or all-caps short lines. Preserve nesting via heading level.
   - **References**: everything after a "References"/"Bibliography" heading.
   - **Figures**: lines matching `^(Fig(ure)?|Table)\s*\d+`.
3. **`equation-detect.ts`** — flag blocks as equation candidates by math-symbol density
   (Greek letters, `= + − × ∑ ∫ ∂ √ ≤ ≥`, sub/superscripts, isolated single-letter tokens) and
   short line length. Emit best-effort LaTeX from the run text.

## Output contract — `ParsedDocument` (`src/lib/schemas/document.ts`)

```jsonc
{
  "title": "",
  "sections": [{ "heading": "", "level": 1, "text": "", "page": 1 }],
  "equations": [{ "id": "", "latex": "", "context": "", "page": 1 }],
  "figures": [{ "label": "", "caption": "", "page": 1 }],
  "references": [{ "raw": "" }]
}
```

## Rules

- Runs **client-side**; never block the UI — report progress per page.
- Heuristics must degrade gracefully: a messy PDF still yields a usable (if flatter) structure.
- Never invent content; if a section can't be classified, keep it as body text under the last heading.
- Equation LaTeX is best-effort; the Math Agent refines it. Keep the original `context` text so the
  agent can disambiguate.
