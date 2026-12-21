# Changelog

All notable changes to ATS Resume Suite. Releases are published as
pre-releases until they have been personally tested by the maintainer.

## [Unreleased]

## [1.2.0] - 2026-12-21

### Added

- FleetNav, the fleet's canonical responsive navigation: a floating
  bottom bar on mobile and the same destinations in a left rail on
  desktop, switched at the lg breakpoint. The Gemini status dot
  stays on the Settings destination.
- Storybook catalog of the whole interface (@preview pass): every
  UI primitive, the main components and every screen state as real
  renders of the code, reachable by driving the actual UI.

### Changed

- The top header is now the small-screen bar (brand, language,
  About/GitHub) and hides on desktop, where the rail absorbs it;
  it wraps instead of overflowing at phone widths.

### Fixed

- CI installs no longer fail on unadjudicated pnpm build scripts
  (ERR_PNPM_IGNORED_BUILDS): allowBuilds placeholders resolved.

## [1.1.0] - 2026-12-20

### Changed

- **The whole interface now runs on native shadcn primitives.** Every
  view (header, audit, builder, STAR optimizer, local assistant,
  settings) is rebuilt on the shadcn/Radix component set vendored in
  `frontend/src/components/ui/`, styled by the same Verdigrís tokens —
  the theme layer now also carries the shadcn token names as aliases
  over the identical sampled values, so nothing changes color.
  Navigation and option sets are toggle groups, the result panels are
  Radix Tabs, the saved-resume and local-model pickers are Radix
  Selects, and destructive confirmations are AlertDialogs instead of
  `window.confirm`; every former `alert()` is now a toast. Behavior,
  texts and layout are unchanged — what changes is the machinery:
  keyboard navigation, focus management and ARIA semantics now come
  from Radix instead of hand-rolled markup.


## [1.0.1] - 2026-12-17

### Changed

- **ATS now wears Verdigrís, the fleet house theme.** The stock
  create-next-app stylesheet is replaced by a real theme layer in
  `globals.css`: Tailwind v4 `@theme` tokens whose values are sampled
  from the actual Project Mountain render — background #11131A, card
  #1A1B23, primary #A5D48B, secondary #85D7AE, tertiary #FFB86A,
  primary container #295017 — and every component's ad-hoc
  slate/emerald/amber/rose/blue utilities are remapped onto those
  tokens (surfaces, on-container inks, error and warning families
  included). The sticky header becomes frosted glass (translucent
  elevated surface with backdrop blur). Verified by rendering the
  production build and sampling pixels against the table: background,
  card, primary and container tones match exactly.

### Fixed

- CORS now allows DELETE: the deletion endpoints added with real
  deletion were unreachable from the browser client because the
  preflight still rejected the method (`allow_methods` stayed
  GET/POST). A preflight regression test pins it
  (`backend/tests/test_deletion.py`).

### Added

- **The README set is complete in the six fleet languages**: the
  English README was audited and corrected against the code (Settings
  is the source of truth for the LLM key and provider, deletion is
  documented, the shared synonym/message files and the 32-case
  conformance set are described as they now are), and README_ES,
  README_DE, README_FR, README_IT and README_ZH adapt it with
  identical commands, links and facts, cross-linked like the rest of
  the fleet.
- **The standalone parser is complete** (audit FE-09/FE-10/X-08): a
  DOCX uploaded without a backend is now really extracted — ZIP entry
  read and inflated with the platform `DecompressionStream` (zero new
  dependencies), `word/document.xml` paragraphs in order and Word
  tables appended as `cell | cell` rows, mirroring the backend —
  instead of being "parsed" as binary garbage via `file.text()`. PDF
  extraction keeps the geometry it used to throw away: real page
  count, a multi-column detector that mirrors the backend's
  ColumnUntangler zones and thresholds word for word, and a
  conservative aligned-grid table signal (gated behind
  not-multi-column, precision first). DOCX layout signals come from
  the file itself (`<w:tbl>` tables, `<w:cols w:num>` columns). The
  signals flow through the upload path into the parsed resume, so the
  −25 multi-column and −15 tables parseability penalties — and their
  localized issues — can finally fire in the GitHub Pages demo too.
  Tests: `frontend/tests/standaloneParser.test.ts` with real DOCX/PDF
  fixtures (table detection, two-column DOCX, a two-page two-column
  PDF end to end, and the penalties reaching the score).

### Fixed

- **ATS does not invent** (audit FE-04/BE-09): the client parser no
  longer fabricates a generic professional summary ("Profesional
  dinámico y proactivo…") when the CV has none — a missing summary
  parses as an empty summary and the scorer reports the missing
  section, in both engines' shared interest. And the LLM summary
  validator now applies the bullet validator's invented-metric bar:
  a tailored summary containing a metric (%, multiplier, currency)
  that is absent from the source material (current summary + job
  description + key skills) is rejected and the deterministic
  fallback ships instead. Tests: `backend/tests/test_summary_validation.py`,
  `frontend/tests/pdfTextExtractor.test.ts`.

### Changed

- **Hard dual-engine parity** (audit X-06/X-07): the keyword synonym
  tables now live in ONE shared file, `frontend/src/lib/i18n/synonyms.json`
  (35 canonicals), loaded verbatim by both `synonyms.py` and the TS
  engine — the TS table had silently drifted to 21 canonicals (missing
  azure, redis, fastapi, llm, generative ai, spring, testing, gcp,
  nosql, deep learning, artificial intelligence, agile, scrum,
  microservices). Token normalization is mirrored line-for-line
  (spaced variants like "React JS", dash variants). The conformance
  fixture grows from 8 to 32 cases and both suites now assert the
  pinned class EXACTLY: ABSENT is ABSENT. Per the maintainer's
  precision call, `git` no longer earns even RELATED credit for
  `github`/`gitlab`, and `ci` none for `ci/cd` (those RELATED pairs are
  removed; the surviving RELATED pairs — rest↔graphql/api and
  postgresql↔sql/mysql — are pinned by fixture cases).

### Added

- **Real deletion, backend and UI** (audit X-17/BE-13): the analyses
  table is no longer write-only. New endpoints list and delete analyses
  (`GET/DELETE /audit/analyses`), delete a resume with its analyses
  (`DELETE /resumes/{id}`), delete a job offer without deleting its
  analyses (`DELETE /jobs/{id}`, the link is nulled), and wipe all user
  content (`DELETE /settings/data`: analyses, resumes, job offers;
  app settings are configuration and stay). The audit screen gains an
  analysis-history card with per-analysis deletion, a delete button for
  the selected saved resume, and a confirmed delete-all action. The
  standalone mode keeps the same contract locally: audits are recorded
  in a local history and deletions apply to local storage, and — like
  settings saves — a deletion the backend refuses is surfaced, never
  faked. Tests: `backend/tests/test_deletion.py`, plus deletion cases
  in `frontend/tests/api.test.ts`.

### Fixed

- **Settings is now the source of truth for the LLM engine** (audit
  BE-01/X-12): a Gemini key saved in the app is the key the engine is
  called with, and the saved default provider governs LLM requests that
  do not name one; the environment variable remains as fallback only.
  The settings client no longer reports success when the backend rejects
  a save (it surfaces the backend's error instead), and the key is only
  persisted in the browser when no backend answers (standalone mode).
  The Settings screen only offers providers the backend actually accepts
  (Gemini, Local HF, Heuristic) — the OpenAI option and key field are
  gone. The documented `backend/.env` is now actually loaded (real
  environment variables still win). New tests pin the whole flow
  (`backend/tests/test_settings.py`, `frontend/tests/api.test.ts`).

### Removed

- **Mechanical purge from the 2026-12-14 full audit**: narration-only
  comments in backend and frontend, the unused legacy
  `STANDARD_SECTION_PATTERNS` placeholder and the unused `OPENAI_API_KEY`
  config field, and the five unreferenced Next.js template SVGs in
  `frontend/public`. Docs corrected where they had drifted from the code
  (implemented providers now list `local_hf`; a stale phase-2 note was
  removed). No behavior changes.

### Added

- **Engine output and demo content internationalization**: the analysis
  output of both engines (parser issue messages, scorer explanations,
  penalties, recommendations, auto-fix warnings) is now localized in the
  six locales of the closed set via a single shared catalog
  (`frontend/src/lib/i18n/engine_messages.json`, loaded verbatim by the
  Python backend and the TS standalone engine, so parity holds by
  construction and is guardrail-tested per locale). Formatting issues are
  stored with type + params and re-rendered in the requested locale at
  audit time; the audit/auto-fix/LLM endpoints accept a `locale`, and LLM
  prompts carry an output-language instruction. Demo content (job
  templates, sample CV, builder sample data, standalone demo profiles) is
  localized per locale in `frontend/src/lib/i18n/demo.ts`. Exporter
  document headers stay canonical English, as product format. Note: the
  auto-fix endpoint keeps its legacy English default when no locale is
  sent; the UI always sends its locale.
- **UI internationalization, phase 2 (DE/FR/IT/ZH-CN)**: the closed locale
  set is now complete — German, French, Italian and Simplified Chinese join
  the same typed dictionaries, so the header selector offers all six
  locales (ES, EN, DE, FR, IT, ZH-CN) and the parity guardrail covers every
  one of them. `document.documentElement.lang` maps the `zh` id to `zh-CN`.
- **UI internationalization, phase 1 (ES/EN)** toward the closed locale set
  (ES, EN, DE, FR, IT, ZH-CN): dependency-free dictionary + context in
  `frontend/src/lib/i18n/`, Spanish as the source-of-truth shape (any missing
  key in another locale is a compile error), locale persisted in
  localStorage, selector in the header, and a guardrail test enforcing key
  parity and non-empty strings. All UI chrome across the 8 components is
  localized; demo content (sample CV, job templates) and the engines'
  analysis output remain as-is in this phase. DE/FR/IT/ZH-CN join the same
  dictionaries in phase 2.

### Changed

- **License: MIT → GPL-3.0-only.** Dependency audit first: every backend and
  frontend dependency is permissive (MIT / BSD / Apache-2.0 / ISC / PSF) and
  GPL-3.0-compatible, and the codebase is single-author, so the relicense is
  clean. (This entry and the Gauntlet below land in separate PRs; both are
  unreleased.)

### Added

- **The Gauntlet** (`gauntlet.sh`): one command — ruff format check, ruff +
  ESLint with warnings as errors, tsc, both full test suites, and guardrail
  tests — and CI now runs exactly that script on every PR. Ruff joins the
  backend toolchain (pinned in `requirements-dev.txt`, configured in
  `pyproject.toml`); the backend is reformatted and lint-clean under it.
- Guardrail tests in both suites (`test_guardrails.py`,
  `guardrails.test.ts`): version parity across backend/frontend/CHANGELOG,
  public-face files present, no internal diaries in the repo, CI runs the
  Gauntlet, and the Gauntlet's stages stay in order.
- Frontend lint now covers all of `src/` and `tests/` (was `src/lib/` only);
  the findings it surfaced (unused imports, untyped `any`s, unescaped
  entities, two react-hooks issues) are fixed.

### Changed

- `AGENTS.md` slimmed to the Gauntlet standard: mechanized rules now point at
  their mechanism; only the non-mechanizable remainder stays, marked
  «solo disciplina».

## [1.0.0] — 2026-12-11 (published as pre-release)

First GitHub release, on tag `v1.0.0`:
https://github.com/marodriguezd/ATS/releases/tag/v1.0.0

### The suite (codebase state of 2026-10-03)

- Heuristic ATS-readability audit: parseability, keyword alignment against a
  job description (REQUIRED / PREFERRED / CONTEXTUAL, lexical alias classes),
  evidence strength, and formatting risk — each score with explanations and
  limitations.
- PDF/DOCX/TXT extraction with layout-risk signals; ES/EN section detection
  with `experience`/`projects` kept disjoint; validated contact extraction.
- Safe auto-fix (reorder/normalize only, never invents data) and canonical
  A4 exports (PDF/DOCX/TXT) covered by export→re-parse invariant tests.
- Optional LLM assistance under strict factuality rules: Gemini, backend
  `local_hf`, and on-device Qwen3-1.7B via WebLLM/WebGPU, all with a
  deterministic truthful fallback.
- Dual engine (FastAPI backend + standalone browser engine) pinned to shared
  conformance fixtures; pytest + vitest suites and CI from day one.

### Changed since the codebase state (hygiene pass, PR #1)

- CI and Pages workflows on current stable GitHub Actions (checkout v7,
  setup-python v7, setup-node v7, pnpm/action-setup v6,
  upload-pages-artifact v5, deploy-pages v5) and Node 24 everywhere
  (was Node 20); backend CI now installs the pinned
  `backend/requirements-dev.txt` instead of an unpinned pytest.
- Backend dependencies updated to current stable pins (FastAPI 0.167,
  Pydantic 2.14, SQLAlchemy 2.1, pypdf 7.3, ReportLab 5.1, google-genai 3.9,
  openai 3.66, pytest 9.2, …); full backend suite green (26 tests).
- Frontend dependencies updated (Next 16.5, React 19.3, ESLint 10,
  Vitest 5.1, Tailwind 4.3.5, pdfjs-dist 6.5, docx 9.16, lucide-react 1.89,
  WebLLM 0.2.89). TypeScript is held at 6.0 because typescript-eslint does
  not support TS 7 yet; `@types/node` tracks the Node 24 runtime (24.19).
- Frontend package version aligned with the backend (1.0.0) and
  `engines.node >= 24` declared.

### Added

- Root `AGENTS.md` (working manual with enforced invariants) and this
  changelog.

### Fixed

- `frontend/README.md` no longer shows the create-next-app boilerplate; it
  documents the real frontend, its two modes, and its commands.
