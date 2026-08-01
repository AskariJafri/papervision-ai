import { z } from "zod";

export const sectionSchema = z.object({
  id: z.string(),
  heading: z.string(),
  level: z.number().int().min(1).max(4),
  text: z.string(),
  page: z.number().int().min(1),
});

export const figureSchema = z.object({
  id: z.string(),
  label: z.string(),
  caption: z.string(),
  page: z.number().int().min(1),
});

export const referenceSchema = z.object({
  id: z.string(),
  raw: z.string(),
});

export const equationRefSchema = z.object({
  id: z.string(),
  latex: z.string(),
  /** Surrounding text used by the Math Agent to disambiguate meaning. */
  context: z.string(),
  page: z.number().int().min(1),
});

export const parsedDocumentSchema = z.object({
  title: z.string(),
  pageCount: z.number().int().min(0),
  sections: z.array(sectionSchema),
  equations: z.array(equationRefSchema),
  figures: z.array(figureSchema),
  references: z.array(referenceSchema),
  /** Flattened plain text, kept for tutor grounding + document agent. */
  fullText: z.string(),
});

/** Refined outline produced by the Document Agent (server-side). */
export const documentSummarySchema = z.object({
  title: z.string(),
  abstract: z.string(),
  domain: z.string(),
  outline: z.array(z.object({ heading: z.string(), summary: z.string() })),
  keyConcepts: z.array(z.string()),
});

export type Section = z.infer<typeof sectionSchema>;
export type Figure = z.infer<typeof figureSchema>;
export type Reference = z.infer<typeof referenceSchema>;
export type EquationRef = z.infer<typeof equationRefSchema>;
export type ParsedDocument = z.infer<typeof parsedDocumentSchema>;
export type DocumentSummary = z.infer<typeof documentSummarySchema>;
