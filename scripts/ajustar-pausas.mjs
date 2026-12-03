// Lleva cada pausa de video.json al centro del silencio real más cercano de la narración,
// para que el corte nunca caiga sobre una palabra (los tiempos por palabra pueden correrse unas décimas).
// Uso: node scripts/ajustar-pausas.mjs <video> [--revisar]   (--revisar solo informa, no escribe)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [id, ...resto] = process.argv.slice(2);
const soloRevisar = resto.includes("--revisar");
const dir = path.join("producciones", id ?? "");
const rutaVideo = path.join(dir, "video.json");
const rutaVoz = path.join(dir, "recursos", "narracion.mp3");
if (!id || !fs.existsSync(rutaVideo) || !fs.existsSync(rutaVoz)) {
  console.error("Uso: node scripts/ajustar-pausas.mjs <video> [--revisar] (necesita video.json y recursos/narracion.mp3)");
  process.exit(1);
}
const video = JSON.parse(fs.readFileSync(rutaVideo, "utf8"));
const pausas = video.pausas ?? [];
if (!pausas.length) {
  console.log("Este video no tiene pausas.");
  process.exit(0);
}
const r = spawnSync("ffmpeg", ["-hide_banner", "-i", rutaVoz, "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"], { encoding: "utf8" });
if (r.error) {
  console.error("No se pudo ejecutar ffmpeg:", r.error.message);
  process.exit(1);
}
const ini = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
const fin = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
const dur = Number((r.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/) ?? []).slice(1).reduce((a, v) => a * 60 + Number(v), 0));
const silencios = ini.map((a, i) => [Math.max(0, a), fin[i] ?? dur]);
silencios.push([dur - 0.06, dur + 10]); // el final de la voz siempre es un lugar válido
const distancia = (t, [a, b]) => (t < a ? a - t : t > b ? t - b : 0);
let cambios = 0;
for (const p of pausas) {
  const s = silencios.reduce((m, x) => (distancia(p.enSeg, x) < distancia(p.enSeg, m) ? x : m));
  const dentro = distancia(p.enSeg, s) === 0 && p.enSeg - s[0] > 0.04 && s[1] - p.enSeg > 0.04;
  const nuevo = s[1] > dur ? Math.max(p.enSeg, Number((dur - 0.03).toFixed(2))) : Number(((s[0] + s[1]) / 2).toFixed(2));
  if (dentro || Math.abs(nuevo - p.enSeg) < 0.005) {
    console.log(`  ok      ${p.enSeg}`);
    continue;
  }
  console.log(`  ${soloRevisar ? "CORTA  " : "movida "} ${p.enSeg} → ${nuevo}  (silencio ${s[0].toFixed(2)}–${Math.min(s[1], dur).toFixed(2)})`);
  if (!soloRevisar) p.enSeg = nuevo;
  cambios++;
}
if (cambios && !soloRevisar) fs.writeFileSync(rutaVideo, JSON.stringify(video, null, 2) + "\n");
console.log(cambios ? (soloRevisar ? `${cambios} pausa(s) cortan la voz.` : `${cambios} pausa(s) ajustada(s).`) : "Todas las pausas caen en silencio.");
if (cambios && soloRevisar) process.exit(2);
