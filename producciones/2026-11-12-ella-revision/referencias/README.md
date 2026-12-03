# Referencias y estado de «Ella» (para retomar el trabajo)

- `referencia-personaje.png`: foto de referencia que pasó el usuario (ropa, escote, complexión). Se usa solo como guía de estilo: el personaje sigue siendo dibujo vectorial, con cara propia, y **no** se muestran jeringas, sustancias ni marcas de pinchazos (regla del canal).
- `prompt-produccion-estimulantes.md`: prompt de producción del video «No es adelgazar: el cuerpo se consume a sí mismo» (guion textual).
- `ella-actual-reposo.png`, `ella-actual-poses.png`, `ella-actual-sillon.png`: cómo se ve hoy el personaje.

## Dónde está el código
- Versión en uso: `src/personajes/ella/figura.tsx` (`Ella`, `pose`, `mezclarPose`, `brazoHacia`, `poseCaminar`, `partes` para sentarla) + `cara.tsx`, `expresiones.ts`, `boca.ts`, `color.ts`, `trazo.ts`. Pruebas: composiciones `Ella-Cuerpo` (`{"hoja":true}` = poses) y `Ella-Cara`.
- Otra versión, sin usar: `Ella.tsx` + `cuerpo.tsx` + `manos.tsx` + `rig.ts` (ver `src/personajes/ella/README.md`). Falta decidir cuál queda y borrar la otra.
- El video la usa en `src/especiales/estimulantes/escenas.tsx` (`EllaEscena`, `PersonaGancho`, `PersonaSillon`, escenas Desgaste y Conclusion).

## Pedidos del usuario ya aplicados
Top deportivo gris de tiras al cuello con escote en U profundo, busto grande, brazos (hombro a codo) por detrás del top, jogging oscuro con cordón, rodete con gomita lima, aros, aspecto demacrado con ojeras.

## Pendiente
- **Voz**: este guion no tiene audio grabado (lo que hay en `recursos/` es un marcador mudo, sin commitear). Hace falta el OK del usuario para generar con ElevenLabs o que pase el audio.
- Pose sentada: muslos cortos; el sillón agrandado tapa parte de la lámpara y el corredor pisa el apoyabrazos.
- Caminata de frente poco lograda; brazos y piernas todavía rectos.
- Revisar el borrador completo cuadro por cuadro antes de entregar.
