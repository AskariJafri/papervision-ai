"use client";

import { useMemo } from "react";

type FnName = "linear" | "sigmoid" | "relu" | "tanh" | "exp" | "log" | "softplus";

const FNS: Record<FnName, (x: number) => number> = {
  linear: (x) => 0.5 * x,
  sigmoid: (x) => 1 / (1 + Math.exp(-x)),
  relu: (x) => Math.max(0, x),
  tanh: (x) => Math.tanh(x),
  exp: (x) => Math.exp(x),
  log: (x) => Math.log(Math.abs(x) + 1e-3),
  softplus: (x) => Math.log(1 + Math.exp(x)),
};

const W = 600;
const H = 360;
const PAD = 36;

export function FunctionPlot({ params }: { params: Record<string, unknown> }) {
  const fnName = (typeof params.fn === "string" ? params.fn : "linear") as FnName;
  const fn = FNS[fnName] ?? FNS.linear;

  const { path, yMin, yMax, x0, y0 } = useMemo(() => {
    const xs: number[] = [];
    for (let i = 0; i <= 160; i++) xs.push(-6 + (12 * i) / 160);
    const ys = xs.map(fn);
    const lo = Math.min(...ys, 0);
    const hi = Math.max(...ys, 0);
    const sx = (x: number) => PAD + ((x + 6) / 12) * (W - 2 * PAD);
    const sy = (y: number) => H - PAD - ((y - lo) / (hi - lo || 1)) * (H - 2 * PAD);
    const d = xs.map((x, i) => `${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(ys[i]).toFixed(1)}`).join(" ");
    return { path: d, yMin: lo, yMax: hi, x0: sx(0), y0: sy(0) };
  }, [fn]);

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {/* axes */}
        <line x1={PAD} y1={y0} x2={W - PAD} y2={y0} stroke="hsl(var(--border))" />
        <line x1={x0} y1={PAD} x2={x0} y2={H - PAD} stroke="hsl(var(--border))" />
        <path d={path} fill="none" stroke="hsl(var(--primary))" strokeWidth={2.5} />
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">
        {fnName}(x) over x ∈ [−6, 6] · range [{yMin.toFixed(1)}, {yMax.toFixed(1)}]
      </figcaption>
    </figure>
  );
}
