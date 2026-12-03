# Serie «Matute: once días sin dormir» (partes 1–5 + historia completa)

Producciones: `2026-11-09-matute-1`, `2026-11-09-matute-2`, `2026-11-12-matute-3/4/5`, `2026-11-13-matute-historia-completa`. Cada una tiene `video.json`, `guion.md`, `fuentes.md`, `youtube.md`, `recursos/` (voz + `sfx/`) y `entrega.json` (la etiqueta del release está ahí).

## Cómo está armada
- Escenas a medida en `src/especiales/matute/`: `arte.tsx` (calle de Nueva York `CalleNY`, `Tacho`, `Censurado` = barra «CENSORED», escritorio `Escritorio`/`NotebookEspaldas`, `MarcoPausa`, `Rebobinado`), `arte2.tsx` (living `LivingFondo`, `SillonAtras/Frente`, `PiernasSentado`, `Perchero{abrigo,sombrero}`, `Cocina`, `TabletDorso`, `Pantalla`), `ep1..ep5.tsx` (una función por escena + registro `ESCENAS_MATUTE_n`), `unificada.tsx` (puentes de la película).
- Registro global: `src/especiales/index.tsx` (clave `matuteN/escena` → componente). En `video.json` cada escena es `{ id, tipo: "animada", componente: "matute3/rincon", narracion }`.
- Personaje: `Persona quien="hijo"` (`src/especiales/ojos-rojos/personajes.tsx`; props `ojeras`, `desnudo`, `temblor`, `giro`, `mirada`…). Sentado: `MatuteSillon` (`ep2.tsx`; `soltarI/soltarD`, `tabletPos`, `extra`). De pie: `MatuteDePie`. En escritorio: `MatuteEscribe` (`ep1.tsx`).
- Patrón de cada episodio: gancho → acción → **pausa** (`Zoom` a la pose congelada + `MarcoPausa` + `Panel` con `Cerebro`/gráficos del kit) → regreso con la consecuencia → cierre con `RedesBase`. Helpers de ep2/ep3 exportados: `Chip`, `Tarjeta`, `Panel`, `Actividad`, `BR/enCerebro`, `Etiqueta2`, `Oscuro`.
- Gatillos por palabra: `useMomento("palabra", fracciónRespaldo)` (ignora tildes). Si la palabra no está en la narración de la escena usa la fracción: al recortar texto, revisá que existan.
- Opciones de `video.json`: `subtitulosBanda` (banda oscura, ≤ 4 palabras), `acabado`, `marcaDeAgua`, `pausas`, `modoUnificado`.

## Continuidad de la historia
Perchero con abrigo y sombrero en noches 1–3; el abrigo queda hecho un bollito en el sillón desde el final de la noche 3 (parte 3 `abrigo`); heladera desenchufada (parte 4 `enchufe`); espejo tapado con toalla (parte 4 `toalla`); en la parte 5 el perchero vuelve a tener el abrigo. Ojeras: `ojeras` 1 desde la parte 3. Redes finales: Facebook `plato logico`, Instagram `plato.logico`, YouTube `@platologico`.

## Película completa (reutiliza voces: 0 créditos)
`node scripts/ensamblar-historia-completa.mjs` corta las narraciones de cada parte por palabras (arreglo `PARTES`), las une (0,5 s), escribe `narracion.mp3`, `palabras.json`, `narracion.meta.json` y `video.json` (con `modoUnificado: true`, que apaga las placas `Tarjeta` y avisos de cierre). Después: `node scripts/sincronizar.mjs <id>` y `node scripts/renderizar.mjs <id> --solo-qa`. Render en la nube ≈ 30 min (límite del workflow: 60).
