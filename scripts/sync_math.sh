#!/usr/bin/env bash
# Refresh the maths DATA from the standalone maths site (2027-matura-mat-pod/public) into matematyka/.
# The page itself (matematyka/index.html, data/app.js, data/nav.js, data/meta.js) is native to this site
# and is NOT touched. Copied: public/data.js -> matematyka/data/maj.js (May tasks + study map PLAN),
# public/img/* (May 2023–2026 task/solution images) and public/wzory/* (formula sheet pages).
# Nothing is deleted: the other papers' images (img/<session>-<nr>-t|r.png, scripts/crop_mat.py) stay.
# Run after rebuilding the maths site:  bash scripts/sync_math.sh
# If the study-map types changed, regenerate the other papers too:  python3 -I scripts/gen_mat_extra.py
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/../2027-matura-mat-pod/public"
DST="$ROOT/matematyka"
[ -f "$SRC/data.js" ] || { echo "missing $SRC/data.js" >&2; exit 1; }
grep -q 'window.PLAN' "$SRC/data.js" || { echo "$SRC/data.js has no window.PLAN" >&2; exit 1; }
mkdir -p "$DST/data" "$DST/img" "$DST/wzory"
cp "$SRC/data.js" "$DST/data/maj.js"
cp -r "$SRC/img/." "$DST/img/"
cp -r "$SRC/wzory/." "$DST/wzory/"
echo "maths data synced: $(grep -o '"y":' "$DST/data/maj.js" | wc -l) May tasks, $(ls "$DST/img" | wc -l) images"
