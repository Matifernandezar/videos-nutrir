// Matute sentado sin sillón (fondo neutro), con gestos de cara.
import React from "react";
import { Persona, brazoNatural } from "../ojos-rojos/personajes";
import { Ubicar } from "./camara";
import { PiernasSentado } from "../matute/arte2";
import { S, caraDe } from "./matute";
import type { Gesto } from "./matute";

// =====================================================================================
// Dosis alta y abuso: se corta el cable mente ↔ sentidos (disociación) y la vejiga se daña
// =====================================================================================
// Matute sentado SIN el sillón (para la copia translúcida del desdoble).
export const MatuteSolo: React.FC<{ g: Gesto }> = ({ g }) => (
  <>
    <Ubicar x={S.x} y={S.top}>
      <Persona quien="hijo" ancho={S.ancho} sinPiernas {...caraDe(g)} brazoDer={brazoNatural(1, [150, 560])} brazoIzq={brazoNatural(-1, [-150, 560])} brazoDerAdelante brazoIzqAdelante />
    </Ubicar>
    <PiernasSentado x={S.x} />
  </>
);
