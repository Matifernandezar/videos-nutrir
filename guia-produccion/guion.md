# Gancho y guion

## Voz del canal
- Español natural para Argentina y Latinoamérica: cálido, claro, con voseo suave ("fijate", "tomá", "pensá").
- Sin modismos muy locales ni españolismos. Si una palabra cambia por país, elegir la más general o decir ambas una vez ("palta o aguacate").
- Frases cortas (≤ 18 palabras). Una idea por frase. Verbos concretos.
- Para la voz: escribir números y unidades como se dicen ("dos litros", "cien miligramos"), sin abreviaturas ni símbolos. En pantalla sí se pueden usar cifras ("2 L", "100 mg").
- Tono curioso, nunca alarmista ni de vendedor.

## Short (más de 1:00, ideal 1:05–1:29, ≈ 170–230 palabras a ~2,6 palabras/s)

Registro: nada de «volvamos» (suena muy informal); usar «regresemos» u otra forma neutra.

Regla de duración: todo video dura más de 1:00 sí o sí (con el cierre de redes incluido); lo ideal es 1:05–1:29 (hasta unas 230 palabras). Nada de relleno ni de acelerar la voz para entrar en el tiempo.

| Escena | Duración | Qué hace | Tipo |
|---|---|---|---|
| Gancho | 3–5 s (≤ 16 palabras) | Pregunta, contradicción o dato sorprendente que se responde en el video | `gancho` |
| Explicación | 15–25 s | El mecanismo en 2–4 pasos visibles | `explicacion` (1 o 2 escenas) |
| Comparación | 6–10 s, opcional | Mito vs dato, opción A vs B, antes/después | `comparacion` |
| Matiz | 6–10 s | Límites de la evidencia, excepciones, cuándo consultar | `matiz` |
| Cierre | 4–6 s | Conclusión práctica + CTA corto | `cierre` |

### Gancho
- Escribir 3 opciones y elegir la más fuerte que sea **verdadera**. Tipos que funcionan:
  - Pregunta con intriga: "¿Por qué el café te manda al baño?"
  - Mito directo: "¿Ocho vasos de agua por día? No es tan así."
  - Dato concreto con fuente: "El cuerpo puede…" (solo si la cifra está en `fuentes.md`).
- Título en pantalla ≤ 40 caracteres, en mayúsculas, con **una** palabra destacada `*ASÍ*`.
- El frame 0 ya muestra el título completo (sirve de portada).

### Explicación
- Nombrar cada elemento justo cuando debe aparecer: esa palabra va en `entraEn` del paso.
- Máximo 4 pasos por escena; si hacen falta más, dividir en dos escenas de explicación.

### Matiz
- Siempre presente. Decir qué no está demostrado, para quién no aplica y cuándo consultar.
- `evidencia` según `evidencia.md`; `fuente` corta en pantalla ("OMS, 2023").

### Cierre
- Una frase accionable y prudente (≤ 50 caracteres en pantalla) + CTA ≤ 6 palabras ("Seguí para más datos").

## Video largo (si lo piden)
- `formato: "largo"` → 1920×1080, 30 fps. Duración según pedido (por defecto ≈ 6–8 min, 900–1300 palabras).
- Estructura: gancho (≤ 15 s) → contexto → 3 a 5 bloques (cada uno: explicación + comparación o matiz) → resumen → cierre.
- Escenas de 8–25 s; se pueden repetir tipos. Títulos de escena como capítulos.
- Agregar capítulos con marcas de tiempo en `youtube.md` (tomarlas de `recursos/sincronia.json`).

## Archivo guion.md
Guardar: pregunta que responde, los 3 ganchos y el elegido, el guion por escena con citas `[F#]`, y la sección "Qué está demostrado y qué no".
