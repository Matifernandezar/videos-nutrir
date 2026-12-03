// Living con Matute en el sillón, plato en la mano y reloj de pared (`come`, `horas`, `giroReloj`, `mira`, `duda`).
import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import { Mano, brazoNatural, mezclarBrazo } from "../ojos-rojos/personajes";
import { Planta } from "../kit";
import { LivingFondo } from "../matute/arte2";
import { MatuteSillon } from "./matute";
import { Brownie, BrownieG, Plato, RelojPared, type P2 } from "../brownie/arte";

const ease = Easing.inOut(Easing.cubic);

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// como `tramo`, pero para rangos fraccionarios (0..1)
const rango = (x: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (x - a) / (b - a))));

// =====================================================================================
// El living de Matute: plato con brownie sobre la falda, reloj de pared y planta
// =====================================================================================
type Estado = { t: number; come?: number; viaje?: number; panico?: number; horas?: number; giroReloj?: number; mira?: P2; duda?: number };

const PLATO: P2 = [440, 1200];

const RELOJ: P2 = [830, 620];

export const MundoLiving: React.FC<Estado> = ({ t, come = 0, viaje = 0, panico = 0, horas = 9.25, giroReloj = 0, mira = [0, 8], duda = 0 }) => {
  // brazo derecho: reposo → plato → boca → reposo
  const reposoD = brazoNatural(1, [130, 620]);
  let bD = mezclarBrazo(reposoD, brazoNatural(1, [44, 556]), rango(come, 0.04, 0.28));
  bD = mezclarBrazo(bD, brazoNatural(1, [62, 300]), rango(come, 0.34, 0.58));
  bD = mezclarBrazo(bD, reposoD, rango(come, 0.84, 1));
  const tiembla = panico * Math.sin(t / 1.3) * 5;
  bD = mezclarBrazo(bD, brazoNatural(1, [262, 520]), viaje);
  bD = mezclarBrazo(bD, brazoNatural(1, [238 + tiembla, 540]), panico);
  let bI = mezclarBrazo(brazoNatural(-1, [-100, 592]), brazoNatural(-1, [-262, 520]), viaje);
  bI = mezclarBrazo(bI, brazoNatural(-1, [-238 - tiembla, 540]), panico);
  const enBoca = rango(come, 0.34, 0.58) > 0.8 && come < 0.82; // cerca de la cara se dibuja por delante (si no, la cabeza lo tapa)
  const enMano = come >= 0.3 && !enBoca && come < 0.82;
  const mordido = come < 0.6 ? 1 : 0.5; // lo que queda del pedazo en la mano
  const mastica = come > 0.6 && come < 1 && viaje < 0.3;
  const boca = panico > 0.5 ? { apertura: 0.42 + 0.06 * Math.sin(t / 2), curva: -10, ancho: 40 } : viaje > 0.5 ? { apertura: 0.16, curva: 0, ancho: 26 } : mastica ? { apertura: 0.06 + 0.16 * Math.abs(Math.sin(t / 2.4)), curva: 4, ancho: 30 } : come > 0.5 && come < 0.62 ? { apertura: 0.6, curva: 2, ancho: 34 } : { apertura: 0.05 + 0.1 * duda, curva: 4 - 12 * duda, ancho: 30 };
  const respira = 1 + 0.045 * viaje * Math.sin(t / 9);
  const noche = Math.max(viaje, 0);
  return (
    <>
      <LivingFondo dia={1 - noche} perchero={false} />
      <RelojPared x={RELOJ[0]} y={RELOJ[1]} horas={horas} giro={giroReloj} />
      {/* la planta «respira» cuando ya subió */}
      <div style={{ position: "absolute", inset: 0, transformOrigin: "940px 1392px", scale: `${respira} ${1 + (respira - 1) * 1.8}`, rotate: `${viaje * Math.sin(t / 13) * 1.6}deg` }}>
        <Planta x={940} y={1392} escala={1.15} semilla={4} />
      </div>
      <MatuteSillon
        tablet={false}
        dy={26 * viaje - 12 * panico + Math.sin(t / 26) * 2}
        ojosRojos={0.3 + 0.45 * viaje - 0.2 * panico}
        g={{ parpado: lerp(lerp(1, 0.72, duda), 1.25, Math.max(viaje, panico)), ceno: 0.5 * duda * (1 - viaje) + 0.25 * panico, sorpresa: Math.max(0.6 * viaje, panico), mira, boca }}
        brazoD={bD}
        brazoI={bI}
        extra={{
          cabeza: Math.sin(t / 40) * 1.5,
          temblor: 0.7 * panico,
          sudor: panico,
          objetoDer: enMano ? (
            <g transform="translate(4 -46)">
              <BrownieG escala={0.95} resto={mordido} />
            </g>
          ) : undefined,
        }}
      />
      {enBoca ? (
        <div style={{ position: "absolute", left: 478, top: 868, translate: "-50% -50%", rotate: "-8deg" }}>
          <Brownie tam={84} mordido={come < 0.62 ? 0 : 0.8} id="bw-boca" />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: PLATO[0] - 105, top: PLATO[1] - 62 }}>
        <Plato porciones={come < 0.3 ? 1 : 0} migas={come < 0.3 ? 1 : 2} />
      </div>
      <div style={{ position: "absolute", left: PLATO[0] - 100, top: PLATO[1] + 2, translate: "-50% -50%", opacity: 1 - viaje }}>
        <Mano lado={-1} tam={62} rot={-78} />
      </div>
      {/* luz violeta surrealista */}
      <AbsoluteFill style={{ background: "rgba(40,14,90,0.34)", opacity: viaje, pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 46% 46%, rgba(190,120,255,0.42) 0%, rgba(120,60,230,0.12) 45%, rgba(0,0,0,0) 70%)", mixBlendMode: "screen", opacity: viaje * (0.8 + 0.2 * Math.sin(t / 11)), pointerEvents: "none" }} />
    </>
  );
};
