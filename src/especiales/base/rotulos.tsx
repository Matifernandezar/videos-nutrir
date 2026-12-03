// Rótulos: aviso legal/informativo sobre el cierre (`AvisoInformativo`), chip que se tacha (`ChipTachado`), ícono de persona.
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { tramo } from "../comun";
import { Aparecer, CURVA, Dato, Tachado, tramoK } from "../kit";
import { M } from "../matute/arte";
import { ORO_K } from "../ketamina/arte";

import { COLOR } from "../../marca/tema";
export const IconoPersona: React.FC<{ tam?: number; color?: string }> = ({ tam = 150, color = M.celeste }) => (
  <svg width={tam} height={tam} viewBox="-60 -60 120 120" style={{ display: "block", filter: `drop-shadow(0 0 14px ${color}88)` }}>
    <circle cx={0} cy={-26} r={22} fill={color} />
    <path d="M -42 56 C -42 14 -22 4 0 4 C 22 4 42 14 42 56 Z" fill={color} />
  </svg>
);

export const ChipTachado: React.FC<{ texto: string; x: number; y: number; desde: number; hasta: number; color: string; ancho: number }> = ({ texto, x, y, desde, hasta, color, ancho }) => (
  <>
    <Dato texto={texto} x={x} y={y} desde={desde} hasta={hasta} color={color} tamano={36} />
    <Aparecer desde={desde + 10} x={x} y={y} tipo="escala" duracion={2} hasta={hasta}>
      <div style={{ position: "relative", width: ancho, height: 84 }}>
        <Tachado desde={desde + 10} ancho={ancho} alto={84} grosor={11} />
      </div>
    </Aparecer>
  </>
);

// Aviso legal sobre el cierre con redes (reutilizable: cambiar `lineas`).
export const AvisoInformativo: React.FC<{ desde?: number; lineas: string[]; x?: number; y?: number; ancho?: number }> = ({ desde = 10, lineas, x = 50, y = 1108, ancho = 650 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, padding: "12px 20px 14px", borderRadius: 22, background: COLOR.panelFuerte, border: `4px solid ${ORO_K}`, opacity: tramo(f, desde, desde + 8), translate: `0px ${(1 - tramoK(f, desde, desde + 10, CURVA.entra)) * 30}px`, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, color: ORO_K, letterSpacing: 1, marginBottom: 6 }}>⚠ AVISO</div>
      {lineas.map((l, i) => (
        <div key={i} style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 27, lineHeight: 1.22, color: COLOR.tinta }}>{l}</div>
      ))}
    </div>
  );
};
