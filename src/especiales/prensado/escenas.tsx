// «Prensado vs. flor: ¿por qué son tan distintos si salen de la misma planta?» (Plato Lógico).
// Estructura: Matute compara un bloque prensado y una flor con lupa (gancho) → la balanza del mercado ilegal →
// la prensa hidráulica → pausa: adentro del bloque (humedad, calor, moho, gas) → tricomas que revientan →
// oxidación THC → CBN → la flor: secado limpio y tricomas intactos → advertencia en el cerebro → cierre.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { Mano, brazoNatural, mezclarBrazo, posMano } from "../ojos-rojos/personajes";
import { RedesBase } from "../cafe/escenas";
import { AvisoInformativo } from "../ketamina/escenas";
import { M, MarcoPausa } from "../matute/arte";
import { MatuteDePie, Panel, REPOSO_D, REPOSO_I, type Gesto } from "../matute/ep2";
import { Camion, ORO, RelojPared } from "../brownie/arte";
import { Balcon } from "../cerveza2/arte";
import {
  Aroma, BalanzaPlatos, Placa, Pildora, CamaraViva, Capa, CampoTricomas, ColoniaMoho, CURVA, Destello, Estallido, Estrellas, FlorCannabis,
  GloboHabla, HazDeLuz, HojaCannabis, HojaCannabisSuelta, Icono, Lupa, MoleculaBolas, Ondas, PlantaCannabis, Polvo, PrensaHidraulica,
  PrimerPlano, Resplandor, Sacudida, Sello, Tachado, Termometro, TextoPorPalabras, Trazo, Tricoma, VentanaSol, VistaMicroscopio, ViasRespiratorias,
  arco, estiloEntrada, lerp, placaPrensa, tramoK,
} from "../kit";
import { ANILLO_A, BloquePrensadoG, CENTRO_THC, EstanteSecado, H_QUE_SE_VAN, Semilla, THC_ATOMOS, THC_ENLACES, TalloTrozo, enlacesOxidacion, type P2 } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
const ease = Easing.inOut(Easing.cubic);
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const MARRON = "#C98A4A";
const VERDE = "#7BE07A";
const AMARILLO = "#FFD43B";

// Persona de pie (ancho 560): unidades del lienzo ↔ pantalla.
const K = 560 / 600;
const enP = (x: number, top: number, u: P2): P2 => [x + u[0] * K, top + (u[1] + 40) * K];
const aU = (m: { x: number; top: number }, p: P2): P2 => [(p[0] - m.x) / K, (p[1] - m.top) / K - 40];

// Lupa que aumenta lo que hay debajo: `contenido` se dibuja en coordenadas de pantalla y se amplía alrededor del lente.
const RL = 96;
const dirMango = (a: number): P2 => [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
// `vidrio` 0..1: 1 = muestra el aumento; 0 = vidrio transparente (p. ej. mientras pasa de una mano a la otra).
const LupaQueAumenta: React.FC<{ centro: P2; angulo: number; aumento?: number; contenido: React.ReactNode; fondo?: string; vidrio?: number }> = ({ centro, angulo, aumento = 2.3, contenido, fondo = "46,30,18", vidrio = 1 }) => (
  <Lupa x={centro[0]} y={centro[1]} radio={RL} angulo={angulo} fondo={`rgba(${fondo},${(0.92 * vidrio + 0.08).toFixed(3)})`}>
    <div style={{ position: "absolute", left: -(centro[0] - RL), top: -(centro[1] - RL), width: 1080, height: 1920, transformOrigin: `${centro[0]}px ${centro[1]}px`, scale: String(aumento), opacity: vidrio }}>{contenido}</div>
  </Lupa>
);

// =====================================================================================
// Mundo del gancho: mesada de análisis con pantalla dividida (prensado a la izquierda, flor a la derecha)
// =====================================================================================
const MAT = { x: 540, top: 560 };
const MESA_Y = 1196;
const BRICK: P2 = [292, MESA_Y + 2];
const FLOR: P2 = [796, MESA_Y - 128];
const LENTE_B: P2 = [300, 1088];
const LENTE_F: P2 = [796, 1040];
const agarre = (c: P2, a: number): P2 => [c[0] + dirMango(a)[0] * RL * 1.65, c[1] + dirMango(a)[1] * RL * 1.65];
const ANG_B = 130;
const AG_B = brazoNatural(-1, aU(MAT, agarre(LENTE_B, ANG_B)));
const AG_F = brazoNatural(1, aU(MAT, agarre(LENTE_F, -34)));
const PASE_I = brazoNatural(-1, [-44, 560]);
const PASE_D = brazoNatural(1, [44, 560]);

const ParedDividida: React.FC<{ t: number }> = ({ t }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(90deg, #3A2414 0%, #2A1A0E 46%, #10281F 54%, #1A4433 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.45) 100%)" }} />
    <div style={{ position: "absolute", left: 536, top: 0, width: 8, height: 1920, background: "linear-gradient(180deg, rgba(255,255,255,0.25), rgba(255,255,255,0.04))", filter: "blur(2px)" }} />
    <Resplandor x={250} y={330} radio={520} color="255,150,70" fuerza={0.22} />
    <Resplandor x={830} y={330} radio={520} color="120,255,180" fuerza={0.2} />
    {/* lámparas colgantes */}
    {[[250, "#FFB070"], [830, "#C8FFE0"]].map(([x, c]) => (
      <div key={String(x)} style={{ position: "absolute", left: Number(x) - 70, top: 0 }}>
        <div style={{ position: "absolute", left: 68, top: 0, width: 4, height: 150, background: "#0A0E16" }} />
        <div style={{ position: "absolute", left: 0, top: 148, width: 140, height: 56, borderRadius: "70px 70px 10px 10px", background: "#1B2333", boxShadow: `0 30px 60px ${c}55` }} />
        <div style={{ position: "absolute", left: 40, top: 196, width: 60, height: 16, borderRadius: 8, background: String(c), boxShadow: `0 0 30px ${c}` }} />
      </div>
    ))}
    <Polvo zona={[0, 200, 1080, 1000]} cantidad={18} semilla={`pd${Math.floor(t / 9999)}`} />
  </>
);

const Mesada: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <linearGradient id="mz-tapa" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E6ECF4" />
        <stop offset="100%" stopColor="#9AA6BA" />
      </linearGradient>
      <linearGradient id="mz-frente" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2A3448" />
        <stop offset="100%" stopColor="#141B28" />
      </linearGradient>
    </defs>
    <rect x={40} y={MESA_Y + 14} width={1000} height={1920 - MESA_Y} fill="url(#mz-frente)" />
    {[300, 540, 780].map((x) => (
      <g key={x}>
        <rect x={x - 110} y={MESA_Y + 60} width={220} height={300} rx={10} fill="none" stroke="#3A4560" strokeWidth={4} />
        <rect x={x - 40} y={MESA_Y + 84} width={80} height={12} rx={6} fill="#6E7C93" />
      </g>
    ))}
    <rect x={20} y={MESA_Y - 14} width={1040} height={30} rx={10} fill="url(#mz-tapa)" stroke="#5A6578" strokeWidth={3} />
    <rect x={40} y={MESA_Y - 10} width={1000} height={5} rx={3} fill="#FFFFFF" opacity={0.6} />
  </svg>
);

// Objetos sobre la mesada (también se dibujan dentro de la lupa, ampliados).
type EstadoObjetos = { moho?: number; t?: number; dentro?: number };
const ObjetosMesa: React.FC<EstadoObjetos> = ({ moho = 0, t = 0 }) => (
  <>
    <Icono x={BRICK[0]} y={BRICK[1]}>
      <BloquePrensadoG ancho={250} alto={130} prof={60} moho={moho} t={t} id="g-bp" />
    </Icono>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <ellipse cx={FLOR[0]} cy={MESA_Y - 6} rx={70} ry={13} fill="#1B2333" />
      <ellipse cx={FLOR[0]} cy={MESA_Y - 10} rx={62} ry={9} fill="#4A556B" />
      <rect x={FLOR[0] - 7} y={MESA_Y - 38} width={14} height={30} rx={4} fill="#6E7C93" />
    </svg>
    <FlorCannabis x={FLOR[0]} y={FLOR[1]} tam={230} brillo={0.9} />
  </>
);

// --------- gancho ---------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPlaneta = useMomento("planeta", 0.2);
  const fPrensado = useMomento("prensado", 0.3);
  const fFlor = useMomento("flor", 0.38);
  const fMisma = useMomento("misma", 0.5);
  const fPlanta = useMomento("planta", 0.56);
  const fDif = useMomento("diferencia", 0.62);
  const fAdentro = useMomento("adentro", 0.78);
  const fPudrio = useMomento("pudrio", 0.88);
  const fCamino = useMomento("camino", 0.95);
  // lupa: mano izquierda sobre el prensado → pase de mano → mano derecha sobre la flor
  const p1 = tramo(f, fFlor - 10, fFlor + 2);
  const p2 = tramo(f, fFlor + 4, fFlor + 16);
  const conDerecha = f >= fFlor + 3;
  const bI = conDerecha ? mezclarBrazo(PASE_I, REPOSO_I, p2) : mezclarBrazo(AG_B, PASE_I, p1);
  const bD = conDerecha ? mezclarBrazo(PASE_D, AG_F, p2) : mezclarBrazo(REPOSO_D, PASE_D, p1);
  const mano = conDerecha ? enP(MAT.x, MAT.top, posMano(1, bD)) : enP(MAT.x, MAT.top, posMano(-1, bI));
  const ang = conDerecha ? lerp(-6, -34, p2) : lerp(ANG_B, 6, p1);
  const lente: P2 = [mano[0] - dirMango(ang)[0] * RL * 1.65, mano[1] - dirMango(ang)[1] * RL * 1.65];
  const rotMano = 90 - ang;
  // mirada y gesto
  let mira: P2 = [0, 4];
  mira = mezP(mira, [-10, 8], tramo(f, 8, 14) * (1 - tramo(f, 22, 28)));
  mira = mezP(mira, [10, 8], tramo(f, 22, 28) * (1 - tramo(f, 36, 42)));
  mira = mezP(mira, [-12, 15], tramo(f, fPrensado - 6, fPrensado + 2));
  mira = mezP(mira, [12, 15], tramo(f, fFlor + 2, fFlor + 10));
  mira = mezP(mira, [0, 2], tramo(f, fMisma - 4, fMisma + 4));
  mira = mezP(mira, [-12, 14], tramo(f, fAdentro - 6, fAdentro + 2));
  const sorpresa = tramoK(f, fMisma - 4, fMisma + 6, CURVA.rebote) * (1 - tramo(f, fDif, fDif + 10));
  const asco = tramo(f, fPudrio, fPudrio + 8);
  const g: Gesto = {
    mira,
    sorpresa,
    ceno: 0.3 * (1 - tramo(f, 30, 50)) + 0.6 * asco,
    parpado: 1 - 0.25 * asco,
    boca: { apertura: 0.06 + 0.3 * sorpresa + 0.08 * asco, curva: lerp(4 - 4 * sorpresa, -12, asco), ancho: 32 },
  };
  const moho = tramo(f, fPudrio, fPudrio + 30);
  const zoomFin = lerp(1, 1.9, tramoK(f, fCamino + 4, fCamino + 30, CURVA.entra));
  // trozos que «metieron adentro» del bloque
  const metidos: [number, React.ReactNode][] = [
    [0, <HojaCannabis key="h" largo={70} id="g-hm" />],
    [5, <TalloTrozo key="t" largo={90} grosor={12} rot={-20} />],
    [10, <Semilla key="s" tam={26} />],
  ];
  const tope: P2 = [BRICK[0] + 28, BRICK[1] - 150];
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <CamaraViva duracion={320} empuje={0.03} deriva={4} zoom={zoomFin} origen={[BRICK[0] + 20, BRICK[1] - 90]}>
        <Capa profundidad={0.25}>
          <ParedDividida t={f} />
        </Capa>
        <Capa profundidad={0.75}>
          {/* la planta madre: aparece en «misma planta» */}
          <Icono x={540} y={600} tam={0.5 * tramoK(f, fPlanta - 6, fPlanta + 8, CURVA.rebote)} o={tramo(f, fPlanta - 6, fPlanta)}>
            <PlantaCannabis etapa={1} t={f} maceta={false} id="g-pl" />
          </Icono>
        </Capa>
        <Capa profundidad={1}>
          <MatuteDePie x={MAT.x} top={MAT.top} t={0} g={g} brazoI={bI} brazoD={bD} extra={{ ojosRojos: 0.15 }} />
          <Mesada />
          <ObjetosMesa moho={moho} t={f} />
          {metidos.map(([d, nodo], i) => {
            const u = tramo(f, fAdentro + d, fAdentro + d + 16, Easing.in(Easing.quad));
            if (f < fAdentro + d || u >= 1) return null;
            const p = arco([tope[0] - 200 + i * 90, tope[1] - 220], tope, u, 80);
            return (
              <Icono key={i} x={p[0]} y={p[1]} tam={1 - 0.5 * u} rot={u * 160}>
                {nodo}
              </Icono>
            );
          })}
          <Aroma de={[BRICK[0] + 20, BRICK[1] - 150]} a={[BRICK[0] - 10, BRICK[1] - 420]} inicio={fPudrio + 4} duracion={9999} color="150,170,90" cantidad={4} grosor={11} curva={50} />
          <LupaQueAumenta centro={lente} angulo={ang} contenido={<ObjetosMesa moho={moho} t={f} />} fondo={conDerecha ? "22,58,44" : "46,30,18"} vidrio={1 - tramo(f, fFlor - 12, fFlor - 4) * (1 - tramo(f, fFlor + 10, fFlor + 18))} />
          <div style={{ position: "absolute", left: mano[0], top: mano[1], translate: "-50% -50%" }}>
            <Mano lado={conDerecha ? 1 : -1} tam={54} rot={rotMano > 90 ? rotMano - 180 : rotMano} />
          </div>
        </Capa>
        <PrimerPlano>
          <HojaCannabisSuelta x={70} y={1790} tam={300} rot={30} />
          <HojaCannabisSuelta x={1010} y={1800} tam={260} rot={-40} />
        </PrimerPlano>
      </CamaraViva>
      {/* arcos «misma planta» */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 1 - tramo(f, fDif, fDif + 10) }}>
        <Trazo d="M 470 470 C 300 480 210 620 250 900" desde={fPlanta + 4} duracion={12} color={MARRON} grosor={7} punteado />
        <Trazo d="M 610 470 C 780 480 880 620 840 880" desde={fPlanta + 4} duracion={12} color={VERDE} grosor={7} punteado />
      </svg>
      <Placa titulo="PRENSADO" sub="Oscuro y compacto" x={270} y={1330} desde={Math.max(4, fPrensado - 4)} color={MARRON} />
      <Placa titulo="FLOR" sub="Verde y aireada" x={810} y={1330} desde={fFlor + 2} color={VERDE} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 196, display: "flex", justifyContent: "center", opacity: tramo(f, fMisma - 4, fMisma + 2) * (1 - tramo(f, fCamino + 10, fCamino + 18)) }}>
        <div style={{ padding: "8px 34px 14px", borderRadius: 30, background: "rgba(10,18,32,0.88)", border: `5px solid ${M.lima}` }}>
          <TextoPorPalabras texto="¿MISMA *PLANTA?*" desde={fMisma - 2} tamano={78} fuente={FUENTE_TEXTO} />
        </div>
      </div>
      <Pildora texto="¿Qué le metieron?" x={270} y={560} desde={fAdentro - 2} hasta={fPudrio - 2} color={ORO} tamano={36} />
      <Pildora texto="Se pudrió en el camino" x={300} y={560} desde={fPudrio} color={M.coral} tamano={36} />
      <Estallido x={540} y={240} desde={fMisma} color={M.lima} radio={260} />
      <Sfx archivo="extraneza" en={2} volumen={0.18} />
      <Sfx archivo="whoosh" en={fPlaneta} volumen={0.12} />
      <Sfx archivo="pop" en={fPrensado - 4} volumen={0.2} />
      <Sfx archivo="roce" en={fFlor - 8} volumen={0.22} />
      <Sfx archivo="pop" en={fFlor + 2} volumen={0.2} />
      <Sfx archivo="ding" en={fMisma} volumen={0.2} />
      <Sfx archivo="rayo" en={fPlanta + 2} volumen={0.12} />
      <Sfx archivo="golpeblando" en={fAdentro + 14} volumen={0.25} />
      <Sfx archivo="duda" en={fPudrio} volumen={0.22} />
      <Sfx archivo="whoosh" en={fCamino + 4} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 2. La balanza del mercado ilegal: la prioridad es el volumen
// =====================================================================================
const BAL = { x: 540, y: 760, ancho: 740, altoPie: 540 };
const platosBalanza = (incl: number): [P2, P2] => {
  const th = (lim(incl, -1, 1) * 17 * Math.PI) / 180;
  const L = BAL.ancho / 2;
  return [
    [BAL.x - Math.cos(th) * L, BAL.y - Math.sin(th) * L + 210],
    [BAL.x + Math.cos(th) * L, BAL.y + Math.sin(th) * L + 210],
  ];
};
const PilaFondo: React.FC<{ x: number; y: number; n: number; semilla: string }> = ({ x, y, n, semilla }) => (
  <Icono x={x} y={y}>
    {Array.from({ length: n }, (_, i) => {
      const fila = Math.floor(i / 3);
      const col = i % 3;
      return (
        <g key={i} transform={`translate(${(col - 1) * 190 + (fila % 2) * 60} ${-fila * 96})`}>
          <BloquePrensadoG ancho={180} alto={92} prof={40} grietas={0.6} semilla={`${semilla}${i}`} id={`${semilla}${i}`} />
        </g>
      );
    })}
  </Icono>
);

const Volumen: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fIlegal = useMomento("ilegal", 0.15);
  const fCalidad = useMomento("calidad", 0.66);
  const fSino = useMomento("sino", 0.8);
  const fVolumen = useMomento("volumen", 0.9);
  const caen = Math.max(fSino, fVolumen - 10);
  const golpe = caen + 12;
  const incl = lerp(lerp(0, -0.3, tramoK(f, fCalidad - 2, fCalidad + 12, CURVA.rebote)), 1, tramoK(f, golpe - 2, golpe + 14, CURVA.rebote));
  const [pI, pD] = platosBalanza(incl);
  const ladrillos = (
    <svg width={300} height={290} viewBox="-150 -290 300 290" style={{ overflow: "visible", display: "block" }}>
      {[0, 1, 2].map((i) => {
        const u = tramo(f, caen + i * 3, caen + 10 + i * 3, Easing.in(Easing.quad));
        if (f < caen + i * 3) return null;
        return (
          <g key={i} transform={`translate(${(i % 2 ? 14 : -10) - 20} ${-i * 86 - (1 - u) * 900})`}>
            <BloquePrensadoG ancho={210} alto={84} prof={44} semilla={`vb${i}`} id={`vb${i}`} />
          </g>
        );
      })}
    </svg>
  );
  const flor = (
    <div style={{ position: "relative", width: 200, height: 206, opacity: tramo(f, fCalidad - 6, fCalidad), translate: `0 ${(1 - tramoK(f, fCalidad - 6, fCalidad + 4, CURVA.rebote)) * -120}px` }}>
      <FlorCannabis x={100} y={104} tam={200} brillo={0.9} />
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#0B0F16" }}>
      <CamaraViva duracion={170} empuje={0.05} deriva={4} origen={[540, 900]}>
        <Capa profundidad={0.2}>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #1A2230 0%, #0E131C 70%, #0A0D14 100%)" }} />
          {/* portón de depósito */}
          <div style={{ position: "absolute", left: 150, top: 300, width: 780, height: 1000, background: "repeating-linear-gradient(180deg, #232C3B 0px, #232C3B 34px, #1A2130 34px, #1A2130 40px)", borderRadius: 8, opacity: 0.8 }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "#141A24" }} />
        </Capa>
        <Capa profundidad={0.45} desenfoque={3} oscurecer={0.35}>
          <PilaFondo x={150} y={1300} n={9} semilla="pfa" />
          <PilaFondo x={930} y={1300} n={8} semilla="pfb" />
        </Capa>
        <Capa profundidad={1}>
          <HazDeLuz desde={[[470, 0], [610, 0]]} hasta={[[160, 1320], [920, 1320]]} color="255,230,170" fuerza={0.12} />
          <Sacudida golpes={[golpe]} fuerza={16}>
            <BalanzaPlatos x={BAL.x} y={BAL.y} ancho={BAL.ancho} altoPie={BAL.altoPie} inclinacion={incl} izquierda={flor} derecha={ladrillos} />
          </Sacudida>
        </Capa>
      </CamaraViva>
      <Estallido x={pD[0]} y={pD[1] - 60} desde={golpe} color={MARRON} radio={240} cantidad={18} />
      <Rotulo texto="MERCADO ILEGAL" x={540} y={250} aparece={Math.max(3, fIlegal - 4)} color={M.coral} tamano={52} />
      <Pildora texto="Prioridad: volumen y peso" x={540} y={372} desde={fVolumen} color={ORO} tamano={44} />
      <Pildora texto="Calidad" x={pI[0]} y={pI[1] + 100} desde={fCalidad} color={M.lima} tamano={38}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}>
          <Tachado desde={fSino} ancho={210} alto={70} grosor={10} />
        </div>
      </Pildora>
      <Pildora texto="Volumen" x={pD[0]} y={pD[1] + 100} desde={golpe} color={M.coral} tamano={38} />
      <Sfx archivo="ciudad" en={0} volumen={0.08} duracion={140} />
      <Sfx archivo="golpegrave" en={Math.max(3, fIlegal - 4)} volumen={0.2} />
      <Sfx archivo="pop" en={fCalidad} volumen={0.2} />
      <Sfx archivo="roce" en={fSino + 2} volumen={0.25} />
      <Sfx archivo="whoosh" en={caen} volumen={0.18} />
      <Sfx archivo="golpe" en={golpe} volumen={0.32} />
      <Sfx archivo="metal" en={golpe + 2} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 3. La prensa: planta entera (hojas, tallos, semillas), húmeda, aplastada en un bloque
// =====================================================================================
const PR = { x: 560, y: 1240, ancho: 600, alto: 860, altoMolde: 230 };
const FONDO = PR.y - 26;
const ALTO_MONTON = 250;
const ALTO_BLOQUE = 84;
const PISO = 1304;
const PLANTA0: P2 = [175, PISO];
type Trozo = { tipo: "hoja" | "tallo" | "semilla"; x: number; h: number; rot: number; tam: number; grupo: number };
// grupo 0 = la planta que cae entera; 1 = hojas; 2 = tallos; 3 = semillas
const TROZOS: Trozo[] = (() => {
  const r = (s: string) => {
    let h = 0;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003;
    return (h % 1000) / 1000;
  };
  const lista: Trozo[] = [];
  const agregar = (n: number, grupo: number, tipos: Trozo["tipo"][]) => {
    for (let i = 0; i < n; i++) {
      const tipo = tipos[i % tipos.length];
      lista.push({ tipo, x: (r(`x${grupo}-${i}`) * 2 - 1) * 150, h: 0.12 + 0.82 * r(`h${grupo}-${i}`), rot: r(`r${grupo}-${i}`) * 360, tam: 0.75 + 0.5 * r(`t${grupo}-${i}`), grupo });
    }
  };
  agregar(34, 0, ["hoja", "hoja", "tallo", "hoja", "semilla", "hoja"]);
  agregar(6, 1, ["hoja"]);
  agregar(5, 2, ["tallo"]);
  agregar(8, 3, ["semilla"]);
  return lista;
})();
const DibujoTrozo: React.FC<{ z: Trozo; i: number; seco?: number }> = ({ z, i, seco = 0 }) =>
  z.tipo === "hoja" ? <HojaCannabis largo={78 * z.tam} id={`pz${i}`} peciolo={0.3} /> : z.tipo === "tallo" ? <TalloTrozo largo={110 * z.tam} grosor={15 * z.tam} seco={seco} /> : <Semilla tam={24 * z.tam} />;
const posTrozo = (z: Trozo, s: number): P2 => {
  const perfil = ALTO_MONTON * (1 - Math.pow(z.x / 210, 2));
  return [PR.x + z.x, FONDO - 16 - z.h * perfil * s];
};

const FondoTaller: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2A2119 0%, #1C1610 60%, #120E0A 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 4px, transparent 4px, transparent 120px)", opacity: 0.7 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: PISO, bottom: 0, background: "linear-gradient(180deg, #2E2A26 0%, #1A1714 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: PISO - 4, height: 8, background: "rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: 532, top: 0, width: 4, height: 120, background: "#0A0806" }} />
    <div style={{ position: "absolute", left: 510, top: 116, width: 48, height: 48, borderRadius: 24, background: "#FFE2A8", boxShadow: "0 0 60px 20px rgba(255,210,140,0.5)" }} />
    <HazDeLuz desde={[[500, 140], [568, 140]]} hasta={[[120, PISO], [1000, PISO]]} color="255,214,150" fuerza={0.1} />
  </>
);
const CamionCargado: React.FC<{ x: number; t: number; o?: number }> = ({ x, t, o = 1 }) => {
  const tam = 300;
  const alto = tam * 0.56;
  const k = tam / 230;
  return (
    <div style={{ position: "absolute", left: x - tam / 2, top: PISO - alto, opacity: o }}>
      <svg width={tam} height={alto + 120} viewBox={`0 -120 ${tam} ${alto + 120}`} style={{ position: "absolute", left: 0, top: -120, overflow: "visible" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${(75 + (i % 3) * 52) * k} ${(4 - Math.floor(i / 3) * 40) * k})`}>
            <BloquePrensadoG ancho={58 * k} alto={34 * k} prof={14} grietas={0.4} semilla={`cc${i}`} id={`cc${i}`} />
          </g>
        ))}
      </svg>
      <Camion tam={tam} f={t} texto="" />
    </div>
  );
};

const Prensa: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCosecha = useMomento("cosecha", 0.03);
  const fEntera = useMomento("entera", 0.12);
  const fHojas = useMomento("hojas", 0.2);
  const fTallos = useMomento("tallos", 0.27);
  const fSemillas = useMomento("semillas", 0.35);
  const fSecar = useMomento("secar", 0.45);
  const fAplasta = useMomento("aplasta", 0.55);
  const fHidr = useMomento("hidraulica", 0.66);
  const fLugar = useMomento("lugar", 0.82);
  const fViaje = useMomento("viaje", 0.95);
  const fSlam = fHidr + 4;
  const llegaPlanta = fEntera + 14;
  // la planta: se arranca, vuela al molde y se deshace en el montón
  const arranca = tramoK(f, fCosecha, fCosecha + 10, CURVA.rebote);
  const vuela = tramo(f, fEntera - 2, llegaPlanta, ease);
  const pPlanta = arco([PLANTA0[0], PLANTA0[1] - 30 * arranca], [PR.x - 30, FONDO - 60], vuela, 260);
  const oPlanta = 1 - tramo(f, llegaPlanta - 2, llegaPlanta + 4);
  // la placa baja (acelera), aplasta y vuelve a subir
  const bajada = tramo(f, fAplasta, fSlam, Easing.in(Easing.quad)) * (1 - tramo(f, fLugar - 4, fLugar + 12));
  const maxBajada = tramo(f, fAplasta, fSlam, Easing.in(Easing.quad));
  const placaMax = placaPrensa(PR.y, PR.alto, maxBajada, FONDO - ALTO_BLOQUE);
  const s = lim((FONDO - placaMax) / ALTO_MONTON, ALTO_BLOQUE / ALTO_MONTON, 1);
  const bloque = tramo(f, fSlam + 4, fSlam + 14);
  const humedad = tramo(f, fSecar, fSecar + 20);
  const llegada = [llegaPlanta, fHojas, fTallos, fSemillas];
  const origenGrupo: P2[] = [[0, 0], [380, 405], [400, 490], [380, 575]];
  const camion = tramoK(f, fViaje - 6, fViaje + 14, CURVA.suave);
  const contenido = (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - bloque }}>
        {TROZOS.map((z, i) => {
          const desde = llegada[z.grupo] + (z.grupo === 0 ? -4 : (i % 6) * 2);
          if (f < desde) return null;
          const fin = posTrozo(z, s);
          const u = z.grupo === 0 ? 1 : tramo(f, desde, desde + 14, Easing.in(Easing.quad));
          const p = z.grupo === 0 ? fin : arco(origenGrupo[z.grupo], fin, u, 160);
          const o = z.grupo === 0 ? tramo(f, desde, desde + 6) : 1;
          return (
            <g key={i} transform={`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(z.rot + (1 - u) * 200).toFixed(1)}) scale(${(1 + 0.25 * (1 - s)).toFixed(3)} ${(0.55 + 0.45 * s).toFixed(3)})`} opacity={o}>
              <DibujoTrozo z={z} i={i} />
            </g>
          );
        })}
        {humedad > 0 ? (
          <g transform={`translate(${PR.x - 170} ${FONDO - ALTO_MONTON * s})`}>
            {Array.from({ length: 14 }, (_, i) => {
              const u = lim(humedad * 1.4 - i * 0.03);
              const x = (i * 97) % 340;
              const y = ((i * 53) % 100) / 100 * ALTO_MONTON * s * 0.9 + ((f / 2 + i * 13) % 30) * u * 0.6;
              const r = (6 + (i % 4) * 2) * u;
              return <path key={i} d={`M ${x} ${y - r * 1.6} Q ${x + r} ${y - r * 0.2} ${x + r} ${y + r * 0.3} A ${r} ${r} 0 0 1 ${x - r} ${y + r * 0.3} Q ${x - r} ${y - r * 0.2} ${x} ${y - r * 1.6} Z`} fill="#8FD8FF" opacity={0.8} stroke="#FFFFFF" strokeWidth={1.4} />;
            })}
          </g>
        ) : null}
      </svg>
      {bloque > 0 ? (
        <Icono x={PR.x} y={FONDO} o={bloque}>
          <BloquePrensadoG ancho={344} alto={ALTO_BLOQUE} prof={2} humedad={0.6} t={f} id="pr-bq" />
        </Icono>
      ) : null}
    </>
  );
  return (
    <AbsoluteFill>
      <CamaraViva duracion={280} empuje={0.04} deriva={4} origen={[560, 1000]}>
        <Capa profundidad={0.2}>
          <FondoTaller />
        </Capa>
        <Capa profundidad={1}>
          <Sacudida golpes={[fSlam]} fuerza={22}>
            <PrensaHidraulica x={PR.x} y={PR.y} ancho={PR.ancho} alto={PR.alto} bajada={bajada} hasta={FONDO - ALTO_BLOQUE} presion={lerp(0.05, 0.92, tramo(f, fAplasta, fSlam + 4)) * (1 - 0.7 * tramo(f, fLugar, fLugar + 14))} vibra={f > fSlam - 2 && f < fLugar ? 2 : 0} altoMolde={PR.altoMolde} contenido={contenido} t={f} />
          </Sacudida>
          {oPlanta > 0 ? (
            <Icono x={pPlanta[0]} y={pPlanta[1]} tam={0.72 - 0.25 * vuela} rot={-100 * vuela} o={oPlanta}>
              <PlantaCannabis etapa={0.92} t={f} maceta={false} id="pr-pl" />
              {vuela === 0 ? <ellipse cx={0} cy={6} rx={70} ry={12} fill="rgba(0,0,0,0.35)" /> : null}
            </Icono>
          ) : null}
          {f >= fViaje - 6 ? <CamionCargado x={lerp(-260, 200, camion)} t={f} /> : null}
        </Capa>
      </CamaraViva>
      <Estallido x={PR.x} y={FONDO - ALTO_BLOQUE} desde={fSlam} color={MARRON} radio={300} cantidad={22} />
      <Destello en={fSlam} color="255,240,220" fuerza={0.25} />
      <Rotulo texto="ASÍ SE HACE EL PRENSADO" x={540} y={236} aparece={3} color={ORO} tamano={44} />
      <Placa titulo="Planta entera" x={210} y={320} desde={fEntera} color={M.lima} tam={34} />
      <Placa titulo="+ Hojas" x={210} y={405} desde={fHojas} color={VERDE} tam={34} />
      <Placa titulo="+ Tallos gruesos" x={230} y={490} desde={fTallos} color={MARRON} tam={34} />
      <Placa titulo="+ Semillas" x={210} y={575} desde={fSemillas} color={ORO} tam={34} />
      <Placa titulo="Casi sin secar" x={230} y={670} desde={fSecar} color={M.celeste} tam={34} />
      <Placa titulo="Prensa hidráulica" x={240} y={770} desde={fHidr - 4} color={M.coral} tam={34} />
      <Pildora texto="Ocupa poco lugar" x={PR.x} y={900} desde={fLugar + 4} color={ORO} tamano={40} />
      <Sfx archivo="roce" en={fCosecha} volumen={0.25} />
      <Sfx archivo="whoosh" en={fEntera} volumen={0.2} />
      <Sfx archivo="golpeblando" en={llegaPlanta} volumen={0.28} />
      <Sfx archivo="pop" en={fHojas} volumen={0.18} />
      <Sfx archivo="pop" en={fTallos} volumen={0.18} />
      <Sfx archivo="pop" en={fSemillas} volumen={0.18} />
      <Sfx archivo="burbujas" en={fSecar} volumen={0.16} duracion={30} />
      <Sfx archivo="maquina" en={fAplasta} volumen={0.2} duracion={fSlam - fAplasta + 10} />
      <Sfx archivo="golpegrave" en={fSlam} volumen={0.4} />
      <Sfx archivo="metal" en={fSlam} volumen={0.26} />
      <Sfx archivo="motor" en={fViaje - 6} volumen={0.16} duracion={40} />
    </AbsoluteFill>
  );
};

// Estado final de la prensa (para la pausa): el bloque quedó en el molde y el camión espera.
const PrensaCongelada: React.FC = () => (
  <>
    <FondoTaller />
    <PrensaHidraulica
      x={PR.x}
      y={PR.y}
      ancho={PR.ancho}
      alto={PR.alto}
      bajada={0}
      presion={0.3}
      altoMolde={PR.altoMolde}
      contenido={
        <Icono x={PR.x} y={FONDO}>
          <BloquePrensadoG ancho={344} alto={ALTO_BLOQUE} prof={2} humedad={0.6} id="pc-bq" />
        </Icono>
      }
    />
    <CamionCargado x={200} t={0} />
  </>
);

// =====================================================================================
// Pausa 1: adentro del bloque (humedad + calor sin aire → fermenta, moho, gas) → vías respiratorias
// =====================================================================================
const BRK = { x: 540, y: 820, ancho: 600, alto: 290, prof: 80 };
const PULMON: P2 = [800, 1120];
const Fermenta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fHumedo = useMomento("humedo", 0.16);
  const fCaliente = useMomento("caliente", 0.22);
  const fAire = useMomento("aire", 0.28);
  const fFermentar = useMomento("fermentar", 0.36);
  const fHongos = useMomento("hongos", 0.48);
  const fMoho = useMomento("moho", 0.52);
  const fAsper = useMomento("aspergilus", 0.62);
  const fEsporas = useMomento("esporas", 0.72);
  const fPulmones = useMomento("pulmones", 0.82);
  const fInfecciones = useMomento("infecciones", 0.93);
  const panel = tramo(f, 2, 16, ease);
  const entra = tramoK(f, 6, 22, CURVA.rebote);
  const ferm = tramo(f, fFermentar, fFermentar + 20);
  const pulm = tramoK(f, fPulmones - 10, fPulmones + 4, CURVA.rebote);
  return (
    <AbsoluteFill>
      <Zoom origen={[PR.x, FONDO - 40]} escala={1 + 2.4 * panel}>
        <PrensaCongelada />
      </Zoom>
      <MarcoPausa opacidad={panel * (1 - tramo(f, 30, 40))} />
      <Panel o={panel}>
        <Estrellas o={0.8} cantidad={60} semilla="fe" />
        <Sacudida golpes={[fInfecciones]} fuerza={8}>
          <Rotulo texto="ADENTRO DEL BLOQUE" x={540} y={236} aparece={10} color={ORO} tamano={46} />
          <Resplandor x={BRK.x} y={BRK.y - 150} radio={520} color="255,110,60" fuerza={0.3 * tramo(f, fCaliente, fCaliente + 14)} parpadeo={0.2} />
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${BRK.x}px ${BRK.y}px`, scale: String(0.4 + 0.6 * entra), opacity: tramo(f, 6, 12) }}>
            <Icono x={BRK.x - 40} y={BRK.y}>
              <BloquePrensadoG ancho={BRK.ancho} alto={BRK.alto} prof={BRK.prof} humedad={tramo(f, fHumedo, fHumedo + 24)} moho={tramo(f, fMoho - 4, fMoho + 40)} tono={1} t={f} id="fe-bq" semilla="fe" />
            </Icono>
            {/* burbujas de fermentación */}
            {ferm > 0
              ? Array.from({ length: 14 }, (_, i) => {
                  const u = ((f - fFermentar) / 40 + i / 14) % 1;
                  const x = BRK.x - 300 + ((i * 131) % 560);
                  const y = BRK.y - BRK.alto - 20 - u * 220;
                  const r = 8 + (i % 4) * 4;
                  return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, border: "3px solid rgba(230,200,120,0.85)", background: "rgba(230,200,120,0.15)", opacity: ferm * Math.min(1, u * 5) * (1 - u) }} />;
                })
              : null}
            <Icono x={BRK.x} y={BRK.y - BRK.alto - 18}>
              <ColoniaMoho ancho={520} alto={140} crece={tramo(f, fHongos - 4, fMoho + 24)} esporas={tramo(f, fEsporas - 6, fInfecciones + 30)} t={f} color="#8FB07A" n={6} semilla="fe-m" />
            </Icono>
          </div>
          <Termometro x={110} y={690} alto={270} valor={tramoK(f, fCaliente - 2, fCaliente + 20, CURVA.suave) * 0.85 + 0.1} o={tramo(f, fCaliente - 6, fCaliente)} />
          <Placa titulo="Humedad" x={230} y={370} desde={fHumedo - 2} color={M.celeste} tam={36} />
          <Placa titulo="Calor" x={540} y={370} desde={fCaliente - 2} color={M.coral} tam={36} />
          <Placa titulo="Sin aire" x={850} y={370} desde={fAire - 2} color={M.violeta} tam={36} />
          <Pildora texto="Fermenta" x={290} y={930} desde={fFermentar} color={ORO} tamano={38} />
          <Pildora texto="Hongos y moho" x={300} y={1020} desde={fMoho} color="#9FD08A" tamano={36} />
          <Pildora texto="Aspergillus ⚠" x={280} y={1110} desde={fAsper} color="#9FD08A" tamano={36} />
          <Pildora texto="Esporas" x={930} y={760} desde={fEsporas} color="#9FD08A" tamano={34} />
          {/* esporas y gas que viajan hasta las vías respiratorias */}
          {f >= fEsporas
            ? Array.from({ length: 10 }, (_, i) => {
                const u = ((f - fEsporas) / 26 + i / 10) % 1;
                const p = arco([700 + (i % 3) * 30, 600], [PULMON[0], PULMON[1] - 190], u, 90);
                return <div key={i} style={{ position: "absolute", left: p[0] - 8, top: p[1] - 8, width: 16, height: 16, borderRadius: 8, background: i % 2 ? "#B9D49A" : "#8FB07A", border: "2px solid rgba(0,0,0,0.25)", opacity: Math.min(1, u * 6) * Math.min(1, (1 - u) * 6) * Math.max(pulm, tramo(f, fEsporas, fEsporas + 6)) }} />;
              })
            : null}
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${PULMON[0]}px ${PULMON[1]}px`, scale: String(0.3 + 0.7 * pulm), opacity: lim(pulm * 2) }}>
            <ViasRespiratorias x={PULMON[0]} y={PULMON[1]} escala={0.5} irritacion={tramo(f, fInfecciones - 4, fInfecciones + 24)} particulas={tramo(f, fPulmones, fPulmones + 30)} colorParticulas="#8FB07A" t={f} id="fe-vr" />
          </div>
          <Placa titulo="Pulmones" sub="riesgo de infección ⚠" x={300} y={1240} desde={fInfecciones - 2} color={M.coral} tam={36} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={2} volumen={0.2} />
      <Sfx archivo="burbujas" en={fHumedo} volumen={0.14} duracion={30} />
      <Sfx archivo="zumbido" en={fCaliente} volumen={0.12} duracion={40} />
      <Sfx archivo="susurro" en={fAire} volumen={0.16} />
      <Sfx archivo="burbujas" en={fFermentar} volumen={0.22} duracion={60} />
      <Sfx archivo="extraneza" en={fHongos} volumen={0.2} />
      <Sfx archivo="pop" en={fAsper} volumen={0.18} />
      <Sfx archivo="susurro" en={fEsporas} volumen={0.2} />
      <Sfx archivo="pulso" en={fInfecciones} volumen={0.26} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2: la presión revienta los tricomas (vista de microscopio)
// =====================================================================================
const MIC = { x: 540, y: 860, r: 360 };
const SUP = 120; // línea de la superficie vegetal dentro del microscopio
const Tricomas: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPresion = useMomento("presion", 0.12);
  const fRevienta = useMomento("revienta", 0.24);
  const fTricomas = useMomento("tricomas", 0.36);
  const fGlandulas = useMomento("glandulas", 0.55);
  const fGuarda = useMomento("guarda", 0.75);
  const fActivos = useMomento("activos", 0.92);
  const fGolpe = fRevienta + 4;
  const baja = tramo(f, fRevienta - 6, fGolpe, Easing.in(Easing.quad));
  const sube = tramo(f, fGolpe + 10, fGolpe + 26);
  const yPlaca = lerp(lerp(-MIC.r - 140, SUP - 40, baja), -MIC.r - 140, sube);
  const entra = tramoK(f, 0, 14, CURVA.rebote);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.8} cantidad={60} semilla="tr" />
        <Sacudida golpes={[fGolpe]} fuerza={18}>
          <Pildora texto="Presión extrema" x={540} y={250} desde={Math.max(3, fPresion - 6)} hasta={fGlandulas - 6} color={M.coral} tamano={46} />
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${MIC.x}px ${MIC.y}px`, scale: String(0.5 + 0.5 * entra), opacity: tramo(f, 0, 6) }}>
            <VistaMicroscopio x={MIC.x} y={MIC.y} radio={MIC.r} escala="" luz={["#EAF6E8", "#86AE8E"]}>
              <svg width={1} height={1} style={{ position: "absolute", overflow: "visible" }}>
                <g transform={`translate(0 ${SUP})`}>
                  <CampoTricomas ancho={720} n={7} alto={190} profundo={320} revienta={(i) => tramo(f, fGolpe - 3 + i * 0.7, fGolpe + 22 + i)} brillo={0.7} t={f} semilla="mt" />
                </g>
                {/* placa de la prensa que entra desde arriba */}
                <g transform={`translate(0 ${yPlaca})`}>
                  <rect x={-460} y={-240} width={920} height={240} fill="#7D889C" />
                  <rect x={-460} y={-22} width={920} height={22} fill="#B8C2D2" />
                  <rect x={-460} y={-4} width={920} height={6} fill="#3A4356" />
                </g>
              </svg>
            </VistaMicroscopio>
          </div>
          <Estallido x={MIC.x} y={MIC.y + SUP - 60} desde={fGolpe} color={AMARILLO} radio={320} cantidad={20} />
          <Placa titulo="Tricomas glandulares" x={540} y={1290} desde={fTricomas - 2} color={M.lima} tam={40} />
          {/* lupa con un tricoma sano: la glándula que guarda los compuestos */}
          {f >= fGlandulas - 4 ? (
            <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fGlandulas - 4, "pop", 12) }}>
              <Lupa x={820} y={330} radio={130} angulo={-30} fondo="radial-gradient(circle at 45% 40%, #EAF6E8 0%, #86AE8E 100%)">
                <svg width={260} height={260} viewBox="-130 -205 260 260" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                  <Tricoma alto={118} brillo={0.9} t={f} semilla="lu" />
                  <rect x={-140} y={0} width={280} height={100} fill="#4C9A4E" />
                </svg>
              </Lupa>
            </div>
          ) : null}
          <Placa titulo="Glándulas" sub="microscópicas" x={330} y={330} desde={fGlandulas} color={M.lima} tam={40} />
          <Pildora texto="Guardan THC + terpenos" x={420} y={460} desde={fGuarda} color={ORO} tamano={36} />
          <Estallido x={820} y={300} desde={fActivos} color={ORO} radio={160} />
        </Sacudida>
        <Destello en={fGolpe} color="255,240,200" fuerza={0.3} />
      </Panel>
      <Sfx archivo="zumbido" en={0} volumen={0.1} duracion={30} />
      <Sfx archivo="maquina" en={fRevienta - 8} volumen={0.16} duracion={14} />
      <Sfx archivo="golpegrave" en={fGolpe} volumen={0.36} />
      <Sfx archivo="vidrio" en={fGolpe + 1} volumen={0.3} />
      <Sfx archivo="pop" en={fTricomas} volumen={0.18} />
      <Sfx archivo="whoosh" en={fGlandulas - 4} volumen={0.18} />
      <Sfx archivo="ding" en={fGuarda} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 3: sin protección, el THC se oxida y se degrada a CBN
// =====================================================================================
const MOL = { x: 540, y: 820, k: 0.92 };
const enMol = (p: P2): P2 => [MOL.x + (p[0] - CENTRO_THC[0]) * MOL.k, MOL.y + (p[1] - CENTRO_THC[1]) * MOL.k];
const POS_H = Object.fromEntries(THC_ATOMOS.map((a) => [a.id, a.p])) as Record<string, P2>;
// dónde termina cada hidrógeno (formando agua con un oxígeno) y dónde llega cada oxígeno
const AGUA_A: P2 = [-300, -110];
const AGUA_B: P2 = [70, -300];
const DESTINO_H: Record<string, P2> = { h7: [-350, -72], h8: [-350, -150], h6a: [22, -340], h10a: [118, -340] };
const O_INICIO: Record<string, P2> = { oa: [-60, -470], ob: [-2, -470] };
const Oxida: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fProteccion = useMomento("proteccion", 0.12);
  const fHache = useMomento("hache", 0.24);
  const fOxida = useMomento("oxida", 0.36);
  const fDegrada = useMomento("degrada", 0.46);
  const fCompuesto = useMomento("compuesto", 0.6);
  const fBe = useMomento("be", 0.72);
  const fPsico = useMomento("psicoactivo", 0.8);
  const fEstudia = useMomento("estudia", 0.88);
  const fSueno = useMomento("sueno", 0.95);
  const rompe = Math.max(4, fProteccion - 2);
  const llegaO = tramo(f, fOxida - 14, fOxida, Easing.out(Easing.quad));
  const separa = tramo(f, fOxida, fOxida + 10);
  const forma = tramo(f, fOxida + 4, fOxida + 16);
  const vuela = tramo(f, fDegrada + 6, fDegrada + 40);
  const cbn = tramo(f, fOxida + 8, fDegrada + 6);
  const drift = (u: number): P2 => [-60 * u, -160 * u];
  const mover: Record<string, P2> = {};
  const opacidad: Record<string, number> = {};
  for (const h of H_QUE_SE_VAN) {
    const d = DESTINO_H[h];
    const base = POS_H[h];
    const dv = drift(vuela);
    mover[h] = [(d[0] - base[0]) * forma + dv[0], (d[1] - base[1]) * forma + dv[1]];
    opacidad[h] = 1 - vuela;
  }
  const oDestino: Record<string, P2> = { oa: AGUA_A, ob: AGUA_B };
  for (const o of ["oa", "ob"]) {
    const ini = O_INICIO[o];
    const fin = oDestino[o];
    const desdeLejos: P2 = [ini[0] + 520 * (1 - llegaO), ini[1] - 260 * (1 - llegaO)];
    const p = mezP(desdeLejos, fin, separa);
    const dv = drift(vuela);
    mover[o] = [p[0] - fin[0] + dv[0], p[1] - fin[1] + dv[1]];
    opacidad[o] = (f >= fOxida - 14 ? 1 : 0) * (1 - vuela);
  }
  const atomos = [...THC_ATOMOS, { id: "oa", el: "O" as const, p: AGUA_A }, { id: "ob", el: "O" as const, p: AGUA_B }];
  const enlaces = [...THC_ENLACES, ["oa", "ob", 2], ["oa", "h7"], ["oa", "h8"], ["ob", "h6a"], ["ob", "h10a"]] as typeof THC_ENLACES;
  const enlaceO: Record<string, number> = {
    ...enlacesOxidacion(cbn),
    "oa-ob": 1 - separa,
    "oa-h7": forma, "oa-h8": forma, "ob-h6a": forma, "ob-h10a": forma,
    "c7-h7": 1 - forma, "c8-h8": 1 - forma, "c6a-h6a": 1 - forma, "c10a-h10a": 1 - forma,
  };
  const tinte = cbn > 0.5 ? Object.fromEntries(ANILLO_A.map((id) => [id, "#C98A4A"])) : {};
  const burbuja = 1 - tramo(f, rompe, rompe + 6);
  const centroA = enMol([-69.3, -120]);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.8} cantidad={60} semilla="ox" />
        <Sacudida golpes={[rompe, fOxida + 6]} fuerza={10}>
          <Pildora texto="Oxidación" x={540} y={250} desde={Math.max(3, fOxida - 8)} color={ORO} tamano={50} />
          {/* la membrana del tricoma (la protección) que se rompe */}
          {burbuja > 0 ? (
            <div style={{ position: "absolute", left: MOL.x - 400, top: MOL.y - 400, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle at 38% 32%, rgba(255,255,255,0.35) 0%, rgba(255,246,216,0.16) 45%, rgba(190,215,235,0.1) 100%)", border: "5px solid rgba(200,225,245,0.7)", opacity: burbuja, scale: String(1 + 0.25 * (1 - burbuja)) }} />
          ) : null}
          <Estallido x={MOL.x} y={MOL.y} desde={rompe} color="#DDEBFA" radio={430} cantidad={24} />
          <MoleculaBolas atomos={atomos} enlaces={enlaces} x={MOL.x - CENTRO_THC[0] * MOL.k} y={MOL.y - CENTRO_THC[1] * MOL.k} escala={MOL.k} id="ox-m" mover={mover} opacidad={opacidad} enlaceO={enlaceO} tinte={tinte} brillo={0.35 + 0.4 * cbn} colorBrillo={cbn > 0.5 ? "#C98A4A" : "#B6F23E"} />
          <Ondas x={centroA[0]} y={centroA[1]} desde={fOxida + 4} hasta={fOxida + 40} color="255,197,61" radio={190} periodo={16} />
          <Estallido x={centroA[0]} y={centroA[1]} desde={fOxida + 6} color={ORO} radio={220} />
          {/* etiquetas de los átomos que llegan y se van */}
          <Pildora texto="O₂ del aire" x={enMol([-30, -470])[0] + 250} y={enMol([-30, -470])[1] + 40} desde={fOxida - 12} hasta={fOxida + 6} color={M.coral} tamano={30} />
          <Pildora texto="H₂O" x={enMol(AGUA_A)[0] - 30} y={enMol(AGUA_A)[1] - 90 - 160 * MOL.k * vuela} desde={fOxida + 14} hasta={fDegrada + 34} color={M.celeste} tamano={28} />
          <Pildora texto="THC" x={MOL.x} y={1210} desde={Math.max(3, fHache - 4)} hasta={fBe - 4} color={M.lima} tamano={48} />
          <Pildora texto="THC → CBN" x={MOL.x} y={1210} desde={fBe - 2} color={MARRON} tamano={52} />
          <Placa titulo="Mucho menos psicoactivo" x={540} y={1300} desde={fPsico - 4} hasta={fEstudia - 4} color={M.violeta} tam={36} />
          <Placa titulo="¿Efecto sobre el sueño?" sub="todavía en estudio" x={540} y={1300} desde={fEstudia} color={M.violeta} tam={34} />
          {f >= fSueno - 4
            ? ["z", "Z", "Z"].map((z, i) => {
                const u = ((f - fSueno + 4) / 40 + i / 3) % 1;
                return (
                  <div key={i} style={{ position: "absolute", left: 860 + 30 * i + 20 * Math.sin(u * 6), top: 1270 - 120 * u, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40 + 14 * i, color: M.violeta, opacity: Math.min(1, u * 5) * (1 - u) }}>
                    {z}
                  </div>
                );
              })
            : null}
        </Sacudida>
      </Panel>
      <Sfx archivo="vidrio" en={rompe} volumen={0.28} />
      <Sfx archivo="whoosh" en={fOxida - 14} volumen={0.2} />
      <Sfx archivo="chispa" en={fOxida + 4} volumen={0.24} />
      <Sfx archivo="burbujas" en={fOxida + 14} volumen={0.14} duracion={30} />
      <Sfx archivo="pop" en={fBe - 2} volumen={0.22} />
      <Sfx archivo="duda" en={fPsico - 4} volumen={0.18} />
      <Sfx archivo="susurro" en={fCompuesto} volumen={0.1} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 4. La flor: brote femenino sin semillas ni ramas, secado lento y aireado
// =====================================================================================
const ESTANTE = { x: 560, y: 1330, ancho: 640, pisos: 3, sep: 175 };
const BANDEJA_ARRIBA: P2 = [ESTANTE.x - 120, ESTANTE.y - 2 * ESTANTE.sep - 50];
const HEROE: P2 = [540, 470];
const MundoSecado: React.FC<{ t: number; aire?: number; heroe?: number; viaje?: number; desenfoque?: number }> = ({ t, aire = 0, heroe = 1, viaje = 0, desenfoque = 0 }) => {
  const p = arco(HEROE, BANDEJA_ARRIBA, viaje, 120);
  return (
    <AbsoluteFill style={{ filter: desenfoque ? `blur(${desenfoque}px)` : undefined }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #EAF4EE 0%, #D5E7DC 62%, #BFD6C8 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1330, bottom: 0, background: "linear-gradient(180deg, #C9A77E 0%, #A88560 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1326, height: 10, background: "rgba(90,60,30,0.35)" }} />
      <VentanaSol x={300} y={170} ancho={480} alto={520} />
      <HazDeLuz desde={[[320, 300], [760, 300]]} hasta={[[200, 1330], [1000, 1330]]} color="255,248,220" fuerza={0.22} />
      <EstanteSecado x={ESTANTE.x} y={ESTANTE.y} ancho={ESTANTE.ancho} pisos={ESTANTE.pisos} separacion={ESTANTE.sep} t={t} />
      {/* corriente de aire suave que entra por la ventana */}
      {aire > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 7 }, (_, i) => {
            const y = 760 + i * 80;
            const u = ((t / 50 + i * 0.17) % 1);
            const x0 = -200 + u * 1300;
            return <path key={i} d={`M ${x0} ${y} q 60 -26 120 0 t 120 0 t 120 0`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={aire * 0.75 * Math.sin(u * Math.PI)} />;
          })}
        </svg>
      ) : null}
      {heroe > 0 ? <FlorCannabis x={p[0]} y={p[1]} tam={lerp(330, 90, viaje)} brillo={1} o={heroe} rot={lerp(0, -70, viaje)} /> : null}
    </AbsoluteFill>
  );
};
const TarjetaTachada: React.FC<{ x: number; y: number; desde: number; tachar: number; texto: string; children: React.ReactNode }> = ({ x, y, desde, tachar, texto, children }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", ...estiloEntrada(f, desde, "pop", 12) }}>
      <div style={{ position: "relative", width: 230, height: 230, borderRadius: 30, background: "rgba(10,18,32,0.9)", border: `5px solid ${M.coral}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: 16, boxSizing: "border-box" }}>
        <svg width={230} height={150} viewBox="-115 -85 230 150" style={{ position: "absolute", left: 0, top: 10, overflow: "visible" }}>
          {children}
        </svg>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, color: M.tinta, whiteSpace: "nowrap" }}>{texto}</div>
        <Tachado desde={tachar} ancho={230} alto={230} grosor={12} />
      </div>
    </div>
  );
};
const Flor: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fFlor = useMomento("flor", 0.05);
  const fBrote = useMomento("brote", 0.3);
  const fSemillas = useMomento("semillas", 0.48);
  const fRamas = useMomento("ramas", 0.6);
  const fSecado = useMomento("secado", 0.7);
  const fLento = useMomento("lento", 0.76);
  const fAire = useMomento("aire", 0.9);
  const viaje = tramo(f, fSecado - 4, fLento + 10, ease);
  return (
    <AbsoluteFill>
      <CamaraViva duracion={190} empuje={0.05} deriva={3} origen={[540, 800]}>
        <MundoSecado t={f} aire={tramo(f, fAire - 6, fAire + 10)} viaje={viaje} heroe={tramo(f, 0, 6)} />
      </CamaraViva>
      <Estallido x={HEROE[0]} y={HEROE[1]} desde={Math.max(3, fFlor)} color="#FFFFFF" radio={260} cantidad={18} />
      <Placa titulo="Brote femenino" sub="la flor de la planta" x={540} y={250} desde={fBrote - 2} hasta={fSecado - 6} color={M.lima} tam={42} />
      <TarjetaTachada x={170} y={520} desde={fSemillas - 4} tachar={fSemillas + 4} texto="Semillas">
        <Semilla tam={70} rot={-20} />
        <g transform="translate(-50 30)">
          <Semilla tam={46} rot={30} />
        </g>
      </TarjetaTachada>
      <TarjetaTachada x={910} y={520} desde={fRamas - 4} tachar={fRamas + 4} texto="Ramas">
        <TalloTrozo largo={170} grosor={20} rot={-25} />
      </TarjetaTachada>
      <Pildora texto="Secado lento" x={300} y={250} desde={fLento - 2} color={ORO} tamano={40} />
      {f >= fLento - 2 ? (
        <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fLento - 2, "pop", 12) }}>
          <RelojPared x={880} y={250} r={70} horas={tramo(f, fLento, fLento + 60) * 30} />
        </div>
      ) : null}
      <Pildora texto="Con aire ✓" x={300} y={350} desde={fAire} color={M.celeste} tamano={40} />
      <Sfx archivo="rayo" en={Math.max(2, fFlor)} volumen={0.16} />
      <Sfx archivo="ding" en={fBrote} volumen={0.16} />
      <Sfx archivo="roce" en={fSemillas + 4} volumen={0.24} />
      <Sfx archivo="roce" en={fRamas + 4} volumen={0.24} />
      <Sfx archivo="whoosh" en={fSecado - 4} volumen={0.16} />
      <Sfx archivo="tictac" en={fLento} volumen={0.16} duracion={40} />
      <Sfx archivo="susurro" en={fAire} volumen={0.18} />
      <Sfx archivo="pajaros" en={fAire} volumen={0.08} duracion={60} />
    </AbsoluteFill>
  );
};

// ---------- tricomas intactos en la flor ----------
const Intacta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fEnteros = useMomento("enteros", 0.2);
  const fConserva = useMomento("conservando", 0.4);
  const fHache = useMomento("hache", 0.6);
  const fAromas = useMomento("aromas", 0.82);
  const entra = tramoK(f, 0, 16, CURVA.rebote);
  const brillo = 0.6 + 0.4 * Math.sin(f / 6);
  return (
    <AbsoluteFill>
      <Zoom origen={BANDEJA_ARRIBA} escala={2.4}>
        <MundoSecado t={60 + f} viaje={1} aire={1} desenfoque={6} />
      </Zoom>
      <AbsoluteFill style={{ background: "rgba(10,18,32,0.35)" }} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${MIC.x}px ${MIC.y}px`, scale: String(0.5 + 0.5 * entra), opacity: tramo(f, 0, 6) }}>
        <VistaMicroscopio x={MIC.x} y={MIC.y} radio={MIC.r} escala="" luz={["#F4FFF0", "#9CC89E"]}>
          <svg width={1} height={1} style={{ position: "absolute", overflow: "visible" }}>
            <g transform={`translate(0 ${SUP})`}>
              <CampoTricomas ancho={720} n={7} alto={190} profundo={320} revienta={0} brillo={brillo} t={f} semilla="mt" />
            </g>
            {Array.from({ length: 7 }, (_, i) => {
              const u = ((f / 14 + i * 0.37) % 1);
              const x = -300 + i * 100 + 20 * Math.sin(i * 3);
              return <path key={i} d={`M ${x} ${SUP - 230} l 0 ${-26 * u} M ${x - 13 * u} ${SUP - 230 - 13 * u} l ${26 * u} 0`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={Math.sin(u * Math.PI)} />;
            })}
          </svg>
        </VistaMicroscopio>
      </div>
      <Aroma de={[MIC.x - 120, MIC.y - 80]} a={[MIC.x - 260, 420]} inicio={fAromas - 4} duracion={9999} color="255,190,90" cantidad={5} grosor={13} curva={70} />
      <Aroma de={[MIC.x + 120, MIC.y - 80]} a={[MIC.x + 260, 420]} inicio={fAromas} duracion={9999} color="255,210,110" cantidad={5} grosor={13} curva={-70} />
      <Placa titulo="Tricomas enteros ✓" x={540} y={250} desde={Math.max(3, fEnteros - 4)} color={M.lima} tam={46} />
      <Pildora texto="THC conservado ✓" x={540} y={1290} desde={Math.max(fConserva, fHache - 6)} color={M.lima} tamano={40} />
      <Pildora texto="Aromas intactos ✓" x={540} y={385} desde={fAromas} color={ORO} tamano={38} />
      <Sfx archivo="whoosh" en={0} volumen={0.18} />
      <Sfx archivo="ding" en={fEnteros} volumen={0.2} />
      <Sfx archivo="chispa" en={fHache - 6} volumen={0.14} />
      <Sfx archivo="olfateo" en={fAromas} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 5. Advertencia: que la flor sea más limpia no la vuelve inofensiva
// =====================================================================================
const FLOR_AD: P2 = [540, 760];
const Advertencia: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fOjo = useMomento("ojo", 0.1);
  const fLimpia = useMomento("limpia", 0.55);
  const fInofensiva = useMomento("inofensiva", 0.9);
  const entra = tramoK(f, 0, 16, CURVA.rebote);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.8} cantidad={60} semilla="ad" />
        <Sacudida golpes={[Math.max(2, fOjo - 2), fInofensiva + 4]} fuerza={10}>
          <Sello texto="¡OJO!" x={540} y={290} desde={Math.max(2, fOjo - 2)} color={ORO} tamano={96} rot={-6} />
          <Resplandor x={FLOR_AD[0]} y={FLOR_AD[1]} radio={420} color="182,242,62" fuerza={0.22} />
          <Ondas x={FLOR_AD[0]} y={FLOR_AD[1]} desde={fInofensiva + 2} color="255,94,91" radio={270} periodo={20} />
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${FLOR_AD[0]}px ${FLOR_AD[1]}px`, scale: String(0.5 + 0.5 * entra), opacity: tramo(f, 0, 6) }}>
            <FlorCannabis x={FLOR_AD[0]} y={FLOR_AD[1]} tam={440} brillo={1} />
          </div>
          <Pildora texto="Más limpia ✓" x={540} y={1080} desde={fLimpia - 2} color={M.lima} tamano={46} />
          <Pildora texto="Inofensiva" x={540} y={1250} desde={fInofensiva - 4} color={M.coral} tamano={46}>
            <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%" }}>
              <Tachado desde={fInofensiva + 4} ancho={290} alto={82} grosor={11} />
            </div>
          </Pildora>
          <Estallido x={540} y={1250} desde={fInofensiva + 4} color={M.coral} radio={130} cantidad={10} />
        </Sacudida>
        <Destello en={fInofensiva + 4} color="255,94,91" fuerza={0.18} />
      </Panel>
      <Sfx archivo="golpegrave" en={Math.max(2, fOjo - 2)} volumen={0.3} />
      <Sfx archivo="ding" en={fLimpia} volumen={0.16} />
      <Sfx archivo="roce" en={fInofensiva + 4} volumen={0.26} />
      <Sfx archivo="pulso" en={fInofensiva + 4} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 6. Cierre: «mandáselo a ese amigo que creía que eran plantas distintas»
// =====================================================================================
const MAT2 = { x: 330, top: 470 };
const AMI = { x: 800, top: 470 };
const SENALA = brazoNatural(1, [250, 250]);
const Cta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAmigo = useMomento("amigo", 0.4);
  const fDistintas = useMomento("distintas", 0.9);
  const senala = tramo(f, fAmigo - 6, fAmigo + 4);
  const gM: Gesto = { mira: mezP([0, 4], [12, 2], senala), boca: { apertura: 0.14, curva: 14, ancho: 40 } };
  const duda = tramo(f, 6, 14);
  const gA: Gesto = { mira: [-6, -10], parpado: 0.9, boca: { apertura: 0.08, curva: lerp(4, -6, duda), ancho: 30 } };
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <CamaraViva duracion={110} empuje={0.04} deriva={3} origen={[540, 800]}>
        <Balcon sol={1} />
        <MatuteDePie x={MAT2.x} top={MAT2.top} t={0} g={gM} brazoI={REPOSO_I} brazoD={mezclarBrazo(REPOSO_D, SENALA, senala)} extra={{ ojosRojos: 0.1 }} />
        <MatuteDePie x={AMI.x} top={AMI.top} t={0} g={gA} brazoI={REPOSO_I} brazoD={REPOSO_D} extra={{ quien: "amigo", ojosRojos: 0, cejaIzq: { y: -16 * duda, rot: -6 * duda }, cejaDer: { y: 8 * duda, rot: -14 * duda } }} />
      </CamaraViva>
      <GloboHabla x={760} y={300} cola={[790, 470]} desde={4} pensamiento color={M.violeta} tamano={60} ancho={420}>
        <svg width={400} height={220} viewBox="-200 -200 400 220" style={{ display: "block", overflow: "visible" }}>
          <g transform="translate(-118 14) scale(0.4)">
            <PlantaCannabis etapa={0.4} t={f} maceta={false} id="cta-p1" />
          </g>
          <text x={0} y={-30} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={70} fill={f >= fDistintas + 4 ? "#2FBF9B" : "#FF5E5B"}>
            {f >= fDistintas + 4 ? "=" : "≠"}
          </text>
          <g transform="translate(118 14) scale(0.4)">
            <PlantaCannabis etapa={1} t={f} maceta={false} id="cta-p2" />
          </g>
        </svg>
      </GloboHabla>
      <Sello texto="MISMA PLANTA" x={760} y={300} desde={fDistintas + 4} color={M.lima} tamano={54} rot={-8} />
      <Sfx archivo="duda" en={6} volumen={0.2} />
      <Sfx archivo="whoosh" en={fAmigo - 6} volumen={0.16} />
      <Sfx archivo="golpe" en={fDistintas + 4} volumen={0.24} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => (
  <AbsoluteFill>
    <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />
    <AvisoInformativo lineas={["Contenido informativo y de prevención.", "No promueve ni recomienda el consumo."]} />
  </AbsoluteFill>
);

export const ESCENAS_PRENSADO: Record<string, React.FC<PropsEscena>> = {
  "prensado/gancho": Gancho,
  "prensado/volumen": Volumen,
  "prensado/prensa": Prensa,
  "prensado/fermenta": Fermenta,
  "prensado/tricomas": Tricomas,
  "prensado/oxida": Oxida,
  "prensado/flor": Flor,
  "prensado/intacta": Intacta,
  "prensado/advertencia": Advertencia,
  "prensado/cta": Cta,
  "prensado/redes": Redes,
};
