# Animación: identidad, escenas y componentes

## Identidad: Nutrir · Productos Naturales • Salta (@nutrir.salta)
- Género de referencia: explicativos 2D cálidos, escenas claras de cocina/alacena, texto grande, palabras destacadas, diagramas y acercamientos. **No copiar** personajes, logos, paletas ni encuadres de otros canales.
- Paleta (`src/marca/tema.ts`, colores exactos del logo): marfil `#FAF5E8` (fondo claro / tarjetas), verde bosque `#2F4722` (primario / textos oscuros), verde oliva `#5E7A38` (secundario botánico, dato clave), ocre dorado `#C7944A` (acento cálido, palabra activa), verde bosque nocturno `#182612` (fondo de las pausas científicas, con partículas doradas). Derivados: brote `#7A9A45`, terracota `#C2603F` (mito/alerta), agua `#4F8078` (diagramas), ciruela `#8A6A90`, miel `#E2BC7E`, salvia `#C5CFAE`.
- Regla de uso: **escenas claras** (fondo marfil, texto bosque); **pausas oscuras** (`FondoPausa`, texto marfil); **tarjetas, chips y placas siempre marfil** con texto bosque y borde de color; subtítulos con texto marfil, contorno y banda verde noche y la palabra activa en ocre. Los nombres viejos de acentos (`lima`, `coral`, `ambar`, `celeste`, `turquesa`, `violeta`) siguen existiendo y apuntan a la paleta nueva.
- Tipografía local: Inter Display Black/ExtraBold para títulos, Inter Bold/SemiBold para subtítulos y etiquetas (`src/marca/fuentes.ts`).
- Palabra destacada: color de acento + subrayado a mano que se dibuja solo.
- Logo: `src/marca/logo-nutrir.png` (circular, fondo transparente) → `LogoNutrir`, `Insignia`, `MarcaDeAgua` (logo + @nutrir.salta arriba a la izquierda) y `CierreRedes` (placa final con las redes de `config/canal.json → redes`).
- Escenario de la marca: `AlacenaNutrir` + `MesadaAlacena` (`src/especiales/nutrir/arte.tsx`). Hoja de referencia: composición `Nutrir-Marca`.
- **Lupe** (`src/personajes/Lupe.tsx`): presentadora por capas (pelo, cara, cejas, ojos con parpadeo, anteojos, boca que se mueve con la voz, torso que respira, brazos con hombro/codo/mano). Poses: neutral, explica, senala, saluda, celebra, encoge, sorprendida, preocupada, pulgar. Expresiones: feliz, sorprendida, pensativa, preocupada, seria. Revisar consistencia en la composición `Lupe-Poses`.

## Zonas (Short 1080×1920) — `src/escenas/disposicion.ts`
- Título: desde y=170, ancho 920. Escenario: y 600–1040 (con Lupe) o 600–1320 (sin Lupe).
- Lupe: centrada abajo (cabeza ≈ y 1200). Subtítulos: y≈1120 si Lupe está en cuadro, y≈1430 si no.
- Zonas tapadas por la interfaz (Reels/Shorts): franja inferior 400 px y lateral derecho 150 px (ver con `mostrarGuias: true`).
- Mínimos de texto: títulos 84 px, apoyo 44 px, créditos 32–36 px.
- Largo (1920×1080): contenido a la izquierda, Lupe a la derecha, subtítulos y≈960.

## video.json
```jsonc
{
  "id": "2026-11-03-cafe-bano",       // = nombre de la carpeta
  "formato": "short",                  // o "largo"
  "voz": { "voiceId": "…", "modelo": "eleven_v4" }, // opcional: solo si este video usa otra voz
  "escenas": [ /* ver tipos */ ]
}
```
Campos comunes de escena: `id` (único), `tipo`, `narracion` (texto exacto locutado), `personaje` opcional `{ pose, expresion, mirar, lado: "izquierda|centro|derecha", oculto }`.
Disparadores: `entraEn` = palabra o frase corta de la narración de ESA escena que hace aparecer el elemento (se usa el tiempo real de la voz); `entraEnFraccion` 0–1 como respaldo.

| tipo | Campos |
|---|---|
| `gancho` | `titulo` (con `*destacado*`), `acento`, `ilustracion`, `dato` (opcional, cifra grande) |
| `explicacion` | `titulo`, `acento`, `pasos[1..4]: { ilustracion, etiqueta (≤16), entraEn, acento }`, `conectar` (flechas, por defecto true), `acercarA: { paso, entraEn }` (zoom) |
| `comparacion` | `titulo`, `izquierda`/`derecha`: `{ etiqueta (≤14), ilustracion, tono: positivo|alerta|neutro, valor 0–100 (barra), textoValor, nota, entraEn }` |
| `matiz` | `titulo` (por defecto "PERO *OJO*"), `texto` (≤120), `evidencia`: demostrado|moderado|limitado|insuficiente, `fuente` |
| `cierre` | `texto` (≤50, con `*destacado*`), `cta`, `mostrarAviso` (por defecto true) |

Lupe aparece por defecto en gancho, explicación con ≤2 pasos, matiz y cierre; no en comparación ni en explicación de 3–4 pasos.

## Ilustraciones
Catálogo: `src/ilustraciones/catalogo.json` (ver todas en la composición `Catalogo-Ilustraciones`).
Para una nueva: dibujarla en `src/ilustraciones/<grupo>.tsx` con `<Lienzo>` (viewBox 200×200), estilo plano de 2–3 tonos, sombra en el piso, sin texto ni marcas comerciales, animación sutil con `useSegundos()`; registrarla en `index.tsx` y describirla en `catalogo.json`.

## Componentes reutilizables (`src/componentes`)
`Fondo`, `TextoDestacado`, `Subtitulos`, `Flecha` (se dibuja sola), `Camara` (acercamientos), `Etiqueta`, `Aparecer`, `Barra`, `MedidorEvidencia`, `Insignia`, `Guias`.
Escenas en `src/escenas` (`Gancho`, `Explicacion`, `Comparacion`, `Matiz`, `Cierre`). Un tipo nuevo: componente + `tipos.ts` + `escenas/index.tsx` + `scripts/lib/verificacion.mjs`.

## Reglas de animación
- Todo por frames: `useCurrentFrame()`, `interpolate()` con clamp, `spring()`. Nada de CSS transitions/animations.
- Cada escena entra con un pequeño golpe de cámara; los elementos aparecen cuando la voz los nombra.
- Composiciones de referencia en Studio: `VideoNutricion` (demo o el video cargado), `PruebaRender`, `Referencias/Lupe-Poses`, `Referencias/Catalogo-Ilustraciones`.

## Brazos de los personajes (regla fija para todos los videos)
Los brazos se calculan con `brazoNatural(lado, mano)` (`src/especiales/ojos-rojos/personajes.tsx`); nunca a mano con ángulos sueltos ni con `brazoHacia` directo.
- **Mano delante del cuerpo y por debajo del hombro** (sostener, escribir, guardia, palmas arriba): el codo queda al costado del torso, apenas afuera, y el antebrazo apunta a la mano en escorzo (se acorta). Nada de "alas" ni de codos metidos en el pecho.
- **Mano delante de la cara o del pecho alto** (tomar de una taza, tocar una pantalla, taparse la boca): el codo va adelante y abajo; brazo y antebrazo en escorzo.
- **Mano arriba o lejos** (saludar, golpear, rascarse la cabeza, señalar): IK de dos segmentos con el codo hacia afuera.
- **De pie y relajado**: brazos al costado, levemente separados (`[±190, 688]`); al caminar se balancean.
- **Transiciones**: siempre con `mezclarBrazo` (interpola ángulos y escorzo); nunca interpolar la posición de la mano, porque el codo salta.
- Las mangas llevan contorno para separarse del torso. Revisar cuadros de cada gesto antes de entregar.

## Kit de animación y gráficos (obligatorio en escenas animadas nuevas)
Todo vive en `src/especiales/kit/` y se importa con `import { … } from "../kit"`. Muestra en Remotion Studio: **Referencias → Kit-Demo**.

**Movimiento (`animacion.ts`)** — nada se mueve con una interpolación lineal pelada:
- `CURVA.suave | entra | sale | rebote | anticipa | elastica | pesada` y `tramoK(frame, desde, hasta, curva)`.
- `gesto(frame, desde, duracion)`: anticipación → llegada pasándose → asentamiento (levantar un brazo, girar, señalar).
- `claves(frame, [[f, valor, curva], …])` para secuencias; `pulso(f, a, b, c, d)` para ir y volver.
- `arco(a, b, u, altura)`: manos y objetos viajan en arco, no en línea recta.
- `ruido`, `respirar`, `parpadeo`, `sacada`: vida continua (ya los usa `Persona`: parpadeo irregular, micro-miradas, respiración, cabeza que no queda clavada; `vida={0}` los apaga).
- `escalonar(desde, i)`: los elementos de una lista entran de a uno, nunca todos juntos.

**Ambiente (`ambiente.tsx`)**:
- `CamaraViva` + `Capa profundidad={…}`: deriva sutil, empuje lento y paralaje (fondo 0.85, personaje 1, `PrimerPlano` 1.8 desenfocado).
- Luz: `Resplandor` (lámpara, pantalla), `HazDeLuz` (ventana), `Polvo`, `SombraPiso` bajo cada mueble u objeto apoyado.
- `Acabado` (viñeta + grano): se activa para todo el video con `"acabado": true` en `video.json` (ya viene en la plantilla).

**Decorado (`decorado.tsx`)**: `Pared`, `Piso` (madera/baldosa en perspectiva), `Alfombra`, `VentanaKit` (noche→día con `dia`), `LamparaDePie`, `Planta`, `Estante`, `CuadroPared`, `Penumbra`.
- Cada ambiente lleva: pared con zócalo, piso con perspectiva, una fuente de luz visible, sombras de contacto y algo en primer plano. El tercio inferior nunca queda como un rectángulo liso.

**Gráficos (`graficos.tsx`)**: `FondoPanel` (fondo de toda pausa/mecanismo), `BarraDato`, `ColumnaDato`, `Ejes` + `Trazo` (líneas que se dibujan), `Llamada` (punto + línea + etiqueta), `Anillo`, `Contador`, `Dato`.
- Un color de acento por idea; los números suben contando; las barras crecen con rebote; texto de gráficos ≥ 34 px.

**Personajes**: manos con pulgar (`Mano` para manos sueltas delante de un objeto), degradados de volumen, zapatillas, sombra blanda. No dibujar manos como círculos.
