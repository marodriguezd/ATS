#!/bin/bash
# Gold battery: every engine surface verified ONLY against the
# frozen corpus in golden/ (generated once from the Python oracle
# before it retired; see golden/README.md). No oracle regeneration,
# no backend imports — python3 appears solely as the serve driver /
# canonicalizer (inline below). Blood is the source of truth; this
# battery is its permanent certification in this repo.
set -eo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
G=golden
echo "[gold 1/4] tests del motor"
TESTDB=$(mktemp -d /tmp/ats-gold-db-XXXXXX)
SOUT=$(mktemp /tmp/ats-gold-serve-XXXXXX.txt)
trap 'rm -rf "$TESTDB"; rm -f "$SOUT" /tmp/ats-gold-report.txt /tmp/ats-gold-extract.txt /tmp/ats-gold-parse.txt /tmp/ats-gold-cli.txt /tmp/ats-gold-full.txt' EXIT
(cd engine && blood test --all-reaching --db "$TESTDB" 2>&1 | tail -1)
echo "[gold 2/4] bench Blood contra el corpus dorado"
(cd bench && blood build -o ../bench-blood 2>&1 | tail -1)
./bench-blood "$G/input.json" 1 | grep -v "^blood_total" > /tmp/ats-gold-report.txt
diff "$G/expected_report.txt" /tmp/ats-gold-report.txt && echo "PARITY OK (gold-score)"
./bench-blood "$G/input.json" extract > /tmp/ats-gold-extract.txt
diff "$G/expected_extract.txt" /tmp/ats-gold-extract.txt && echo "PARITY OK (gold-extract)"
./bench-blood "$G/input.json" parse > /tmp/ats-gold-parse.txt
diff "$G/expected_parse.txt" /tmp/ats-gold-parse.txt && echo "PARITY OK (gold-parse)"
echo "[gold 3/4] CLI Blood (batch + full) contra el corpus dorado"
(cd cli && blood build -o ../ats-engine 2>&1 | tail -1)
: > /tmp/ats-gold-cli.txt
for k in 0 1 2 3; do
  (cd "$G/corpus" && ../../ats-engine "job$k.txt" cv*.txt >> /tmp/ats-gold-cli.txt)
done
(cd "$G/corpus" && ../../ats-engine job_empty.txt cv00.txt >> /tmp/ats-gold-cli.txt)
(cd "$G/corpus" && ../../ats-engine job_space.txt cv00.txt >> /tmp/ats-gold-cli.txt)
diff "$G/expected_cli.txt" /tmp/ats-gold-cli.txt && echo "PARITY OK (gold-cli)"
: > /tmp/ats-gold-full.txt
for loc in es en de fr it zh; do
  for k in 0 1 2 3; do
    (cd "$G/corpus" && ../../ats-engine --full --locale $loc "job$k.txt" cv*.txt >> /tmp/ats-gold-full.txt)
  done
  (cd "$G/corpus" && ../../ats-engine --full --locale $loc job_empty.txt cv00.txt cv01.txt >> /tmp/ats-gold-full.txt)
done
diff "$G/expected_full.txt" /tmp/ats-gold-full.txt && echo "PARITY OK (gold-full)"
echo "[gold 4/4] servicio JSON contra el corpus dorado"
# Serve driver: one --serve process per request in the frozen
# matrix; responses canonicalized (sorted keys, fixed separators)
# exactly as the corpus was frozen. Pure process tooling — it
# imports nothing from the app backend.
python3 - "$G/serve_matrix.json" ./ats-engine "$SOUT" <<'PYEOF'
import json
import subprocess
import sys

matrix_path, binary, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
requests = json.loads(open(matrix_path, encoding="utf-8").read())
lines = []
for i, req in enumerate(requests):
    proc = subprocess.run(
        [binary, "--serve"],
        input=json.dumps(req, ensure_ascii=False),
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        print(
            f"request {i} failed rc={proc.returncode}: {proc.stderr.strip()}",
            file=sys.stderr,
        )
        sys.exit(1)
    value = json.loads(proc.stdout)
    lines.append(
        json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    )
with open(out_path, "w", encoding="utf-8") as fh:
    fh.write("\n".join(lines) + "\n")
print(f"serve drive: {len(lines)} responses")
PYEOF
diff "$G/expected_serve.txt" "$SOUT" && echo "PARITY OK (gold-serve)"
echo "GOLD BATTERY OK"
