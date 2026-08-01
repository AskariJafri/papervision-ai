"use client";

import { Sigma, ImageIcon, BookMarked, Layers } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ParsedDocument } from "@/lib/schemas/document";

export function Outline({ document }: { document: ParsedDocument }) {
  const stats = [
    { icon: Layers, label: "Sections", value: document.sections.length },
    { icon: Sigma, label: "Equations", value: document.equations.length },
    { icon: ImageIcon, label: "Figures", value: document.figures.length },
    { icon: BookMarked, label: "References", value: document.references.length },
  ];

  const scrollTo = (id: string) => {
    const el = window.document.getElementById(`sec-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border/60 lg:block">
      <ScrollArea className="h-full">
        <div className="space-y-5 p-4">
          <div>
            <h2 className="line-clamp-3 text-sm font-semibold leading-snug">{document.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{document.pageCount} pages</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="rounded-md border border-border bg-card/50 p-2.5">
                <s.icon className="size-4 text-primary" />
                <div className="mt-1.5 text-lg font-semibold leading-none">{s.value}</div>
                <div className="text-[11px] text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          <div>
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Outline
            </div>
            <nav className="space-y-0.5">
              {document.sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={cn(
                    "block w-full truncate rounded px-2 py-1 text-left text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground",
                    s.level === 1 && "font-medium text-foreground",
                    s.level === 2 && "pl-4",
                    s.level >= 3 && "pl-6 text-xs"
                  )}
                  title={s.heading}
                >
                  {s.heading}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
