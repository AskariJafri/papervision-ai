"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, MessageSquareText, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Markdown } from "./markdown";
import { useTutorStore } from "@/stores/tutor-store";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Summarize this paper in 3 sentences.",
  "What problem does this paper solve?",
  "Explain the key equation step by step.",
  "What are the main limitations?",
];

export function TutorPanel() {
  const messages = useTutorStore((s) => s.messages);
  const streaming = useTutorStore((s) => s.streaming);
  const ask = useTutorStore((s) => s.ask);
  const level = useUIStore((s) => s.level);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const submit = () => {
    const text = input.trim();
    if (!text || streaming) return;
    setInput("");
    ask(text);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-3xl flex-col">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pb-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
              <MessageSquareText className="size-6" />
            </div>
            <h3 className="mt-4 font-medium">Ask the tutor anything</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Answers are grounded in your paper. Change depth with the level selector — currently{" "}
              <Badge variant="muted" className="align-middle">
                {level}
              </Badge>
            </p>
            <div className="mt-6 grid w-full max-w-md gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="rounded-lg border border-border bg-card/50 px-3 py-2 text-left text-sm transition-colors hover:border-primary/40 hover:bg-muted/40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => <MessageBubble key={m.id} role={m.role} content={m.content} />)
        )}
      </div>

      <div className="border-t border-border/60 pt-3">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Ask about this paper…  (Enter to send, Shift+Enter for newline)"
            rows={1}
            className="max-h-32 min-h-[44px] flex-1"
          />
          <Button onClick={submit} disabled={!input.trim() || streaming} size="icon" className="size-11">
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  role,
  content,
}: {
  role: "user" | "assistant";
  content: string;
}) {
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3", isUser && "flex-row-reverse")}
    >
      <div
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full",
          isUser ? "bg-muted text-foreground" : "bg-primary/15 text-primary"
        )}
      >
        {isUser ? <User className="size-4" /> : <Sparkles className="size-4" />}
      </div>
      <div
        className={cn(
          "max-w-[85%] rounded-lg px-4 py-2.5",
          isUser ? "bg-primary text-primary-foreground" : "border border-border bg-card/60"
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm">{content}</p>
        ) : content ? (
          <Markdown content={content} />
        ) : (
          <span className="inline-flex gap-1">
            <span className="pv-pulse size-1.5 rounded-full bg-muted-foreground" />
            <span className="pv-pulse size-1.5 rounded-full bg-muted-foreground [animation-delay:0.2s]" />
            <span className="pv-pulse size-1.5 rounded-full bg-muted-foreground [animation-delay:0.4s]" />
          </span>
        )}
      </div>
    </motion.div>
  );
}
