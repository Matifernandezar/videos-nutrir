# Ella · rig nuevo, pendiente de aprobación visual

Personaje vectorial original de Plato Lógico. Continúa la cabeza de `9f25da4`;
no utiliza fotografías ni la hoja generada anteriormente como texturas.
El componente antiguo `Persona` permanece intacto y el video de estimulantes
todavía lo utiliza. Este trabajo solo modifica composiciones de referencia.

## Revisar antes de integrar

- `Personaje-Ella`: cuerpo completo, 1080 × 1920.
- `Ella-Expresiones`: 16 variantes rotuladas, 2000 × 2200.
- `Ella-Cara`: prueba anterior de cabeza; admite `{"grilla":true}`.
- `Ella-Anterior`: referencia del personaje antiguo.

Las imágenes para la primera aprobación están en
`producciones/2026-11-12-ella-revision/`. Se espera el OK del usuario antes
de preparar el clip de 10–12 segundos y de integrar el personaje al video.
No se generó narración nueva ni se modificó el guion.

## Uso

```tsx
import { Ella } from "./Ella";
import { brazoHacia } from "./rig";
import { LUZ_NOCHE } from "./color";

<div style={{ position: "absolute", left: 540, top: 320 }}>
  <Ella
    ancho={680}
    expresion="preocupada"
    giro={0.3}
    mirada={[0.4, 0.1]}
    brazoDer={brazoHacia(1, [250, 350])}
    manoDer={{ pose: "abierta", muneca: -15 }}
    luz={LUZ_NOCHE}
  />
</div>
```

Coordenadas: `viewBox="-300 -40 600 1100"`; coronilla ≈14, mentón ≈187,
suelas en 1048. `ancho` escala el lienzo de 600 unidades. `mirada` y `giro`
están normalizados entre −1 y 1. `cabeza` es inclinación lateral en grados;
`cabezaBaja` se suma a la expresión. El rig utiliza `fps` y frame locales.
No usa animaciones CSS ni reloj real.

### Brazos y manos

La IK es **propia**: hombros en `(±112,256)`, brazo de 174 y antebrazo de 166
unidades. No usar `brazoNatural` del personaje antiguo. `brazoHacia`,
`puntosBrazo`, `manoDe` y `mezclarBrazo` comparten estas medidas.
Los objetivos fuera del alcance se proyectan al alcance máximo.

Las manos aceptan `abierta`, `relajada`, `puño`, `señalar`, un ángulo de muñeca
y cinco flexiones independientes en `dedos` (pulgar, índice, medio, anular,
meñique). Todos los miembros se dibujan con cápsulas/tubos orgánicos,
primero los contornos y después los rellenos para ocultar las uniones internas.
Los IDs de gradientes y máscaras son únicos por instancia.

### Actuación y capas

- `expresion`: ocho estados existentes o una mezcla de `mezclarExpresion`.
- `parpado`, `parpadeoAuto`, `respiracion`, `postura`, `vida`: controles de actuación.
- `boca`: parámetros completos o parciales de `boca.ts`.
- `habla`: texto con tiempos por palabra en cuadros locales. Los visemas dentro
  de cada palabra son una aproximación textual, no una alineación fonética medida.
- `caminando`: amplitud 0–1; `paso`: ciclos completos.
- `sentada`: booleano o mezcla 0–1 de la pose de piernas.
- `capa="cuerpo"` y `capa="piernas"`: permiten intercalar el sillón y otros objetos.
  Dibujar cada capa una sola vez, con iguales props y origen temporal.
- `luz`: `LUZ_NEUTRA`, `LUZ_NOCHE`, `LUZ_DIA`, `LUZ_PANEL` o un esquema propio.

## Validación de esta revisión

TypeScript sin errores. Comprobadas 37 poses para alcance, longitudes de huesos
y geometría finita. Inspeccionadas las imágenes de cuerpo completo y las
16 variantes de cabeza. La validación en movimiento, sentada y con objetos
se hará en el clip posterior a la aprobación; esta revisión no se presenta
como un clip terminado.
