// Props de BORRADOR de una producción (sin voz vigente): usa recursos/sincronia.json + pausas y no incluye audio.
// Sirve para revisar cuadros o renderizar un borrador mudo cuando `renderizar.mjs` no arma sincronía (voz pendiente).
// Uso: node scripts/props-borrador.mjs <video> <salida.json>
import fs from "node:fs";
import path from "node:path";
import { aplicarPausas } from "./lib/render.mjs";

const [id, salida] = process.argv.slice(2);
if (!id || !salida) {
  console.error("Uso: node scripts/props-borrador.mjs <video> <salida.json>");
  process.exit(1);
}
const dir = path.join("producciones", id);
const video = JSON.parse(fs.readFileSync(path.join(dir, "video.json"), "utf8"));
const sinc = JSON.parse(fs.readFileSync(path.join(dir, "recursos", "sincronia.json"), "utf8"));
const props = { ...video, sincronia: sinc, audio: null };
if (video.pausas?.length) Object.assign(props, aplicarPausas(sinc, video.pausas));
delete props.voz;
fs.writeFileSync(salida, JSON.stringify(props));
console.log(`props listas (${props.sincronia.duracionSeg.toFixed(1)} s) → ${salida}`);
