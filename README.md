# Videos de nutrición y bienestar

Sistema para producir Shorts (y videos largos) educativos animados con Remotion y narración de ElevenLabs.

## En la nube (recomendado: sin la PC prendida)
1. Configurá una vez el entorno de Claude Code en la nube: **[guia-produccion/nube.md](guia-produccion/nube.md)** (red, clave de ElevenLabs como secreto, setup script).
2. Desde la pestaña **Code** de la app de Claude (o claude.ai/code), con este repositorio, pedí: *"Hacé un Short sobre &lt;tema&gt; con la skill producir-videos-nutricion"*.
3. Aprobá gancho, guion y fuentes. Claude genera la voz, revisa los cuadros y marca el video para entrega.
4. GitHub Actions renderiza el MP4 y lo deja en **[Releases](../../releases)** con el título y la descripción para YouTube. Lo descargás y lo subís vos: nada se publica solo.

## En la PC (Windows)

### Primera vez
1. Doble clic en **`INSTALAR-Y-PROBAR.cmd`**.
   - Comprueba Node.js y npm (si falta Node, ofrece instalar la versión LTS con winget).
   - Instala las dependencias (`npm install`, unos minutos la primera vez).
   - Renderiza una prueba de 3 segundos sin voz: `producciones/0000-prueba-render/prueba-render.mp4`.
   - Todo queda registrado en `logs/`.
2. Avisale a Claude que terminó (o si falló): revisa el registro y sigue.

### Hacer un video
Pedile a Claude un tema ("haceme un Short sobre si el café deshidrata"). Claude investiga, escribe el guion, arma la animación y genera la voz. Cuando te lo pida, doble clic en **`PRODUCIR-VIDEO.cmd`** y elegí el video: descarga la voz, sincroniza los subtítulos, genera cuadros de revisión y exporta el MP4 dentro de la carpeta del video.

Cada video queda en `producciones/AAAA-MM-DD-tema/`:
- `video.json` — el proyecto editable (escenas, textos, ilustraciones)
- `guion.md` — gancho y guion con las citas
- `fuentes.md` — fuentes consultadas y nivel de evidencia
- `youtube.md` — título y descripción listos para copiar (no se publica nada solo)
- `recursos/` — narración y tiempos
- `entrega.json` — marca de "listo para renderizar en la nube"
- `qa/` y `AAAA-MM-DD-tema.mp4` — cuadros de revisión y video final (quedan en la PC; no se suben a GitHub)

### Ver y retocar
Doble clic en **`ABRIR-STUDIO.cmd`** para abrir Remotion Studio en el navegador (demo, prueba, poses del personaje, catálogo de ilustraciones o cualquier video).

## Cambiar la configuración
`config/canal.json`: nombre del canal, voz, formatos y calidad de render.
