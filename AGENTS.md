# AGENTS.md — ATS Resume Suite

**The Gauntlet is the law.** `./gauntlet.sh` — format check (ruff format),
lint with warnings as errors (ruff + ESLint), types (tsc), full suites
(pytest + vitest), guardrail tests — runs locally and in CI on every PR
(`.github/workflows/ci.yml` runs exactly that script). Nothing is done
until it passes end to end.

## What this is

Transparent, heuristic ATS-readability analyzer. Never claim it simulates a
proprietary ATS or predicts hiring outcomes — that honesty is the product.
Enforced where mechanizable: `backend/tests/test_factuality.py` (auto-fix and
LLM paths never invent emails, companies, dates, degrees, or metrics),
`test_sections.py` (experience ≠ projects), `test_synonyms.py` +
`frontend/tests/domain.test.ts` (lexical precision: `Git` ≠ `GitHub`),
export→re-parse tests in `test_parsers_scoring.py`, and the cross-engine
conformance fixtures (`shared/fixtures/ats_conformance.json`, run by both
suites). Dual-engine parity is therefore a test result, not a promise.

## Mechanized rules (do not re-litigate in prose)

- Format/lint/types: `pyproject.toml` [tool.ruff] (B008 and RUF001 ignored
  there, with reasons) and `frontend/eslint.config.mjs`; CI fails on any
  warning.
- Version parity (backend app == frontend package == CHANGELOG latest),
  public-face files present, no internal diaries in the repo, CI runs the
  Gauntlet: `backend/tests/test_guardrails.py` +
  `frontend/tests/guardrails.test.ts`.
- Toolchain pins: Python 3.12, Node 24, pnpm 12.4.1, dependencies at latest
  fully stable — except TypeScript 6.x (typescript-eslint has no TS 7
  support) and `@types/node` on the 24 line. Both exceptions are pinned in
  `frontend/package.json`; changing them is a deliberate, tested act.

## The project's skill set

The set under `skills/` is part of this project, not an external extra
(provenance and pins in `skills/PROVENANCE.md`). It applies as continuous
practice:

- **UI and styles**: `shadcn` and `tailwindcss` — the latter checked
  against the house system, Verdigrís: where they disagree, the house
  system wins — plus `react` for the React core and `next` for the
  Next.js App Router line this project runs.
- **TypeScript core**: `typescript-advanced-types`.
- **Accessibility**: `wcag-audit-patterns`.
- **Testing**: `vitest` (the frontend suites run on Vitest; the backend
  stays on pytest under the Gauntlet).

The set is updated by re-vendoring from upstream and bumping the pin in
`skills/PROVENANCE.md`; never edit a vendored skill in place. Local
adaptations belong in this AGENTS.md or in a project-owned skill under a
different name.

## Prototype infrastructure (@preview pass)

Per the fleet standard, visual prototypes are real renders of the
code, never AI images; for this web stack that surface is Storybook
(`frontend/.storybook/`, stories beside the components in
`src/**/*.stories.tsx`). Every UI primitive and the main components
and screens are catalogued there as reusable real renders; new
components land with their story. Run it with `pnpm storybook`,
verify with `pnpm build-storybook`.

Adoption record (house dependency rule): Storybook 11.0.7
(`storybook`, `@storybook/nextjs`, `@storybook/addon-docs`,
`@storybook/addon-a11y`), MIT. `pnpm audit` is clean; the only
intervention is two parent-scoped overrides in
`frontend/pnpm-workspace.yaml` that lift transitive webpack-builder
dependencies (`minimatch`, `css-what`) to their patched versions.

Finura phase 2 additions (23 Dec 2026): field, empty and spinner
vendored from the same upstream (no new dependency), and tooltip on
@radix-ui/react-tooltip 1.5.1 (MIT). Audit note: `pnpm audit` at
adoption flags PRE-EXISTING dev-only advisories that appeared in the
advisory database after 21 Dec 2026 (domutils <=4.0.2 via the
Storybook html-webpack-plugin chain, and the pnpm shim) — identical
result on untouched main, no in-range fix exists, none of it ships
in the app; the newly added dependency itself is clean.

## Solo disciplina (no mechanism — these bind anyway)

- One branch + one PR per task; merging and branch deletion are decided with
  the repo owner every time, even with a green Gauntlet.
- Releases are pre-releases until the owner has personally tested them
  (v1.0.0 is, at the time of writing, exactly that).
- No logging of secrets; the key saved in Settings is the source of truth
  for the LLM engine (environment variable only as fallback), and the API
  never returns key material. (The settings flow is test-covered in
  `backend/tests/test_settings.py`; the logging half cannot be.)
- A behavior change in one engine that the conformance fixtures cannot
  express still owes the other engine the same change, fixtures first.
