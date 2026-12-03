# Voz (ElevenLabs) y sincronía

## Voz del canal
- Se guarda en `config/canal.json → voz` (`voiceId`, `nombre`, `modelo`, `elegida`). Un video puede usar otra con `video.json → voz`.
- Primera vez: proponer las `candidatas` (o buscar con `creative_list_voices`, filtros `languages: ["es"]`, acento argentino o latino), compartir los `preview_url` para que el usuario escuche, y guardar la elegida. No generar audio sin voz elegida.
- Modelo: `eleven_v4` en los dos caminos (`modeloApi` para la API, `modelo` para la conexión). Si la API no acepta `eleven_v4` con tiempos, `narrar-api.mjs` usa `modeloApiAlternativo` (`eleven_multilingual_v2`) y lo anota en `narracion.meta.json`.
- Comprobar acceso y buscar voces sin gastar créditos: `node scripts/voces.mjs malena`.

## Reutilizar antes de generar
Huella = sha256 de `{"texto","voiceId","modelo"}` (16 primeros hex), donde `texto` = las `narracion` de las escenas, recortadas y unidas por un espacio, y `modelo` = el modelo con que se generó ese audio (queda en `narracion.meta.json`). El audio es vigente si coincide texto y voz.
`npm run narracion:estado -- <video>` la calcula, escribe `recursos/narracion.texto.txt` y dice:
- **VIGENTE** → no generar (0 créditos).
- **PENDIENTE DE DESCARGA** → ya está generada; solo falta bajarla.
- **FALTA / DESACTUALIZADA** → generar.
Cambiar solo cosas visuales (ilustraciones, títulos, poses) NO cambia la huella.

## A. Generar con la API (camino principal: nube y PC)
`node scripts/narrar-api.mjs <video>` (= `npm run narracion:api -- <video>`):
- **En la nube**: la clave es un secreto de red del entorno (host `api.elevenlabs.io`, encabezado `xi-api-key`). El script manda el pedido sin clave y el proxy la agrega; la sesión nunca la ve. Si responde 401, el secreto no está configurado (ver `nube.md`).
- **En la PC**: `ELEVENLABS_API_KEY` en `.env` (o `.env.txt`).
- Genera el MP3 y los tiempos por carácter (se convierten a palabras en `palabras.json`) en una sola llamada; no hace falta transcribir.
- Usa `voz.voiceId` y `voz.modeloApi` de `config/canal.json`. La voz tiene que estar en "My Voices" de la cuenta (si no, la API responde que no la encuentra).
- Si la narración está VIGENTE (mismo texto y voz, generada por cualquiera de los dos caminos) no regenera; `--forzar` para rehacerla, `--simular` para ver qué mandaría.

## B. Generar con la conexión de ElevenLabs (alternativa)
1. `creative_generate_speech` con `prompt` = contenido exacto de `narracion.texto.txt`, `voice_id` y `model_id` de la configuración (si el video ya tiene `flowId` en `narracion.meta.json`/`pendiente`, pasar ese `flow_id`). Dejar `generations_count` por defecto (2 tomas). Nunca repetir la llamada para "reintentar".
2. Esperar con `creative_get_flow_run_status` (respetar `poll_after_seconds`) y leer los `generation_ids`.
3. Elegir la toma: si el usuario está, que escuche en el enlace del flujo; si no, usar la primera y decirlo.
4. `creative_add_flow_asset_node` con ese `generation_id` → `node_id`.
5. `creative_transcribe_audio` (`model_id: eleven_scribe_v1`, `connect_from: [node_id]`, mismo `flow_id`) → esperar → guardar las palabras con tiempos en `recursos/palabras.json`:
   ```json
   { "origen": "elevenlabs-scribe", "hash": "<huella>", "words": [{ "text": "Por", "start": 0.12, "end": 0.31, "type": "word" }] }
   ```
6. `creative_get_generations` con el `generation_id` → `full_res_url` (enlace firmado) → escribir `recursos/narracion.pendiente.json`:
   ```json
   { "url": "<full_res_url>", "hash": "<huella>", "voiceId": "…", "vozNombre": "…", "modelo": "eleven_v4", "origen": "elevenlabs-mcp", "flowId": "…", "generationId": "…" }
   ```
7. Bajar el MP3 con `node scripts/descargar-narracion.mjs <video>` (en la nube suele funcionar; si el host del enlace está bloqueado, lo baja la PC con `PRODUCIR-VIDEO.cmd`). Si el enlace venció, pedir uno nuevo con `creative_get_generations` (no gasta créditos) y reescribir `pendiente`.

## Sincronía
`npm run sincronizar -- <video>` (lo hace `producir` automáticamente): alinea las palabras del guion con las de la voz (tolera números escritos distinto u omisiones), y escribe `recursos/sincronia.json` con:
- inicio/fin real de cada escena (la escena empieza cuando arranca su primera palabra),
- subtítulos palabra por palabra con el texto exacto del guion,
- `calidad.cobertura` (% de palabras emparejadas; < 85 % = revisar que la voz diga el guion).
La duración del video = duración real de la voz + 0,9 s. Sin `palabras.json` se puede `--estimar` (reparte por duración del audio), solo como último recurso.
