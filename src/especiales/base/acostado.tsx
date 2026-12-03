// Persona acostada en la cama (`Acostado`) y pasillo en perspectiva (`Corredor`).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Persona, type PropsPersona } from "../ojos-rojos/personajes";
import { Ubicar } from "./camara";
import { CamaArriba, Frazada, Freno, Q } from "../paralisis/arte";

type P2 = [number, number];

const Hijo: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

// Cama vista desde arriba (encuadre fijo para la continuidad).
const CAMA = { x: 170, y: 250, w: 740, h: 1450 };

const P = { x: 540, top: 280, ancho: 600 };

const kP = P.ancho / 600;

const aPantalla = ([ux, uy]: P2, esc = 1, ox = 0, oy = 0): P2 => [ox + (P.x + ux * kP) * esc, oy + (P.top + (uy + 40) * kP) * esc];

// Frenos: brazos (codo) y piernas (bajo la frazada).
const FRENOS_U: P2[] = [
  [-150, 560],
  [150, 560],
  [-60, 900],
  [60, 900],
];

// Dormitorio desde arriba con el personaje acostado. `esc`/`ox`/`oy` lo achican para paneles.
export const Acostado: React.FC<Omit<PropsPersona, "quien" | "ancho"> & { frenos?: number; esc?: number; ox?: number; oy?: number; sombra?: number }> = ({ frenos = 0, esc = 1, ox = 0, oy = 0, sombra = 0, ...p }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: ox, top: oy, width: 1080, height: 1920, transformOrigin: "0 0", scale: String(esc) }}>
      <CamaArriba x={CAMA.x} y={CAMA.y} w={CAMA.w} h={CAMA.h} />
      {/* sombra de "presencia" junto a la cama (lo que percibe; se desvanece al final) */}
      {sombra > 0 ? <div style={{ position: "absolute", left: 930, top: 700, width: 220, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(5,7,13,0.85) 0%, rgba(5,7,13,0) 70%)", opacity: sombra, filter: "blur(10px)" }} /> : null}
      <Ubicar x={P.x} y={P.top}>
        <Hijo ancho={P.ancho} sinPiernas respiracion={false} brazoDerAdelante brazoIzqAdelante {...p} />
      </Ubicar>
      <Frazada x={CAMA.x} y={CAMA.y} w={CAMA.w} desde={P.top + 640 * kP} hasta={CAMA.y + CAMA.h - 20} />
      {FRENOS_U.map((u, i) => {
        const [x, y] = aPantalla(u);
        return <Freno key={i} x={x} y={y} tam={110} activo={frenos} />;
      })}
      {f < 0 ? null : null}
    </div>
  );
};

// Brazo que corre (soñando): Persona caminando rápido con líneas de velocidad.
export const Corredor: React.FC<{ ancho: number }> = ({ ancho }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3].map((i) => {
          const x = ((i * 130 - f * 14) % 520 + 520) % 520;
          return <line key={i} x1={x} y1={110 + i * 50} x2={x + 70} y2={110 + i * 50} stroke={Q.luna} strokeWidth={6} strokeLinecap="round" opacity={0.6} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: "50%", top: 40 }}>
        <Hijo ancho={ancho} caminando={1} paso={f / 7} ojosRojos={0} boca={{ apertura: 0.2, curva: 10, ancho: 40 }} />
      </div>
    </div>
  );
};
