# PaperVision AI — Architecture

> Turn static technical PDFs into interactive, explorable learning experiences.

## System overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                            BROWSER (client)                           │
│                                                                       │
│  Upload ─▶ PDF.js parse ─▶ structure heuristics ─▶ Zustand stores     │
│                                   │                                    │
│                                   ▼                                    │
│  Reader · Equation cards · Concept graph · 2D viz · 3D scenes · Movie  │
│                                   │                                    │
└───────────────────────────────────┼───────────────────────────────────┘
                                     │  server actions ("use server")
                                     ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      SERVER (Next.js, secrets-only)                    │
│   Agents: Document · Math · Visualization · Tutor                     │
│            │                                                           │
│            ▼                                                           │
│   AI provider abstraction  ──▶  GLM-4.5 / OpenRouter / Local fallback  │
└─────────────────────────────────────────────────────────────────────┘
```

Key principle: **the browser owns the document** (parsing + state are client-side, no upload
storage), while **the server owns the secrets** (LLM keys live only in server actions).

## Data flow

1. **Upload** — `components/upload` holds the `File` in memory and drives progress UI.
2. **Parse** — `lib/pdf/pdf-parser.ts` (PDF.js, client worker via `import.meta.url`) extracts text
   items with position/size. `lib/pdf/structure.ts` + `equation-detect.ts` build the structured
   `ParsedDocument` using heuristics (font-size hierarchy, numbered headings, math-symbol density).
3. **Analyze** — `actions/analyze-document.ts` → Document Agent refines the outline/summary.
4. **Explain** — `actions/explain-equation.ts` → Math Agent returns intuition-first explanations,
   validated by `lib/schemas`.
5. **Visualize** — `actions/plan-visualization.ts` → Visualization Agent emits a **VizSpec JSON**
   (`{ type, interaction, animation, params }`) *before* any UI renders. A registry maps `type` to a
   2D (D3) or 3D (R3F) component.
6. **Tutor** — `actions/tutor.ts` streams grounded answers at the selected depth.
7. **Movie** — `components/movie` sequences sections with Web Speech narration + Framer Motion.

## State (Zustand)

- `stores/document-store.ts` — parsed document, equations, concepts, processing status.
- `stores/tutor-store.ts` — chat history, tutor mode (Beginner→Research).
- `stores/ui-store.ts` — active panel/tab, selected equation/concept.

## Folder map

```
src/
  app/            routes + server actions
  lib/
    ai/           provider abstraction (glm, openrouter, local, index)
    agents/       document | math | visualization | tutor
    pdf/          pdf-parser, structure, equation-detect
    schemas/      zod contracts (document, equation, viz, concept)
  stores/         zustand stores
  components/
    ui/           design-system primitives
    upload/ reader/ math/ tutor/ concept-graph/ viz/ three/ movie/
```

## Rendering & runtime notes (Next.js 16 + React 19)

- Turbopack is the default bundler; PDF.js and Three are loaded as ESM, the PDF worker is wired via
  `new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url)`.
- Heavy client-only modules (PDF.js, R3F canvases) are dynamically imported with `ssr: false`.
- `params`/`searchParams` are async — pages that need them must await.

## Production conventions

- TypeScript strict everywhere; **zod at every AI boundary**.
- Every async surface has explicit loading / empty / error states + sonner toasts.
- No mock logic on shipped paths — the local provider is a real deterministic implementation.
- Visualization and 3D scenes are **registries**, so new types are drop-in.

## Roadmap / deferred

- **Supabase** (auth, saved sessions, sharing) — Phase 4 seam; the document store is serializable
  so persistence is additive.
- Server-side parsing for very large/scanned PDFs (OCR) — current MVP is client-side text PDFs.
