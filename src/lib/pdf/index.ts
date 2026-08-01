"use client";

import { parsePdfToLines, type ProgressFn } from "./pdf-parser";
import { buildDocument } from "./structure";
import { parsedDocumentSchema, type ParsedDocument } from "@/lib/schemas/document";

export type { ProgressFn } from "./pdf-parser";

/** Parse a PDF File into a validated, structured ParsedDocument (client-side). */
export async function parsePdf(file: File, onProgress?: ProgressFn): Promise<ParsedDocument> {
  const buffer = await file.arrayBuffer();
  const raw = await parsePdfToLines(buffer, onProgress);
  const doc = buildDocument(raw);
  // Validate our own output so the rest of the app can trust the shape.
  return parsedDocumentSchema.parse(doc);
}
