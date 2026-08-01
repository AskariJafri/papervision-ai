"use client";

import { useMemo } from "react";

const W = 600;
const H = 360;
const PAD = 36;

export function Distribution({ params }: { params: Record<string, unknown> }) {
  const mean = typeof params.mean === "number" ? params.mean : 0;
  const std = typeof params.std === "number" ? Math.max(0.2, params.std) : 1;

  const { area, line } = useMemo(() => {
    const pdf = (x: number) => Math.exp(-((x - mean) ** 2) / (2 * std * std)) / (std * Math.sqrt(2 * Math.PI));
    const xs: number[] = [];
    for (let i = 0; i <= 160; i++) xs.push(-6 + (12 * i) / 160);
    const ys = xs.map(pdf);
    const hi = Math.max(...ys);
    const sx = (x: number) => PAD + ((x + 6) / 12) * (W - 2 * PAD);
    const sy = (y: number) => H - PAD - (y / (hi || 1)) * (H - 2 * PAD);
    const l = xs.map((x, i) => `${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(ys[i]).toFixed(1)}`).join(" ");
    const a = `${l} L${sx(6).toFixed(1)},${(H - PAD).toFixed(1)} L${sx(-6).toFixed(1)},${(H - PAD).toFixed(1)} Z`;
    return { area: a, line: l };
  }, [mean, std]);

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="hsl(var(--border))" />
        <path d={area} fill="hsl(var(--primary))" opacity={0.18} />
        <path d={line} fill="none" stroke="hsl(var(--primary))" strokeWidth={2.5} />
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">
        Gaussian · μ = {mean}, σ = {std}
      </figcaption>
    </figure>
  );
}
