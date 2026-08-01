"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense } from "react";
import type { VizSpec } from "@/lib/schemas/viz";
import type { SceneProps } from "./scenes/registry";
import { GradientDescentScene } from "./scenes/gradient-descent";
import { LossLandscapeScene } from "./scenes/loss-landscape";
import { AttentionScene } from "./scenes/attention";
import { EmbeddingsScene } from "./scenes/embeddings";
import { MatrixTransformScene } from "./scenes/matrix-transform";
import { PlaceholderScene } from "./scenes/placeholder";

function Scene({ type, ...props }: SceneProps & { type: VizSpec["type"] }) {
  switch (type) {
    case "gradient_descent":
      return <GradientDescentScene {...props} />;
    case "loss_landscape":
      return <LossLandscapeScene {...props} />;
    case "attention":
      return <AttentionScene {...props} />;
    case "embeddings":
      return <EmbeddingsScene {...props} />;
    case "matrix_transform":
      return <MatrixTransformScene {...props} />;
    default:
      return <PlaceholderScene {...props} />;
  }
}

/**
 * Shared host for every 3D scene: one <Canvas>, lights, and orbit controls.
 * Individual scenes never create their own Canvas (see react-three-fiber-expert skill).
 */
export function SceneCanvas({ spec, animate }: { spec: VizSpec; animate?: boolean }) {
  const isAnimating = animate ?? spec.animation === "enabled";

  return (
    <div className="h-[440px] w-full overflow-hidden rounded-lg border border-border bg-[radial-gradient(60%_60%_at_50%_30%,hsl(230_22%_12%),hsl(230_24%_7%))]">
      <Canvas camera={{ position: [6, 5, 8], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[6, 10, 6]} intensity={1.1} />
        <directionalLight position={[-6, -4, -6]} intensity={0.3} color="#7dd3fc" />
        <Suspense fallback={null}>
          <Scene type={spec.type} params={spec.params} animate={isAnimating} />
        </Suspense>
        <OrbitControls enablePan={false} minDistance={4} maxDistance={20} />
      </Canvas>
    </div>
  );
}
