import { z } from "zod";

export const explanationLevel = z.enum([
  "beginner",
  "intermediate",
  "advanced",
  "research",
]);
export type ExplanationLevel = z.infer<typeof explanationLevel>;

export const variableRole = z.enum([
  "variable",
  "parameter",
  "constant",
  "operator",
  "index",
  "function",
]);

export const variableBreakdownSchema = z.object({
  symbol: z.string(),
  meaning: z.string(),
  role: variableRole,
});

export const equationExplanationSchema = z.object({
  latex: z.string(),
  plainEnglish: z.string(),
  intuition: z.string(),
  variables: z.array(variableBreakdownSchema),
  useCases: z.array(z.string()),
  level: explanationLevel,
});

export type VariableBreakdown = z.infer<typeof variableBreakdownSchema>;
export type EquationExplanation = z.infer<typeof equationExplanationSchema>;
