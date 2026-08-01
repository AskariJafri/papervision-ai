"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown, Lightbulb, Variable, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Latex } from "./latex";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { EquationRef } from "@/lib/schemas/document";
import { useUIStore } from "@/stores/ui-store";
import { useDocumentStore } from "@/stores/document-store";
import { explainEquationAction } from "@/app/actions/explain-equation";

export function EquationCard({ equation, index }: { equation: EquationRef; index: number }) {
  const level = useUIStore((s) => s.level);
  const explanations = useDocumentStore((s) => s.explanations);
  const cacheExplanation = useDocumentStore((s) => s.cacheExplanation);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const key = `${equation.id}:${level}`;
  const explanation = explanations[key];

  const runExplain = () => {
    setOpen(true);
    if (explanation) return;
    startTransition(async () => {
      const res = await explainEquationAction({
        latex: equation.latex,
        context: equation.context,
        level,
      });
      if (res.ok) cacheExplanation(key, res.data);
      else toast.error(res.error);
    });
  };

  return (
    <div className="rounded-lg border border-border bg-card/60 transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-4 p-4">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="muted">Eq. {index + 1}</Badge>
            <span className="text-xs text-muted-foreground">p.{equation.page}</span>
          </div>
          <div className="overflow-x-auto rounded-md bg-muted/50 px-3 py-2.5">
            <Latex math={equation.latex} block />
          </div>
        </div>
        <Button
          size="sm"
          variant={explanation ? "secondary" : "primary"}
          onClick={open ? () => setOpen(false) : runExplain}
          className="shrink-0"
        >
          {explanation ? (
            <>
              <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
              {open ? "Hide" : "Show"}
            </>
          ) : (
            <>
              <Sparkles className="size-4" /> Explain
            </>
          )}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-border px-4 py-4">
              {pending && !explanation ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : explanation ? (
                <Explanation explanation={explanation} />
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Explanation({
  explanation,
}: {
  explanation: NonNullable<ReturnType<typeof useDocumentStore.getState>["explanations"][string]>;
}) {
  return (
    <div className="space-y-4 text-sm">
      <p className="text-base font-medium text-foreground">{explanation.plainEnglish}</p>

      <Section icon={Lightbulb} label="Intuition">
        <p className="text-muted-foreground">{explanation.intuition}</p>
      </Section>

      {explanation.variables.length > 0 && (
        <Section icon={Variable} label="Variables">
          <ul className="space-y-1.5">
            {explanation.variables.map((v, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-2">
                <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-primary">
                  <Latex math={v.symbol} />
                </span>
                <span className="text-muted-foreground">{v.meaning}</span>
                <Badge variant="outline" className="ml-auto text-[10px]">
                  {v.role}
                </Badge>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {explanation.useCases.length > 0 && (
        <Section icon={Wrench} label="Where it's used">
          <div className="flex flex-wrap gap-1.5">
            {explanation.useCases.map((u, i) => (
              <Badge key={i} variant="accent">
                {u}
              </Badge>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </div>
      {children}
    </div>
  );
}
