# Golden corpus — frozen parity certification

Generated **once**, on 2026-12-30, from the Python oracle (the ATS
backend at `marodriguezd/ATS` main `ce43fa7`) by the seeded oracle
run (`PYTHONHASHSEED=0`, `tools/oracle.py` including its
`serve-matrix` mode), at the moment the live-oracle battery
(`../parity.sh`, eleven phases) was fully green.

Contents:

- `input.json` + `expected_report.txt`, `expected_extract.txt`,
  `expected_parse.txt` — the bench surfaces (score / extraction /
  parse) over the authored pairs, edge jobs and edge CVs.
- `corpus/` + `expected_cli.txt`, `expected_full.txt` — the
  on-disk corpus and the batch CLI / full-audit surfaces in the
  six locales.
- `serve_matrix.json` + `expected_serve.txt` — 561 service-mode
  requests (parse ops and `score_all` over synthetic parse dicts:
  stored formatting issues with pages and params, page counts
  0–4, multi-column and table flags, absent/partial contact
  records, the empty jobs.py probe, an auto-fixer style input
  with synthetic sections) and their canonical-JSON responses.

**Re-freeze, 2026-12-30**: the two serve files above were
regenerated and re-frozen on the same day, by deliberate
decision, to apply the fresh critic's P8a fixes — M-1 (a falsy
non-object `params` — `false`, `0`, `""`, `[]` — is scored, as
Python's `params or {}` does; only a truthy non-object is
malformed) plus L-3 (duplicate issue keys keep Python dict
semantics: first position, last value) and L-4 (an object/array
issue `type` is rejected, mirroring Python's unhashable-type
raise). The matrix grew by 8 requests (the four falsy `params`
shapes × es/en); every other golden file is byte-identical to
the original freeze.

The Python engine was the build-time oracle for this corpus and
is **not** a permanent judge: `../parity_gold.sh` verifies the
Blood engine against this corpus alone, without importing the
backend, and the backend suite runs the same serve matrix
through the real engine client
(`backend/tests/test_engine_parity.py`). Blood is the source of
truth; this corpus is its permanent certification. Regenerating
it requires a deliberate decision, never a battery run. (The
oracle tooling named above — `tools/oracle.py`, the live-oracle
battery — was retired with the Python engine and is preserved
in the development workspace archive and in this repo's git
history at `ce43fa7`.)
