---
name: react-three-fiber-expert
description: Build performant, modular React Three Fiber scenes for PaperVision AI's 3D engine. Use when creating or editing anything under components/three. Enforces a reusable scene architecture and R3F performance rules (React 19, R3F v9, drei v10).
---

# React Three Fiber Expert

Owns the 3D engine. Every scene is a self-contained, registry-addressable module.

## Scene architecture

- One folder/file per scene under `components/three/scenes/`, default-exporting a component that
  takes typed `params` from a `VizSpec`.
- Register in `components/three/scenes/registry.ts` keyed by the VizSpec `type`.
- A single shared `<SceneCanvas>` wrapper provides `<Canvas>`, lights, `OrbitControls`, and the
  loading fallback. Scenes never create their own `<Canvas>`.
- The canvas host is dynamically imported with `ssr: false` (no WebGL on the server).

## Performance rules (non-negotiable)

1. **Never allocate in the render path.** Create `THREE.Vector3/Color/Matrix4` once (module scope or
   `useMemo`), then mutate inside `useFrame`.
2. Animate with `useFrame` + refs — do **not** drive per-frame motion through React state.
3. Reuse geometries/materials; prefer `<instancedMesh>` for >50 repeated objects (embeddings, tokens).
4. Cap work: `dpr={[1, 2]}`, `frameloop="demand"` for static scenes, throttle heavy effects.
5. Dispose is handled by R3F on unmount — don't hold THREE objects in module-global mutable arrays
   across scene swaps.
6. Keep meshes low-poly; use `drei` helpers (`<Line>`, `<Text>`, `<Grid>`, `<Float>`) over custom shaders unless needed.

## Conventions

- Units are abstract; keep scenes roughly within a 10×10×10 box centered at origin.
- Expose animation controls (play/pause/speed) via props, fed by the workspace UI.
- Color from the design tokens (primary violet, accent cyan) for visual coherence.
- Defer visualization-type selection to **ai-visualization-engineer**; this skill only renders.
