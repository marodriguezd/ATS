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
