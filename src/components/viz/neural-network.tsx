"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createNetwork, forward, type Activation } from "@/lib/nn/network";
import { cn } from "@/lib/utils";

const W = 760;
const H = 460;
const PADX = 72;
const PADY = 42;
const R = 17;

interface Selected {
  layer: number;
  idx: number;
}

function parseLayers(params: Record<string, unknown>): number[] {
  const raw = params.layers;
  if (Array.isArray(raw) && raw.every((n) => typeof n === "number" && n > 0)) {
    return (raw as number[]).slice(0, 6).map((n) => Math.min(8, Math.round(n)));
  }
  return [3, 5, 4, 2];
}

export function NeuralNetwork({ params }: { params: Record<string, unknown> }) {
  const layers = useMemo(() => parseLayers(params), [params]);
  const net = useMemo(() => createNetwork(layers, 42), [layers]);

  const [fn, setFn] = useState<Activation>(
    (typeof params.activation === "string" ? params.activation : "relu") as Activation
  );
  const [input, setInput] = useState<number[]>(() =>
    Array.from({ length: layers[0] }, (_, i) => [0.8, -0.4, 0.6, 0.3, -0.7, 0.5][i] ?? 0.2)
  );
  const [selected, setSelected] = useState<Selected | null>(null);
  const [flow, setFlow] = useState<number>(-1);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const L = layers.length - 1;
  const result = useMemo(() => forward(net, input, fn), [net, input, fn]);

  // Animate the signal propagating layer-by-layer (flow reset happens in the Run handler).
  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setFlow((f) => {
        if (f >= L) {
          setPlaying(false);
          return L;
        }
        return f + 1;
      });
    }, 650);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, L]);

  const toggleRun = () => {
    if (playing) {
      setPlaying(false);
    } else {
      setFlow(0);
      setPlaying(true);
    }
  };

  const layerX = (l: number) => PADX + (l * (W - 2 * PADX)) / L;
  const neuronY = (size: number, idx: number) =>
    size === 1 ? H / 2 : PADY + (idx * (H - 2 * PADY)) / (size - 1);

  // Per-layer magnitude for color scaling.
  const maxAbs = result.a.map((layer) => Math.max(1e-6, ...layer.map((v) => Math.abs(v))));

  const neuronFill = (l: number, j: number) => {
    const v = result.a[l][j];
    const inten = Math.min(1, Math.abs(v) / maxAbs[l]);
    const hue = v >= 0 ? 256 : 199; // violet vs cyan
    const light = 16 + inten * 46;
    return `hsl(${hue} 85% ${light}%)`;
  };

  const selectedComputation = useMemo(() => {
    if (!selected || selected.layer < 1) return null;
    const { layer, idx } = selected;
    const prevA = result.a[layer - 1];
    const weights = net.W[layer][idx];
    const terms = prevA.map((a, i) => ({ a, w: weights[i], prod: a * weights[i] }));
    return { terms, bias: net.b[layer][idx], z: result.z[layer][idx], out: result.a[layer][idx] };
  }, [selected, result, net]);

  return (
    <div className="space-y-3">
      {/* controls */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="muted">{layers.join(" → ")} MLP</Badge>
        <div className="ml-auto flex items-center gap-2">
          <Select value={fn} onValueChange={(v) => setFn(v as Activation)}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relu">ReLU</SelectItem>
              <SelectItem value="sigmoid">Sigmoid</SelectItem>
              <SelectItem value="tanh">tanh</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInput((arr) => arr.map(() => Math.round((Math.random() * 2 - 1) * 10) / 10))}
          >
            <Shuffle className="size-4" /> Random
          </Button>
          <Button variant="outline" size="sm" onClick={toggleRun}>
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            {playing ? "Pause" : "Run"}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_250px]">
        {/* network */}
        <div className="rounded-lg border border-border bg-[radial-gradient(60%_60%_at_50%_25%,hsl(230_22%_11%),hsl(230_24%_7%))] p-1">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            {/* edges */}
            {Array.from({ length: L }, (_, lm) => {
              const l = lm + 1;
              return layers[l] && (
                <g key={`edges-${l}`}>
                  {Array.from({ length: layers[l] }).map((_, j) =>
                    Array.from({ length: layers[l - 1] }).map((_, i) => {
                      const w = net.W[l][j][i];
                      const sel = selected && selected.layer === l && selected.idx === j;
                      const dim = selected ? !sel : false;
                      const pos = w >= 0;
                      return (
                        <line
                          key={`${l}-${j}-${i}`}
                          x1={layerX(l - 1)}
                          y1={neuronY(layers[l - 1], i)}
                          x2={layerX(l)}
                          y2={neuronY(layers[l], j)}
                          stroke={pos ? "hsl(256 90% 70%)" : "hsl(199 89% 62%)"}
                          strokeWidth={sel ? 1.2 + Math.min(3, Math.abs(w) * 2) : 0.6 + Math.min(2, Math.abs(w))}
                          opacity={dim ? 0.05 : sel ? 0.95 : 0.18 + Math.min(0.4, Math.abs(w) * 0.3)}
                        />
                      );
                    })
                  )}
                </g>
              );
            })}

            {/* neurons */}
            {layers.map((size, l) =>
              Array.from({ length: size }).map((_, j) => {
                const x = layerX(l);
                const y = neuronY(size, j);
                const isSel = selected?.layer === l && selected?.idx === j;
                const inFlow = flow === l;
                const v = result.a[l][j];
                return (
                  <g
                    key={`n-${l}-${j}`}
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelected(isSel ? null : { layer: l, idx: j })}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={R}
                      fill={neuronFill(l, j)}
                      stroke={isSel ? "hsl(48 96% 60%)" : inFlow ? "#fff" : "hsl(var(--border))"}
                      strokeWidth={isSel ? 3 : inFlow ? 2 : 1.2}
                      className={cn(inFlow && "pv-pulse")}
                    />
                    <text x={x} y={y + 4} textAnchor="middle" className="fill-white text-[10px] font-medium">
                      {v.toFixed(2)}
                    </text>
                  </g>
                );
              })
            )}

            {/* layer labels */}
            {layers.map((size, l) => (
              <text
                key={`lab-${l}`}
                x={layerX(l)}
                y={H - 10}
                textAnchor="middle"
                className="fill-muted-foreground text-[11px]"
              >
                {l === 0 ? "input" : l === L ? "output" : `hidden ${l}`}
              </text>
            ))}
          </svg>
        </div>

        {/* inspector + inputs */}
        <div className="space-y-3">
          <div className="rounded-lg border border-border bg-card/60 p-3">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Inputs (drag to feed the net)
            </div>
            <div className="space-y-2">
              {input.map((val, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-8 font-mono text-xs text-muted-foreground">x{i + 1}</span>
                  <input
                    type="range"
                    min={-1}
                    max={1}
                    step={0.1}
                    value={val}
                    onChange={(e) =>
                      setInput((arr) => arr.map((v, k) => (k === i ? Number(e.target.value) : v)))
                    }
                    className="h-1 flex-1 accent-[hsl(var(--primary))]"
                  />
                  <span className="w-8 text-right font-mono text-xs">{val.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card/60 p-3">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Neuron inspector
            </div>
            {selected === null ? (
              <p className="text-xs text-muted-foreground">
                Click any neuron to see exactly how its value is computed.
              </p>
            ) : selected.layer === 0 ? (
              <p className="text-sm">
                Input neuron <span className="font-mono">x{selected.idx + 1}</span> ={" "}
                <span className="font-mono text-primary">{input[selected.idx].toFixed(2)}</span>
              </p>
            ) : selectedComputation ? (
              <div className="space-y-1.5 text-xs">
                <div className="text-muted-foreground">
                  {selected.layer === L ? "output" : `hidden ${selected.layer}`} · neuron {selected.idx + 1}
                </div>
                <div className="max-h-32 space-y-0.5 overflow-y-auto font-mono">
                  {selectedComputation.terms.map((t, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <span className="text-muted-foreground">
                        w{i + 1}·a{i + 1} = {t.w.toFixed(2)}·{t.a.toFixed(2)}
                      </span>
                      <span className={t.prod >= 0 ? "text-primary" : "text-accent"}>
                        {t.prod >= 0 ? "+" : ""}
                        {t.prod.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between gap-2 text-muted-foreground">
                    <span>bias</span>
                    <span>{selectedComputation.bias >= 0 ? "+" : ""}{selectedComputation.bias.toFixed(2)}</span>
                  </div>
                </div>
                <div className="border-t border-border pt-1.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">z = Σ + b</span>
                    <span>{selectedComputation.z.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      a = {selected.layer === L ? "softmax" : fn}(z)
                    </span>
                    <span className="font-semibold text-primary">{selectedComputation.out.toFixed(3)}</span>
                  </div>
                </div>
                {selected.layer === L && (
                  <div className="text-[11px] text-muted-foreground">
                    output is a probability ({(selectedComputation.out * 100).toFixed(1)}%)
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Node color = activation (violet positive · cyan negative), edge = weight. Drag inputs or hit
        Run to watch the signal flow forward.
      </p>
    </div>
  );
}
