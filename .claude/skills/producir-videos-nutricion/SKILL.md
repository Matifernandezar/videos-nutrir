---
name: producir-videos-nutricion
description: Produce un video educativo de nutrición o bienestar de punta a punta (investigación con fuentes, gancho, guion, animación 2D en Remotion, narración con ElevenLabs, subtítulos sincronizados y MP4). Usar cuando el usuario pida un video, Short o explicación animada sobre un tema de alimentación, nutrición, hidratación, sueño, ejercicio o bienestar.
---

# Producir un video de nutrición y bienestar

Antes de empezar leé `CLAUDE.md` (configuración del canal), `config/canal.json` (voz, formatos, render) y la guía de cada paso en `guia-produccion/` (evidencia, guion, visual, voz-y-sincronia, qa-y-entrega, nube).

Formato por defecto: **Short vertical de más de 1 minuto sí o sí (ideal 1:05–1:29, sin relleno ni voz acelerada), 1080×1920, 30 fps, voz en off, español natural para Argentina y Latinoamérica**.
Si piden un video largo: `formato: "largo"` (1920×1080) y adaptar guion, escenas y duración (ver `guia-produccion/guion.md`).

## 0. Dónde estás (comprobar en silencio)
- **Nube de Claude Code** (`CLAUDE_CODE_REMOTE=true`; sesión iniciada desde claude.ai/code o la app del celular): es el camino principal. El hook de inicio (`scripts/preparar-nube.mjs`) ya instaló dependencias y navegador; si su mensaje dice FALTA/FALLÓ, mirá `logs/preparar-nube.log` y corré `node scripts/preparar-nube.mjs`. La voz sale por la API con el secreto de red del entorno; el MP4 final lo renderiza GitHub Actions y queda en Releases (paso 7). Ver `guia-produccion/nube.md`.
- **Claude Code en la PC** (Windows, carpeta `videos`): todo local. Usar `node scripts/<script>.mjs <video> [--opciones]` (en PowerShell `npm run x -- y` puede perder el `--`). Voz con la clave de `.env`. El MP4 se renderiza ahí con `node scripts/producir.mjs <video>`.
- Correr siempre los scripts con `node scripts/...` (funciona igual en Linux y Windows). Comandos largos (render) en segundo plano.

## 1. Carpeta del video
`node scripts/nuevo-video.mjs <tema-corto>` (o copiar `producciones/_plantilla/`) → `producciones/AAAA-MM-DD-tema/` con:
`video.json` (proyecto editable), `guion.md`, `fuentes.md`, `youtube.md`, `recursos/` (voz y tiempos), `qa/` (cuadros, no se sube a git).

## 2. Investigar ANTES de escribir afirmaciones de salud
Seguir `guia-produccion/evidencia.md`. Resumen:
- Buscar (WebSearch) y **leer** (WebFetch) fuentes sanitarias/científicas: OMS/OPS, Ministerio de Salud de Argentina (Guías Alimentarias), NIH-ODS, MedlinePlus, EFSA, CDC/NHS, revisiones Cochrane y revisiones sistemáticas/metaanálisis (PubMed/PMC).
- Anotar cada fuente en `fuentes.md` con ID `[F1]`, URL, fecha de consulta, qué respalda y nivel de evidencia.
- Separar **demostrado / moderado / limitado / insuficiente**. Nada de estudios, cifras o autores inventados. Si no hay respaldo, la afirmación no entra.
- Sin promesas de cura ni resultados garantizados; derivar a profesional cuando corresponda.

## 3. Gancho y guion
Seguir `guia-produccion/guion.md`. Escribir 3 ganchos, elegir uno y justificar. Guion con citas `[F#]` en `guion.md`; el texto que se locuta va limpio en `video.json → escenas[].narracion`. Short: 125–150 palabras, 5 escenas (gancho, explicación, comparación opcional, matiz, cierre).
**Punto de control:** mostrarle al usuario gancho, guion y fuentes y esperar su OK antes de gastar créditos de voz. Si no está (sesión desatendida), dejar todo listo hasta acá y avisar.

## 4. Construir la animación (video.json)
Seguir `guia-produccion/visual.md` (esquema de cada escena, ilustraciones del catálogo, poses de Lupe, disparadores `entraEn`). Personajes e ilustraciones son **originales** del canal; la referencia de género solo marca el estilo. Si falta una ilustración, dibujarla en `src/ilustraciones/` con el mismo estilo y registrarla.

## 5. Narración con ElevenLabs (reutilizar si no cambió el texto)
Seguir `guia-produccion/voz-y-sincronia.md`:
1. `node scripts/estado-narracion.mjs <video>` → si dice **VIGENTE**, no generar nada.
2. Si falta o está desactualizada: `node scripts/narrar-api.mjs <video>` (MP3 + tiempos por palabra en una llamada; en la nube usa el secreto de red, en la PC la clave de `.env`). Nunca repetir una generación para "reintentar" sin entender el error.
   - Si responde 401 en la nube, falta el secreto de red: avisar al usuario (`guia-produccion/nube.md`, paso 2) o usar la conexión de ElevenLabs (camino B de la guía de voz).
3. Voz: la de `config/canal.json → voz` ("Malena Tango - Storyteller", voz fija del canal). Solo cambiarla si el usuario lo pide. Comprobar acceso y nombres con `node scripts/voces.mjs malena` (no gasta créditos).

## 6. Sincronizar y revisar (antes de exportar)
- `node scripts/sincronizar.mjs <video>` → escenas y subtítulos ajustados a la voz real (`sincronia.json`, cobertura ≥ 90 % ideal).
- `node scripts/renderizar.mjs <video> --solo-qa` → `qa/cuadros/*.png` (principio, mitad y final de cada escena). Mirar TODOS con Read y revisar según `guia-produccion/qa-y-entrega.md` (legibilidad, márgenes, continuidad, sincronía). Corregir y repetir hasta que estén bien.
- Completar `youtube.md` (título ≤ 100, descripción con fuentes y aviso). **No publicar nada.**

## 7. Exportar y entregar
- **En la nube:** `node scripts/entregar.mjs <video>` (exige voz vigente, sincronía, verificación sin errores y cuadros de QA) → commit de la carpeta del video + push. GitHub Actions ("Renderizar y entregar") renderiza el MP4, lo controla y lo sube a **Releases** con el título y la descripción. Seguir el estado con `node scripts/entregar.mjs <video> --estado` (tarda ~5–15 min) y darle al usuario el enlace del release recién cuando exista. Abrir un PR de la rama a `main` con `gh api repos/<owner>/<repo>/pulls -f title=… -f head=<rama> -f base=main` (no usar `gh pr`: está bloqueado) para que la próxima sesión vea el video.
- **En la PC:** `node scripts/producir.mjs <video>` → MP4 en la carpeta del video; revisar `qa/informe-render.json`.
- Entregar el MP4 solo cuando exista y su control esté OK. Nunca anunciar un MP4 que no se renderizó. Un release en el repositorio privado no es publicar: el usuario descarga y sube a mano.
- Si después hay que corregir algo: cambiar `video.json` y volver a `entregar.mjs` (cambia la huella). Si solo cambió código en `src/`, `node scripts/entregar.mjs <video> --rehacer`.

## Reglas que no se negocian
- Afirmación sanitaria sin fuente leída = no entra.
- Distinguir siempre beneficio demostrado de evidencia limitada (escena de matiz + medidor de evidencia).
- Animaciones solo por frames (`interpolate`, `spring`), nunca CSS animations.
- Mantener a Lupe y la identidad iguales entre escenas y videos.
- No gastar créditos de ElevenLabs si la narración vigente sirve; no regenerar sin OK del guion.
- No publicar automáticamente en YouTube, Instagram, Facebook ni Buffer.
- Nunca leer, mostrar ni subir la clave de ElevenLabs (`.env`, `.env.txt`).
