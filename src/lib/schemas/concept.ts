import { z } from "zod";

export const conceptSchema = z.object({
  id: z.string(),
  label: z.string(),
  summary: z.string(),
  /** Relative importance 0..1 — drives node size in the graph. */
  weight: z.number().min(0).max(1).default(0.5),
});

export const conceptEdgeSchema = z.object({
  source: z.string(),
  target: z.string(),
  relation: z.string().default("relates to"),
});

export const conceptGraphSchema = z.object({
  nodes: z.array(conceptSchema),
  edges: z.array(conceptEdgeSchema),
});

export type Concept = z.infer<typeof conceptSchema>;
export type ConceptEdge = z.infer<typeof conceptEdgeSchema>;
export type ConceptGraph = z.infer<typeof conceptGraphSchema>;
