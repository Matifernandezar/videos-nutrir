// Etiqueta de dos renglones con línea a un punto (`Etiqueta2`) y ubicación sobre el cerebro chico (`BR`, `enCerebro`).
import React from "react";
import { useCurrentFrame } from "remotion";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { tramo } from "../comun";

type P2 = [number, number];

// Cerebro de perfil: coordenadas de las regiones en pantalla.
export const BR = { x: 230, y: 400, k: 0.64 };

export const enCerebro = (u: number, v: number): P2 => [BR.x + u * BR.k, BR.y + v * BR.k];

// Etiqueta de dos líneas (nombre + función) con línea hacia la zona del cerebro.
export const Etiqueta2: React.FC<{ x: number; y: number; t1: string; t2: string; punto: P2; desde: number; color: string }> = ({ x, y, t1, t2, punto, desde, color }) => {
  const f = useCurrentFrame();
  const o = tramo(f, desde, desde + 8);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: o }}>
        <line x1={x} y1={y} x2={punto[0]} y2={punto[1]} stroke={color} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />
        <circle cx={punto[0]} cy={punto[1]} r={8} fill={color} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", opacity: o, padding: "10px 26px", borderRadius: 18, background: "rgba(10,18,32,0.92)", border: `4px solid ${color}`, textAlign: "center", fontFamily: FUENTE_TEXTO, whiteSpace: "nowrap" }}>
        <div style={{ fontWeight: 900, fontSize: 32, color: COLOR.tinta }}>{t1}</div>
        <div style={{ fontWeight: 700, fontSize: 26, color }}>{t2}</div>
      </div>
    </>
  );
};
