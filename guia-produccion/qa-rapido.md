# QA rápido (pocos tokens)

1. Tipos: `npx tsc --noEmit -p .` (falla por variables sin usar: `TS6133`; borrarlas).
2. Hoja de cuadros en UNA lectura (funciona sin voz vigente; usa `recursos/sincronia.json` + pausas):
   `bash scripts/cuadros.sh <video> 30,200,900,… [salida.png]` → `producciones/<video>/qa/hoja.png` (cada cuadro lleva su número; 20–30 cuadros por hoja). Abrirla con Read.
   Qué cuadros pedir: inicio y mitad de cada escena, el instante de cada gesto clave y 2–3 al final (la franja de subtítulos está a ≈ y 1430).
3. Borrador mudo en MP4 (para que el usuario lo mire): `node scripts/props-borrador.mjs <video> /tmp/p.json` y
   `timeout 1700 npx remotion render src/index.ts VideoNutricion /tmp/borrador.mp4 --props=/tmp/p.json --public-dir=producciones/<video>/recursos --concurrency=1 --codec=h264 --crf=23 --log=error`; enviarlo con SendUserFile aclarando «sin voz, subtítulos estimados».
4. Con voz: `node scripts/renderizar.mjs <video> --solo-qa` (verifica + cuadros en `qa/`).
5. Un solo repaso por cambio: corregir todo lo visto en la hoja y volver a mirar solo los cuadros afectados.
