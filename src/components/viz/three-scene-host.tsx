"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Pause, Play, Move3d } from "lucide-react";
import type { VizSpec } from "@/lib/schemas/viz";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// The 3D engine is heavy and WebGL-only; load it client-side on demand.
const SceneCanvas = dynamic(
  () => import("@/components/three/scene-canvas").then((m) => m.SceneCanvas),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[440px] w-full rounded-lg" />,
  }
);

export function ThreeSceneHost({ spec }: { spec: VizSpec }) {
  const [animate, setAnimate] = useState(spec.animation === "enabled");

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Move3d className="size-3.5" /> Drag to orbit · scroll to zoom
        </span>
        <Button variant="outline" size="sm" onClick={() => setAnimate((a) => !a)}>
          {animate ? <Pause className="size-4" /> : <Play className="size-4" />}
          {animate ? "Pause" : "Play"}
        </Button>
      </div>
      <SceneCanvas spec={spec} animate={animate} />
    </div>
  );
}
