"use client";

import { useMemo } from "react";

const W = 600;
const H = 360;

type FieldKind = "rotational" | "radial" | "saddle";

export function VectorField({ params }: { params: Record<string, unknown> }) {
  const kind = (typeof params.field === "string" ? params.field : "rotational") as FieldKind;

  const arrows = useMemo(() => {
    const f = (x: number, y: number): [number, number] => {
      if (kind === "radial") return [x, y];
      if (kind === "saddle") return [x, -y];
      return [-y, x]; // rotational
    };
    const out: { x: number; y: number; dx: number; dy: number }[] = [];
    const cols = 13;
    const rows = 8;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const gx = (i / (cols - 1)) * 2 - 1;
        const gy = (j / (rows - 1)) * 2 - 1;
        const [vx, vy] = f(gx, gy);
        const mag = Math.hypot(vx, vy) || 1;
        const len = 18;
        out.push({
          x: 30 + (i / (cols - 1)) * (W - 60),
          y: 30 + (j / (rows - 1)) * (H - 60),
          dx: (vx / mag) * len,
          dy: (vy / mag) * len,
        });
      }
    }
    return out;
  }, [kind]);

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <defs>
          <marker id="vf-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="hsl(var(--accent))" />
          </marker>
        </defs>
        {arrows.map((a, i) => (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={a.x + a.dx}
            y2={a.y + a.dy}
            stroke="hsl(var(--accent))"
            strokeWidth={1.6}
            markerEnd="url(#vf-arrow)"
            opacity={0.8}
          />
        ))}
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">{kind} vector field</figcaption>
    </figure>
  );
}
