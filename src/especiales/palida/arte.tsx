// Arte de «¿Por qué te da la pálida?»: Matute de pie descompuesto y Matute acostado en el sillón con las piernas
// sobre el apoyabrazos (pose reutilizable para desmayos, baja de presión, siesta, resaca, fiebre…).
import React from "react";
import { Persona, brazoNatural, mezclarBrazo, type Brazo } from "../ojos-rojos/personajes";
import { LivingFondo, SillonAtras, SillonFrente } from "../matute/arte2";
import { MatuteDePie, REPOSO_D, REPOSO_I, caraDe, type Gesto } from "../base/matute";
import { Planta } from "../kit";

export type P2 = [number, number];
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mez = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- Matute acostado ----------
// El torso es la `Persona` sin piernas girada; las piernas se dibujan aparte para que pasen por arriba del apoyabrazos.
const K = 0.72;
const ANG = -70;
const RAD = (ANG * Math.PI) / 180;
const ORIGEN: P2 = [33, 953];
// Punto del lienzo de la Persona (600 u) → pantalla, con el cuerpo ya acostado.
export const enAcostado = (ux: number, uy: number): P2 => {
  const a = ux * K;
  const b = (uy + 40) * K;
  return [ORIGEN[0] + a * Math.cos(RAD) - b * Math.sin(RAD), ORIGEN[1] + a * Math.sin(RAD) + b * Math.cos(RAD)];
};
export const CABEZA_ACOSTADO = enAcostado(0, 170);
export const PECHO_ACOSTADO = enAcostado(30, 430);
// rodillas y tobillos: [pierna de abajo, pierna de arriba], con las piernas colgando (0) o sobre el apoyabrazos (1)
const RODILLA: [P2, P2][] = [[[690, 1196], [738, 1056]], [[706, 1128], [760, 992]]];
const TOBILLO: [P2, P2][] = [[[800, 1352], [958, 1092]], [[846, 1322], [972, 1012]]];
// Recorrido de la sangre que regresa de las piernas a la cabeza (para animar puntos con `enRuta`).
export const RUTA_REGRESO: P2[] = [[960, 1050], [750, 1024], [530, 1136], [330, 1066], [CABEZA_ACOSTADO[0] + 10, CABEZA_ACOSTADO[1]]];

const Zapatilla: React.FC<{ p: P2; ang: number }> = ({ p, ang }) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
    <rect x={-16} y={-33} width={26} height={66} rx={10} fill="#1B2740" />
    <path d="M 4 31 L 30 31 Q 42 31 42 18 L 42 -58 Q 42 -78 26 -78 Q 8 -76 5 -36 Z" fill="#F4F7FB" />
    <path d="M 12 -30 L 30 -34 M 12 -16 L 30 -20" stroke="#AFC0D8" strokeWidth={4} strokeLinecap="round" />
    <rect x={38} y={-82} width={13} height={116} rx={6} fill="#C9D3E2" />
  </g>
);

export const MatuteAcostado: React.FC<{ piernas?: number; g?: Gesto; brazoD?: Brazo; brazoI?: Brazo; palidez?: number; sudor?: number; o?: number }> = ({ piernas = 1, g = {}, brazoD, brazoI, palidez = 0, sudor = 0, o = 1 }) => {
  const cadera = [enAcostado(-62, 688), enAcostado(62, 688)];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d={`M ${cadera[0][0]} ${cadera[0][1]} L ${cadera[1][0]} ${cadera[1][1]}`} stroke="#2C3E66" strokeWidth={74} strokeLinecap="round" />
        {[0, 1].map((i) => {
          const rod = mez(RODILLA[i][0], RODILLA[i][1], piernas);
          const tob = mez(TOBILLO[i][0], TOBILLO[i][1], piernas);
          const ang = (Math.atan2(tob[1] - rod[1], tob[0] - rod[0]) * 180) / Math.PI;
          return (
            <g key={i}>
              <path d={`M ${cadera[i][0]} ${cadera[i][1]} L ${rod[0]} ${rod[1]} L ${tob[0]} ${tob[1]}`} stroke={i ? "#33487A" : "#26365A"} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d={`M ${cadera[i][0]} ${cadera[i][1] - 20} L ${rod[0]} ${rod[1] - 20}`} stroke="rgba(255,255,255,0.08)" strokeWidth={12} strokeLinecap="round" />
              <Zapatilla p={tob} ang={ang} />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: ORIGEN[0], top: ORIGEN[1], rotate: `${ANG}deg`, transformOrigin: "0 0" }}>
        <Persona quien="hijo" ancho={600 * K} sinPiernas ojosRojos={0.4} {...caraDe(g)} palidez={palidez} sudor={sudor} brazoDer={brazoD ?? brazoNatural(1, [150, 640])} brazoIzq={brazoI ?? brazoNatural(-1, [-300, 520])} brazoDerAdelante brazoIzqAdelante />
      </div>
    </div>
  );
};

// Tinte verdoso sobre la cara (descompostura). (x, y) = centro de la cabeza.
export const TinteVerde: React.FC<{ x: number; y: number; fuerza: number; radio?: number }> = ({ x, y, fuerza, radio = 120 }) =>
  fuerza > 0.01 ? <div style={{ position: "absolute", left: x - radio, top: y - radio, width: radio * 2, height: radio * 2, borderRadius: "50%", background: "radial-gradient(circle, rgba(120,190,110,0.9) 0%, rgba(120,190,110,0.6) 45%, rgba(120,190,110,0) 70%)", mixBlendMode: "color", opacity: 0.42 * fuerza, pointerEvents: "none" }} /> : null;

// ---------- el living con Matute descompuesto (de pie) o acostado ----------
export type EstadoPalida = { t: number; palida?: number; pecho?: number; acostado?: number; piernas?: number; alivio?: number; mira?: P2 };
export const PIE = { x: 440, top: 470 };
export const CABEZA_PIE: P2 = [440, 666];
export const PECHO_PIE: P2 = [482, 906];
export const MundoPalida: React.FC<EstadoPalida> = ({ t, palida = 0, pecho = 0, acostado = 0, piernas = 0, alivio = 0, mira = [0, 6] }) => {
  const tiembla = palida * Math.sin(t / 1.4) * 4;
  const manoPecho = brazoNatural(1, [50 + tiembla, 432]);
  const bD = mezclarBrazo(REPOSO_D, manoPecho, pecho);
  const bI = mezclarBrazo(REPOSO_I, brazoNatural(-1, [-236, 610 + tiembla]), 0.8 * palida);
  const vaiven = palida * (1 - acostado) * Math.sin(t / 12) * 2.2;
  const gPie: Gesto = { parpado: lerp(1, 0.78 + 0.12 * Math.sin(t / 7), palida), ceno: 0.35 * palida, sorpresa: 0.55 * palida, mira, boca: { apertura: 0.08 + 0.26 * palida + 0.05 * palida * Math.sin(t / 3), curva: 4 - 15 * palida, ancho: 34 } };
  const gAcost: Gesto = { parpado: lerp(0.7, 1, alivio), ceno: 0.3 * (1 - alivio) * palida, sorpresa: 0.25 * (1 - alivio), mira, boca: { apertura: lerp(0.24, 0.1, alivio), curva: lerp(-9, 13, alivio), ancho: 36 } };
  return (
    <>
      <LivingFondo dia={1} perchero={false} />
      <Planta x={950} y={1392} escala={1.15} semilla={4} />
      <SillonAtras />
      <SillonFrente taza={false} />
      {acostado < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - acostado, transformOrigin: "440px 1450px", rotate: `${vaiven}deg`, translate: `0px ${acostado * 150}px` }}>
          <MatuteDePie x={PIE.x} top={PIE.top} t={0} g={gPie} brazoD={bD} brazoI={bI} extra={{ palidez: palida, sudor: palida, temblor: 0.5 * palida, ojosRojos: 0.45 }} />
          <TinteVerde x={CABEZA_PIE[0]} y={CABEZA_PIE[1]} fuerza={palida} />
        </div>
      ) : null}
      {acostado > 0 ? (
        <div style={{ position: "absolute", inset: 0, translate: `0px ${(1 - acostado) * -40}px` }}>
          <MatuteAcostado o={acostado} piernas={piernas} g={gAcost} palidez={palida} sudor={palida > 0.6 ? palida : 0} brazoD={mezclarBrazo(manoPecho, brazoNatural(1, [150, 640]), alivio)} />
          <TinteVerde x={CABEZA_ACOSTADO[0]} y={CABEZA_ACOSTADO[1]} fuerza={palida * acostado} radio={95} />
        </div>
      ) : null}
    </>
  );
};
