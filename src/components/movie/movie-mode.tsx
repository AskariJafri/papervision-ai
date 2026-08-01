"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clapperboard, Play, Pause, SkipBack, SkipForward, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Latex } from "@/components/math/latex";
import { ConceptGraph } from "@/components/concept-graph/concept-graph";
import { useNarrator } from "./use-narrator";
import { buildMovieScript, type MovieStep } from "@/lib/movie/build-script";
import { useDocumentStore } from "@/stores/document-store";
import { useUIStore } from "@/stores/ui-store";
import { explainEquationAction } from "@/app/actions/explain-equation";
import { cn } from "@/lib/utils";

export function MovieMode() {
  const document = useDocumentStore((s) => s.document)!;
  const summary = useDocumentStore((s) => s.summary);
  const explanations = useDocumentStore((s) => s.explanations);
  const cacheExplanation = useDocumentStore((s) => s.cacheExplanation);
  const level = useUIStore((s) => s.level);
  const { supported, speak, cancel } = useNarrator();

  const [steps, setSteps] = useState<MovieStep[] | null>(null);
  const [building, setBuilding] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const indexRef = useRef(0);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const generate = async () => {
    setBuilding(true);
    // Ensure the first equations have explanations for richer narration.
    const eqMap: Record<string, (typeof explanations)[string]> = {};
    for (const eq of document.equations.slice(0, 3)) {
      const key = `${eq.id}:${level}`;
      if (explanations[key]) {
        eqMap[eq.id] = explanations[key];
        continue;
      }
      const res = await explainEquationAction({ latex: eq.latex, context: eq.context, level });
      if (res.ok) {
        cacheExplanation(key, res.data);
        eqMap[eq.id] = res.data;
      }
    }
    const script = buildMovieScript(document, summary, eqMap);
    setSteps(script);
    setIndex(0);
    setBuilding(false);
  };

  // Narrate the current step while playing; advance on narration end.
  useEffect(() => {
    if (!steps || !playing) return;
    if (muted) {
      const t = setTimeout(() => {
        const next = indexRef.current + 1;
        if (next < steps.length) setIndex(next);
        else setPlaying(false);
      }, 4200);
      return () => clearTimeout(t);
    }
    speak(steps[index].narration, () => {
      const next = indexRef.current + 1;
      if (next < steps.length) setIndex(next);
      else setPlaying(false);
    });
    return () => cancel();
  }, [index, playing, steps, muted, speak, cancel]);

  if (!steps) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
          <Clapperboard className="size-7" />
        </div>
        <h3 className="text-lg font-medium">Paper Movie Mode</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
          Generate a narrated, animated walkthrough — title, big picture, key sections and equations,
          then how the ideas connect.
        </p>
        <Button className="mt-6" onClick={generate} disabled={building}>
          <Clapperboard className="size-4" /> {building ? "Generating…" : "Generate movie"}
        </Button>
        {!supported && (
          <p className="mt-3 text-xs text-muted-foreground">
            Voice narration isn&apos;t available in this browser — slides will auto-advance silently.
          </p>
        )}
      </div>
    );
  }

  const step = steps[index];
  const pct = ((index + 1) / steps.length) * 100;

  const goPlay = () => {
    if (index >= steps.length - 1) setIndex(0);
    setPlaying(true);
  };
  const goPause = () => {
    setPlaying(false);
    cancel();
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* Stage */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-[radial-gradient(70%_70%_at_50%_20%,hsl(230_22%_12%),hsl(230_24%_7%))]">
        <div className="pv-grid absolute inset-0 opacity-40" aria-hidden />
        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center"
          >
            <StepContent step={step} conceptGraph={useDocumentStore.getState().conceptGraph} />
          </motion.div>
        </AnimatePresence>

        <Badge variant="muted" className="absolute left-3 top-3">
          {index + 1} / {steps.length}
        </Badge>
      </div>

      {/* progress */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full bg-gradient-to-r from-primary to-accent" animate={{ width: `${pct}%` }} />
      </div>

      {/* controls */}
      <div className="mt-4 flex items-center justify-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => setIndex(Math.max(0, index - 1))}>
          <SkipBack className="size-4" />
        </Button>
        {playing ? (
          <Button size="icon" className="size-11" onClick={goPause}>
            <Pause className="size-5" />
          </Button>
        ) : (
          <Button size="icon" className="size-11" onClick={goPlay}>
            <Play className="size-5" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIndex(Math.min(steps.length - 1, index + 1))}
        >
          <SkipForward className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setPlaying(false);
            cancel();
            setIndex(0);
          }}
        >
          <RotateCcw className="size-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setMuted((m) => !m)}>
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </Button>
      </div>

      {/* narration caption */}
      <p className="mt-4 text-center text-sm text-muted-foreground">{step.narration}</p>
    </div>
  );
}

function StepContent({
  step,
  conceptGraph,
}: {
  step: MovieStep;
  conceptGraph: ReturnType<typeof useDocumentStore.getState>["conceptGraph"];
}) {
  switch (step.kind) {
    case "title":
      return (
        <div>
          <h2 className="text-balance text-3xl font-semibold tracking-tight pv-text-gradient">
            {step.title}
          </h2>
          {step.body && (
            <Badge className="mt-4" variant="muted">
              {step.body}
            </Badge>
          )}
        </div>
      );
    case "equation":
      return (
        <div className="w-full max-w-xl">
          <div className="rounded-lg bg-muted/40 px-4 py-3">
            <Latex math={step.latex ?? ""} block />
          </div>
          {step.explanation && (
            <p className="mt-4 text-pretty text-base text-foreground">{step.explanation.plainEnglish}</p>
          )}
        </div>
      );
    case "concepts":
      return conceptGraph ? (
        <div className="h-full w-full">
          <ConceptGraph graph={conceptGraph} />
        </div>
      ) : (
        <p className="text-muted-foreground">{step.body}</p>
      );
    default:
      return (
        <div className="max-w-xl">
          <h3 className={cn("font-semibold tracking-tight", step.kind === "abstract" ? "text-xl" : "text-2xl")}>
            {step.title}
          </h3>
          {step.body && <p className="mt-3 text-pretty text-muted-foreground">{step.body}</p>}
        </div>
      );
  }
}
