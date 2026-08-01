"use client";

const W = 600;
const H = 200;

export function Flow({ params }: { params: Record<string, unknown> }) {
  const steps = (Array.isArray(params.steps) ? (params.steps as string[]) : null) ?? [
    "Input",
    "Transform",
    "Combine",
    "Output",
  ];

  const n = steps.length;
  const boxW = 110;
  const gap = (W - n * boxW) / (n + 1);

  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <defs>
          <marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill="hsl(var(--muted-foreground))" />
          </marker>
        </defs>
        {steps.map((s, i) => {
          const x = gap + i * (boxW + gap);
          const y = H / 2 - 26;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={boxW}
                height={52}
                rx={10}
                fill="hsl(var(--card))"
                stroke="hsl(var(--primary))"
                strokeWidth={1.5}
              />
              <text x={x + boxW / 2} y={H / 2 + 4} textAnchor="middle" className="fill-foreground text-[12px]">
                {s}
              </text>
              {i < n - 1 && (
                <line
                  x1={x + boxW}
                  y1={H / 2}
                  x2={x + boxW + gap}
                  y2={H / 2}
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={1.5}
                  markerEnd="url(#flow-arrow)"
                />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">Process flow</figcaption>
    </figure>
  );
}
