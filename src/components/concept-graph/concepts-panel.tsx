"use client";

import { MessageSquareText, Network } from "lucide-react";
import { ConceptGraph } from "./concept-graph";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDocumentStore } from "@/stores/document-store";
import { useUIStore } from "@/stores/ui-store";
import { useTutorStore } from "@/stores/tutor-store";

export function ConceptsPanel() {
  const conceptGraph = useDocumentStore((s) => s.conceptGraph);
  const summary = useDocumentStore((s) => s.summary);
  const analysisStatus = useDocumentStore((s) => s.analysisStatus);
  const selectedConceptId = useUIStore((s) => s.selectedConceptId);
  const selectConcept = useUIStore((s) => s.selectConcept);
  const setActiveTab = useUIStore((s) => s.setActiveTab);
  const askTutor = useTutorStore((s) => s.ask);

  if (analysisStatus === "analyzing" || (!conceptGraph && analysisStatus !== "error")) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!conceptGraph) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        Analysis unavailable. Try re-uploading the paper.
      </div>
    );
  }

  const selected = conceptGraph.nodes.find((n) => n.id === selectedConceptId) ?? null;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <div className="rounded-lg border border-border bg-card/40 p-2">
        <ConceptGraph
          graph={conceptGraph}
          selectedId={selectedConceptId}
          onSelect={selectConcept}
        />
      </div>

      <div className="space-y-4">
        {summary && (
          <div className="rounded-lg border border-border bg-card/60 p-4">
            <div className="mb-2 flex flex-wrap gap-1.5">
              <Badge>{summary.domain}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{summary.abstract}</p>
          </div>
        )}

        <div className="rounded-lg border border-border bg-card/60 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Network className="size-4 text-primary" />
            {selected ? selected.label : "Select a concept"}
          </div>
          {selected ? (
            <>
              <p className="text-sm text-muted-foreground">{selected.summary}</p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-3 w-full"
                onClick={() => {
                  askTutor(`Explain the concept of "${selected.label}" from this paper.`);
                  setActiveTab("tutor");
                }}
              >
                <MessageSquareText className="size-4" /> Ask the tutor
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Click any node to see what it means and ask the tutor about it. Larger nodes appear more
              often in the paper.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
