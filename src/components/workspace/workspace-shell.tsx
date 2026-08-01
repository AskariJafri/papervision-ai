"use client";

import { motion } from "framer-motion";
import { BookOpen, Sigma, Sparkles, AlertTriangle, Network, Boxes, MessageSquareText, Clapperboard } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dropzone } from "@/components/upload/dropzone";
import { Outline } from "./outline";
import { TopBar } from "./top-bar";
import { EnsureAnalysis } from "./ensure-analysis";
import { DocumentReader } from "@/components/reader/document-reader";
import { EquationList } from "@/components/equations/equation-list";
import { ConceptsPanel } from "@/components/concept-graph/concepts-panel";
import { VisualizePanel } from "@/components/viz/visualize-panel";
import { TutorPanel } from "@/components/tutor/tutor-panel";
import { MovieMode } from "@/components/movie/movie-mode";
import { useDocumentStore } from "@/stores/document-store";
import { useUIStore, type WorkspaceTab } from "@/stores/ui-store";

export function WorkspaceShell() {
  const status = useDocumentStore((s) => s.status);
  const document = useDocumentStore((s) => s.document);
  const error = useDocumentStore((s) => s.error);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      {status === "ready" && document ? (
        <LoadedWorkspace />
      ) : (
        <UploadView errored={status === "error"} error={error} />
      )}
    </div>
  );
}

function UploadView({ errored, error }: { errored: boolean; error: string | null }) {
  return (
    <main className="relative flex flex-1 items-center justify-center px-5 py-16">
      <div className="pv-grid absolute inset-0 -z-10 h-80" aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl text-center"
      >
        <Badge variant="muted" className="mx-auto">
          <Sparkles className="size-3.5 text-primary" />
          Upload to begin
        </Badge>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight">Bring a paper to life</h1>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Drop in a technical PDF. We&apos;ll extract its structure and equations right here in your browser.
        </p>

        <div className="mt-8">
          <Dropzone />
        </div>

        {errored && error && (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-destructive">
            <AlertTriangle className="size-4" />
            {error}
          </div>
        )}
      </motion.div>
    </main>
  );
}

const TABS: { value: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "reader", label: "Reader", icon: BookOpen },
  { value: "equations", label: "Equations", icon: Sigma },
  { value: "concepts", label: "Concepts", icon: Network },
  { value: "visualize", label: "Visualize", icon: Boxes },
  { value: "tutor", label: "Tutor", icon: MessageSquareText },
  { value: "movie", label: "Movie", icon: Clapperboard },
];

function LoadedWorkspace() {
  const document = useDocumentStore((s) => s.document)!;
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);
  const tab = TABS.some((t) => t.value === activeTab) ? activeTab : "reader";

  return (
    <div className="flex flex-1 overflow-hidden">
      <EnsureAnalysis />
      <Outline document={document} />

      <main className="flex flex-1 flex-col overflow-hidden">
        <Tabs value={tab} onValueChange={(v) => setActiveTab(v as WorkspaceTab)} className="flex flex-1 flex-col overflow-hidden">
          <div className="border-b border-border/60 px-4 py-2.5">
            <TabsList className="flex-wrap">
              {TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value}>
                  <t.icon className="size-4" />
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <ScrollArea className="flex-1">
            <div className="px-5 py-6">
              <TabsContent value="reader">
                <DocumentReader document={document} />
              </TabsContent>
              <TabsContent value="equations">
                <EquationList document={document} />
              </TabsContent>
              <TabsContent value="concepts">
                <ConceptsPanel />
              </TabsContent>
              <TabsContent value="visualize">
                <VisualizePanel />
              </TabsContent>
              <TabsContent value="tutor">
                <TutorPanel />
              </TabsContent>
              <TabsContent value="movie">
                <MovieMode />
              </TabsContent>
            </div>
          </ScrollArea>
        </Tabs>
      </main>
    </div>
  );
}
