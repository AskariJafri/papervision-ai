"use client";

import { useMemo, useState } from "react";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  type SimulationNodeDatum,
} from "d3-force";
import { motion } from "framer-motion";
import type { ConceptGraph as ConceptGraphData } from "@/lib/schemas/concept";
import { cn } from "@/lib/utils";

const W = 820;
const H = 520;

interface SimNode extends SimulationNodeDatum {
  id: string;
  label: string;
  summary: string;
  weight: number;
}
interface SimLink {
  source: string | SimNode;
  target: string | SimNode;
  relation: string;
}

function radius(weight: number) {
  return 10 + weight * 22;
}

export function ConceptGraph({
  graph,
  onSelect,
  selectedId,
}: {
  graph: ConceptGraphData;
  onSelect?: (id: string | null) => void;
  selectedId?: string | null;
}) {
  const [hover, setHover] = useState<string | null>(null);

  // Compute a static layout once per graph.
  const { nodes, links } = useMemo(() => {
    const simNodes: SimNode[] = graph.nodes.map((n) => ({ ...n }));
    const simLinks: SimLink[] = graph.edges.map((e) => ({ ...e }));

    const sim = forceSimulation<SimNode>(simNodes)
      .force(
        "link",
        forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance(120)
          .strength(0.5)
      )
      .force("charge", forceManyBody().strength(-420))
      .force("center", forceCenter(W / 2, H / 2))
      .force("collide", forceCollide<SimNode>().radius((d) => radius(d.weight) + 16))
      .stop();

    sim.tick(320);

    // Clamp into the viewBox with padding.
    for (const n of simNodes) {
      const r = radius(n.weight) + 4;
      n.x = Math.max(r, Math.min(W - r, n.x ?? W / 2));
      n.y = Math.max(r, Math.min(H - r, n.y ?? H / 2));
    }
    return { nodes: simNodes, links: simLinks };
  }, [graph]);

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const active = hover ?? selectedId ?? null;
  const neighbors = useMemo(() => {
    if (!active) return new Set<string>();
    const set = new Set<string>([active]);
    for (const l of links) {
      const s = typeof l.source === "string" ? l.source : l.source.id;
      const t = typeof l.target === "string" ? l.target : l.target.id;
      if (s === active) set.add(t);
      if (t === active) set.add(s);
    }
    return set;
  }, [active, links]);

  if (graph.nodes.length === 0) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        No concepts extracted yet.
      </div>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-full max-h-[70vh] w-full select-none"
      role="img"
      aria-label="Concept graph"
    >
      <g>
        {links.map((l, i) => {
          const s = byId.get(typeof l.source === "string" ? l.source : l.source.id);
          const t = byId.get(typeof l.target === "string" ? l.target : l.target.id);
          if (!s || !t) return null;
          const dim = active && !(neighbors.has(s.id) && neighbors.has(t.id));
          return (
            <line
              key={i}
              x1={s.x}
              y1={s.y}
              x2={t.x}
              y2={t.y}
              stroke="hsl(var(--border))"
              strokeWidth={1.2}
              opacity={dim ? 0.15 : 0.7}
            />
          );
        })}
      </g>

      <g>
        {nodes.map((n) => {
          const r = radius(n.weight);
          const isActive = active === n.id;
          const dim = active ? !neighbors.has(n.id) : false;
          return (
            <motion.g
              key={n.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: dim ? 0.35 : 1 }}
              transition={{ duration: 0.3 }}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHover(n.id)}
              onMouseLeave={() => setHover(null)}
              onClick={() => onSelect?.(selectedId === n.id ? null : n.id)}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={r}
                className={cn(isActive ? "fill-primary" : "fill-primary/30")}
                stroke={isActive ? "hsl(var(--primary))" : "hsl(var(--border))"}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <text
                x={n.x}
                y={(n.y ?? 0) + r + 14}
                textAnchor="middle"
                className="fill-foreground text-[12px] font-medium"
                style={{ pointerEvents: "none" }}
              >
                {n.label.length > 22 ? n.label.slice(0, 21) + "…" : n.label}
              </text>
            </motion.g>
          );
        })}
      </g>
    </svg>
  );
}
