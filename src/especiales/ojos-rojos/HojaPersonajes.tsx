import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Persona } from "./personajes";

// Referencia: los personajes del video "ojos rojos" en varias expresiones.
export const HojaPersonajes: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0A1220" }}>
      <div style={{ position: "absolute", left: 270, top: 80 }}>
        <Persona quien="hijo" ancho={420} ojosRojos={1} caminando={1} paso={f / 30} />
      </div>
      <div style={{ position: "absolute", left: 810, top: 80 }}>
        <Persona quien="mama" ancho={420} brazosCruzados={1} parpado={0.5} cejaDer={{ y: -22, rot: -14 }} cejaIzq={{ y: 6, rot: 8 }} boca={{ apertura: 0, curva: -4 }} />
      </div>
      <div style={{ position: "absolute", left: 270, top: 1000 }}>
        <Persona quien="hijo" ancho={420} ojosRojos={1} sudor={1} parpado={1.2} boca={{ apertura: 0.1, curva: -6, ancho: 26 }} cejaIzq={{ y: -16, rot: 6 }} cejaDer={{ y: -16, rot: -6 }} brazoIzq={{ hombro: 6, codo: 0 }} brazoDer={{ hombro: 6, codo: 0 }} />
      </div>
      <div style={{ position: "absolute", left: 810, top: 1000 }}>
        <Persona quien="mama" ancho={420} boca={{ apertura: 0.8, curva: 2 }} cejaDer={{ y: -22, rot: -14 }} brazoDer={{ hombro: -60, codo: -70 }} />
      </div>
    </AbsoluteFill>
  );
};
