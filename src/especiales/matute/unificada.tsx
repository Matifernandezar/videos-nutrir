// Escenas puente de la película «Matute: once días sin dormir (Historia completa)».
// Reutiliza las escenas de las partes 1 a 5; acá solo van los tramos que había que reemplazar o rotular.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { tramo } from "../comun";
import { M } from "./arte";
import { LivingFondo, LivingFrente } from "./arte2";
import { Chip, MatuteSillon } from "./ep2";
import { ESCENAS_MATUTE_3 } from "./ep3";
import { ESCENAS_MATUTE_4 } from "./ep4";

type PropsEscena = { escena: EscenaAnimada };

// Parte 2, arranque: en vez del gancho de Nueva York, el living de noche con el cartel de tiempo.
const Puente2: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <LivingFondo />
      <MatuteSillon g={{ mira: [0, 8] }} ojosRojos={0.4} />
      <LivingFrente />
      <AbsoluteFill style={{ background: "rgba(10,18,32,0.3)" }} />
      <Chip texto="Noche 2" x={760} y={300} o={tramo(f, 0, 8)} borde={M.violeta} tam={30} />
    </AbsoluteFill>
  );
};

// Partes 3 y 4: entran sin su gancho, así que el cartel de tiempo se agrega acá.
const ConCartel = (C: React.FC<PropsEscena>, texto: string, x: number, y: number): React.FC<PropsEscena> => (p) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <C {...p} />
      <Chip texto={texto} x={x} y={y} o={tramo(f, 0, 8) * (1 - tramo(f, 80, 92))} borde={M.violeta} tam={32} />
    </AbsoluteFill>
  );
};

export const ESCENAS_COMPLETA: Record<string, React.FC<PropsEscena>> = {
  "completa/puente2": Puente2,
  "completa/rincon3": ConCartel(ESCENAS_MATUTE_3["matute3/rincon"], "Noche 3", 540, 300),
  "completa/cocina4": ConCartel(ESCENAS_MATUTE_4["matute4/cocina"], "Noche 5", 540, 300),
};
