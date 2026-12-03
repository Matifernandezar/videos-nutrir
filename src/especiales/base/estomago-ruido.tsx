// Estómago con ruido (hambre): ondas y vibración.
import React from "react";
import { M } from "../matute/arte";

type P2 = [number, number];

const ESTOMAGO: P2 = [760, 1140];

export const Estomago: React.FC<{ f: number; o: number; ruido: number }> = ({ f, o, ruido }) => {
  const tiembla = Math.sin(f * 2.4) * 4 * ruido;
  return (
    <g opacity={o} transform={`translate(${ESTOMAGO[0] + tiembla} ${ESTOMAGO[1]})`}>
      <path d="M -40 -96 Q -46 -56 -78 -40 Q -126 -10 -100 52 Q -70 108 6 92 Q 92 76 100 6 Q 104 -40 64 -40 Q 24 -40 16 -70 L 12 -96 Z" fill="#E88F9C" stroke="#B85A6A" strokeWidth={6} />
      <path d="M -60 20 Q -20 50 40 30" stroke="#B85A6A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${120 + i * 18} ${-30 - i * 6} q 12 30 0 60`} stroke={M.ambar} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ruido * (0.4 + 0.6 * Math.max(0, Math.sin(f / 3 - i)))} />
      ))}
    </g>
  );
};
