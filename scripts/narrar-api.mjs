// Genera la narración con la API de ElevenLabs (MP3 + tiempos por palabra en una sola llamada).
// - En la nube (Claude Code en claude.ai/code o el celular): la clave es un secreto de red del entorno.
// - En la PC: ELEVENLABS_API_KEY en .env (o .env.txt).
// Reutiliza el audio si el texto/voz/modelo no cambiaron (no gasta créditos).
// Uso: npm run narracion:api -- <video>          (--forzar para regenerar igual, --simular para ver qué haría)
import fs from "node:fs";
import { PISTA_CLAVE_ELEVENLABS, argumentos, duracionMP3, encabezadosElevenLabs, escribirJSON, estadoNarracion, fallar, hashNarracion, leerCanal, leerJSON, resolverProduccion, rutasVideo, textoNarracion, vozDelVideo } from "./lib/comun.mjs";
import { normalizarPalabrasVoz } from "./lib/alinear.mjs";

const { opciones, sueltos } = argumentos();
let nombre;
try {
  nombre = resolverProduccion(sueltos[0]);
} catch (e) {
  fallar(e.message);
}
const rutas = rutasVideo(nombre);
const video = leerJSON(rutas.video);
const canal = leerCanal();
const voz = vozDelVideo(video, canal);
if (!voz.voiceId) fallar("Falta elegir la voz (config/canal.json → voz.voiceId).");
const modelo = video.voz?.modeloApi ?? canal.voz.modeloApi ?? "eleven_multilingual_v2";
// Si el modelo principal no acepta tiempos por carácter (with-timestamps), se usa este (no se cobra el pedido rechazado).
const alternativo = canal.voz.modeloApiAlternativo ?? "eleven_multilingual_v2";
const texto = textoNarracion(video);

const est = estadoNarracion(rutas, video, canal);
if (est.estado === "vigente" && !opciones.forzar) {
  console.log("✔ La narración guardada coincide con el texto actual: se reutiliza (0 créditos).");
  process.exit(0);
}

const acceso = encabezadosElevenLabs();
const cuerpoCon = (m) => ({ text: texto, model_id: m, voice_settings: canal.voz.ajustesApi });
if (opciones.simular) {
  const cuerpo = cuerpoCon(modelo);
  console.log(JSON.stringify({ voiceId: voz.voiceId, modelo, alternativo, hash: hashNarracion(texto, voz.voiceId, modelo), caracteres: texto.length, clave: acceso?.origen ?? "falta", cuerpo: { ...cuerpo, text: texto.slice(0, 80) + "…" } }, null, 2));
  process.exit(0);
}
if (!acceso) fallar("No hay ELEVENLABS_API_KEY en .env (o .env.txt). Copiá .env.example, renombralo y pegá tu clave.");

const pedir = (m) =>
  fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz.voiceId}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { ...acceso.headers, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpoCon(m)),
  });

console.log(`Generando narración (${texto.length} caracteres) con ${voz.nombre ?? voz.voiceId} · ${modelo} · clave: ${acceso.origen}…`);
let modeloUsado = modelo;
let r = await pedir(modelo);
if (!r.ok && r.status !== 401 && alternativo && alternativo !== modelo) {
  const detalle = (await r.text()).slice(0, 300);
  if (/model|timestamp|alignment|not supported|unsupported|invalid/i.test(detalle)) {
    console.log(`⚠ ${modelo} fue rechazado (${r.status}: ${detalle.slice(0, 120)}). Pruebo con ${alternativo}.`);
    modeloUsado = alternativo;
    r = await pedir(alternativo);
  } else {
    fallar(`ElevenLabs respondió ${r.status}: ${detalle}${/voice/i.test(detalle) ? " Agregá la voz a 'My Voices' de la cuenta de ElevenLabs." : ""}`);
  }
}
if (!r.ok) {
  const detalle = (await r.text()).slice(0, 300);
  const pista = r.status === 401 ? ` ${PISTA_CLAVE_ELEVENLABS}` : /voice/i.test(detalle) ? " Agregá la voz a 'My Voices' de la cuenta de ElevenLabs." : "";
  fallar(`ElevenLabs respondió ${r.status}: ${detalle}${pista}`);
}
const datos = await r.json();
if (!datos.audio_base64) fallar("La respuesta no trae audio.");
const hash = hashNarracion(texto, voz.voiceId, modeloUsado);
fs.mkdirSync(rutas.recursos, { recursive: true });
fs.writeFileSync(rutas.audio, Buffer.from(datos.audio_base64, "base64"));
const alineacion = datos.alignment ?? datos.normalized_alignment;
const palabras = alineacion ? normalizarPalabrasVoz(alineacion) : [];
if (palabras.length) escribirJSON(rutas.palabras, { origen: "elevenlabs-api-alineacion", hash, palabras });
else fs.rmSync(rutas.palabras, { force: true });
const duracionSeg = duracionMP3(rutas.audio);
escribirJSON(rutas.meta, { hash, voiceId: voz.voiceId, vozNombre: voz.nombre, modelo: modeloUsado, origen: "elevenlabs-api", duracionSeg, fecha: new Date().toISOString() });
console.log(`✔ Narración guardada (${duracionSeg?.toFixed(2)} s, ${modeloUsado}) ${palabras.length ? "con tiempos por palabra" : "SIN tiempos por palabra (sincronizar con --estimar)"}. Siguiente: node scripts/sincronizar.mjs ${nombre}`);
