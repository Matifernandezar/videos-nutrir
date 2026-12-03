// Taza en la mano (inclinación, nivel del líquido y vapor).
import React from "react";
import { TazaG } from "../cafe/arte";

type P2 = [number, number];

// Encuadre del living (continuidad entre escenas 1 y 2).
const L = { x: 600, top: 560, ancho: 560 };

const k = L.ancho / 600;

// Taza en la mano, dibujada POR DELANTE de la cara (si no, la cabeza la tapa al tomar).
// `inclinacion` 0..1: al llegar a la boca se inclina para que el borde toque los labios.
export const TazaEnMano: React.FC<{ mano: P2; inclinacion: number; nivel: number; vapor?: number }> = ({ mano, inclinacion, nivel, vapor = 1 }) => {
  const sx = L.x + mano[0] * k;
  const sy = L.top + (mano[1] + 40) * k;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${sx} ${sy}) scale(${k}) rotate(${-35 * inclinacion})`}>
        <g transform="translate(-20 -6)">
          <TazaG nivel={nivel} vapor={vapor * (1 - inclinacion)} />
        </g>
      </g>
      {/* mano que agarra el asa (por delante de la taza) */}
      <circle cx={sx} cy={sy} r={30 * k} fill="#D9A07A" />
      <circle cx={sx + 8 * k} cy={sy + 6 * k} r={20 * k} fill="#B97F5C" opacity={0.25} />
    </svg>
  );
};
