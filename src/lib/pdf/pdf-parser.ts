"use client";

import * as pdfjsLib from "pdfjs-dist";
import type { TextItem } from "pdfjs-dist/types/src/display/api";

// Wire the worker for Turbopack: resolves to a bundled asset URL.
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export interface PdfLine {
  text: string;
  page: number;
  /** PDF user-space y (larger = higher on the page). */
  y: number;
  xStart: number;
  /** Approximate font size, used for heading detection. */
  fontSize: number;
}

export interface RawPdf {
  pageCount: number;
  lines: PdfLine[];
  fullText: string;
}

interface PositionedItem {
  str: string;
  x: number;
  y: number;
  size: number;
}

/** Group same-line text items (close y) into a single line, ordered left→right. */
function itemsToLines(items: PositionedItem[], page: number): PdfLine[] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: PdfLine[] = [];
  let current: PositionedItem[] = [];
  let currentY: number | null = null;

  const flush = () => {
    if (!current.length) return;
    const ordered = [...current].sort((a, b) => a.x - b.x);
    const text = ordered
      .map((i) => i.str)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (text) {
      lines.push({
        text,
        page,
        y: currentY ?? ordered[0].y,
        xStart: ordered[0].x,
        fontSize: Math.max(...ordered.map((i) => i.size)),
      });
    }
    current = [];
  };

  for (const item of sorted) {
    if (currentY === null || Math.abs(item.y - currentY) <= 2.5) {
      current.push(item);
      currentY = currentY === null ? item.y : (currentY + item.y) / 2;
    } else {
      flush();
      current = [item];
      currentY = item.y;
    }
  }
  flush();
  return lines;
}

export type ProgressFn = (done: number, total: number) => void;

/** Parse a PDF File/ArrayBuffer into positioned lines + flattened text. */
export async function parsePdfToLines(
  source: ArrayBuffer,
  onProgress?: ProgressFn
): Promise<RawPdf> {
  const doc = await pdfjsLib.getDocument({ data: source }).promise;
  const pageCount = doc.numPages;
  const allLines: PdfLine[] = [];

  for (let p = 1; p <= pageCount; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();

    const items: PositionedItem[] = content.items
      .filter((it): it is TextItem => "str" in it)
      .map((it) => ({
        str: it.str,
        x: it.transform[4] as number,
        y: it.transform[5] as number,
        size: Math.abs(it.transform[0] as number) || it.height || 10,
      }))
      .filter((it) => it.str.trim().length > 0);

    allLines.push(...itemsToLines(items, p));
    onProgress?.(p, pageCount);
    page.cleanup();
  }

  await doc.cleanup();

  const fullText = allLines.map((l) => l.text).join("\n");
  return { pageCount, lines: allLines, fullText };
}
