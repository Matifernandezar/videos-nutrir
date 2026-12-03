// Estómago que se llena y manda señal de saciedad (`EstomagoLleno`) y receptor grande con ligando (`ReceptorGrande`).
import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../hambre/arte";

// Receptor grande (copa sobre la membrana).
export const ReceptorGrande: React.FC<{ x: number; y: number; union: number; color?: string }> = ({ x, y, union, color = C.violeta }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-26} y={-10} width={52} height={90} rx={16} fill={color} />
    <path d={`M -70 ${-10 - 10 * union} Q -${70 - 14 * union} 60 0 60 Q ${70 - 14 * union} 60 70 ${-10 - 10 * union}`} stroke={color} strokeWidth={24} fill="none" strokeLinecap="round" transform="translate(0 -60)" />
  </g>
);

// Estómago con comida (recuadro).
export const EstomagoLleno: React.FC<{ senal: number }> = ({ senal }) => {
  const f = useCurrentFrame();
  const o = (f / 24) % 1;
  return (
    <svg width={320} height={300} viewBox="0 0 320 300">
      <path d="M 120 40 L 120 90 Q 60 100 60 170 Q 70 260 170 260 Q 280 250 270 160 Q 260 90 190 100 Q 160 104 150 90 L 150 40 Z" fill="#F28C9A" stroke="#C2617A" strokeWidth={8} />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={110 + (i % 4) * 40} cy={230 - Math.floor(i / 4) * 34} r={15} fill={["#E8A93A", "#7DD957", "#C98B64", "#9B8AFB"][i % 4]} />
      ))}
      <circle cx={170} cy={170} r={60 + o * 90} fill="none" stroke={C.turquesa} strokeWidth={5} opacity={senal * (1 - o)} />
    </svg>
  );
};
