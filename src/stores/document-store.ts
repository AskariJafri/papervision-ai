"use client";

import { create } from "zustand";
import type { ParsedDocument, DocumentSummary } from "@/lib/schemas/document";
import type { EquationExplanation } from "@/lib/schemas/equation";
import type { ConceptGraph } from "@/lib/schemas/concept";

export type DocStatus = "idle" | "parsing" | "ready" | "error";

interface DocumentState {
  document: ParsedDocument | null;
  fileName: string | null;
  status: DocStatus;
  progress: { page: number; total: number };
  error: string | null;

  /** Cache of explanations keyed by `${equationId}:${level}`. */
  explanations: Record<string, EquationExplanation>;
  conceptGraph: ConceptGraph | null;
  summary: DocumentSummary | null;
  analysisStatus: "idle" | "analyzing" | "ready" | "error";

  startParsing: (fileName: string) => void;
  setProgress: (page: number, total: number) => void;
  setDocument: (doc: ParsedDocument) => void;
  setError: (message: string) => void;
  reset: () => void;

  cacheExplanation: (key: string, explanation: EquationExplanation) => void;
  setAnalysis: (summary: DocumentSummary, graph: ConceptGraph) => void;
  setAnalysisStatus: (status: "idle" | "analyzing" | "ready" | "error") => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  document: null,
  fileName: null,
  status: "idle",
  progress: { page: 0, total: 0 },
  error: null,
  explanations: {},
  conceptGraph: null,
  summary: null,
  analysisStatus: "idle",

  startParsing: (fileName) =>
    set({ status: "parsing", fileName, error: null, progress: { page: 0, total: 0 } }),
  setProgress: (page, total) => set({ progress: { page, total } }),
  setDocument: (document) => set({ document, status: "ready", error: null }),
  setError: (error) => set({ status: "error", error }),
  reset: () =>
    set({
      document: null,
      fileName: null,
      status: "idle",
      progress: { page: 0, total: 0 },
      error: null,
      explanations: {},
      conceptGraph: null,
      summary: null,
      analysisStatus: "idle",
    }),

  cacheExplanation: (key, explanation) =>
    set((s) => ({ explanations: { ...s.explanations, [key]: explanation } })),
  setAnalysis: (summary, conceptGraph) =>
    set({ summary, conceptGraph, analysisStatus: "ready" }),
  setAnalysisStatus: (analysisStatus) => set({ analysisStatus }),
}));
