---
name: ui-design-system
description: PaperVision AI's premium, dark-first UI system inspired by Linear, Stripe, Vercel, and Raycast. Use when building or reviewing any UI in the app. Enforces tokens, spacing, motion, and restraint.
---

# UI Design System

Elite AI-SaaS feel: calm, dense, fast. Premium comes from restraint, not decoration.

## Foundations

- **Dark-first.** Tokens live in `globals.css` as HSL channels (`--background`, `--card`, `--primary`
  = violet, `--accent` = cyan, `--muted`, `--border`, `--ring`). Use Tailwind semantic classes
  (`bg-card`, `text-muted-foreground`, `border-border`) — never hard-coded hex.
- **Type**: Geist Sans for UI, Geist Mono for code/numbers. Tight tracking on headings.
- **Radius**: `--radius` (0.75rem) scale via `rounded-md/lg`.
- **Spacing**: 4px base; generous breathing room; align to an 8px rhythm.

## Components

- Primitives in `components/ui` (Button, Card, Tabs, Badge, Select, Tooltip, ScrollArea, Textarea,
  Skeleton). Compose these; don't re-style raw HTML controls.
- Surfaces: `bg-card/60` + `border-border`; use `.pv-glass` sparingly for floating bars.
- Ambient depth: `.pv-aurora` backdrop + `.pv-grid` behind heroes. Light gradients only.

## Motion (Framer Motion)

- Subtle and purposeful: fade/slide ≤ 16px, 0.4–0.6s, ease `[0.22, 1, 0.36, 1]`, small stagger.
- Animate on enter / state change — never idle looping in content areas.
- Respect `prefers-reduced-motion`.

## Math & data readability

- Equations render with KaTeX on `bg-muted` cards; allow horizontal scroll, never clip.
- Keep contrast high; `text-muted-foreground` for secondary, full `text-foreground` for primary.

## Avoid

- Generic admin dashboards, heavy shadows, neon, glassmorphism overload, random flashy animation,
  clutter. If a pixel isn't earning attention, remove it.
