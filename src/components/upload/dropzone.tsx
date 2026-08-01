"use client";

import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useDocumentStore } from "@/stores/document-store";

export function Dropzone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { status, progress, fileName, startParsing, setProgress, setDocument, setError } =
    useDocumentStore();

  const handleFile = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        toast.error("Please choose a PDF file.");
        return;
      }
      startParsing(file.name);
      try {
        // Lazy-load PDF.js only in the browser, on demand.
        const { parsePdf } = await import("@/lib/pdf");
        const doc = await parsePdf(file, (page, total) => setProgress(page, total));
        setDocument(doc);
        toast.success(`Parsed “${file.name}” — ${doc.equations.length} equations found.`);
      } catch (e) {
        console.error(e);
        setError("Could not parse this PDF. It may be scanned or image-only.");
        toast.error("Could not parse this PDF.");
      }
    },
    [startParsing, setProgress, setDocument, setError]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const isParsing = status === "parsing";
  const pct = progress.total ? Math.round((progress.page / progress.total) * 100) : 0;

  return (
    <div className="mx-auto w-full max-w-xl">
      <motion.button
        type="button"
        onClick={() => !isParsing && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isParsing) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        whileHover={{ scale: isParsing ? 1 : 1.005 }}
        className={cn(
          "group flex w-full flex-col items-center justify-center gap-4 rounded-xl border border-dashed px-8 py-14 text-center transition-colors",
          dragging ? "border-primary bg-primary/5" : "border-border bg-card/40 hover:border-primary/50",
          isParsing && "pointer-events-none"
        )}
      >
        {isParsing ? (
          <>
            <Loader2 className="size-10 animate-spin text-primary" />
            <div className="w-full max-w-xs">
              <div className="flex items-center justify-center gap-2 text-sm text-foreground">
                <FileText className="size-4" />
                <span className="truncate">{fileName}</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  animate={{ width: `${Math.max(pct, 8)}%` }}
                  transition={{ ease: "easeOut" }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Reading page {progress.page} of {progress.total || "…"}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-105">
              <UploadCloud className="size-7" />
            </div>
            <div>
              <p className="font-medium">Drop a PDF here, or click to browse</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Technical papers work best — AI, math, physics, ML, finance.
              </p>
            </div>
          </>
        )}
      </motion.button>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
