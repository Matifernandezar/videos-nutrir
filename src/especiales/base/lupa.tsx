// Lupa que aumenta de verdad lo que hay debajo (`contenido`), con `vidrio` para pasarla de mano.
import React from "react";
import { Lupa } from "../kit";
import { type P2 } from "../prensado/arte";

// Lupa que aumenta lo que hay debajo: `contenido` se dibuja en coordenadas de pantalla y se amplía alrededor del lente.
const RL = 96;

// `vidrio` 0..1: 1 = muestra el aumento; 0 = vidrio transparente (p. ej. mientras pasa de una mano a la otra).
export const LupaQueAumenta: React.FC<{ centro: P2; angulo: number; aumento?: number; contenido: React.ReactNode; fondo?: string; vidrio?: number }> = ({ centro, angulo, aumento = 2.3, contenido, fondo = "46,30,18", vidrio = 1 }) => (
  <Lupa x={centro[0]} y={centro[1]} radio={RL} angulo={angulo} fondo={`rgba(${fondo},${(0.92 * vidrio + 0.08).toFixed(3)})`}>
    <div style={{ position: "absolute", left: -(centro[0] - RL), top: -(centro[1] - RL), width: 1080, height: 1920, transformOrigin: `${centro[0]}px ${centro[1]}px`, scale: String(aumento), opacity: vidrio }}>{contenido}</div>
  </Lupa>
);
