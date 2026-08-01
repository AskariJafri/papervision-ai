"use client";

import { GraduationCap } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUIStore } from "@/stores/ui-store";
import type { ExplanationLevel } from "@/lib/schemas/equation";

const LEVELS: { value: ExplanationLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "research", label: "Research" },
];

export function LevelSelect() {
  const level = useUIStore((s) => s.level);
  const setLevel = useUIStore((s) => s.setLevel);

  return (
    <Select value={level} onValueChange={(v) => setLevel(v as ExplanationLevel)}>
      <SelectTrigger className="w-[150px]">
        <span className="flex items-center gap-2">
          <GraduationCap className="size-4 text-muted-foreground" />
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        {LEVELS.map((l) => (
          <SelectItem key={l.value} value={l.value}>
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
