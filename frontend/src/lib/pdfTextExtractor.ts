
export interface LayoutSignals {
  total_pages: number;
  is_multi_column: boolean;
  has_tables: boolean;
}

export const SINGLE_PAGE_LAYOUT: LayoutSignals = {
  total_pages: 1,
  is_multi_column: false,
  has_tables: false,
};

export interface ParsedResumeResult {
  total_pages: number;
  is_multi_column: boolean;
  has_tables: boolean;
  full_name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  github: string | null;
  summary: string;
  sections: Record<string, string[]>;
  raw_text: string;
}

interface WordBox {
  x0: number;
  x1: number;
  top: number;
}

/**
 * Mirror of backend ColumnUntangler.untangle_page (same zones and
 * thresholds): header (top 120pt) and footer (bottom 60pt) are excluded;
 * a page is multi-column when both sides hold >25 body words, almost
 * nothing crosses the centre and the gutter is nearly empty.
 */
export function detectMultiColumnLayout(
  words: WordBox[],
  pageWidth: number,
  pageHeight: number
): boolean {
  const midX = pageWidth / 2;
  const body = words.filter((w) => w.top >= 120 && w.top <= pageHeight - 60);
  const left = body.filter((w) => w.x1 < midX - 15).length;
  const right = body.filter((w) => w.x0 > midX + 15).length;
  const crossing = body.filter((w) => w.x0 < midX && midX < w.x1).length;
  const gutter = body.filter(
    (w) => midX - 20 <= (w.x0 + w.x1) / 2 && (w.x0 + w.x1) / 2 <= midX + 20
  ).length;
  return left > 25 && right > 25 && crossing < 3 && gutter < 5;
}

/**
 * Conservative table-grid signal for PDF pages (pdfplumber's ruled-table
 * detection has no pdf.js equivalent): at least 3 lines whose word
 * x-starts align into at least 3 shared columns. Precision-first: a
 * doubtful page reports no table rather than a false penalty.
 */
export function detectTableGrid(words: WordBox[]): boolean {
  const lines = new Map<number, WordBox[]>();
  for (const w of words) {
    const key = Math.round(w.top / 5);
    const arr = lines.get(key) ?? [];
    arr.push(w);
    lines.set(key, arr);
  }
  const multi = [...lines.values()].filter((l) => l.length >= 3);
  if (multi.length < 3) return false;
  const bucketLines = new Map<number, number>();
  for (const line of multi) {
    for (const b of new Set(line.map((w) => Math.round(w.x0 / 8)))) {
      bucketLines.set(b, (bucketLines.get(b) ?? 0) + 1);
    }
  }
  const strong = new Set(
    [...bucketLines.entries()].filter(([, n]) => n >= 3).map(([b]) => b)
  );
  if (strong.size < 3) return false;
  return multi.some(
    (line) => new Set(line.map((w) => Math.round(w.x0 / 8)).filter((b) => strong.has(b))).size >= 3
  );
}

export interface ExtractedDocument {
  text: string;
  layout: LayoutSignals;
  issues: { type: string; severity: "high" | "medium" | "low"; message: string; page?: number }[];
}

export async function extractPdfDocument(file: File | ArrayBuffer): Promise<ExtractedDocument> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

  if (typeof window !== "undefined") {
    const basePath =
      (window as unknown as { __NEXT_DATA__?: { basePath?: string } }).__NEXT_DATA__?.basePath ||
      (window.location.pathname.startsWith("/ATS") ? "/ATS" : "");
    pdfjs.GlobalWorkerOptions.workerSrc = `${basePath}/pdf.worker.min.mjs`;
  }

  let arrayBuffer: ArrayBuffer;
  if (file instanceof File) {
    arrayBuffer = await file.arrayBuffer();
  } else {
    arrayBuffer = file;
  }

  const uint8 = new Uint8Array(arrayBuffer);
  const loadingTask = pdfjs.getDocument({
    data: uint8,
    useSystemFonts: true,
    disableFontFace: true,
  });

  const doc = await loadingTask.promise;
  const pageTexts: string[] = [];
  const issues: ExtractedDocument["issues"] = [];
  let isMultiColumn = false;
  let hasTables = false;

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();

    interface PdfTextItem {
      str: string;
      transform: [number, number, number, number, number, number];
      width: number;
    }
    const isTextItem = (it: unknown): it is PdfTextItem => {
      if (typeof it !== "object" || it === null) return false;
      const rec = it as Record<string, unknown>;
      return typeof rec.str === "string" && Array.isArray(rec.transform) && rec.transform.length >= 6;
    };
    const items = (content.items as unknown[])
      .filter(isTextItem)
      .filter((it) => it.str.trim().length > 0)
      .map((it) => {
        const [, , , , x, y] = it.transform;
        return { str: it.str.trim(), x, y, w: typeof it.width === "number" ? it.width : 0 };
      });

    // Approximate word boxes by splitting each run proportionally, so the
    // layout detectors work on words like the backend's pdfplumber pass.
    const words: WordBox[] = [];
    for (const it of items) {
      const top = viewport.height - it.y;
      const parts = it.str.split(/\s+/).filter(Boolean);
      if (parts.length === 0) continue;
      const total = it.str.length || 1;
      let cursor = it.x;
      for (const part of parts) {
        const wWidth = it.w * (part.length / total);
        words.push({ x0: cursor, x1: cursor + wWidth, top });
        cursor += it.w * ((part.length + 1) / total);
      }
    }

    const pageMulti = detectMultiColumnLayout(words, viewport.width, viewport.height);
    if (pageMulti) {
      isMultiColumn = true;
      issues.push({ type: "multi_column_detected", severity: "high", message: "", page: i });
    } else if (detectTableGrid(words)) {
      // Gated behind not-multi-column: the grid heuristic cannot tell a
      // ruled table from a two-column layout, and precision comes first.
      hasTables = true;
      issues.push({ type: "table_detected", severity: "high", message: "", page: i });
    }

    // Sort items in human reading order: top-to-bottom (descending y), then left-to-right (ascending x)
    items.sort((a: { x: number; y: number }, b: { x: number; y: number }) => {
      if (Math.abs(a.y - b.y) <= 5) {
        return a.x - b.x;
      }
      return b.y - a.y;
    });

    const lines: string[] = [];
    let currentY: number | null = null;
    let currentLine: string[] = [];

    for (const item of items) {
      if (currentY === null || Math.abs(item.y - currentY) <= 5) {
        currentLine.push(item.str);
        currentY = item.y;
      } else {
        lines.push(currentLine.join("  |  "));
        currentLine = [item.str];
        currentY = item.y;
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine.join("  |  "));
    }

    pageTexts.push(lines.join("\n"));
  }

  return {
    text: pageTexts.join("\n\n").trim(),
    layout: { total_pages: doc.numPages, is_multi_column: isMultiColumn, has_tables: hasTables },
    issues,
  };
}

export async function extractTextFromPdf(file: File | ArrayBuffer): Promise<string> {
  return (await extractPdfDocument(file)).text;
}

// --- DOCX: real extraction, no dependencies -------------------------------
// A .docx is a ZIP; the text lives in word/document.xml. Entries are
// inflated with the platform DecompressionStream (deflate-raw).

async function inflateRaw(comp: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([comp as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function readZipEntry(data: Uint8Array, wanted: string): Promise<Uint8Array | null> {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let eocd = -1;
  const floor = Math.max(0, data.length - 65557);
  for (let i = data.length - 22; i >= floor; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Invalid DOCX: ZIP end of central directory not found");
  const count = view.getUint16(eocd + 10, true);
  let off = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (view.getUint32(off, true) !== 0x02014b50) break;
    const method = view.getUint16(off + 10, true);
    const compSize = view.getUint32(off + 20, true);
    const nameLen = view.getUint16(off + 28, true);
    const extraLen = view.getUint16(off + 30, true);
    const commentLen = view.getUint16(off + 32, true);
    const localOff = view.getUint32(off + 42, true);
    const name = decoder.decode(data.subarray(off + 46, off + 46 + nameLen));
    if (name === wanted) {
      const lNameLen = view.getUint16(localOff + 26, true);
      const lExtraLen = view.getUint16(localOff + 28, true);
      const start = localOff + 30 + lNameLen + lExtraLen;
      const comp = data.subarray(start, start + compSize);
      if (method === 0) return comp;
      if (method === 8) return inflateRaw(comp);
      throw new Error(`Unsupported ZIP compression method ${method}`);
    }
    off += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function paragraphText(pXml: string): string {
  const withBreaks = pXml.replace(/<w:tab\s*\/>/g, " ").replace(/<w:br\s*\/>/g, "\n");
  const runs = [...withBreaks.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]);
  return decodeXmlEntities(runs.join(""));
}

export function docxXmlToText(xml: string): { text: string; tableCount: number } {
  const tableRows: string[] = [];
  const tableBlocks = xml.match(/<w:tbl>[\s\S]*?<\/w:tbl>/g) ?? [];
  for (const tbl of tableBlocks) {
    const rows = tbl.match(/<w:tr>[\s\S]*?<\/w:tr>/g) ?? [];
    for (const row of rows) {
      const cells = (row.match(/<w:tc>[\s\S]*?<\/w:tc>/g) ?? [])
        .map((cell) =>
          (cell.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? []).map(paragraphText).join(" ").trim()
        )
        .filter(Boolean);
      if (cells.length > 0) tableRows.push(cells.join(" | "));
    }
  }
  const mainXml = xml.replace(/<w:tbl>[\s\S]*?<\/w:tbl>/g, "");
  const paragraphs = (mainXml.match(/<w:p>[\s\S]*?<\/w:p>/g) ?? [])
    .map(paragraphText)
    .filter((t) => t.trim().length > 0);
  // Mirror the backend: body paragraphs first, table rows appended.
  const text = [...paragraphs, ...tableRows].join("\n");
  return { text, tableCount: tableBlocks.length };
}

export async function extractTextFromDocx(file: File | ArrayBuffer): Promise<ExtractedDocument> {
  let arrayBuffer: ArrayBuffer;
  if (file instanceof File) {
    arrayBuffer = await file.arrayBuffer();
  } else {
    arrayBuffer = file;
  }
  const xmlBytes = await readZipEntry(new Uint8Array(arrayBuffer), "word/document.xml");
  if (!xmlBytes) throw new Error("Invalid DOCX: word/document.xml not found");
  const xml = new TextDecoder().decode(xmlBytes);
  const { text, tableCount } = docxXmlToText(xml);
  const hasTables = tableCount > 0;
  const colsMatch = xml.match(/<w:cols[^>]*\bw:num="(\d+)"/);
  const isMultiColumn = colsMatch ? parseInt(colsMatch[1], 10) >= 2 : false;
  const issues: ExtractedDocument["issues"] = [];
  if (hasTables) {
    issues.push({ type: "table_detected", severity: "medium", message: "" });
  }
  if (isMultiColumn) {
    issues.push({ type: "multi_column_detected", severity: "high", message: "" });
  }
  return {
    text,
    layout: { total_pages: 1, is_multi_column: isMultiColumn, has_tables: hasTables },
    issues,
  };
}

export function parseRawResumeText(rawText: string, fallbackTitle?: string, layout: LayoutSignals = SINGLE_PAGE_LAYOUT): ParsedResumeResult {
  // Guard against binary PDF strings leaking into parser
  const sanitizedText = rawText
    .replace(/^%PDF-[\d.]+/g, "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");

  const rawLines = sanitizedText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  let email: string | null = null;
  let phone: string | null = null;
  let location: string | null = null;
  let linkedin: string | null = null;
  let github: string | null = null;
  let fullName: string | null = null;

  const phoneRegex = /(?:\+34|0034)?\s*[6-9](?:[\s.-]?\d){8}\b/;
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const linkedinRegex = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i;
  const githubRegex = /(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)/i;

  for (let i = 0; i < Math.min(rawLines.length, 12); i++) {
    const line = rawLines[i];

    if (!email) {
      const em = line.match(emailRegex);
      if (em) email = em[0];
    }

    if (!phone) {
      const ph = line.match(phoneRegex);
      if (ph) phone = ph[0].replace(/\s+/g, " ");
    }

    if (!linkedin) {
      const li = line.match(linkedinRegex);
      if (li) linkedin = `linkedin.com/in/${li[1]}`;
    }

    if (!github) {
      const gh = line.match(githubRegex);
      if (gh) github = `github.com/${gh[1]}`;
    }

    if (!location) {
      const segments = line.split("  |  ");
      for (const seg of segments) {
        const s = seg.trim();
        if (
          s.length >= 3 &&
          s.length <= 50 &&
          (s.includes("España") || /\b\d{5}\b/.test(s) || /^[A-ZÁÉÍÓÚÑa-záéíóúñ\s]+,\s*[A-ZÁÉÍÓÚÑa-záéíóúñ\s]+$/.test(s)) &&
          !s.includes("@") &&
          !s.includes("http") &&
          !s.includes("Técnico") &&
          !s.includes("Bachillerato")
        ) {
          location = s;
          break;
        }
      }
    }

    if (!fullName && i <= 3) {
      const candidateName = line.split("  |  ")[0].trim();
      if (
        candidateName.length >= 3 &&
        candidateName.length <= 45 &&
        !candidateName.startsWith("%") &&
        !candidateName.toUpperCase().includes("PDF") &&
        !candidateName.includes("@") &&
        !candidateName.includes("+") &&
        !/\d{3}/.test(candidateName) &&
        !["PERFIL", "PROFESIONAL", "PERFIL PROFESIONAL", "RESUMEN", "EDUCACIÓN", "HABILIDADES", "IDIOMAS", "EXPERIENCIA", "CURRICULUM", "CV"].includes(candidateName.toUpperCase())
      ) {
        fullName = candidateName;
      }
    }
  }

  if (!email) {
    const em = sanitizedText.match(emailRegex);
    if (em) email = em[0];
  }
  if (!phone) {
    const ph = sanitizedText.match(phoneRegex);
    if (ph) phone = ph[0].replace(/\s+/g, " ");
  }

  if (!fullName) {
    const soyMatch = sanitizedText.match(/Soy\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)*)/i);
    if (soyMatch) {
      fullName = soyMatch[1].toUpperCase();
    } else {
      const cleanFallback = (fallbackTitle || "Currículum Vitae")
        .replace(/\.[^/.]+$/, "")
        .replace(/^%PDF-[\d._]+/i, "")
        .replace(/[_-]+/g, " ")
        .trim();
      fullName = cleanFallback.length > 0 ? cleanFallback.toUpperCase() : "CANDIDATO/A";
    }
  }

  const sectionHeaderMap: Record<string, string[]> = {
    "PERFIL PROFESIONAL": ["PERFIL", "PERFIL PROFESIONAL", "RESUMEN", "RESUMEN PROFESIONAL", "SOBRE MÍ", "EXTRACTO"],
    "EXPERIENCIA": ["EXPERIENCIA", "EXPERIENCIA LABORAL", "EXPERIENCIA PROFESIONAL", "HISTORIAL LABORAL", "TRAYECTORIA PROFESIONAL"],
    "EDUCACIÓN": ["EDUCACIÓN", "FORMACIÓN", "EDUCACIÓN Y FORMACIÓN", "FORMACIÓN ACADÉMICA", "ESTUDIOS"],
    "HABILIDADES": ["HABILIDADES", "COMPETENCIAS", "HABILIDADES TÉCNICAS", "APTITUDES", "CONOCIMIENTOS"],
    "IDIOMAS": ["IDIOMAS", "LENGUAS"],
    "DATOS ADICIONALES": ["DATOS ADICIONALES", "INFORMACIÓN ADICIONAL", "OTROS DATOS", "OTROS DATOS DE INTERÉS", "INTERÉS PROFESIONAL"]
  };

  let currentSection: string | null = null;
  const sections: Record<string, string[]> = {};
  const summaryLines: string[] = [];

  for (const line of rawLines) {
    if (fullName && line.includes(fullName)) continue;
    if (email && line.includes(email)) continue;
    if (phone && line.includes(phone)) continue;

    const upperLine = line.toUpperCase().trim();
    let matchedSection: string | null = null;

    for (const [secKey, aliases] of Object.entries(sectionHeaderMap)) {
      if (aliases.includes(upperLine)) {
        matchedSection = secKey;
        break;
      }
    }

    if (matchedSection) {
      currentSection = matchedSection;
      if (!sections[currentSection]) sections[currentSection] = [];
      continue;
    }

    if (currentSection === "PERFIL PROFESIONAL") {
      summaryLines.push(line);
      continue;
    }

    if (currentSection) {
      const items = line.split("  |  ").map((s) => s.trim()).filter(Boolean);
      sections[currentSection].push(...items);
    } else {
      if (line.toLowerCase().startsWith("soy ") || line.toLowerCase().includes("perfil")) {
        summaryLines.push(line);
      }
    }
  }

  // No summary in the source means NO summary: never fabricate a
  // generic one (audit FE-04). The scorer reports the missing section.
  const summary = summaryLines.join(" ");

  return {
    total_pages: layout.total_pages,
    is_multi_column: layout.is_multi_column,
    has_tables: layout.has_tables,
    full_name: fullName,
    email: email || null,
    phone: phone || null,
    location: location || null,
    linkedin: linkedin || null,
    github: github || null,
    summary,
    sections,
    raw_text: sanitizedText,
  };
}
