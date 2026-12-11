# AGENTS.md — ATS Resume Suite

Working manual for anyone (human or agent) changing this repo. Every rule cites
its enforcement where one exists; rules without a mechanism are marked
**discipline** — they bind anyway.

## What this is

A transparent, heuristic resume / ATS-readability analyzer. It does **not**
simulate or reproduce any proprietary ATS (Workday, Taleo, Greenhouse, …) and
must never claim compatibility, certification, or acceptance probability.
Scores are heuristic audit signals (0–100 per category), not predictions.

## Architecture

- `backend/` — FastAPI + SQLAlchemy/SQLite (Python 3.12). Core logic in
  `backend/app/core/` (`ats_parser`, `sections`, `synonyms`, `scorer`,
  `llm_engine`, `auto_fixer`, `exporter`); HTTP surface in `backend/app/api/`.
- `frontend/` — Next.js 16 / React 19 (Node 24+, pnpm 12.4.1). The standalone
  engine in `frontend/src/lib/` (`domain.ts`, `standaloneEngine.ts`) mirrors the
  backend so the app runs fully in the browser on GitHub Pages.
- `shared/fixtures/ats_conformance.json` — canonical conformance vectors. Both
  engines must satisfy every case. Enforcement: backend `pytest` and frontend
  `vitest` both run them; CI runs both suites on every push/PR.

## Invariants (do not break)

1. **Factuality**: auto-fix and LLM paths never invent emails, phones,
   companies, dates, degrees, or metrics. Missing data stays missing and is
   surfaced as a warning. Enforcement: `backend/tests/test_factuality.py`.
2. **Sections**: `experience` and `projects` are strictly disjoint; project work
   is never merged into employment history. Enforcement: conformance fixtures +
   `backend/tests/test_sections.py`.
3. **Keyword precision is lexical, not semantic**: documented alias classes
   (EXACT / ALIAS / NORMALIZED / RELATED / ABSENT) with strict token boundaries
   (`Git` ≠ `GitHub`, `CI` ≠ `CI/CD`). Enforcement: `test_synonyms.py`,
   frontend `tests/domain.test.ts`, conformance fixtures.
4. **Exports round-trip**: exported PDF/DOCX/TXT must re-parse preserving name,
   contact details, and sections. Enforcement: export→re-parse tests in
   `test_factuality.py` / `test_parsers_scoring.py`.
5. **No secret leakage**: settings endpoints return configured-flags only;
   provider keys travel via header/env, never URLs or logs. Enforcement:
   `test_api.py` (settings surface) — the no-logging half is **discipline**.
6. **Dual-engine parity**: a behavior change in one engine is incomplete until
   the other engine and the conformance fixtures agree. Enforcement: both test
   suites in CI.

## Workflow

- One branch per task, one PR per branch. Uploading a branch and opening the PR
  needs no extra approval; **merging and deleting the branch is decided with
  the repo owner each time**, even with green CI.
- Releases, if any are ever cut, are published as **pre-releases** until the
  owner has tested them personally. (There are no GitHub releases yet.)
- Versions: dependencies and toolchains track the latest **fully stable**
  release — never a pre-release, and never a version the toolchain cannot
  actually consume (e.g. TypeScript is held at 6.x because typescript-eslint
  does not support TS 7 yet; `@types/node` follows the Node 24 runtime, not
  the newest major).

## Verify before claiming done

```bash
PYTHONPATH=./backend python -m pytest backend/tests -q     # backend (26 tests)
pnpm --prefix frontend exec vitest run                     # frontend (17 tests)
pnpm --prefix frontend exec tsc --noEmit
pnpm --prefix frontend exec eslint src/lib/
GITHUB_PAGES=true pnpm --prefix frontend build             # static export in frontend/out/
```

## Public face

GitHub shows only the public surface: `README.md`, `ABOUT.md`, this file,
`CHANGELOG.md`, `LICENSE`, and product docs. Internal work diaries
(PROGRESS/plan/session notes) live outside the repo. **Discipline.**
