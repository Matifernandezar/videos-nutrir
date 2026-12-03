// Arma la película «Matute: once días sin dormir (Historia completa)» REUTILIZANDO las voces de las partes 1 a 5
// (cero créditos de ElevenLabs): corta cada narracion.mp3 en las palabras indicadas, las une con un respiro y
// escribe narracion.mp3, palabras.json, narracion.meta.json y video.json de la producción unificada.
// Uso: node scripts/ensamblar-historia-completa.mjs
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { escribirJSON, hashNarracion, leerCanal, leerJSON, textoNarracion, vozDelVideo } from "./lib/comun.mjs";

const ID = "2026-11-13-matute-historia-completa";
const DIR = path.join("producciones", ID);
const REC = path.join(DIR, "recursos");
const TMP = path.join(DIR, ".tmp-cortes");
const GAP = 0.5; // silencio entre partes (s)
const gapEntre = (i) => PARTES[i + 1]?.gap ?? GAP;
fs.mkdirSync(TMP, { recursive: true });

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");
const buscar = (w, seq, desde = 0) => {
  for (let i = desde; i <= w.length - seq.length; i++) if (seq.every((s, k) => norm(w[i + k].texto) === s)) return i;
  throw new Error(`No se encontró la secuencia: ${seq.join(" ")}`);
};

// Tramos de cada parte: desde la palabra `ini` (índice dentro de la secuencia) hasta la palabra `fin`.
const PARTES = [
  { id: "2026-11-09-matute-1", ini: () => 0, fin: (w) => buscar(w, ["esta", "bien"], buscar(w, ["convencido"])) + 1,
    escenas: [["adelanto", "matute1/adelanto"], ["noche", "matute1/noche"], ["adenosina", "matute1/adenosina"], ["cafe", "matute1/cafe"], ["manana", "matute1/manana"], ["coordinacion", "matute1/coordinacion"], ["intriga", "matute1/intriga"]] },
  { id: "2026-11-09-matute-2", ini: (w) => buscar(w, ["antes", "en", "su", "segunda"]) + 1, fin: (w) => buscar(w, ["lo", "esta", "mirando"]) + 2,
    escenas: [["puente2", "completa/puente2"], ["video", "matute2/video"], ["microsueno", "matute2/microsueno"], ["fragmento", "matute2/fragmento"], ["llaves", "matute2/llaves"], ["memoria", "matute2/memoria"], ["sillon", "matute2/sillon"], ["intriga2", "matute2/intriga"]] },
  { id: "2026-11-12-matute-3", ini: (w) => buscar(w, ["rincon", "el", "abrigo"]) + 1, fin: (w) => buscar(w, ["por", "su", "nombre"]) + 2,
    escenas: [["rincon", "completa/rincon3"], ["ilusion", "matute3/ilusion"], ["abrigo", "matute3/abrigo"], ["dia4", "matute3/dia4"], ["amigdala", "matute3/amigdala"], ["pantalla", "matute3/pantalla"], ["cocina3", "matute3/cocina"]] },
  { id: "2026-11-12-matute-4", ini: (w) => buscar(w, ["entra", "despacio"]), fin: (w) => buscar(w, ["su", "departamento"]) + 1,
    escenas: [["cocina", "completa/cocina4"], ["alucinacion", "matute4/alucinacion"], ["enchufe", "matute4/enchufe"], ["espejo", "matute4/espejo"], ["despersonalizacion", "matute4/despersonalizacion"], ["toalla", "matute4/toalla"]] },
  // la puerta del final: se omite «En la parte final,» (no cabe en la película continua)
  { id: "2026-11-12-matute-4", gap: 0.35, ini: (w) => buscar(w, ["va", "a", "abrir"]), fin: (w) => buscar(w, ["propia", "cabeza"]) + 1,
    escenas: [["puerta", "matute4/puerta"]] },
  { id: "2026-11-12-matute-5", ini: (w) => buscar(w, ["llegamos", "al", "dia"]), fin: (w) => w.length - 1,
    escenas: [["dia11", "matute5/adelanto"], ["doble", "matute5/doble"], ["colapso", "matute5/colapso"], ["frenado", "matute5/frenado"], ["despertar", "matute5/despertar"], ["recuperacion", "matute5/recuperacion"], ["escritorio", "matute5/escritorio"], ["redes", "matute5/redes"]] },
];

const palabrasTodas = [];
const escenasOut = [];
const pausasOut = [];
const trozos = [];
let t0 = 0; // inicio (s) del tramo dentro de la narración unificada
// escena unificada → escena original de la que sale su texto
const ORIG = { "completa/rincon3": "matute3/rincon", "completa/cocina4": "matute4/cocina", "completa/puente2": "matute2/adelanto" };

for (const [n, parte] of PARTES.entries()) {
  const dirP = path.join("producciones", parte.id);
  const video = leerJSON(path.join(dirP, "video.json"));
  const crudo = leerJSON(path.join(dirP, "recursos", "palabras.json"));
  const w = crudo.palabras ?? crudo.words ?? crudo;
  const i0 = parte.ini(w);
  const i1 = parte.fin(w);
  const a = Math.max(0, w[i0].inicio - 0.04);
  const b = w[i1].fin + 0.12;
  const corte = path.join(TMP, `p${n + 1}.wav`);
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(a), "-to", String(b), "-i", path.join(dirP, "recursos", "narracion.mp3"), "-af", `afade=t=in:d=0.02,afade=t=out:st=${(b - a - 0.04).toFixed(3)}:d=0.04`, "-ar", "44100", "-ac", "1", corte], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  trozos.push(corte);
  for (let k = i0; k <= i1; k++) palabrasTodas.push({ texto: w[k].texto, inicio: +(w[k].inicio - a + t0).toFixed(3), fin: +(w[k].fin - a + t0).toFixed(3) });
  for (const p of video.pausas ?? []) if (p.enSeg > w[i0].inicio && p.enSeg < w[i1].fin) pausasOut.push({ enSeg: +(p.enSeg - a + t0).toFixed(2), duracionSeg: p.duracionSeg });
  // posición de cada escena original dentro de la narración completa de la parte
  const rangos = {};
  let c = 0;
  for (const e of video.escenas) {
    const nPal = e.narracion.split(/\s+/).filter(Boolean).length;
    rangos[e.componente] = [c, c + nPal];
    c += nPal;
  }
  if (c !== w.length) console.warn(`Aviso ${parte.id}: ${c} palabras en las escenas y ${w.length} en palabras.json`);
  for (const [idEsc, comp] of parte.escenas) {
    const [s, e] = rangos[ORIG[comp] ?? comp] ?? (() => { throw new Error(`Falta ${ORIG[comp] ?? comp} en ${parte.id}`); })();
    const desde = Math.max(s, i0);
    const hasta = Math.min(e, i1 + 1);
    if (hasta <= desde) continue;
    escenasOut.push({ id: `${n + 1}-${idEsc}`, tipo: "animada", componente: comp, narracion: w.slice(desde, hasta).map((x) => x.texto).join(" ") });
  }
  t0 += b - a + (PARTES[n + 1]?.gap ?? GAP);
}

const lista = [];
for (const [i, t] of trozos.entries()) {
  lista.push(`file '${path.resolve(t)}'`);
  if (i < trozos.length - 1) {
    const sil = path.join(TMP, `sil${i}.wav`);
    spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(gapEntre(i)), sil]);
    lista.push(`file '${path.resolve(sil)}'`);
  }
}
fs.writeFileSync(path.join(TMP, "lista.txt"), lista.join("\n"));
const unidoWav = path.join(TMP, "unido.wav");
let r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(TMP, "lista.txt"), "-c", "copy", unidoWav], { encoding: "utf8" });
if (r.status !== 0) throw new Error(r.stderr);
r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", unidoWav, "-codec:a", "libmp3lame", "-b:a", "128k", path.join(REC, "narracion.mp3")], { encoding: "utf8" });
if (r.status !== 0) throw new Error(r.stderr);
const dur = +(t0 - gapEntre(PARTES.length - 1)).toFixed(2);

escribirJSON(path.join(REC, "palabras.json"), { origen: "reutilizada-de-partes-1-a-5", palabras: palabrasTodas });
const video = { id: ID, formato: "short", mostrarSubtitulos: true, mostrarGuias: false, marcaDeAgua: true, acabado: true, subtitulosBanda: true, reemplazosSubtitulos: [], escenas: escenasOut, pausas: pausasOut.sort((x, y) => x.enSeg - y.enSeg) };
escribirJSON(path.join(DIR, "video.json"), video);

const canal = leerCanal();
const voz = vozDelVideo(video, canal);
const hash = hashNarracion(textoNarracion(video), voz.voiceId, voz.modelo);
escribirJSON(path.join(REC, "narracion.meta.json"), { hash, voiceId: voz.voiceId, vozNombre: voz.nombre ?? "Malena Tango - Storyteller", modelo: voz.modelo, origen: "elevenlabs-api (reutilizada de las partes 1 a 5)", duracionSeg: dur, fecha: new Date().toISOString() });
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`Narración unificada: ${dur} s · ${palabrasTodas.length} palabras · ${escenasOut.length} escenas · ${pausasOut.length} pausas`);
