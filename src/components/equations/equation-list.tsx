"use client";

import { Sigma } from "lucide-react";
import { EquationCard } from "@/components/math/equation-card";
import type { ParsedDocument } from "@/lib/schemas/document";

export function EquationList({ document }: { document: ParsedDocument }) {
  if (document.equations.length === 0) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <Sigma className="size-6" />
        </div>
        <h3 className="font-medium">No equations detected</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          This paper may use image-based equations, or be light on math. The reader and tutor still work.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-3 pb-24">
      <p className="text-sm text-muted-foreground">
        {document.equations.length} equations found. Pick a depth level in the top bar, then expand any
        equation for an intuition-first breakdown.
      </p>
      {document.equations.map((eq, i) => (
        <EquationCard key={eq.id} equation={eq} index={i} />
      ))}
    </div>
  );
}
