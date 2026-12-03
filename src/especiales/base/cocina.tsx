// Matute detrás de la isla de la cocina luminosa (cuchillo, tabla, pizza, hongos sobre la mesada).
import React from "react";
import { MatuteDePie, type Gesto } from "./matute";
import { Mano, brazoNatural, posMano, type Brazo } from "../ojos-rojos/personajes";
import { BandejaSuper, Canasta, Hongo, type CaraHongo } from "../kit";
import { CocinaClara, CuchilloG, MESADA_Y, MesadaIsla, Pizza, TablaPicar } from "../hongos/arte";

type P2 = [number, number];

const DELANTAL = "#F4F7FB";

// ---------- Matute detrás de la isla de la cocina ----------
const MAT = { x: 540, top: 470 };

const K = 560 / 600;

const enP = (u: P2): P2 => [MAT.x + u[0] * K, MAT.top + (u[1] + 40) * K];

const aU = (p: P2): P2 => [(p[0] - MAT.x) / K, (p[1] - MAT.top) / K - 40];

const MANO_PIZZA = brazoNatural(-1, aU([420, 1060]));

const MANO_CUCHILLO = brazoNatural(1, aU([690, 1030]));

const SOBRE = MESADA_Y - 26;

 // donde apoyan las cosas sobre la mesada
const TABLA_X = 820;

const HONGOS_X = [720, 820, 920];

const ESPECIES_TRES = ["champinon", "psilocybe", "phalloides"] as const;

type EstadoCocina = {
  g?: Gesto;
  bI?: Brazo;
  bD?: Brazo;
  cuchillo?: boolean;
  sudor?: number;
  abierta?: number;
  caras?: (CaraHongo | undefined)[];
  hongos?: boolean;
  rodajas?: number;
  canasta?: { p: P2; rot?: number; escala?: number; o?: number } | null;
  bandeja?: { p: P2; rot?: number } | null;
  manoIzqSobre?: boolean; // dibuja la mano izquierda por delante (agarra la canasta)
  manoDerSobre?: boolean; // dibuja la mano derecha por delante (agarra la bandeja)
};

export const MundoCocina: React.FC<EstadoCocina> = ({ g = {}, bI = MANO_PIZZA, bD = MANO_CUCHILLO, cuchillo = true, sudor = 0, abierta = 0, caras = ["feliz", "serio", "serio"], hongos = true, rodajas = 0, canasta = null, bandeja = null, manoIzqSobre = false, manoDerSobre = false }) => {
  const manoD = enP(posMano(1, bD));
  const manoI = enP(posMano(-1, bI));
  return (
    <>
      <CocinaClara mesada={false} abierta={abierta} />
      <MatuteDePie x={MAT.x} top={MAT.top} t={0} g={g} brazoI={bI} brazoD={bD} extra={{ delantal: DELANTAL, sudor, ojosRojos: 0 }} />
      <MesadaIsla />
      <Pizza x={300} y={SOBRE + 4} ancho={330} rodajas={rodajas} />
      {hongos ? (
        <>
          <TablaPicar x={TABLA_X} y={SOBRE} ancho={390} />
          {ESPECIES_TRES.map((e, i) => (
            <Hongo key={e} especie={e} x={HONGOS_X[i]} y={SOBRE - 14} alto={e === "champinon" ? 130 : 150} cara={caras[i]} id={`mc-${e}`} />
          ))}
        </>
      ) : null}
      {bandeja ? <BandejaSuper x={bandeja.p[0]} y={bandeja.p[1]} ancho={260} rot={bandeja.rot ?? 0} id="mc-bs" /> : null}
      {canasta ? (
        <div style={{ position: "absolute", inset: 0, opacity: canasta.o ?? 1 }}>
          <Canasta x={canasta.p[0]} y={canasta.p[1]} ancho={220 * (canasta.escala ?? 1)} rot={canasta.rot ?? 0} id="mc-can" />
        </div>
      ) : null}
      {cuchillo ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
          <g transform={`translate(${manoD[0]} ${manoD[1]})`}>
            <CuchilloG largo={150} rot={-28} />
          </g>
        </svg>
      ) : null}
      {cuchillo || manoDerSobre ? (
        <div style={{ position: "absolute", left: manoD[0], top: manoD[1], translate: "-50% -50%" }}>
          <Mano lado={1} tam={52} rot={-28} />
        </div>
      ) : null}
      {manoIzqSobre ? (
        <div style={{ position: "absolute", left: manoI[0], top: manoI[1], translate: "-50% -50%" }}>
          <Mano lado={-1} tam={52} rot={10} />
        </div>
      ) : null}
    </>
  );
};
