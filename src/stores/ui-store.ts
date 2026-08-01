"use client";

import { create } from "zustand";
import type { ExplanationLevel } from "@/lib/schemas/equation";

export type WorkspaceTab = "reader" | "equations" | "concepts" | "visualize" | "tutor" | "movie";

interface UIState {
  level: ExplanationLevel;
  activeTab: WorkspaceTab;
  selectedEquationId: string | null;
  selectedConceptId: string | null;

  setLevel: (level: ExplanationLevel) => void;
  setActiveTab: (tab: WorkspaceTab) => void;
  selectEquation: (id: string | null) => void;
  selectConcept: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  level: "intermediate",
  activeTab: "reader",
  selectedEquationId: null,
  selectedConceptId: null,

  setLevel: (level) => set({ level }),
  setActiveTab: (activeTab) => set({ activeTab }),
  selectEquation: (selectedEquationId) => set({ selectedEquationId }),
  selectConcept: (selectedConceptId) => set({ selectedConceptId }),
}));
