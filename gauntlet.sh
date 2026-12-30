#!/bin/bash
# ATS Resume Suite — the Gauntlet.
# One command, local and CI alike (CI runs exactly this script):
# engine build (Blood) -> format check -> lint (warnings as errors)
# -> types -> full test suites -> guardrail tests. Nothing is "done"
# until this passes end to end.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"
PY="${PYTHON:-python3}"

# Timestamped phase logging (fleet standard, 24 Dec 2026): every phase
# emits START/END lines with wall-clock time and duration, to stdout and
# to gauntlet.log (uploaded as a CI artifact always; kept in the worktree
# locally). Visibility only: the checks, their order and the verdict are
# exactly what they were. An EXIT trap closes the log with the run's
# exit code even when a phase fails midway.
LOG="$ROOT/gauntlet.log"
_phase_name=""
_phase_start=0
_ts() { date '+%Y-%m-%d %H:%M:%S'; }
_log() { local line="[$(_ts)] $1"; echo "$line" | tee -a "$LOG"; }
step() {
  if [ -n "$_phase_name" ]; then
    _log "END   $_phase_name ($((SECONDS - _phase_start))s)"
  fi
  _phase_name="$1"
  _phase_start=$SECONDS
  echo ""
  _log "START $1"
}
_gauntlet_end() {
  local code=$?
  if [ -n "$_phase_name" ]; then
    _log "END   $_phase_name ($((SECONDS - _phase_start))s)"
    _phase_name=""
  fi
  _log "GAUNTLET END exit=$code total=${SECONDS}s"
}
: > "$LOG"
_log "GAUNTLET START"
trap _gauntlet_end EXIT

step "0/7 Build scoring engine (Blood)"
# The calculation lives in the Blood engine (engine/); the backend
# shells out to this binary. CI installs Blood before the Gauntlet
# (.github/workflows/ci.yml); locally it lives in ~/.blood/bin.
export PATH="$HOME/.blood/bin:$PATH"
(cd engine/cli && blood build -o ../ats-engine)

step "1/7 Format check (ruff format)"
"$PY" -m ruff format --check backend

step "2/7 Lint — backend (ruff) + frontend (eslint, warnings as errors)"
"$PY" -m ruff check backend
pnpm --prefix frontend exec eslint src tests --max-warnings 0

step "3/7 Type check (tsc)"
pnpm --prefix frontend exec tsc --noEmit

step "4/7 Backend tests (pytest)"
PYTHONPATH=./backend "$PY" -m pytest backend/tests -q

step "5/7 Frontend tests + cross-engine conformance (vitest)"
pnpm --prefix frontend exec vitest run

step "6/7 Guardrail tests (explicit, both suites)"
PYTHONPATH=./backend "$PY" -m pytest backend/tests/test_guardrails.py -q
pnpm --prefix frontend exec vitest run tests/guardrails.test.ts

echo ""
echo "GAUNTLET OK"
