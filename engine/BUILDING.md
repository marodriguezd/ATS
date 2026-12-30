# The scoring engine (Blood) — building and certifying

The calculation core of ATS Resume Suite lives here, in
[`Blood`](https://blood-lang.org): section/contact extraction from
plain text and the complete audit scoring (the ten keys the API
returns). The Python backend is the interface shell — HTTP,
document decoding (PDF/DOCX), storage, export, auto-fix
transformations, LLM — and calls this engine for every calculation
through `backend/app/core/engine_client.py`. **Blood is the source
of truth for the calculation.** The Python engine that preceded it
retired with this integration; it remains in git history at the
pre-integration main (`ce43fa7`), where it served as the parity
oracle that built the frozen corpus in `golden/`.

Layout:

- `engine/` — the engine package (`ats_engine`): text handling,
  generated data tables, matching, scoring, issue localization and
  the JSON service surface (`serve.blood`).
- `cli/` — the `ats-engine` binary: batch audits over text files,
  plus `--serve`, the service mode the app uses.
- `bench/` — the bench binary that renders the canonical surfaces
  the gold battery diffs.
- `golden/` — the frozen parity corpus (see `golden/README.md`).
- `tools/` — the data generators whose sources live in this repo,
  plus their drift gate.

## Prerequisites

| Tool | Version | Why |
|---|---|---|
| Blood toolchain | 0.0.25 | builds the engine and CLI |
| Python 3 | 3.12 | the app backend; also the gold battery's serve driver |

Install Blood with the official installer and pin the toolchain
this engine is verified against:

```sh
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
blood toolchain install 0.0.25
blood toolchain default 0.0.25
```

CI installs it the same way before running the Gauntlet
(`.github/workflows/ci.yml`).

## Build

```sh
# from this directory (engine/)
(cd engine && blood check)
(cd cli && blood build -o ../ats-engine)
```

The Gauntlet does this in its phase 0 and produces
`engine/ats-engine`, the binary the backend shells out to (path
overridable with the `ATS_ENGINE_BIN` environment variable).

## Generated data — never edit by hand

Two data modules are generated from sources that live in this
repo, and `tools/check_data.sh` fails if they drift:

- `engine/data.blood` ← `frontend/src/lib/i18n/synonyms.json`
  (`tools/gen_data.py`)
- `engine/msgdata.blood` ← `frontend/src/lib/i18n/engine_messages.json`
  (`tools/gen_messages.py`)

The remaining data modules (`extractdata`, `sectionsdata`,
`digits`, `textdata`, `verbs`, `issuedata`) are source modules of
the engine. Their original generators read the Python engine
(section normalization, verb lists, issue keys, `unicodedata`
tables); those sources retired with it, so the modules are
maintained directly here now, under the gold battery's
certification. The generators themselves are preserved with the
development workspace archive, and the Python sources they read
remain in this repo's git history.

## Verify — the gold battery is the certification

```sh
./parity_gold.sh
```

Four phases: the engine's Blood test suite, the bench surfaces
(score / extraction / parse), the batch and full-audit CLI
surfaces in the six locales, and the service surface — 561 JSON
requests (full scoring over synthetic parse dicts: stored
formatting issues with pages and params, page counts 0–4,
multi-column and table flags, absent/partial contact records,
the empty jobs probe, an auto-fixer style input) — every surface
diffed against the frozen corpus in `golden/`, generated once
from the Python oracle before it retired. The backend suite runs
the same frozen serve matrix through the real engine client
(`backend/tests/test_engine_parity.py`). A green battery is the
definition of "the engine is correct" here.

## Use

```sh
ats-engine [--full] [--locale xx] <job.txt> <cv1.txt> [cv2.txt ...]
```

Without `--full`, each CV gets the keyword report; with `--full`,
the complete audit (parseability, keyword match, impact, format,
overall and localized recommendations). Exit codes: 0 ok, 2 usage,
3 unreadable file, 1 internal error.

Service mode (the app's calculation surface):

```sh
echo '{"op":"parse","text":"..."}' | ats-engine --serve
echo '{"op":"score","raw_text":"...","sections":{...},
  "contact_info":{...},"total_pages":1,"is_multi_column":false,
  "has_tables":false,"formatting_issues":[...],
  "job_text":"...","locale":"es"}' | ats-engine --serve
```

One JSON request on stdin, one JSON response on stdout: `parse`
returns `{sections, contact_info}`; `score` returns the ten
scoring keys for the parse dict as given (sections are taken as
supplied, never re-derived). Malformed requests and unknown ops
exit 1 with the reason on stderr and stdout untouched.

Deliberate limits of the typed `--serve` contract — shapes the
retired Python engine tolerated but the app never produces
(accepted as the boundary's documented behavior):

- Wrong scalar types in the request (`total_pages: 2.5`, a
  number for `contact_info.email`, `is_multi_column: 1`) are
  rejected at decode, not coerced by truthiness as Python did.
- A float inside an issue's `params` renders into a localized
  message with its raw JSON token (`2.50`, `1e2`), not Python's
  `str(float)` form (`2.5`, `100.0`); the echoed value is exact.
- An object/array param referenced by a message template keeps
  the stored message instead of rendering Python's dict repr.
