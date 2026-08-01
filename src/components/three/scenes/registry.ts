import type { ComponentType } from "react";
import type { VizType } from "@/lib/schemas/viz";
import { PlaceholderScene } from "./placeholder";
import { GradientDescentScene } from "./gradient-descent";
import { LossLandscapeScene } from "./loss-landscape";
import { AttentionScene } from "./attention";
import { EmbeddingsScene } from "./embeddings";
import { MatrixTransformScene } from "./matrix-transform";

export interface SceneProps {
  params: Record<string, unknown>;
  animate: boolean;
}

export type SceneComponent = ComponentType<SceneProps>;

/** Registry of 3D scenes keyed by VizSpec type. Unmapped types fall back to a placeholder. */
const SCENES: Partial<Record<VizType, SceneComponent>> = {
  gradient_descent: GradientDescentScene,
  loss_landscape: LossLandscapeScene,
  attention: AttentionScene,
  embeddings: EmbeddingsScene,
  matrix_transform: MatrixTransformScene,
};

export function getScene(type: VizType): SceneComponent {
  return SCENES[type] ?? PlaceholderScene;
}

export function registerScene(type: VizType, scene: SceneComponent) {
  SCENES[type] = scene;
}
