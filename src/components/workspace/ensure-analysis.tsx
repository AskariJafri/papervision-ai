"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useDocumentStore } from "@/stores/document-store";
import { analyzeDocumentAction } from "@/app/actions/analyze-document";

/** Kicks off document analysis (summary + concept graph) once per document. */
export function EnsureAnalysis() {
  const document = useDocumentStore((s) => s.document);
  const analysisStatus = useDocumentStore((s) => s.analysisStatus);
  const setAnalysis = useDocumentStore((s) => s.setAnalysis);
  const setAnalysisStatus = useDocumentStore((s) => s.setAnalysisStatus);
  const startedFor = useRef<ParsedDocId>(null);

  useEffect(() => {
    if (!document) return;
    if (analysisStatus !== "idle") return;
    if (startedFor.current === document) return;
    startedFor.current = document;

    setAnalysisStatus("analyzing");
    analyzeDocumentAction(document).then((res) => {
      if (res.ok) setAnalysis(res.data.summary, res.data.conceptGraph);
      else {
        setAnalysisStatus("error");
        toast.error(res.error);
      }
    });
  }, [document, analysisStatus, setAnalysis, setAnalysisStatus]);

  return null;
}

type ParsedDocId = object | null;
