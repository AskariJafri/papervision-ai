"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Boxes, Code2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Latex } from "@/components/math/latex";
import { VizRenderer } from "./registry";
import { useDocumentStore } from "@/stores/document-store";
import { planVisualizationAction } from "@/app/actions/plan-visualization";
import type { VizSpec } from "@/lib/schemas/viz";
import { cn } from "@/lib/utils";

interface Subject {
  key: string;
  label: string;
  latex?: string;
  subject: string;
  context?: string;
}

export function VisualizePanel() {
  const document = useDocumentStore((s) => s.document)!;
  const summary = useDocumentStore((s) => s.summary);

  const subjects = useMemo<Subject[]>(() => {
    const nnDemo: Subject = {
      key: "nn-demo",
      label: "Neural network (live)",
      subject: "neural network forward pass through layers showing each neuron activation",
      context: "Interactive multilayer perceptron forward pass.",
    };
    const eqs: Subject[] = document.equations.map((e, i) => ({
      key: e.id,
      label: `Equation ${i + 1}`,
      latex: e.latex,
      subject: e.latex,
      context: e.context,
    }));
    const concepts: Subject[] = (summary?.keyConcepts ?? []).slice(0, 6).map((c) => ({
      key: `concept-${c}`,
      label: c,
      subject: c,
      context: `Concept from “${document.title}”.`,
    }));
    return [nnDemo, ...eqs, ...concepts];
  }, [document, summary]);

  const [activeKey, setActiveKey] = useState<string | null>(subjects[0]?.key ?? null);
  const [spec, setSpec] = useState<VizSpec | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [pending, startTransition] = useTransition();

  const active = subjects.find((s) => s.key === activeKey) ?? null;

  useEffect(() => {
    if (!active) return;
    startTransition(async () => {
      const res = await planVisualizationAction({ subject: active.subject, context: active.context });
      if (res.ok) setSpec(res.data);
      else toast.error(res.error);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  if (subjects.length === 0) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        Nothing to visualize yet — no equations or concepts were detected.
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      {/* subject list */}
      <div className="space-y-1">
        <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Pick something to visualize
        </div>
        {subjects.map((s) => (
          <button
            key={s.key}
            onClick={() => setActiveKey(s.key)}
            className={cn(
              "block w-full truncate rounded-md border px-3 py-2 text-left text-sm transition-colors",
              activeKey === s.key
                ? "border-primary/50 bg-primary/10 text-foreground"
                : "border-border bg-card/40 text-muted-foreground hover:bg-muted/40"
            )}
          >
            {s.latex ? (
              <span className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{s.label}:</span>
                <span className="truncate">
                  <Latex math={s.latex} />
                </span>
              </span>
            ) : (
              s.label
            )}
          </button>
        ))}
      </div>

      {/* detail */}
      <div className="space-y-4">
        {pending || !spec ? (
          <Skeleton className="h-[480px] w-full rounded-lg" />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>
                <Boxes className="size-3.5" /> {spec.type}
              </Badge>
              <Badge variant="muted">{spec.dimension.toUpperCase()}</Badge>
              {spec.interaction && <Badge variant="accent">interactive</Badge>}
              {spec.animation === "enabled" && <Badge variant="success">animated</Badge>}
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                onClick={() => setShowJson((v) => !v)}
              >
                <Code2 className="size-4" /> {showJson ? "Hide" : "Show"} VizSpec
              </Button>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-medium">
                <Wand2 className="size-4 text-primary" /> {spec.title}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{spec.rationale}</p>
            </div>

            {showJson && (
              <pre className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 text-xs">
                <code>{JSON.stringify(spec, null, 2)}</code>
              </pre>
            )}

            <div className="rounded-lg border border-border bg-card/40 p-4">
              <VizRenderer spec={spec} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
