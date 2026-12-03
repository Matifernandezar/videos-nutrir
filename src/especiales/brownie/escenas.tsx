// «La trampa del brownie: por qué pega distinto» (Plato Lógico).
// Estructura: Matute se come la segunda porción (living) → pausa con el mecanismo (fondo azul: rutas, hígado, barrera) → regreso con la consecuencia.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Mano, brazoNatural, mezclarBrazo } from "../ojos-rojos/personajes";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { Aparecer, CerebroDetallado, CURVA, Dato, Destello, Estallido, Estela, Llamada, Ondas, Planta, Sacudida, TextoPorPalabras, Trazo, tramoK } from "../kit";
import { M, MarcoPausa } from "../matute/arte";
import { LivingFondo } from "../matute/arte2";
import { MatuteSillon, Panel } from "../matute/ep2";
import { Brownie, BrownieG, COMPUERTAS, Camion, Cronometro, CuerpoMapa, CurvaEfecto, Enzima, FichaMol, HigadoLab, Mol, MuroBarrera, ORO, PUNTO, Plato, RUTA_ESOFAGO, RUTA_INTESTINO, RUTA_PORTA, RUTA_PULMON_D, RUTA_PULMON_I, RelojPared, enMapa, enRuta, type P2 } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
const ease = Easing.inOut(Easing.cubic);
const lin = (x: number) => x;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
// como `tramo`, pero para rangos fraccionarios (0..1)
const rango = (x: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (x - a) / (b - a))));
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// =====================================================================================
// El living de Matute: plato con brownie sobre la falda, reloj de pared y planta
// =====================================================================================
type Estado = { t: number; come?: number; viaje?: number; panico?: number; horas?: number; giroReloj?: number; mira?: P2; duda?: number };
const PLATO: P2 = [440, 1200];
const RELOJ: P2 = [830, 620];
const PANZA: P2 = [440, 1085];

const MundoLiving: React.FC<Estado> = ({ t, come = 0, viaje = 0, panico = 0, horas = 9.25, giroReloj = 0, mira = [0, 8], duda = 0 }) => {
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
const CONGELADO: Estado = { t: 200, come: 1, viaje: 1, horas: 15.25, mira: [13, 2] };

// ---------- 1. Gancho: «esto no pega nada» → segunda porción → 6 horas después ----------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fNada = useMomento("nada", 0.06);
  const fComo = useMomento("como", 0.1);
  const fFrase = useMomento("frase", 0.22);
  const fSeis = useMomento("seis", 0.32);
  const fBrownie = useMomento("brownie", 0.52);
  const fDos = useMomento("dos", 0.66);
  const fFuerte = useMomento("fuerte", 0.9);
  const come = tramo(f, fComo, fComo + 40, lin);
  const salto1 = tramo(f, fFrase, fFrase + 26);
  const salto2 = tramo(f, fSeis - 2, fSeis + 16);
  const viaje = tramo(f, fFrase + 8, fFrase + 28);
  const duda = tramo(f, 4, 12) * (1 - tramo(f, fComo, fComo + 8));
  let mira = mezP([13, -9], [0, 6], tramo(f, fNada - 6, fNada));
  mira = mezP(mira, [3, 13], tramo(f, fComo - 2, fComo + 6));
  mira = mezP(mira, [0, 4], tramo(f, fFrase, fFrase + 8));
  mira = mezP(mira, [0, -13], tramo(f, fSeis, fSeis + 8));
  mira = mezP(mira, [13, 2], tramo(f, fBrownie - 6, fBrownie + 4));
  const zoom = lerp(1.1, 1, tramoK(f, 0, 30, CURVA.entra)) + 0.04 * viaje;
  const oTitulo = tramo(f, fBrownie - 6, fBrownie + 2);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fFrase + 26]} fuerza={8}>
        <Zoom origen={[480, 900]} escala={zoom}>
          <MundoLiving t={f} come={come} viaje={viaje} horas={9.25 + 2 * salto1 + 4 * salto2} giroReloj={Math.max(Math.sin(Math.PI * salto1), Math.sin(Math.PI * salto2))} mira={mira} duda={duda} />
        </Zoom>
      </Sacudida>
      <Dato texto="15 min después" x={RELOJ[0]} y={RELOJ[1] + 132} desde={6} hasta={fFrase - 2} color={M.celeste} tamano={32} />
      <Dato texto="«Esto no pega nada»" x={760} y={890} desde={fNada - 8} hasta={fFrase - 4} color={M.tinta} tamano={34} />
      <Aparecer desde={fFrase + 4} hasta={fSeis - 6} x={RELOJ[0] - 20} y={RELOJ[1] - 150} tipo="pop" estallido={ORO}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 82, color: ORO, textShadow: "0 6px 0 #7A4E00, 0 0 28px rgba(255,197,61,0.6)", whiteSpace: "nowrap" }}>+2 HORAS</div>
      </Aparecer>
      <Dato texto="6 HORAS DESPUÉS…" x={540} y={400} desde={fSeis} hasta={fBrownie - 8} color={M.violeta} tamano={46} />
      {/* título */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 168, padding: "14px 10px 20px", borderRadius: 34, background: "rgba(10,18,32,0.84)", border: `4px solid ${M.lima}`, opacity: oTitulo, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <TextoPorPalabras texto="LA TRAMPA" desde={fBrownie - 4} tamano={62} fuente={FUENTE_TEXTO} />
        <TextoPorPalabras texto="*DEL* *BROWNIE*" desde={fBrownie + 2} tamano={88} fuente={FUENTE_TEXTO} />
      </div>
      <Dato texto="Tarda hasta 2 h ⏳" x={286} y={452} desde={fDos} color={ORO} tamano={36} />
      <Dato texto="Pega más fuerte ⚡" x={784} y={452} desde={fFuerte} color={M.coral} tamano={36} />
      <Estallido x={784} y={452} desde={fFuerte + 4} color={M.coral} radio={150} />
      <Sfx archivo="pop" en={6} volumen={0.2} />
      <Sfx archivo="duda" en={fNada - 8} volumen={0.25} />
      <Sfx archivo="golpeblando" en={fComo + 24} volumen={0.3} />
      <Sfx archivo="tictac" en={fFrase} volumen={0.4} duracion={30} />
      <Sfx archivo="whoosh" en={fFrase + 6} volumen={0.2} />
      <Sfx archivo="extraneza" en={fSeis} volumen={0.25} />
      <Sfx archivo="whoosh" en={fBrownie - 6} volumen={0.15} />
      <Sfx archivo="pop" en={fDos} volumen={0.25} />
      <Sfx archivo="pop" en={fFuerte} volumen={0.25} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1: las dos rutas (pulmones vs. estómago → hígado)
// =====================================================================================
const COL = 870; // columna derecha (cronómetro, curva y datos)
const Punto: React.FC<{ p: P2; color: string; r?: number; o?: number }> = ({ p, color, r = 13, o = 1 }) => (
  <div style={{ position: "absolute", left: p[0] - r, top: p[1] - r, width: r * 2, height: r * 2, borderRadius: r, background: color, boxShadow: `0 0 ${r * 1.4}px ${color}`, opacity: o }} />
);

const Pulmon: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPulm = useMomento("pulmones", 0.34);
  const fSangre = useMomento("sangre", 0.46);
  const fCer = useMomento("cerebro", 0.58);
  const fMin = useMomento("minutos", 0.7);
  const fPico = useMomento("pico", 0.8);
  const fPronto = useMomento("pronto", 0.96);
  const panel = tramo(f, 2, 14, ease);
  const seVa = tramo(f, fPronto, fPronto + 18);
  const cerebro = tramo(f, fCer, fCer + 10) * (1 - 0.7 * seVa);
  const C = enMapa(PUNTO.cerebro);
  return (
    <AbsoluteFill>
      <Zoom origen={[440, 1000]} escala={1 + 0.9 * panel}>
        <MundoLiving {...CONGELADO} />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Sacudida golpes={[fCer + 2]} fuerza={8}>
          <Rotulo texto="VÍA RÁPIDA · PULMONES" x={540} y={236} aparece={8} color={M.celeste} tamano={42} />
          <div style={{ opacity: tramo(f, 6, 16) }}>
            <CuerpoMapa f={f} luz={{ pulmones: tramo(f, fPulm - 6, fPulm + 4) * (1 - 0.5 * seVa) }} cerebro={cerebro} rutas={{ rapida: tramo(f, fSangre - 4, fSangre + 6) * (1 - seVa) }} />
          </div>
          {Array.from({ length: 8 }, (_, i) => {
            const ini = fSangre + i * 5;
            const u = ((f - ini) % 32) / 20;
            return f >= ini && u <= 1 ? <Punto key={i} p={enMapa(enRuta(i % 2 ? RUTA_PULMON_D : RUTA_PULMON_I, u))} color={M.celeste} o={(1 - seVa) * Math.min(1, u * 5)} /> : null;
          })}
          <Ondas x={C[0]} y={C[1]} desde={fCer + 2} hasta={fPronto} color="77,212,236" radio={190} periodo={20} />
          <Estallido x={C[0]} y={C[1]} desde={fCer + 2} color={M.celeste} radio={170} cantidad={14} />
          {/* columna derecha */}
          <Aparecer desde={fSangre - 10} x={COL} y={508} tipo="pop">
            <Cronometro r={92} u={0.18 * tramo(f, fSangre, fMin + 6, lin)} />
          </Aparecer>
          <Dato texto="En minutos" x={COL} y={672} desde={fMin} color={M.celeste} tamano={36} />
          <CurvaEfecto x={706} y={836} ancho={330} alto={200} o={tramo(f, fPico - 12, fPico - 4)} rapida={0.5 * tramo(f, fPico - 4, fPronto + 16, lin)} />
          <Dato texto="Sube rápido ↑" x={COL} y={1158} desde={fPico + 8} color={M.celeste} tamano={32} />
          <Dato texto="Baja rápido ↓" x={COL} y={1238} desde={fPronto - 4} color={M.violeta} tamano={32} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={1} volumen={0.2} />
      <Sfx archivo="pop" en={fPulm - 6} volumen={0.2} />
      <Sfx archivo="pulso" en={fCer + 2} volumen={0.25} />
      <Sfx archivo="ding" en={fMin} volumen={0.16} />
      <Sfx archivo="pop" en={fPico + 8} volumen={0.2} />
      <Sfx archivo="pop" en={fPronto - 4} volumen={0.2} />
    </AbsoluteFill>
  );
};

const Migaja: React.FC<{ p: P2; o?: number; tam?: number; id: string }> = ({ p, o = 1, tam = 58, id }) => (
  <div style={{ position: "absolute", left: p[0], top: p[1], translate: "-50% -50%", opacity: o }}>
    <Brownie tam={tam} id={id} brillo={1} />
  </div>
);

const Digestiva: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fComes = useMomento("comes", 0.05);
  const fEst = useMomento("estomago", 0.36);
  const fInt = useMomento("intestino", 0.44);
  const fHig = useMomento("higado", 0.58);
  const fHora = useMomento("hora", 0.72);
  const fNada = useMomento("nada", 0.8);
  const fRep = useMomento("repetir", 0.93);
  // primera porción: boca → estómago (hace fila) → intestino → vena porta → hígado
  const vibra: P2 = [Math.sin(f / 3) * 5, Math.cos(f / 4) * 4];
  let p1: P2;
  if (f < fEst) p1 = enRuta(RUTA_ESOFAGO, tramo(f, fComes, fEst - 2));
  else if (f < fInt) p1 = [PUNTO.estomago[0] + vibra[0], PUNTO.estomago[1] + vibra[1]];
  else if (f < fHig - 6) p1 = enRuta(RUTA_INTESTINO, tramo(f, fInt, fHig - 6, lin));
  else p1 = enRuta(RUTA_PORTA, tramo(f, fHig - 6, fHig + 12));
  const enHigado = tramo(f, fHig + 8, fHig + 14);
  // segunda porción (el error): entra por la boca cuando la primera todavía no llegó a la sangre
  const p2 = enRuta(RUTA_ESOFAGO, tramo(f, fRep + 12, fRep + 50, lin));
  const B = enMapa(PUNTO.boca);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fRep + 12]} fuerza={12}>
          <Rotulo texto="VÍA LENTA · ESTÓMAGO → HÍGADO" x={540} y={236} aparece={2} color={ORO} tamano={40} />
          <CuerpoMapa
            f={f}
            luz={{
              estomago: Math.max(tramo(f, fEst - 4, fEst + 4) * (1 - 0.7 * tramo(f, fInt, fInt + 10)), 0.9 * tramo(f, fRep + 44, fRep + 52)),
              intestino: tramo(f, fInt - 4, fInt + 4) * (1 - 0.7 * tramo(f, fHig, fHig + 10)),
              higado: tramo(f, fHig - 4, fHig + 6),
            }}
          />
          {f >= fComes - 4 ? <Migaja p={enMapa(p1)} tam={lerp(58, 44, enHigado)} id="mg-1" o={tramo(f, fComes - 4, fComes)} /> : null}
          <Llamada punto={enMapa([440, 700])} etiqueta={[690, 950]} texto="Estómago" desde={fEst - 3} color="#FF9F6B" />
          <Llamada punto={enMapa([448, 965])} etiqueta={[690, 1250]} texto="Intestino" desde={fInt - 3} color="#FFB36B" />
          <Llamada punto={enMapa([150, 706])} etiqueta={[236, 1010]} texto="Hígado" desde={fHig - 3} color="#FF6B5B" />
          {/* columna derecha: durante la primera hora la curva no despega */}
          <CurvaEfecto x={706} y={424} ancho={330} alto={190} o={tramo(f, fHora - 14, fHora - 6)} fantasma lenta={0.03 + 0.13 * tramo(f, fHora - 4, fNada + 14, lin)} />
          <Dato texto="Primera hora ⏳" x={COL} y={764} desde={fHora} color={ORO} tamano={32} />
          <Dato texto="casi nada" x={COL} y={840} desde={fNada} color={M.celeste} tamano={32} />
          {/* el error: la segunda porción */}
          {f >= fRep + 12 ? <Migaja p={enMapa(p2)} id="mg-2" /> : f >= fRep ? (
            <Estela desde={[150, 660]} hasta={B} inicio={fRep} duracion={12} color={M.coral} tam={12} altura={60}>
              <Brownie tam={58} id="mg-2b" brillo={1} />
            </Estela>
          ) : null}
          <Dato texto="2.ª porción ⚠" x={162} y={566} desde={fRep - 2} color={M.coral} tamano={30} />
          <Estallido x={B[0]} y={B[1]} desde={fRep + 12} color={M.coral} radio={130} cantidad={14} />
        </Sacudida>
      </Panel>
      <Sfx archivo="ascensor" en={fComes} volumen={0.28} />
      <Sfx archivo="pop" en={fEst - 3} volumen={0.2} />
      <Sfx archivo="pop" en={fInt - 3} volumen={0.2} />
      <Sfx archivo="ding" en={fHig} volumen={0.18} />
      <Sfx archivo="duda" en={fNada} volumen={0.25} />
      <Sfx archivo="golpe" en={fRep + 12} volumen={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2: el laboratorio del hígado (THC → 11-hidroxi-THC) y la barrera del cerebro
// =====================================================================================
const CINTA_Y = 752;
const Higado: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fHig = useMomento("higado", 0.3);
  const fEnz = useMomento("enzimas", 0.42);
  const fTrans = useMomento("transforman", 0.5);
  const fNormal = useMomento("normal", 0.68);
  const fOnce = useMomento("once", 0.86);
  const T0 = fTrans + 4; // primera transformación
  const T2 = fOnce; // segunda (cuando se nombra la molécula nueva)
  const bump = (T: number) => tramo(f, T - 7, T - 1) * (1 - tramo(f, T + 5, T + 13));
  const cierre = Math.max(bump(T0), bump(T2));
  // posiciones sobre la cinta
  const x0 = f < T0 + 8 ? lerp(-140, 540, tramoK(f, fEnz - 14, T0 - 6, CURVA.entra)) : lerp(540, 930, tramo(f, T0 + 8, T0 + 30));
  const x1 = lerp(-140, 1240, tramo(f, T0 + 14, fNormal + 22, lin)); // una parte sigue igual
  const x2 = f < T2 + 8 ? lerp(-140, 540, tramoK(f, fNormal + 4, T2 - 6, CURVA.entra)) : lerp(540, 700, tramo(f, T2 + 8, T2 + 26));
  const flota = (i: number) => Math.sin(f / 7 + i * 2) * 5;
  const mol = (x: number, tipo: "thc" | "oh", i: number) => (
    <div style={{ position: "absolute", left: x, top: CINTA_Y + flota(i), translate: "-50% -50%" }}>
      <Mol tipo={tipo} tam={205} />
    </div>
  );
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[T0, T2]} fuerza={12}>
          <Rotulo texto="EL LABORATORIO DEL HÍGADO" x={540} y={236} aparece={3} color={M.coral} tamano={42} />
          <Aparecer desde={0} x={540} y={960} tipo="escala" duracion={14}>
            <div style={{ position: "relative", width: 1080, height: 1920 }}>
              <HigadoLab f={f} luz={tramo(f, fHig - 4, fHig + 6)} />
            </div>
          </Aparecer>
          {mol(x1, "thc", 1)}
          {mol(x0, f >= T0 ? "oh" : "thc", 0)}
          {f >= fNormal ? mol(x2, f >= T2 ? "oh" : "thc", 2) : null}
          <Aparecer desde={fEnz - 6} x={540} y={CINTA_Y} tipo="escala">
            <div style={{ position: "relative", width: 300, height: 420 }}>
              <Enzima x={150} y={210} cierre={cierre} activa={cierre} />
            </div>
          </Aparecer>
          <Estallido x={540} y={CINTA_Y} desde={T0} color={ORO} radio={230} cantidad={18} semilla="t0" />
          <Estallido x={540} y={CINTA_Y} desde={T2} color={ORO} radio={230} cantidad={18} semilla="t2" />
          <Dato texto="Enzimas (citocromo P450)" x={540} y={506} desde={fEnz - 2} color={M.violeta} tamano={32} />
          {/* antes → después */}
          <Aparecer desde={fNormal - 10} x={236} y={1212} tipo="sube">
            <FichaMol tipo="thc" nombre="Δ9-THC" nota="el THC normal" ancho={330} />
          </Aparecer>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <Trazo d="M 424 1212 L 540 1212 M 514 1186 L 544 1212 L 514 1238" desde={T2 - 10} duracion={10} color={ORO} grosor={9} />
          </svg>
          <Aparecer desde={T2 + 2} x={808} y={1212} tipo="pop" estallido={ORO}>
            <FichaMol tipo="oh" nombre="11-hidroxi-THC" nota="más potente ⚡" ancho={420} />
          </Aparecer>
        </Sacudida>
        <Destello en={T0} color="255,197,61" fuerza={0.3} />
        <Destello en={T2} color="255,197,61" fuerza={0.4} />
      </Panel>
      <Sfx archivo="motor" en={2} volumen={0.1} duracion={70} />
      <Sfx archivo="pop" en={fEnz - 6} volumen={0.2} />
      <Sfx archivo="chispa" en={T0} volumen={0.35} />
      <Sfx archivo="chispa" en={T2} volumen={0.35} />
      <Sfx archivo="ding" en={T2 + 4} volumen={0.2} />
    </AbsoluteFill>
  );
};

const MURO_Y = 700;
const CARRIL = 900;
const DESTINOS: P2[] = [[420, 470], [540, 410], [660, 470]];
const Barrera: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAtr = useMomento("atraviesa", 0.12);
  const fBar = useMomento("barrera", 0.2);
  const fFac = useMomento("facilidad", 0.42);
  const fEfe = useMomento("efecto", 0.55);
  const fInt = useMomento("intenso", 0.66);
  const fHoras = useMomento("horas", 0.95);
  const actividad = 0.12 + 0.88 * tramo(f, fAtr + 22, fInt + 10);
  // 11-hidroxi-THC: llega por la sangre, cruza la compuerta y entra al cerebro (en fila rápida)
  const dorada = (i: number) => {
    const ini = fAtr - 12 + i * 12;
    if (f < ini) return null;
    const tau = (f - ini) % 72;
    if (tau > 40) return null;
    const cx = COMPUERTAS[i % 3];
    const d = DESTINOS[i % 3];
    let p: P2;
    if (tau < 16) p = [lerp(cx - 330, cx, CURVA.entra(tau / 16)), CARRIL + Math.sin(tau / 3 + i) * 8];
    else if (tau < 28) p = [cx, lerp(CARRIL, 620, ease((tau - 16) / 12))];
    else p = mezP([cx, 620], d, ease((tau - 28) / 12));
    return (
      <div key={`o${i}`} style={{ position: "absolute", left: p[0], top: p[1], translate: "-50% -50%", opacity: Math.min(1, tau / 4) * (1 - tramo(tau, 34, 40)), scale: String(1 - 0.35 * tramo(tau, 28, 40)) }}>
        <Mol tipo="oh" tam={112} rot={tau < 16 ? 0 : -90 * tramo(tau, 16, 20)} />
      </div>
    );
  };
  // THC normal: va por la sangre y rebota contra la pared
  const normal = (i: number) => {
    const x = ((i * 430 + f * 2.6) % 1320) - 120;
    const rebote = Math.abs(Math.sin(f / 9 + i * 1.7));
    return (
      <div key={`n${i}`} style={{ position: "absolute", left: x, top: 968 - rebote * 46, translate: "-50% -50%", opacity: 0.9 }}>
        <Mol tipo="thc" tam={84} brillo={0.4} rot={Math.sin(f / 14 + i) * 10} />
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fInt]} fuerza={12}>
          <Rotulo texto="LA BARRERA DEL CEREBRO" x={540} y={236} aparece={3} color={M.violeta} tamano={42} />
          <div style={{ position: "absolute", left: 231, top: 205, filter: `brightness(${0.85 + 0.25 * actividad})` }}>
            <CerebroDetallado ancho={600} actividad={actividad} id="cb" />
          </div>
          <Ondas x={540} y={445} desde={fInt} color="255,197,61" radio={300} periodo={24} />
          <MuroBarrera y={MURO_Y} f={f} abre={tramo(f, fAtr - 8, fAtr + 2)} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <g fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={28} fill="#C9BEFF" opacity={tramo(f, fBar - 4, fBar + 4)}>
              <text x={40} y={MURO_Y - 48}>barrera</text>
              <text x={40} y={MURO_Y - 14}>hematoencefálica</text>
            </g>
          </svg>
          {[0, 1, 2].map(normal)}
          {[0, 1, 2, 3, 4, 5].map(dorada)}
          <Estallido x={540} y={445} desde={fInt} color={ORO} radio={280} cantidad={20} />
          <Dato texto="Cruza la barrera ✓" x={262} y={1058} desde={fFac} color={ORO} tamano={32} />
          <Dato texto="Más intenso ⚡" x={806} y={1058} desde={fInt} color={M.coral} tamano={32} />
          {/* cuánto dura: comido vs. inhalado */}
          <CurvaEfecto x={150} y={1152} ancho={780} alto={168} o={tramo(f, fEfe - 12, fEfe - 4)} fantasma lenta={tramo(f, fEfe - 4, fHoras + 14, lin)} titulo="Efecto en el tiempo" />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: tramo(f, fEfe - 6, fEfe + 2) }}>
            <text x={232} y={1218} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={22} fill={M.celeste}>inhalado</text>
          </svg>
          <Dato texto="Comido: máximo a las 2–4 h" x={756} y={1136} desde={fHoras - 8} color={ORO} tamano={26} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={fAtr - 8} volumen={0.18} />
      <Sfx archivo="pop" en={fFac} volumen={0.22} />
      <Sfx archivo="pulso" en={fInt} volumen={0.28} />
      <Sfx archivo="pop" en={fHoras - 8} volumen={0.2} />
    </AbsoluteFill>
  );
};

// ---------- Regreso: la consecuencia del segundo pedazo ----------
const Consecuencia: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fSube = useMomento("sube", 0.2);
  const fPrimer = useMomento("primer", 0.26);
  const fSeg = useMomento("segundo", 0.44);
  const fAmigo = useMomento("amigo", 0.74);
  const panico = tramo(f, fSube, fSube + 10);
  let mira = mezP([13, 2], [0, 14], tramo(f, fSube - 2, fSube + 6));
  mira = mezP(mira, [10, -12], tramo(f, fSeg + 4, fSeg + 12));
  mira = mezP(mira, [0, 5], tramo(f, fAmigo - 8, fAmigo));
  const zoom = lerp(1.9, 1, tramoK(f, 0, 14, CURVA.entra));
  const xCamion = lerp(1120, 640, tramoK(f, fSeg, fSeg + 26, CURVA.entra)) - Math.max(0, f - fSeg - 26) * 0.9;
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fSube + 2, fSeg + 12]} fuerza={9}>
        <Zoom origen={[440, 1000]} escala={zoom}>
          <MundoLiving t={200 + f} come={1} viaje={1} panico={panico} horas={15.25} mira={mira} />
        </Zoom>
      </Sacudida>
      <Ondas x={PANZA[0]} y={PANZA[1]} desde={fPrimer} color="182,242,62" radio={130} periodo={22} />
      <Llamada punto={PANZA} etiqueta={[560, 972]} texto="Pedido #1: ACTIVO ✓" desde={fPrimer} color={M.lima} tamano={32} />
      {/* seguimiento del segundo pedido */}
      <Aparecer desde={fSeg - 8} x={540} y={384} tipo="baja">
        <div style={{ width: 980, height: 124, borderRadius: 30, background: "rgba(10,18,32,0.9)", border: `4px solid ${ORO}`, boxShadow: `0 10px 30px rgba(0,0,0,0.45), 0 0 26px ${ORO}44`, position: "relative" }}>
          <div style={{ position: "absolute", left: 150, right: 30, top: 98, height: 0, borderTop: "5px dashed rgba(244,247,251,0.45)" }} />
          <div style={{ position: "absolute", left: 30, top: 30, width: 96, height: 64, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={64} height={64} viewBox="-32 -32 64 64">
              <path d="M 0 28 C -22 4 -22 -26 0 -26 C 22 -26 22 4 0 28 Z" fill={M.coral} stroke="#FFD0CF" strokeWidth={3} />
              <circle cy={-6} r={8} fill="#0A1220" />
            </svg>
          </div>
          <div style={{ position: "absolute", left: 122, top: 16, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color: "#AFC0D8", whiteSpace: "nowrap" }}>destino: Matute</div>
        </div>
      </Aparecer>
      {f >= fSeg ? (
        <div style={{ position: "absolute", left: xCamion, top: 318 }}>
          <Camion tam={196} f={f} />
        </div>
      ) : null}
      <Dato texto="Pedido #2: en camino ⚠" x={700} y={498} desde={fSeg + 10} color={ORO} tamano={34} />
      <Estallido x={700} y={498} desde={fSeg + 14} color={ORO} radio={170} />
      <Dato texto="Mandáselo a ese amigo" x={540} y={236} desde={fAmigo - 4} color={M.lima} tamano={40} />
      <Sfx archivo="whoosh" en={0} volumen={0.2} />
      <Sfx archivo="notificacion" en={fPrimer} volumen={0.25} />
      <Sfx archivo="motor" en={fSeg} volumen={0.16} duracion={40} />
      <Sfx archivo="bocina" en={fSeg + 10} volumen={0.3} />
      <Sfx archivo="pop" en={fAmigo - 4} volumen={0.22} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />;

export const ESCENAS_BROWNIE: Record<string, React.FC<PropsEscena>> = {
  "brownie/gancho": Gancho,
  "brownie/pulmon": Pulmon,
  "brownie/digestiva": Digestiva,
  "brownie/higado": Higado,
  "brownie/barrera": Barrera,
  "brownie/consecuencia": Consecuencia,
  "brownie/redes": Redes,
};
