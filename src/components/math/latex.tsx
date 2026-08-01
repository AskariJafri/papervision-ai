"use client";

import { InlineMath, BlockMath } from "react-katex";
import { cn } from "@/lib/utils";

interface LatexProps {
  math: string;
  block?: boolean;
  className?: string;
}

/**
 * Render LaTeX with KaTeX. Best-effort PDF-extracted source may be malformed,
 * so `renderError` falls back to the raw source instead of throwing.
 */
export function Latex({ math, block = false, className }: LatexProps) {
  const renderError = () => (
    <code className="font-mono text-xs text-muted-foreground">{math}</code>
  );

  return (
    <span className={cn(block && "block w-full overflow-x-auto", className)}>
      {block ? (
        <BlockMath math={math} errorColor="#fca5a5" renderError={renderError} />
      ) : (
        <InlineMath math={math} errorColor="#fca5a5" renderError={renderError} />
      )}
    </span>
  );
}
