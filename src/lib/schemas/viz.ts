import { z } from "zod";

/** Stable registry keys. Keep in sync with the viz + scene registries. */
export const vizType = z.enum([
  // 2D (D3 / SVG)
  "function_plot",
  "tree",
  "flow",
  "vector_field",
  "distribution",
  "surface_2d",
  "neural_network",
  // 3D (React Three Fiber)
  "gradient_descent",
  "loss_landscape",
  "attention",
  "embeddings",
  "matrix_transform",
]);
export type VizType = z.infer<typeof vizType>;

export const vizSpecSchema = z.object({
  type: vizType,
  dimension: z.enum(["2d", "3d"]),
  interaction: z.boolean(),
  animation: z.enum(["enabled", "disabled"]),
  title: z.string(),
  rationale: z.string(),
  /** Free-form, scene-specific parameters. Scenes must have sane defaults. */
  params: z.record(z.string(), z.unknown()).default({}),
});

export type VizSpec = z.infer<typeof vizSpecSchema>;

export const THREE_D_TYPES: VizType[] = [
  "gradient_descent",
  "loss_landscape",
  "attention",
  "embeddings",
  "matrix_transform",
];

export function isThreeD(type: VizType) {
  return THREE_D_TYPES.includes(type);
}
