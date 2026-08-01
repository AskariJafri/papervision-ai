"use client";

import { useMemo } from "react";

const W = 600;
const H = 360;

export function Surface2D({ params }: { params: Record<string, unknown> }) {
  const surface = (typeof params.surface === "string" ? params.surface : "bowl") as
    | "bowl"
    | "saddle"
    | "ripple";

  const cells = useMemo(() => {
    const f = (x: number, y: number) => {
      if (surface === "saddle") return x * x - y * y;
      if (surface === "ripple") return Math.cos(3 * Math.hypot(x, y));
      return x * x + y * y; // bowl
    };
    const cols = 40;
    const rows = 24;
    const cw = W / cols;
    const ch = H / rows;
    const vals: { x: number; y: number; v: number }[] = [];
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const gx = (i / (cols - 1)) * 3 - 1.5;
        const gy = (j / (rows - 1)) * 3 - 1.5;
        const v = f(gx, gy);
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
        vals.push({ x: i * cw, y: j * ch, v });
      }
    }
    return { vals, cw, ch, lo, hi };
  }, [surface]);

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-md">
        {cells.vals.map((c, i) => {
          const t = (c.v - cells.lo) / (cells.hi - cells.lo || 1);
          // low = accent (valley), high = primary (peak)
          const hue = 199 + t * 57;
          return (
            <rect
              key={i}
              x={c.x}
              y={c.y}
              width={cells.cw + 0.5}
              height={cells.ch + 0.5}
              fill={`hsl(${hue} 80% ${28 + (1 - t) * 18}%)`}
            />
          );
        })}
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">
        {surface} surface (top-down heatmap; dark = minimum)
      </figcaption>
    </figure>
  );
}
