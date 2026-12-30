#!/bin/bash
# Drift gate for the generated data files whose sources live in this
# repo: render to a temp file and diff against the committed one
# BEFORE any overwrite. Fails on drift; never writes.
#
# Only two data modules are generator-backed here — data.blood (from
# frontend/src/lib/i18n/synonyms.json) and msgdata.blood (from
# frontend/src/lib/i18n/engine_messages.json). The remaining data
# modules (extractdata, sectionsdata, digits, textdata, verbs,
# issuedata) are source modules of the engine: their original
# generators read the Python engine, which retired with this
# integration (it lives in git history at the pre-integration main).
# See BUILDING.md.
set -e
cd "$(dirname "$0")/.."

check_one() {
  local out_var="$1" cmd="$2" target="$3" label="$4"
  local tmp
  tmp=$(mktemp /tmp/ats-gen-XXXXXX.blood)
  if ! env "$out_var=$tmp" $cmd > /dev/null; then
    echo "$label: el generador falló" >&2
    rm -f "$tmp"
    exit 1
  fi
  if diff -q "$tmp" "$target" > /dev/null; then
    echo "$label: sin deriva"
    rm -f "$tmp"
  else
    echo "$label: DERIVA detectada" >&2
    diff "$tmp" "$target" | head -10 >&2
    rm -f "$tmp"
    exit 1
  fi
}

check_one ATS_DATA_OUT "env PYTHONHASHSEED=0 python3 tools/gen_data.py" "engine/data.blood" "data.blood"
check_one ATS_MSG_OUT "env PYTHONHASHSEED=0 python3 tools/gen_messages.py" "engine/msgdata.blood" "msgdata.blood"
echo "datos generados sin deriva"
