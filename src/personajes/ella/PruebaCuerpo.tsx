// Prueba de «Ella» de cuerpo entero: hoja de poses (`hoja`) o demo animada (respira, parpadea, gira la cabeza,
// mueve los brazos, cambia de emoción, habla y camina).
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Ella, brazoHacia, mezclarPose, pose, poseCaminar, type Pose } from "./figura";
import { LUZ_NEUTRA, LUZ_NOCHE } from "./color";
import { bocaEnClaves, clavesDeHabla } from "./boca";
import { EXPRESIONES, mezclarExpresion, type NombreExpresion } from "./expresiones";

const CAJA = "-415 -130 830 1476";
export const POSES: Record<string, Pose> = {
  reposo: pose(),
  vencida: pose({ torso: 2, hombros: -4, cadera: [6, 4], cabeza: { incl: 4, baja: 0.25 }, brazoD: { hombro: 4, codo: 4 }, brazoI: { hombro: 5, codo: 6 } }),
  pecho: pose({ hombros: 5, brazoD: brazoHacia(1, [40, 318], { muneca: 25, cierre: 0.1 }) }),
  saluda: pose({ torso: -1.5, brazoI: brazoHacia(-1, [-190, 120], { muneca: 10, cierre: 0 }) }),
  cintura: pose({ cadera: [10, 0], torso: -2, brazoD: brazoHacia(1, [104, 560], { muneca: 75, cierre: 0.7 }), brazoI: brazoHacia(-1, [-96, 560], { muneca: 75, cierre: 0.7 }) }),
  cabeza: pose({ cabeza: { baja: 0.5, incl: -5 }, brazoI: { hombro: 150, codo: -100, muneca: -25, cierre: 0.3 } }),
};

const HOJA: { p: keyof typeof POSES | "camina"; e: NombreExpresion; noche?: boolean }[] = [
  { p: "reposo", e: "neutra" },
  { p: "vencida", e: "agotada" },
  { p: "pecho", e: "preocupada" },
  { p: "saluda", e: "alivio" },
  { p: "cintura", e: "alerta" },
  { p: "cabeza", e: "triste" },
  { p: "camina", e: "neutra" },
  { p: "vencida", e: "agotada", noche: true },
];

const FRASE = "no es adelgazar el cuerpo se consume".split(" ");

export const PruebaCuerpo: React.FC<{ hoja?: boolean; poseFija?: string; expresion?: NombreExpresion }> = ({ hoja = false, poseFija, expresion }) => {
  const f = useCurrentFrame();
  if (hoja) {
    return (
      <AbsoluteFill style={{ background: "#0A1220", display: "grid", gridTemplateColumns: "repeat(4, 270px)" }}>
        {HOJA.map((c, i) => (
          <svg key={i} width={270} height={480} viewBox={CAJA} style={{ background: c.noche ? "#101B33" : "#1B2740" }}>
            <Ella id={`h${i}`} luz={c.noche ? LUZ_NOCHE : LUZ_NEUTRA} pose={c.p === "camina" ? poseCaminar(0.25) : POSES[c.p]} expresion={c.e} />
          </svg>
        ))}
      </AbsoluteFill>
    );
  }
  const k = (a: number, b: number) => interpolate(f, [a, a + 14, b - 14, b], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let p = POSES.reposo;
  p = mezclarPose(p, pose({ cabeza: { giro: Math.sin((f - 60) / 10) * 0.9, baja: 0.1 } }), k(60, 125));
  p = mezclarPose(p, pose({ ...POSES.saluda, brazoI: brazoHacia(-1, [-190 + Math.sin(f / 3) * 26, 120], { cierre: 0 }) }), k(125, 185));
  p = mezclarPose(p, POSES.pecho, k(185, 250));
  p = mezclarPose(p, poseCaminar((f - 250) / 26), k(250, 330));
  let e = mezclarExpresion(EXPRESIONES.agotada, EXPRESIONES.alivio, k(125, 185));
  e = mezclarExpresion(e, EXPRESIONES.preocupada, k(185, 250));
  const claves = clavesDeHabla(FRASE.map((texto, i) => ({ texto, desde: 192 + i * 7, hasta: 198 + i * 7 })), e.boca);
  const pf = f % 88;
  const parpado = pf < 3 ? 1 - pf / 3 : pf < 7 ? (pf - 3) / 4 : 1;
  return (
    <AbsoluteFill style={{ background: "#1B2740" }}>
      <svg width={1080} height={1920} viewBox={CAJA}>
        <Ella id="e" pose={poseFija ? POSES[poseFija] : p} expresion={expresion ?? e} boca={f > 188 && f < 250 ? bocaEnClaves(claves, f, e.boca) : undefined} parpado={parpado} respira={Math.sin(f / 13)} mirada={[Math.sin(f / 37) * 0.3, 0]} />
      </svg>
    </AbsoluteFill>
  );
};
