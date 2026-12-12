import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Repo guardrails, frontend half: the same house rules the backend
// guardrails pin (backend/tests/test_guardrails.py), checked from here so
// neither suite can pass while the repo drifts.

const root = join(__dirname, "..", "..");
const pkg = JSON.parse(readFileSync(join(root, "frontend", "package.json"), "utf-8"));

describe("repo guardrails", () => {
  it("version parity: package.json == backend app version == CHANGELOG latest", () => {
    const mainPy = readFileSync(join(root, "backend", "app", "main.py"), "utf-8");
    const backendVersion = mainPy.match(/version="(\d+\.\d+\.\d+)"/)![1];
    const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf-8");
    const changelogVersion = changelog.match(/^## \[(\d+\.\d+\.\d+)\]/m)![1];
    expect(pkg.version).toBe(backendVersion);
    expect(pkg.version).toBe(changelogVersion);
  });

  it("toolchain pins: Node >=24 declared, pnpm pinned as packageManager", () => {
    expect(pkg.engines.node).toContain("24");
    expect(pkg.packageManager).toMatch(/^pnpm@\d+\.\d+\.\d+$/);
  });

  it("i18n parity: every locale has exactly the ES key set, nothing empty", async () => {
    const { dictionaries, LOCALES } = await import("../src/lib/i18n/dictionaries");
    expect([...LOCALES].sort()).toEqual(["de", "en", "es", "fr", "it", "zh"]);
    const es = dictionaries.es;
    const keys = (obj: unknown, prefix = ""): string[] =>
      Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
        v !== null && typeof v === "object" && !Array.isArray(v)
          ? keys(v, `${prefix}${k}.`)
          : [`${prefix}${k}`]
      );
    const leaves = (obj: unknown): unknown[] =>
      Object.values(obj as Record<string, unknown>).flatMap((v) =>
        v !== null && typeof v === "object" && !Array.isArray(v) ? leaves(v) : [v]
      );
    for (const locale of LOCALES) {
      const dict = dictionaries[locale];
      expect(keys(dict).sort(), locale).toEqual(keys(es).sort());
      for (const leaf of leaves(dict)) {
        if (typeof leaf === "string") expect(leaf.trim().length).toBeGreaterThan(0);
        if (Array.isArray(leaf)) {
          for (const item of leaf) expect(String(item).trim().length).toBeGreaterThan(0);
        }
      }
      expect(dict.assistant.suggestions, locale).toHaveLength(
        es.assistant.suggestions.length
      );
    }
  });

  it("engine catalog + demo content: closed set, key parity, nothing empty", async () => {
    const catalog = (await import("../src/lib/i18n/engine_messages.json")).default;
    const { demoContent } = await import("../src/lib/i18n/demo");
    const locales = ["de", "en", "es", "fr", "it", "zh"];
    expect(Object.keys(catalog).sort()).toEqual(locales);
    expect(Object.keys(demoContent).sort()).toEqual(locales);
    const keys = (obj: unknown, prefix = ""): string[] =>
      Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
        v !== null && typeof v === "object" && !Array.isArray(v)
          ? keys(v, `${prefix}${k}.`)
          : [`${prefix}${k}`]
      );
    const esKeys = keys(catalog.es).sort();
    for (const locale of locales) {
      expect(keys(catalog[locale as keyof typeof catalog]).sort(), locale).toEqual(esKeys);
      const demo = demoContent[locale as keyof typeof demoContent];
      expect(demo.jobTemplates, locale).toHaveLength(6);
      expect(demo.profiles, locale).toHaveLength(2);
      expect(demo.sampleCvText.trim().length, locale).toBeGreaterThan(100);
      for (const tpl of demo.jobTemplates) {
        expect(tpl.name.trim().length).toBeGreaterThan(0);
        expect(tpl.text.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("public face present, no internal diaries at the root", () => {
    for (const f of ["README.md", "ABOUT.md", "AGENTS.md", "CHANGELOG.md", "LICENSE"]) {
      expect(existsSync(join(root, f)), f).toBe(true);
    }
    for (const f of ["PROGRESS.md", "progress.md", "plan.md", "PLAN.md"]) {
      expect(existsSync(join(root, f)), f).toBe(false);
    }
  });
});
