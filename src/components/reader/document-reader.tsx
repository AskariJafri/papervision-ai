"use client";

import { cn } from "@/lib/utils";
import type { ParsedDocument } from "@/lib/schemas/document";

export function DocumentReader({ document }: { document: ParsedDocument }) {
  return (
    <article className="mx-auto max-w-3xl space-y-8 pb-24">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{document.title}</h1>
      </header>

      {document.sections.length === 0 ? (
        <p className="text-muted-foreground">
          No clear section structure was detected. The full text is still available to the tutor.
        </p>
      ) : (
        document.sections.map((s) => (
          <section key={s.id} id={`sec-${s.id}`} className="scroll-mt-20">
            <Heading level={s.level}>{s.heading}</Heading>
            {s.text && (
              <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">{s.text}</p>
            )}
          </section>
        ))
      )}
    </article>
  );
}

function Heading({ level, children }: { level: number; children: React.ReactNode }) {
  const cls = cn(
    "font-semibold tracking-tight text-foreground",
    level === 1 && "text-xl",
    level === 2 && "text-lg",
    level >= 3 && "text-base"
  );
  if (level === 1) return <h2 className={cls}>{children}</h2>;
  if (level === 2) return <h3 className={cls}>{children}</h3>;
  return <h4 className={cls}>{children}</h4>;
}
