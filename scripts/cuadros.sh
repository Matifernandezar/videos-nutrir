#!/bin/bash
# Cuadros de revisión de una producción en UNA hoja (sin voz vigente también sirve).
# Uso: bash scripts/cuadros.sh <video> <frames,coma> [salida.png]   (ej.: bash scripts/cuadros.sh 2026-12-05-semillas-de-chia 30,200,900 qa/hoja.png)
set -e
ID=$1; FR=$2; OUT=${3:-producciones/$ID/qa/hoja.png}
TMP=$(mktemp -d); mkdir -p "$(dirname "$OUT")" "$TMP/cuadros"
node scripts/props-borrador.mjs "$ID" "$TMP/props.json" 2>&1 | grep -v -i "undici\|trace-warn"
timeout 290 npx remotion render src/index.ts VideoNutricion "$TMP/cuadros" --frames="$FR" --image-format=png --scale=0.25 --log=error --props="$TMP/props.json" --public-dir="producciones/$ID/recursos" 2>&1 | grep -v -i "undici\|trace-warn\|memory\|docker\|CGroup\|meminfo" | tail -2
python3 scripts/hoja-cuadros.py "$TMP/cuadros" "$OUT"
rm -rf "$TMP"
