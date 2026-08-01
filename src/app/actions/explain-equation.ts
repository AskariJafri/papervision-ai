"use server";

import { explainEquation } from "@/lib/agents/math-agent";
import { explanationLevel, type EquationExplanation } from "@/lib/schemas/equation";
import { ok, err, type Result } from "@/lib/result";

export interface ExplainEquationInput {
  latex: string;
  context?: string;
  level: string;
}

export async function explainEquationAction(
  input: ExplainEquationInput
): Promise<Result<EquationExplanation>> {
  const latex = input.latex?.trim();
  if (!latex) return err("No equation provided.");

  const levelParsed = explanationLevel.safeParse(input.level);
  const level = levelParsed.success ? levelParsed.data : "intermediate";

  try {
    const explanation = await explainEquation({
      latex,
      context: input.context,
      level,
    });
    return ok(explanation);
  } catch (e) {
    console.error("[explainEquationAction]", e);
    return err("Could not explain this equation. Please try again.");
  }
}
