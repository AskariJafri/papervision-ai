---
name: product-mindset
description: Enforce MVP-first, incremental delivery and prevent overengineering across PaperVision AI. Use when scoping a feature, deciding what to build next, or reviewing whether a change earns its complexity.
---

# Product Mindset

Ship the smallest thing that delivers the core value: a static paper becoming explorable.

## Principles

1. **MVP first, always.** Build the thinnest end-to-end slice before breadth. Upload → parse →
   explain must work before concept graphs, 3D, or movie mode get polish.
2. **Incremental, runnable milestones.** Every milestone leaves the app working. No big-bang branches.
3. **Real over mock.** No placeholder logic on shipped paths. The local AI provider is a *real*
   deterministic implementation, not a stub.
4. **Earn complexity.** A new dependency, abstraction, or config must remove more pain than it adds.
   Prefer a registry + plain functions over frameworks.
5. **User value per feature.** Each feature answers "what can the user now *do* with their paper?"

## Guardrails (push back when you see these)

- Building Phase 3/4 surface before Phase 1 is solid.
- Adding auth/DB/billing before the core loop is delightful (Supabase is a Phase-4 seam).
- Generic CRUD dashboards, settings sprawl, premature multi-tenant abstractions.
- "We might need it later" code with no current consumer.

## Decision test

Before adding something, ask: *Does a first-time user uploading one paper benefit today?* If not,
write it down in the roadmap and move on. Defer to the milestone plan in `docs/ARCHITECTURE.md`.
