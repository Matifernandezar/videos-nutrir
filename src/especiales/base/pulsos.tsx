// Pulsos que viajan por una ruta: señales nerviosas (`nervio`) u hormonales (`hormona`).
import React from "react";
import { useCurrentFrame } from "remotion";
import { puntoEn } from "../cafe/arte";

type P2 = [number, number];

// Pulsos de señal que viajan por una ruta.
export const Pulsos: React.FC<{ ruta: P2[]; color: string; cantidad: number; velocidad: number; opacidad: number; tipo: "nervio" | "hormona"; desde?: number }> = ({ ruta, color, cantidad, velocidad, opacidad, tipo, desde = 0 }) => {
  const f = useCurrentFrame();
  if (opacidad <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M ${ruta.map((p) => p.join(" ")).join(" L ")}`} stroke={color} strokeWidth={tipo === "nervio" ? 6 : 4} strokeDasharray={tipo === "nervio" ? "4 0" : "6 12"} fill="none" opacity={0.45 * opacidad} />
      {Array.from({ length: cantidad }, (_, i) => {
        const u = ((((f - desde) * velocidad) / 100 + i / cantidad) % 1 + 1) % 1;
        const [x, y] = puntoEn(ruta, u);
        return tipo === "nervio" ? (
          <path key={i} d={`M ${x - 12} ${y - 14} L ${x + 4} ${y - 2} L ${x - 4} ${y + 2} L ${x + 12} ${y + 14}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacidad} />
        ) : (
          <circle key={i} cx={x} cy={y} r={11} fill={color} stroke="#F4F7FB" strokeWidth={3} opacity={opacidad} />
        );
      })}
    </svg>
  );
};
