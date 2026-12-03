// Marcadores para un BORRADOR MUDO (sin gastar créditos de voz): palabras.json estimado + narracion.mp3 en silencio.
// Después correr `node scripts/sincronizar.mjs <video>` y revisar con `bash scripts/cuadros.sh`.
// Uso: node scripts/marcadores-borrador.mjs <video> [--ritmo=1]   (ritmo > 1 = más lento, p. ej. 1.15 para suspenso)
// OJO: son marcadores. No se commitean y hay que BORRARLOS antes de generar la voz real (narrar-api reutiliza por hash).
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { argumentos, escribirJSON, fallar, leerJSON, resolverProduccion, rutasVideo } from "./lib/comun.mjs";

const { opciones, sueltos } = argumentos();
let nombre;
try {
  nombre = resolverProduccion(sueltos[0]);
} catch (e) {
  fallar(e.message);
}
const rutas = rutasVideo(nombre);
const video = leerJSON(rutas.video);
const ritmo = Number(opciones.ritmo ?? 1) || 1;
if (fs.existsSync(rutas.meta)) fallar("Ya hay una voz real (narracion.meta.json). No piso la narración con marcadores.");

let t = 0.3;
const palabras = [];
for (const e of video.escenas) {
  for (const w of String(e.narracion ?? "").split(/\s+/).filter(Boolean)) {
    const letras = w.replace(/[^\p{L}\p{N}]/gu, "").length;
    const d = (0.1 + 0.046 * letras) * ritmo;
    palabras.push({ texto: w, inicio: +t.toFixed(3), fin: +(t + d).toFixed(3) });
    t += d + 0.04 * ritmo;
    if (/[.?!»:]$/.test(w)) t += 0.42 * ritmo;
    else if (/,$/.test(w)) t += 0.16 * ritmo;
  }
  t += 0.25 * ritmo;
}
escribirJSON(rutas.palabras, { origen: "estimado-borrador", palabras });
const dur = (palabras.at(-1)?.fin ?? 1) + 0.6;
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", dur.toFixed(2), "-q:a", "9", rutas.audio]);
console.log(`✔ Marcadores: ${palabras.length} palabras, voz estimada ${dur.toFixed(1)} s → ahora: node scripts/sincronizar.mjs ${nombre}`);
