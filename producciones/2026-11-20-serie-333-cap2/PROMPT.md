Producí el **capítulo 2 de «3:33»** (serie de ficción de suspenso de Plato Lógico) de punta a punta, con la misma calidad que el capítulo 1.

## Antes de empezar
1. Leé `CLAUDE.md` entero; sobre todo §1 (series de ficción), §4 «Suspenso / primera persona», §6 (claves de ElevenLabs) y §7 («3:33»). Trabajá sobre `main`, que ya tiene todo el capítulo 1.
2. La producción ya está creada en `producciones/2026-11-20-serie-333-cap2/`:
   - `guion.md`: la tabla escena por escena;
   - `video.json`: 9 escenas `serie333/c2-*`, la voz de Tony y `"ficcion": true`;
   - `youtube.md`;
   - `recursos/sfx`: 45 sonidos, incluidos `ascensor`, `cerradura`, `ding`, `pasos`, `timbre`, `fluor`, `drone`, `golpegrave` y `estatica`.
3. Usá el capítulo 1 como referencia de estilo: `src/especiales/serie333/escenas.tsx` (patrones de cámara, sonido y tiempos) y `serie333/arte.tsx`.

## Guion
Va **textual**. Está en **castellano de España** porque la voz es peninsular: usa tú, «coges», «móvil», «suelo», «planta», «Comenta», «Síguenos». Nada de voseo, tampoco en los carteles en pantalla.

1. **recap:** Ha ganado la A. Abres la puerta. El pasillo huele a chocolate.
2. **plato:** Coges el plato… y está caliente. Como si alguien acabara de sacar el brownie del horno.
3. **encerrado:** Detrás de ti, la puerta se cierra sola. Clic. Las llaves están dentro.
4. **ascensor:** La luz del pasillo parpadea. Una vez. Dos. Y entonces suena el ascensor. El indicador marca tu planta, la cuarta. Pero nadie lo ha llamado.
5. **dentro:** Las puertas se abren despacio. Dentro no hay nadie. Solo hay una zapatilla. La de Matute.
6. **movil:** Y su móvil, en el suelo, con la pantalla encendida. Tiene un mensaje sin leer. Es tuyo. Enviado a las tres y treinta y tres. Dice: «No te lo comas». Miras el plato que tienes en la mano.
7. **pasos:** Desde la escalera llegan pasos. Alguien baja. Despacio. Y en el ascensor, el botón del sótano se enciende solo.
8. **decision:** ¿Qué haces? La A: bajas por la escalera, detrás de los pasos. O la B: entras en el ascensor y bajas al sótano.
9. **cierre:** Comenta A o B. Lo más votado es lo que pasa en la parte tres.

## Escenas
Van en un archivo nuevo, `src/especiales/serie333/cap2.tsx`, que se registra en `src/especiales/index.tsx`. Todo se cuenta en primera persona y de noche: `Noche` + `Brillo`, `Encuadre` con cámara en mano, y un sonido por acción.

1. **recap**
   - Arranca con `TituloSerie capitulo={2}`.
   - Tu mano abre la puerta (vista desde adentro con `PuertaDepto`) y aparece el pasillo (`PasilloEdificio`, tubo con `titilar`).
   - Para el olor a chocolate usá `Aroma` del kit.
2. **plato**
   - Tus manos (`ManoPOV`) levantan el plato del felpudo (`Plato` con el brownie apoyado).
   - El brownie larga **vapor**. Es una pieza nueva: guardala en el kit.
3. **encerrado**
   - Puerta del departamento vista **desde el pasillo** (pieza nueva) que se cierra de golpe, con `Sacudida`, `golpegrave` y `cerradura`.
   - Inserto de las llaves colgadas adentro (ver `Llaves` en `matute/arte2`).
4. **ascensor**
   - El tubo falla una vez y otra.
   - Puertas de ascensor de metal (pieza nueva, con `abre` 0..1) con un indicador de planta hecho con `RelojDigital`: los números bajan 6 → 5 → 4.
   - La campanita va con el sonido `ascensor`/`ding` y `Ondas`.
5. **dentro**
   - Las puertas se abren; la cabina está vacía, con luz fría y piso de goma.
   - En el piso, la **zapatilla de Matute** (pieza nueva; copiá los colores de sus zapatillas en `PiernasSentado`, `matute/arte2`), apoyada y con sombra.
6. **movil**
   - El móvil de Matute en el suelo de la cabina, con un `Celular` de carcasa distinta y `aviso` «Tú · No te lo comas» a las 03:33.
   - Después, tu mirada baja al plato que tenés en la mano: `ManoPOV` + `Plato` humeante.
7. **pasos**
   - Escalera en penumbra (pieza nueva: escalones en perspectiva y baranda), con `Ondas` y el sonido `pasos` en cada paso.
   - Después, el **panel del ascensor** (pieza nueva: botones 0–6 y «S»): el «S» se ilumina rojo solo.
8. **decision**
   - `FondoDecision` + `PreguntaDecision` («¿QUÉ HACES?», el valor por defecto) + `OpcionesAB`.
   - A: «Bajas por la escalera», ilustrada con la escalera.
   - B: «Entras en el ascensor y bajas al sótano», ilustrada con el panel.
   - Las tarjetas miden 780 de ancho, igual que en el capítulo 1.
9. **cierre**
   - Las tarjetas, `VotosAB` (con su sonido `notificacion` en `momentoVoto`) y `CierreSerie proximo={3}` cuando termina la voz.

## Calidad: lo que el usuario ya corrigió en el capítulo 1 y no hay que repetir
- **Nada flotando:** los objetos van apoyados y con sombra de contacto; el brownie, siempre sobre el plato.
- **Las manos agarran de verdad:** `ManoPOV` con `anchoObjeto`/`altoObjeto`; si aparece un personaje, `brazoNatural`/`mezclarBrazo` y `Mano` por delante del borde.
- **Nada tapado:** ningún mueble tapa otra cosa, ni los subtítulos. La franja de subtítulos está en y ≈ 1380–1480: lo importante va por encima de 1330.
- **Primeros planos con contexto** (pared, mesada, suelo), nunca sobre un fondo vacío.
- **Sin destellos blancos** que laven la imagen.
- **Todo cartel en castellano de España.**
- **Una sola hoja de cuadros** (`bash scripts/cuadros.sh`) para revisar; arreglá todo junto y mirá solo lo afectado.

## Flujo
1. Escenas y `npx tsc --noEmit -p .` sin errores.
2. **Borrador mudo:**
   - `node scripts/marcadores-borrador.mjs 2026-11-20-serie-333-cap2` y después `node scripts/sincronizar.mjs 2026-11-20-serie-333-cap2`;
   - hoja de cuadros;
   - `node scripts/props-borrador.mjs` + `npx remotion render … --concurrency=3`;
   - mandárselo al usuario con `SendUserFile` y esperar su OK.
   - Los marcadores (mp3 mudo, palabras y sincronía estimadas) **no se commitean**: borralos antes de terminar el turno.
3. **Voz, solo con el OK del usuario** (≈ 366 créditos):
   - pasá la sesión al entorno «videos cristianos» con `switch_environment`; ahí está la cuenta con créditos y Tony ya está agregada;
   - borrá los marcadores;
   - corré `NODE_USE_ENV_PROXY=1 node scripts/narrar-api.mjs 2026-11-20-serie-333-cap2`.
4. **Pausas y QA:**
   - `sincronizar`;
   - pausas de suspenso de 1–1,8 s en silencios: después de «Las llaves están dentro», después de «La de Matute» y después de «No te lo comas»;
   - 5 s de redes al final;
   - `ajustar-pausas` → `renderizar --solo-qa` → hoja de cuadros (de `qa/cuadros`).
   - Tony habla rápido. El capítulo tiene que durar **más de 1:00**.
5. **Entrega:**
   - `node scripts/entregar.mjs 2026-11-20-serie-333-cap2`;
   - commit y push (el flujo de GitHub renderiza con cualquier push que traiga `entrega.json`);
   - `entregar.mjs --estado` en segundo plano hasta «MP4 listo»;
   - pasale al usuario el MP4 (`SendUserFile`) y el link de descarga.
6. **Guardar:** cada pieza nueva reutilizable (vapor, puerta desde el pasillo, ascensor, cabina, panel, escalera, zapatilla) va a `serie333/arte.tsx` o al kit. Anotala en §4 de `CLAUDE.md` y actualizá §7.

Hablame en español rioplatense. No publiques nada.
