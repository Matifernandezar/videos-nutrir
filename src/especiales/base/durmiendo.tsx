// Persona durmiendo y las «Zzz» que suben.
import React from "react";
import { useCurrentFrame } from "remotion";
import { brazoHacia } from "../ojos-rojos/personajes";
import { Acostado } from "./acostado";
import { E } from "../emision/arte";

type P2 = [number, number];

const REPOSO_D: P2 = [119, 690];

const REPOSO_I: P2 = [-119, 690];

// Durmiendo tranquilo (ojos cerrados, "zZz").
export const Zzz: React.FC<{ x: number; y: number; opacidad?: number }> = ({ x, y, opacidad = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: opacidad }}>
      {[0, 1, 2].map((i) => {
        const u = ((f / 50 + i / 3) % 1 + 1) % 1;
        return (
          <text key={i} x={x + u * 90 + i * 10} y={y - u * 160} fontSize={44 + i * 10} fontWeight={900} fill="#BFD4FF" opacity={1 - u} fontFamily="Inter">
            z
          </text>
        );
      })}
    </svg>
  );
};

// Recuadro con el personaje dormido (sigue durmiendo durante la explicación).
export const Durmiendo: React.FC<{ x: number; y: number; opacidad: number }> = ({ x, y, opacidad }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 230, height: 300, borderRadius: 24, overflow: "hidden", border: "4px solid rgba(155,138,251,0.6)", background: E.noche, opacity: opacidad }}>
    <div style={{ position: "absolute", left: 6, top: -30 }}>
      <Acostado ojosRojos={0} parpado={0} esc={0.2} ox={0} oy={0} boca={{ apertura: 0, curva: 8, ancho: 30 }} brazoDer={brazoHacia(1, REPOSO_D)} brazoIzq={brazoHacia(-1, REPOSO_I)} />
    </div>
    <div style={{ position: "absolute", left: 150, top: 20, fontFamily: "Inter", fontWeight: 900, fontSize: 40, color: "#BFD4FF" }}>zZ</div>
  </div>
);
