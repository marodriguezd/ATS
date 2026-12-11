#!/bin/bash
# ATS Resume Suite — the Gauntlet.
# One command, local and CI alike (CI runs exactly this script):
# format check -> lint (warnings as errors) -> types -> full test suites
# -> guardrail tests. Nothing is "done" until this passes end to end.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"
PY="${PYTHON:-python3}"

step() { echo ""; echo "==> $1"; }

step "1/6 Format check (ruff format)"
"$PY" -m ruff format --check backend

step "2/6 Lint — backend (ruff) + frontend (eslint, warnings as errors)"
"$PY" -m ruff check backend
pnpm --prefix frontend exec eslint src tests --max-warnings 0

step "3/6 Type check (tsc)"
pnpm --prefix frontend exec tsc --noEmit

step "4/6 Backend tests (pytest)"
PYTHONPATH=./backend "$PY" -m pytest backend/tests -q

step "5/6 Frontend tests + cross-engine conformance (vitest)"
pnpm --prefix frontend exec vitest run

step "6/6 Guardrail tests (explicit, both suites)"
PYTHONPATH=./backend "$PY" -m pytest backend/tests/test_guardrails.py -q
pnpm --prefix frontend exec vitest run tests/guardrails.test.ts

echo ""
echo "GAUNTLET OK"
