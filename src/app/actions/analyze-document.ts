"use server";

import { analyzeDocument, type DocumentAnalysis } from "@/lib/agents/document-agent";
import { parsedDocumentSchema, type ParsedDocument } from "@/lib/schemas/document";
import { ok, err, type Result } from "@/lib/result";

export async function analyzeDocumentAction(
  document: ParsedDocument
): Promise<Result<DocumentAnalysis>> {
  const parsed = parsedDocumentSchema.safeParse(document);
  if (!parsed.success) return err("Invalid document payload.");

  try {
    const analysis = await analyzeDocument(parsed.data);
    return ok(analysis);
  } catch (e) {
    console.error("[analyzeDocumentAction]", e);
    return err("Could not analyze this document.");
  }
}
