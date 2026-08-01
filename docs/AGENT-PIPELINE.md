# AI Agent Pipeline & Contracts

All agents share one rule: **structured output is validated by zod (`src/lib/schemas`) before it
reaches the UI.** If the LLM is unavailable or returns malformed JSON, the agent falls back to a
deterministic local result of the same shape. The `.claude/skills` files reference these contracts
so they cannot contradict each other.

## Provider abstraction (`src/lib/ai`)

```ts
interface LLMProvider {
  id: "glm" | "openrouter" | "local";
  complete(messages: ChatMessage[], opts?: CompleteOptions): Promise<string>;
  stream(messages: ChatMessage[], opts?: CompleteOptions): AsyncIterable<string>;
}
```

Selection order (`getProvider()`): `PV_AI_PROVIDER` override → GLM (if `GLM_API_KEY`) →
OpenRouter (if `OPENROUTER_API_KEY`) → **local** (always available). GLM/OpenRouter use the
OpenAI-compatible `/chat/completions` shape.

## Agents

### 1. Document Agent — `lib/agents/document-agent.ts`
Input: extracted plain text + heuristic outline. Output: refined `DocumentSummary`
`{ title, abstract, domain, outline: {heading, summary}[], keyConcepts: string[] }`.

### 2. Math Agent — `lib/agents/math-agent.ts`
Input: one equation (LaTeX + surrounding context). Output: `EquationExplanation`:
```jsonc
{
  "latex": "y = mx + b",
  "plainEnglish": "A straight line: output grows steadily with the input.",
  "intuition": "m tilts the line; b lifts it. Together they place any line on the plane.",
  "variables": [{ "symbol": "m", "meaning": "slope — rate of change", "role": "parameter" }],
  "useCases": ["linear regression baseline", "first-order approximations"],
  "level": "beginner | intermediate | advanced | research"
}
```

### 3. Visualization Agent — `lib/agents/visualization-agent.ts`
**Emits VizSpec JSON before any UI code.** This is the single most important contract:
```jsonc
{
  "type": "gradient_descent",      // must be a key in the viz/scene registry
  "dimension": "3d",               // "2d" | "3d"
  "interaction": true,
  "animation": "enabled",          // "enabled" | "disabled"
  "title": "Rolling downhill to the minimum",
  "rationale": "The equation is an optimization step; show the loss surface + descent path.",
  "params": { "surface": "saddle", "learningRate": 0.1, "steps": 40 }
}
```
Registry keys (stable): `function_plot`, `tree`, `flow`, `vector_field`, `distribution`,
`surface_2d`, `neural_network` (2D) · `gradient_descent`, `loss_landscape`, `attention`,
`embeddings`, `matrix_transform` (3D). Unknown types fall back to `function_plot`.

### 4. Tutor Agent — `lib/agents/tutor-agent.ts`
Streams Markdown answers grounded in the parsed document. Honors a `level` knob
(Beginner / Intermediate / Advanced / Research) that changes vocabulary and depth, not correctness.

## Schemas (`src/lib/schemas`)

- `document.ts` — `ParsedDocument`, `Section`, `Figure`, `Reference`, `DocumentSummary`
- `equation.ts` — `Equation`, `EquationExplanation`
- `viz.ts` — `VizSpec` (the registry contract above)
- `concept.ts` — `Concept`, `ConceptGraph` (`nodes`, `edges`)

## Failure handling

Each agent: build prompt → call provider → `schema.safeParse(JSON)`. On any failure, log once and
return the agent's `local*()` deterministic fallback. The UI never sees an unvalidated shape.
