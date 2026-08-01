"use client";

import { create } from "zustand";
import { uid } from "@/lib/utils";
import { useDocumentStore } from "./document-store";
import { useUIStore } from "./ui-store";

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface TutorState {
  messages: TutorMessage[];
  streaming: boolean;
  ask: (question: string) => Promise<void>;
  reset: () => void;
}

export const useTutorStore = create<TutorState>((set, get) => ({
  messages: [],
  streaming: false,

  reset: () => set({ messages: [], streaming: false }),

  ask: async (question: string) => {
    const text = question.trim();
    if (!text || get().streaming) return;

    const doc = useDocumentStore.getState().document;
    if (!doc) return;
    const summary = useDocumentStore.getState().summary;
    const level = useUIStore.getState().level;

    const userMsg: TutorMessage = { id: uid("m"), role: "user", content: text };
    const assistantMsg: TutorMessage = { id: uid("m"), role: "assistant", content: "" };
    set((s) => ({ messages: [...s.messages, userMsg, assistantMsg], streaming: true }));

    const history = [...get().messages.filter((m) => m.id !== assistantMsg.id)].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const context = {
      title: doc.title,
      domain: summary?.domain,
      headings: doc.sections.map((s) => s.heading),
      excerpt: doc.fullText,
    };

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history, context, level }),
      });
      if (!res.ok || !res.body) throw new Error(`tutor ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        const current = acc;
        set((s) => ({
          messages: s.messages.map((m) => (m.id === assistantMsg.id ? { ...m, content: current } : m)),
        }));
      }
    } catch (e) {
      console.error(e);
      set((s) => ({
        messages: s.messages.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: "The tutor is unavailable right now. Please try again." }
            : m
        ),
      }));
    } finally {
      set({ streaming: false });
    }
  },
}));
