# Referencias de «Ella»

- `modelo.png`, `expresiones.png`: hoja de modelo y de expresiones.
- `ella-actual-reposo.png`, `ella-actual-poses.png`, `ella-actual-sillon.png`: cómo se ve el personaje.
- `referencia-personaje.png`: referencia de estilo (ropa, complexión). El personaje es dibujo vectorial con cara propia.

## Código
- Versión en uso: `src/personajes/ella/figura.tsx` (`Ella`, `pose`, `mezclarPose`, `brazoHacia`, `poseCaminar`, `partes` para sentarla) + `cara.tsx`, `expresiones.ts`, `boca.ts`, `color.ts`, `trazo.ts`. Pruebas: composiciones `Ella-Cuerpo` (`{"hoja":true}` = poses) y `Ella-Cara`.
- Otra versión, sin usar: `Ella.tsx` + `cuerpo.tsx` + `manos.tsx` + `rig.ts` (ver `../README.md`).

## Pendiente del rig
- Pose sentada: muslos cortos.
- Caminata de frente poco lograda; brazos y piernas todavía rectos.
