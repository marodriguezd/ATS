import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  detectMultiColumnLayout,
  detectTableGrid,
  extractPdfDocument,
  extractTextFromDocx,
} from "../src/lib/pdfTextExtractor";

function fixtureArrayBuffer(name: string): ArrayBuffer {
  const buf = readFileSync(join(__dirname, "fixtures", name));
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

describe("DOCX extraction (real, no binary scoring)", () => {
  it("extracts paragraph text from a plain DOCX", async () => {
    const out = await extractTextFromDocx(fixtureArrayBuffer("cv-plain.docx"));
    expect(out.text).toContain("Alex Example");
    expect(out.text).toContain("Built REST endpoints with Python.");
    expect(out.text).not.toMatch(/PK\x03\x04|word\/document/);
    expect(out.layout).toEqual({ total_pages: 1, is_multi_column: false, has_tables: false });
  });

  it("detects Word tables and appends their rows like the backend", async () => {
    const out = await extractTextFromDocx(fixtureArrayBuffer("cv-table.docx"));
    expect(out.layout.has_tables).toBe(true);
    expect(out.text).toContain("Python | Avanzado");
    expect(out.text).toContain("SQL | Intermedio");
    expect(out.issues.map((i) => i.type)).toContain("table_detected");
  });

  it("detects a two-column section definition", async () => {
    const out = await extractTextFromDocx(fixtureArrayBuffer("cv-columns.docx"));
    expect(out.layout.is_multi_column).toBe(true);
    expect(out.issues.map((i) => i.type)).toContain("multi_column_detected");
  });
});

describe("layout detectors (backend-mirrored thresholds)", () => {
  const word = (x0: number, x1: number, top: number) => ({ x0, x1, top });

  it("two dense body columns are multi-column; a single column is not", () => {
    const twoCol = [];
    for (let i = 0; i < 30; i++) {
      twoCol.push(word(40, 120, 150 + i * 10));
      twoCol.push(word(340, 430, 150 + i * 10));
    }
    expect(detectMultiColumnLayout(twoCol, 612, 792)).toBe(true);
    const oneCol = twoCol.filter((w) => w.x0 < 200);
    expect(detectMultiColumnLayout(oneCol, 612, 792)).toBe(false);
  });

  it("an aligned word grid is a table; prose lines are not", () => {
    const grid = [];
    for (let r = 0; r < 4; r++) {
      for (const x of [40, 200, 360]) grid.push(word(x, x + 60, 200 + r * 20));
    }
    expect(detectTableGrid(grid)).toBe(true);
    const prose = [];
    for (let r = 0; r < 6; r++) prose.push(word(40 + (r % 3) * 17, 300, 200 + r * 20));
    expect(detectTableGrid(prose)).toBe(false);
  });
});

describe("PDF extraction with layout signals", () => {
  it("reads real pages and fires the multi-column signal", { timeout: 60000 }, async () => {
    const out = await extractPdfDocument(fixtureArrayBuffer("cv-two-columns.pdf"));
    expect(out.layout.total_pages).toBe(2);
    expect(out.layout.is_multi_column).toBe(true);
    expect(out.text).toContain("Built Python APIs");
    expect(out.text).toContain("Higher Technician in DAM");
    expect(out.issues.map((i) => i.type)).toContain("multi_column_detected");
  });
});

describe("layout signals reach the score", () => {
  it("multi-column and tables fire their parseability penalties (−25/−15)", async () => {
    const { auditResume, toParsedResume } = await import("../src/lib/domain");
    const clean = toParsedResume(
      "Alex Example\nalex@example.com | +34 600 111 222\n\nWORK EXPERIENCE\nBuilt APIs.\n\nEDUCATION\nDAM.\n\nTECHNICAL SKILLS\nPython."
    );
    const flagged = { ...clean, is_multi_column: true, has_tables: true };
    const off = auditResume(clean, "");
    const on = auditResume(flagged, "");
    expect(on.breakdown.parseability).toBe(off.breakdown.parseability - 40);
  });
});
