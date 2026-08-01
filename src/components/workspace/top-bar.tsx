"use client";

import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { LevelSelect } from "./level-select";
import { useDocumentStore } from "@/stores/document-store";

export function TopBar() {
  const fileName = useDocumentStore((s) => s.fileName);
  const reset = useDocumentStore((s) => s.reset);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border/60 px-4 pv-glass">
      <div className="flex min-w-0 items-center gap-3">
        <Link href="/">
          <Logo withText={false} />
        </Link>
        {fileName && (
          <div className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <FileText className="size-4 shrink-0" />
            <span className="truncate">{fileName}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <LevelSelect />
        <Button variant="outline" size="sm" onClick={reset}>
          <Plus className="size-4" /> New paper
        </Button>
      </div>
    </header>
  );
}
