# Revisión y entrega

## Antes de renderizar
`npm run verificar -- <video>` (también corre dentro de `render`/`producir`). Bloquea si: faltan campos, ilustraciones inexistentes, narración desactualizada, falta la sincronía, `fuentes.md` sin enlaces o con PENDIENTE, citas `[F#]` sin fuente, `youtube.md` incompleto. Avisa por: títulos/etiquetas largos, ritmo de voz fuera de 2,3–3,0 palabras/s, duración > 60 s, escenas < 1,2 s, palabras de riesgo ("cura", "detox", "garantizado"…), disparadores `entraEn` que no están en la narración.

## Cuadros de revisión (`qa/cuadros/*.png`)
Se generan al principio, mitad y final de cada escena (`node scripts/renderizar.mjs <video> --solo-qa`). Mirar TODOS con Read y comprobar:
- **Legibilidad**: ningún texto cortado ni montado; títulos ≥ 84 px; subtítulos de 1–2 líneas; contraste suficiente.
- **Márgenes**: nada importante en la franja inferior (400 px) ni en el lateral derecho (150 px) que tapa YouTube; 80 px a los costados.
- **Continuidad**: Lupe igual en todas las escenas (mismo tamaño, ropa y estilo); colores de acento coherentes con el sentido (lima dato, coral mito, ámbar matiz).
- **Sincronía**: cada elemento aparece cuando se nombra; el cambio de escena coincide con el cambio de tema; los subtítulos muestran el texto del guion. Revisar `sincronia.json → calidad.cobertura` (≥ 90 % ideal).
- **Portada**: el cuadro 0 tiene que funcionar solo (título completo + ilustración + Lupe).
Si algo falla: corregir `video.json` (o el componente) y repetir con `npm run render -- <video> --solo-qa` antes del MP4.

## Exportar y entregar
**En la nube** (camino principal):
1. `node scripts/entregar.mjs <video>` → comprueba voz vigente, sincronía, verificación y cuadros de QA, y escribe `entrega.json` (huella del contenido).
2. Commit de la carpeta del video (sin `qa/` ni MP4, que están en `.gitignore`) y push.
3. GitHub Actions ("Renderizar y entregar") renderiza, controla el MP4 (tamaño, fps, duración, audio) y crea un release `entrega-<video>-<huella>` con el MP4, la portada (cuadro 0) y el texto de `youtube.md`. Si el control falla, no crea el release.
4. `node scripts/entregar.mjs <video> --estado` hasta que diga "MP4 listo" y pasarle el enlace al usuario. Abrir PR a `main` (`gh api repos/<owner>/<repo>/pulls …`).

**En la PC**: `node scripts/producir.mjs <video>` y revisar `qa/informe-render.json → control`: 1080×1920 (o 1920×1080), 30 fps, duración = voz + 0,9 s, con pista de audio.

Nunca anunciar un MP4 que no se renderizó. Un release del repositorio privado no es una publicación: el usuario lo descarga y lo sube a mano.

## youtube.md
- **Título** ≤ 100 caracteres (ideal ≤ 60), con la pregunta o el dato, sin clickbait engañoso.
- **Descripción**: 2–3 frases con la respuesta prudente, lista de fuentes (con enlaces), el aviso sanitario y hashtags (`#Shorts` en verticales).
- **Etiquetas** y **portada sugerida** (cuadro 0).
- No publicar ni programar nada: solo dejar el texto listo.
