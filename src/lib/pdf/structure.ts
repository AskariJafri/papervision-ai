import { uid } from "@/lib/utils";
import type { ParsedDocument, Section, EquationRef, Figure, Reference } from "@/lib/schemas/document";
import type { PdfLine, RawPdf } from "./pdf-parser";
import { equationScore, toLatex } from "./equation-detect";

const NUMBERED_HEADING = /^(\d+(?:\.\d+)*)\.?\s+([A-Z].{0,80})$/;
const ALLCAPS_HEADING = /^[A-Z][A-Z0-9 \-:&]{2,40}$/;
const FIGURE = /^(fig(?:ure)?|table)\s*\.?\s*(\d+)[:.\s]*(.*)$/i;
const REFS_HEADING = /^(references|bibliography)\s*$/i;

function median(nums: number[]): number {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

interface HeadingInfo {
  level: number;
  heading: string;
}

function detectHeading(line: PdfLine, bodySize: number): HeadingInfo | null {
  const text = line.text.trim();
  if (text.length > 90) return null;
  // Displayed equations are often set in a larger font than body text; never
  // let an equation be mistaken for a heading.
  if (equationScore(text) >= 3) return null;

  const numbered = text.match(NUMBERED_HEADING);
  if (numbered) {
    const level = Math.min(numbered[1].split(".").length, 4);
    return { level, heading: text };
  }

  const words = text.split(/\s+/).length;
  if (line.fontSize >= bodySize * 1.18 && words <= 12 && text.length >= 3) {
    const level = line.fontSize >= bodySize * 1.5 ? 1 : line.fontSize >= bodySize * 1.3 ? 2 : 3;
    return { level, heading: text };
  }

  if (ALLCAPS_HEADING.test(text) && words <= 8) {
    return { level: 1, heading: text };
  }
  return null;
}

/** Build a structured document from parsed PDF lines. */
export function buildDocument(raw: RawPdf): ParsedDocument {
  const { lines, pageCount, fullText } = raw;
  const proseSizes = lines.filter((l) => l.text.length > 40).map((l) => l.fontSize);
  const bodySize = median(proseSizes) || median(lines.map((l) => l.fontSize)) || 10;

  // Title: largest text near the top of page 1.
  const page1 = lines.filter((l) => l.page === 1);
  const title =
    [...page1]
      .sort((a, b) => b.fontSize - a.fontSize || b.y - a.y)[0]?.text?.slice(0, 200) ||
    "Untitled document";

  const sections: Section[] = [];
  const equations: EquationRef[] = [];
  const figures: Figure[] = [];
  const references: Reference[] = [];

  let current: Section | null = null;
  let inReferences = false;
  const seenEquations = new Set<string>();

  const openSection = (heading: string, level: number, page: number): Section => {
    const section: Section = { id: uid("sec"), heading, level, text: "", page };
    sections.push(section);
    return section;
  };

  for (const line of lines) {
    const text = line.text.trim();
    if (!text) continue;

    // References section: collect raw entries, stop normal parsing.
    if (REFS_HEADING.test(text)) {
      inReferences = true;
      current = openSection("References", 1, line.page);
      continue;
    }
    if (inReferences) {
      if (text.length > 8) references.push({ id: uid("ref"), raw: text });
      continue;
    }

    // Figures / tables.
    const fig = text.match(FIGURE);
    if (fig) {
      figures.push({
        id: uid("fig"),
        label: `${fig[1]} ${fig[2]}`.replace(/\s+/g, " ").trim(),
        caption: fig[3]?.trim() || "",
        page: line.page,
      });
      // captions still flow into the section text below
    }

    // Headings open new sections.
    const heading = detectHeading(line, bodySize);
    if (heading) {
      current = openSection(heading.heading, heading.level, line.page);
      continue;
    }

    // Equation candidates.
    if (equationScore(text) >= 3) {
      const latex = toLatex(text);
      const key = latex.replace(/\s+/g, "");
      if (latex.length >= 2 && !seenEquations.has(key)) {
        seenEquations.add(key);
        const ctxHeading = current?.heading;
        equations.push({
          id: uid("eq"),
          latex,
          context: ctxHeading ? `In “${ctxHeading}”: ${text}` : text,
          page: line.page,
        });
      }
    }

    // Body text accumulates under the current section.
    if (!current) current = openSection("Introduction", 1, line.page);
    current.text += (current.text ? " " : "") + text;
  }

  return {
    title,
    pageCount,
    sections,
    equations,
    figures,
    references,
    fullText,
  };
}
