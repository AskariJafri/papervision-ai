"use server";

import { planVisualization } from "@/lib/agents/visualization-agent";
import type { VizSpec } from "@/lib/schemas/viz";
import { ok, err, type Result } from "@/lib/result";

export async function planVisualizationAction(input: {
  subject: string;
  context?: string;
}): Promise<Result<VizSpec>> {
  if (!input.subject?.trim()) return err("Nothing to visualize.");
  try {
    const spec = await planVisualization(input);
    return ok(spec);
  } catch (e) {
    console.error("[planVisualizationAction]", e);
    return err("Could not plan a visualization.");
  }
}
