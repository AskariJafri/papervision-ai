# PaperVision AI

Turn static technical PDFs (AI/ML, math, physics, finance) into **interactive, explorable learning
experiences** — step-by-step equation intuition, a clickable concept graph, 2D/3D simulations, a
grounded AI tutor, and a narrated **Paper Movie Mode**.

> Upload a paper → it gets parsed, explained, visualized, and tutorable — all in the browser.

## Highlights

- **Client-side PDF parsing** (PDF.js) — structure, equations, figures and references, no upload storage.
- **Equation intelligence** — every formula gets plain-English meaning, intuition, a variable
  breakdown, and use cases, at four depth levels (Beginner → Research).
- **Concept graph** — a clickable D3 force-directed map of the paper's ideas.
- **Visualization engine** — a Visualization Agent emits a **VizSpec JSON** that a registry renders as
  2D (D3/SVG) charts or **3D React Three Fiber** scenes (gradient descent, loss landscape, attention,
  embeddings, matrix transforms).
- **AI tutor** — streaming, grounded answers at your selected depth.
- **Paper Movie Mode** — auto-generated narrated walkthrough (Web Speech API + animated slides).

## AI providers (pluggable, optional)

The app **runs with zero API keys** using a real deterministic local explainer/tutor. Add a key to
unlock full LLM output:

```bash
cp .env.example .env.local
# then set GLM_API_KEY (GLM-4.5, OpenAI-compatible) — or OPENROUTER_API_KEY
```

Selection order: `PV_AI_PROVIDER` override → GLM → OpenRouter → local fallback. Secrets stay
server-side (server actions + the `/api/tutor` route).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

A sample paper is included at `public/sample-paper.pdf` (regenerate with `node scripts/make-test-pdf.cjs`).

## Tech stack

Next.js 16 (App Router) · TypeScript (strict) · Tailwind v4 · React Three Fiber + Drei · Framer Motion ·
Zustand · D3 · KaTeX · Zod · sonner.

## Architecture

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/AGENT-PIPELINE.md`](docs/AGENT-PIPELINE.md).
Project conventions and the AI agent contracts also live in [`.claude/skills/`](.claude/skills).

```
src/
  app/         routes + server actions + /api/tutor
  lib/ai       provider abstraction (GLM / OpenRouter / local)
  lib/agents   document · math · visualization · tutor
  lib/pdf      client PDF.js parsing + structure/equation heuristics
  lib/schemas  zod contracts (document · equation · viz · concept)
  components/  ui · upload · reader · math · concept-graph · viz · three · tutor · movie
  stores/      zustand (document · ui · tutor)
```

## Roadmap (deferred)

- **Supabase** — accounts, saved sessions, sharing (the document store is serializable, so persistence
  is additive).
- Server-side OCR for scanned / image-only PDFs.

## Verification

```bash
npm run build      # type-checked production build
npx tsc --noEmit   # strict typecheck
npx eslint .       # lint
```
