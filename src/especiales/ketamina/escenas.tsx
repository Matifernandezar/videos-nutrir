// «¿La ketamina es una droga para caballos? Lo que hace en el cerebro» (Plato Lógico).
// Estructura: gancho rompe-mitos (frasco + sello MITO + línea de tiempo) → pausa 1 (interruptor NMDA y disociación)
// → pausa 2 (dosis médica: glutamato + BDNF, sinapsis nuevas) → la misma llave, dos caras → redes.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Persona, brazoNatural, mezclarBrazo } from "../ojos-rojos/personajes";
import { Ubicar, Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { Aparecer, CerebroDetallado, CURVA, Dato, Desdoble, Destello, Estallido, FondoPanel, HazDeLuz, LineaDeTiempo, Llamada, Ondas, Polvo, Sacudida, Sello, Tachado, Trazo, tramoK } from "../kit";
import type { Hito } from "../kit";
import { M, MarcoPausa } from "../matute/arte";
import { LivingFondo, PiernasSentado } from "../matute/arte2";
import { Chip, MatuteSillon, Panel, S, caraDe } from "../matute/ep2";
import type { Gesto } from "../matute/ep2";
import { CuerpoMapa } from "../brownie/arte";
import { Caballo, CableCortado, Frasco, Llave, MonitorRespiracion, NeuronasCreciendo, ORO_K, SinapsisNMDA, TONO_K, Vejiga } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const VERDE = "#3FE08F";

// =====================================================================================
// Gancho: el frasco «¿solo para caballos?», el sello MITO y el barrido a la línea de tiempo
// =====================================================================================
const TL = { x0: 130, x1: 950, y: 1180 };
const FondoHistoria: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, #1F3156 0%, #0D1730 52%, #070D18 100%)" }} />
    <Polvo zona={[0, 200, 1080, 1200]} cantidad={22} color="190,215,255" semilla="ket" opacidad={0.4} />
  </>
);

const hitos = (f62: number, f70: number, fDesp: number, fHoy: number): Hito[] => [
  { u: 0.04, titulo: "1962", texto: "Creada para\nhumanos", desde: f62, color: M.lima },
  { u: 0.35, titulo: "1970", texto: "Cirugía\nhumana ✓", desde: f70, color: M.celeste },
  { u: 0.66, titulo: "Después", texto: "Veterinaria 🐴", desde: fDesp, color: ORO_K },
  { u: 0.96, titulo: "Hoy", texto: "Psiquiatría\nmoderna", desde: fHoy, color: M.violeta },
];

const IconoPersona: React.FC<{ tam?: number; color?: string }> = ({ tam = 150, color = M.celeste }) => (
  <svg width={tam} height={tam} viewBox="-60 -60 120 120" style={{ display: "block", filter: `drop-shadow(0 0 14px ${color}88)` }}>
    <circle cx={0} cy={-26} r={22} fill={color} />
    <path d="M -42 56 C -42 14 -22 4 0 4 C 22 4 42 14 42 56 Z" fill={color} />
  </svg>
);

const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDroga = useMomento("droga", 0.2);
  const fPero = useMomento("pero", 0.3);
  const fInv = useMomento("invento", 0.38);
  const fHum = useMomento("humanos", 0.47);
  const fAnio = useMomento("mil", 0.52);
  const fHoy = useMomento("hoy", 0.7);
  const fPsi = useMomento("psiquiatria", 0.9);
  const fSello = fPero - 3;
  const golpe = fSello + 5;
  const pan = (x: number) => tramoK(x, fInv - 4, fInv + 12, CURVA.pesada);
  const p = pan(f);
  const mov = Math.min(16, Math.abs(p - pan(f - 1)) * 1080 * 0.2);
  const entra = tramoK(f, 0, 22, CURVA.entra);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <FondoHistoria />
      <Sacudida golpes={[golpe]} fuerza={22}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 2160, height: 1920, translate: `${-1080 * p}px 0px`, filter: mov > 0.6 ? `blur(${mov.toFixed(1)}px)` : undefined }}>
          {/* ---- A: el mito ---- */}
          <Zoom origen={[540, 1000]} escala={1.12 - 0.12 * entra}>
            <HazDeLuz desde={[[400, 0], [700, 0]]} hasta={[[80, 1240], [1000, 1240]]} color="255,214,150" fuerza={0.2} />
            <div style={{ position: "absolute", left: 500, top: 1244 - 672, opacity: 0.4 + 0.6 * tramo(f, 2, 16) }}>
              <Caballo ancho={560} f={f} />
            </div>
            {/* mesa */}
            <div style={{ position: "absolute", left: -40, top: 1236, width: 1120, height: 64, background: "linear-gradient(#8A5A3A, #5B3923)", borderTop: "6px solid #B07A52", boxShadow: "0 18px 40px rgba(0,0,0,0.55)" }} />
            <div style={{ position: "absolute", left: -40, top: 1300, width: 1120, height: 640, background: "linear-gradient(#2C1B14, #120B0A)" }} />
            <div style={{ position: "absolute", left: 250 - 30, top: 1228, width: 400, height: 30, borderRadius: "50%", background: "rgba(0,0,0,0.5)", filter: "blur(8px)" }} />
            <div style={{ position: "absolute", left: 250, top: 1240 - 524 }}>
              <Frasco ancho={340} etiqueta={["¿SOLO PARA", "CABALLOS? 🐴"]} f={f} />
            </div>
            <Dato texto="«La droga para caballos»" x={540} y={330} desde={fDroga - 4} color={ORO_K} tamano={46} />
            {f >= fSello + 8 ? (
              <div style={{ position: "absolute", left: 180, top: 280, width: 720, height: 100 }}>
                <Tachado desde={fSello + 8} ancho={720} alto={100} cruz={false} grosor={14} />
              </div>
            ) : null}
            <Sello texto="MITO ✕" x={520} y={900} desde={fSello} tamano={150} />
            <Estallido x={520} y={900} desde={golpe} color={M.coral} radio={420} cantidad={22} duracion={20} />
          </Zoom>
          {/* ---- B: la historia real ---- */}
          <div style={{ position: "absolute", left: 1080, top: 0, width: 1080, height: 1920 }}>
            <Aparecer desde={fHum - 2} x={540} y={420} tipo="pop">
              <IconoPersona tam={170} />
            </Aparecer>
            <Aparecer desde={fAnio} x={540} y={650} tipo="pop" estallido={M.lima}>
              <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 250, lineHeight: 1, color: M.lima, textShadow: "0 10px 0 #4E6B12, 0 0 44px rgba(182,242,62,0.55)" }}>1962</div>
            </Aparecer>
            <Dato texto="Creada para humanos ✓" x={540} y={840} desde={fAnio + 10} color={M.lima} tamano={48} />
            <Aparecer desde={fPsi - 4} x={540} y={1000} tipo="pop" estallido={M.violeta}>
              <CerebroDetallado ancho={210} actividad={1} id="g-cer" />
            </Aparecer>
            <LineaDeTiempo {...TL} avance={0.04 * tramo(f, fInv + 8, fAnio + 4) + 0.92 * tramoK(f, fHoy - 4, fHoy + 14, CURVA.suave)} hitos={hitos(fAnio + 4, 99999, 99999, fHoy + 10)} />
          </div>
        </div>
      </Sacudida>
      <Destello en={golpe} color="255,94,91" fuerza={0.3} />
      <Sfx archivo="whoosh" en={1} volumen={0.14} />
      <Sfx archivo="pop" en={fDroga - 4} volumen={0.22} />
      <Sfx archivo="golpe" en={golpe - 1} volumen={0.5} />
      <Sfx archivo="whoosh" en={fInv - 4} volumen={0.22} />
      <Sfx archivo="pop" en={fHum - 2} volumen={0.2} />
      <Sfx archivo="ding" en={fAnio} volumen={0.16} />
      <Sfx archivo="chispa" en={fPsi - 4} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Historia: 1970, cirugía humana (duerme sin frenar la respiración) → después, veterinaria → ¿y en el cerebro?
// =====================================================================================
const MAPA_K = 0.68;
const CABEZA: P2 = [330, 434];
const PULMONES: P2 = [330, 656];

const Historia: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fCir = useMomento("cirugia", 0.2);
  const f70 = useMomento("setenta", 0.33);
  const fDorm = useMomento("dormia", 0.42);
  const fResp = useMomento("respiracion", 0.55);
  const fDesp = useMomento("despues", 0.64);
  const fVet = useMomento("veterinaria", 0.73);
  const fPero = useMomento("pero", 0.8);
  const fCer = useMomento("cerebro", 0.95);
  const resp = 0.5 + 0.5 * Math.sin((f / 60) * Math.PI * 2);
  const zoom = tramoK(f, fCer - 8, duracion, CURVA.sale);
  const sale = 1 - tramo(f, fPero - 6, fPero + 4);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <FondoHistoria />
      <Zoom origen={CABEZA} escala={1 + 2.4 * zoom}>
        <div style={{ position: "absolute", left: 32, top: 114, width: 1080, height: 1920, transformOrigin: "0px 0px", scale: String(MAPA_K), opacity: tramo(f, 0, 10) }}>
          <CuerpoMapa f={f} luz={{ pulmones: tramo(f, fDorm - 10, fDorm + 6) * (0.35 + 0.65 * resp) }} cerebro={tramo(f, fPero, fPero + 12)} />
        </div>
        {/* Zzz: dormido */}
        {[0, 1, 2].map((i) => {
          const u = (((f - fDorm) / 50 + i / 3) % 1 + 1) % 1;
          return (
            <div key={i} style={{ position: "absolute", left: 420 + u * 110, top: 380 - u * 150, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 34 + 40 * u, color: M.celeste, opacity: Math.sin(u * Math.PI) * tramo(f, fDorm - 2, fDorm + 6) * sale, rotate: `${-8 + 16 * u}deg` }}>
              Z
            </div>
          );
        })}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: sale }}>
          <Trazo d={`M ${PULMONES[0] + 110} ${PULMONES[1]} L 588 690`} desde={fResp - 8} duracion={10} color={M.lima} grosor={5} punteado />
          <Trazo d={`M 800 1050 Q 760 1100 ${TL.x0 + 0.66 * (TL.x1 - TL.x0) + 40} 1150`} desde={fVet} duracion={10} color={ORO_K} grosor={5} punteado />
        </svg>
        <Dato texto="Duerme al paciente 😴" x={800} y={480} desde={fDorm} hasta={fPero - 6} color={M.celeste} tamano={34} />
        <Aparecer desde={fResp - 10} x={800} y={690} tipo="desliza" hasta={fPero - 6}>
          <MonitorRespiracion ancho={420} alto={190} f={f} />
        </Aparecer>
        <Dato texto="Sin frenar la respiración ✓" x={800} y={836} desde={fResp + 4} hasta={fPero - 6} color={M.lima} tamano={30} />
        <Aparecer desde={fVet - 4} x={830} y={970} tipo="pop" estallido={ORO_K} hasta={fPero - 6}>
          <Caballo ancho={140} color="#3A2E1C" borde={ORO_K} f={f} />
        </Aparecer>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - tramo(f, fCer - 10, fCer - 2) }}>
          <LineaDeTiempo {...TL} avance={1} hitos={hitos(-40, f70, fDesp, -40)} />
        </div>
        {/* ¿y adentro del cerebro? */}
        <Ondas x={CABEZA[0]} y={CABEZA[1]} desde={fPero} color="77,212,236" radio={210} periodo={24} />
      </Zoom>
      <Dato texto="Aprobada para cirugía humana" x={540} y={250} desde={fCir - 6} hasta={fPero - 8} color={M.celeste} tamano={44} />
      <Dato texto="¿Y adentro de tu cerebro? 🧠" x={540} y={250} desde={fPero} color={M.lima} tamano={46} />
      <Estallido x={540} y={250} desde={fPero + 5} color={M.lima} radio={260} cantidad={16} />
      <Sfx archivo="pop" en={fCir - 6} volumen={0.2} />
      <Sfx archivo="ding" en={f70} volumen={0.14} />
      <Sfx archivo="susurro" en={fDorm} volumen={0.14} duracion={50} />
      <Sfx archivo="pulso" en={fResp - 8} volumen={0.16} duracion={60} />
      <Sfx archivo="pop" en={fVet - 4} volumen={0.22} />
      <Sfx archivo="duda" en={fPero} volumen={0.25} />
      <Sfx archivo="whoosh" en={fCer - 8} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1: no toca dopamina ni serotonina; bloquea los interruptores NMDA
// =====================================================================================
const SIN = { x: 190, y: 520, ancho: 700 };
const enSin = (u: number, v: number): P2 => [SIN.x + (u * SIN.ancho) / 900, SIN.y + (v * SIN.ancho) / 900];

const ChipTachado: React.FC<{ texto: string; x: number; y: number; desde: number; hasta: number; color: string; ancho: number }> = ({ texto, x, y, desde, hasta, color, ancho }) => (
  <>
    <Dato texto={texto} x={x} y={y} desde={desde} hasta={hasta} color={color} tamano={36} />
    <Aparecer desde={desde + 10} x={x} y={y} tipo="escala" duracion={2} hasta={hasta}>
      <div style={{ position: "relative", width: ancho, height: 84 }}>
        <Tachado desde={desde + 10} ancho={ancho} alto={84} grosor={11} />
      </div>
    </Aparecer>
  </>
);

const Nmda: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDopa = useMomento("dopamina", 0.38);
  const fSero = useMomento("serotonina", 0.5);
  const fBloq = useMomento("bloquea", 0.6);
  const fInt = useMomento("interruptores", 0.7);
  const fRec = useMomento("receptores", 0.85);
  const fEne = useMomento("ene", 0.9);
  const llave = tramo(f, fBloq - 4, fBloq + 22, Easing.linear);
  const fTraba = fBloq + 22;
  const bloqueo = tramoK(f, fTraba, fTraba + 9, CURVA.rebote);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <MarcoPausa opacidad={1} />
        <Sacudida golpes={[fTraba]} fuerza={12}>
          <Rotulo texto="UN MECANISMO DISTINTO" x={540} y={250} aparece={3} color={M.celeste} tamano={46} />
          <div style={{ position: "absolute", left: 50, top: 330, opacity: tramo(f, 4, 12) }}>
            <CerebroDetallado ancho={230} id="n-cer" actividad={0.4} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={150} cy={420} r={26} fill="none" stroke={M.lima} strokeWidth={5} opacity={tramo(f, 8, 14)} />
            <Trazo d="M 170 438 L 318 560" desde={10} duracion={10} color={M.lima} grosor={5} punteado />
            <Trazo d="M 132 444 L 200 900" desde={12} duracion={10} color={M.lima} grosor={5} punteado />
            <Trazo d="M 540 1122 L 540 1076" desde={fRec + 2} duracion={8} color={ORO_K} grosor={5} />
          </svg>
          <div style={{ position: "absolute", left: 62, top: 522, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color: "#AFC0D8", opacity: tramo(f, 12, 20) }}>zoom: una sinapsis</div>
          <div style={{ position: "absolute", left: SIN.x, top: SIN.y, opacity: tramo(f, 8, 18) }}>
            <SinapsisNMDA ancho={SIN.ancho} f={f} llave={llave} bloqueo={bloqueo} />
          </div>
          <ChipTachado texto="Dopamina" x={540} y={400} desde={fDopa - 3} hasta={fBloq + 4} color="#FF9F43" ancho={250} />
          <ChipTachado texto="Serotonina" x={840} y={400} desde={fSero - 3} hasta={fBloq + 4} color={M.violeta} ancho={290} />
          <Llamada punto={enSin(330, 170)} etiqueta={[318, 700]} texto="Glutamato" desde={22} color={TONO_K.glutamato} tamano={28} />
          <Dato texto="Ketamina = la llave" x={800} y={420} desde={fBloq + 14} color={TONO_K.llave} tamano={32} />
          {[0, 1, 2].map((i) => (
            <Estallido key={i} x={enSin(250 + i * 200, 636)[0]} y={enSin(0, 636)[1]} desde={fInt + i * 3} color={ORO_K} radio={90} cantidad={8} semilla={`int${i}`} />
          ))}
          <Ondas x={540} y={enSin(0, 500)[1]} desde={fTraba} hasta={fTraba + 46} color="255,94,91" radio={330} periodo={22} />
          <Dato texto="Receptor NMDA (interruptor)" x={540} y={1160} desde={fRec} color={ORO_K} tamano={36} />
          <Dato texto="Bloqueo NMDA 🔒" x={540} y={1320} desde={fEne + 4} color={M.coral} tamano={46} />
          <Estallido x={540} y={1320} desde={fEne + 9} color={M.coral} radio={260} cantidad={18} />
        </Sacudida>
      </Panel>
      <Sfx archivo="pop" en={fDopa - 3} volumen={0.2} />
      <Sfx archivo="roce" en={fDopa + 7} volumen={0.2} />
      <Sfx archivo="pop" en={fSero - 3} volumen={0.2} />
      <Sfx archivo="roce" en={fSero + 7} volumen={0.2} />
      <Sfx archivo="whoosh" en={fBloq - 4} volumen={0.18} />
      <Sfx archivo="cerradura" en={fTraba - 3} volumen={0.4} />
      <Sfx archivo="interruptor" en={fTraba + 4} volumen={0.35} />
      <Sfx archivo="ding" en={fEne + 4} volumen={0.13} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Dosis alta y abuso: se corta el cable mente ↔ sentidos (disociación) y la vejiga se daña
// =====================================================================================
// Matute sentado SIN el sillón (para la copia translúcida del desdoble).
const MatuteSolo: React.FC<{ g: Gesto }> = ({ g }) => (
  <>
    <Ubicar x={S.x} y={S.top}>
      <Persona quien="hijo" ancho={S.ancho} sinPiernas {...caraDe(g)} brazoDer={brazoNatural(1, [150, 560])} brazoIzq={brazoNatural(-1, [-150, 560])} brazoDerAdelante brazoIzqAdelante />
    </Ubicar>
    <PiernasSentado x={S.x} />
  </>
);
const ABDOMEN: P2 = [S.x, 1130];
const INSET: P2 = [815, 800];

const Disociacion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAltas = useMomento("altas", 0.04);
  const fBloq = useMomento("bloqueo", 0.14);
  const fCorta = useMomento("corta", 0.2);
  const fDis = useMomento("disociacion", 0.42);
  const fCuerpo = useMomento("cuerpo", 0.56);
  const fAfuera = useMomento("afuera", 0.62);
  const fAbusa = useMomento("abusa", 0.68);
  const fDes = useMomento("desechos", 0.75);
  const fVej = useMomento("vejiga", 0.9);
  const corte = tramoK(f, fCorta, fCorta + 8, CURVA.entra);
  const separa = tramoK(f, fDis - 4, fDis + 26, CURVA.suave) * (1 - tramoK(f, fAbusa - 16, fAbusa - 2, CURVA.suave));
  const dolor = tramo(f, fDes - 4, fDes + 12);
  const oCable = tramo(f, fBloq - 8, fBloq) * (1 - tramo(f, fDis - 12, fDis - 4));
  const ido = Math.max(corte * (1 - tramo(f, fAbusa - 10, fAbusa)), 0);
  const gesto: Gesto = {
    parpado: 1 - 0.45 * ido + 0.1 * dolor,
    mira: [0, 8 - 18 * ido],
    ceno: 0.8 * dolor,
    sorpresa: 0.2 * dolor,
    boca: dolor > 0.4 ? { apertura: 0.26, curva: -14, ancho: 40 } : { apertura: 0.08 + 0.08 * ido, curva: 4 - 4 * ido, ancho: 28 },
  };
  const reposoD = brazoNatural(1, [150, 560]);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fCorta, fDes + 4]} fuerza={12}>
        <LivingFondo dia={0} perchero={false} />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 44% 52%, rgba(22,41,74,0.45) 0%, rgba(7,13,30,0.82) 75%)" }} />
        <Polvo zona={[0, 200, 1080, 1100]} cantidad={20} color="120,200,255" semilla="dis" opacidad={0.45} />
        <MatuteSillon tablet={false} dy={10 * ido} ojosRojos={0.2} g={gesto} brazoD={mezclarBrazo(reposoD, brazoNatural(1, [52, 596]), dolor)} brazoI={mezclarBrazo(brazoNatural(-1, [-150, 560]), brazoNatural(-1, [-60, 606]), dolor)} extra={{ cabeza: Math.sin(f / 40) * 1.5 * (1 - dolor), sudor: dolor }} />
        <Desdoble separa={separa} desplazamiento={[215, -150]} fantasma={<MatuteSolo g={{ parpado: 1.25, sorpresa: 0.7, mira: [-12, 14], boca: { apertura: 0.3, curva: -2, ancho: 30 } }} />} />
      </Sacudida>
      <MarcoPausa opacidad={0} />
      {/* cable mente ↔ sentidos */}
      <div style={{ position: "absolute", inset: 0, opacity: oCable }}>
        <CableCortado a={[348, 400]} b={[716, 400]} corte={corte} f={f} />
        <Chip texto="Mente 🧠" x={236} y={400} o={oCable} borde={M.violeta} tam={38} />
        <Chip texto="Sentidos 👀" x={848} y={400} o={oCable} borde={M.celeste} tam={38} />
      </div>
      <Estallido x={532} y={440} desde={fCorta} color={ORO_K} radio={170} cantidad={16} />
      <Dato texto="Dosis alta · fuera de control" x={540} y={250} desde={fAltas - 2} hasta={fAbusa - 8} color={M.coral} tamano={42} />
      {/* disociación */}
      <Dato texto="DISOCIACIÓN" x={540} y={372} desde={fDis} hasta={fAbusa - 12} color={M.celeste} tamano={50} relleno />
      <Estallido x={540} y={372} desde={fDis + 5} color={M.celeste} radio={260} cantidad={16} />
      <Dato texto="Cuerpo" x={180} y={930} desde={fCuerpo} hasta={fAbusa - 12} color={M.tinta} tamano={36} />
      <Dato texto="Percepción flotando afuera" x={790} y={446} desde={fAfuera - 4} hasta={fAbusa - 12} color={M.celeste} tamano={30} />
      <Ondas x={S.x + 215} y={S.top + 210 - 150} desde={fDis + 10} hasta={fAbusa - 14} color="77,212,236" radio={230} periodo={34} />
      {/* abuso crónico: la vejiga */}
      <Dato texto="Abuso crónico ⚠" x={540} y={250} desde={fAbusa} color={M.coral} tamano={48} relleno />
      <Ondas x={ABDOMEN[0]} y={ABDOMEN[1]} desde={fDes} color="255,94,91" radio={150} periodo={22} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Trazo d={`M ${ABDOMEN[0] + 30} ${ABDOMEN[1] - 20} Q 640 1040 ${INSET[0] - 100} ${INSET[1] + 130}`} desde={fDes + 4} duracion={10} color={M.coral} grosor={6} punteado />
      </svg>
      <Aparecer desde={fDes + 8} x={INSET[0]} y={INSET[1]} tipo="pop" estallido={M.coral}>
        <div style={{ width: 340, height: 340, borderRadius: 170, background: "rgba(10,18,32,0.94)", border: `7px solid ${M.coral}`, boxShadow: `0 0 34px ${M.coral}66`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Vejiga tam={220} dano={tramo(f, fDes + 14, fVej + 34, Easing.linear)} f={f} />
        </div>
      </Aparecer>
      <Dato texto="Vejiga" x={INSET[0]} y={INSET[1] - 196} desde={fVej - 2} color={M.coral} tamano={34} />
      <Dato texto="Abuso crónico → Daño severo en vejiga ⚠" x={540} y={1340} desde={fVej + 8} color={M.coral} tamano={34} />
      <Estallido x={540} y={1340} desde={fVej + 13} color={M.coral} radio={280} cantidad={18} />
      <Sfx archivo="pop" en={fAltas - 2} volumen={0.2} />
      <Sfx archivo="desenchufar" en={fCorta - 1} volumen={0.4} />
      <Sfx archivo="chispa" en={fCorta + 3} volumen={0.25} />
      <Sfx archivo="extraneza" en={fDis - 4} volumen={0.3} />
      <Sfx archivo="whoosh" en={fAbusa - 14} volumen={0.14} />
      <Sfx archivo="sirena" en={fDes} volumen={0.1} duracion={50} />
      <Sfx archivo="notificacion" en={fVej + 8} volumen={0.18} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2: dosis médica controlada → glutamato + BDNF → sinapsis nuevas en horas
// =====================================================================================
const BM = { x: 240, y: 330, k: 0.6 };
const enBM = (u: number, v: number): P2 => [BM.x + u * BM.k, BM.y + v * BM.k];
const PREF = enBM(230, 360);
const NEU = { x: 140, y: 960, ancho: 800 };

const Medica: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMicro = useMomento("microdosis", 0.05);
  const fBloq = useMomento("bloquear", 0.26);
  const fOla = useMomento("ola", 0.4);
  const fGlut = useMomento("glutamato", 0.45);
  const fProt = useMomento("proteinas", 0.5);
  const fCon = useMomento("conexiones", 0.6);
  const fHoras = useMomento("horas", 0.72);
  const fPac = useMomento("pacientes", 0.8);
  const fDep = useMomento("depresiones", 0.86);
  const vivo = tramo(f, fOla, fOla + 24);
  const crece = tramo(f, fCon - 8, fHoras + 18, Easing.linear);
  const puntos: P2[] = [enBM(300, 250), enBM(520, 200), enBM(700, 330), enBM(450, 470)];
  return (
    <AbsoluteFill>
      <FondoPanel acento="255,197,61" centro={[540, 700]}>
        <MarcoPausa opacidad={1} />
        <Dato texto="Dosis médica controlada 🩺" x={540} y={250} desde={fMicro - 4} hasta={fPac - 6} color={M.celeste} tamano={44} />
        <div style={{ position: "absolute", left: BM.x, top: BM.y, filter: `saturate(${(0.3 + 0.7 * vivo).toFixed(2)}) brightness(${(0.72 + 0.28 * vivo).toFixed(2)})`, opacity: tramo(f, 2, 10) }}>
          <CerebroDetallado ancho={1000 * BM.k} actividad={0.1 + 0.9 * vivo} id="m-cer" resaltar={[{ zona: "prefrontal", color: M.lima, fuerza: tramo(f, 10, 22) }, { zona: "frontal", color: ORO_K, fuerza: 0.7 * vivo }]} />
        </div>
        <Llamada punto={PREF} etiqueta={[384, 366]} texto="Corteza prefrontal" desde={14} color={M.lima} tamano={30} />
        <Dato texto="NMDA bloqueado 🔒" x={830} y={835} desde={fBloq} hasta={fPac + 4} color={M.coral} tamano={30} />
        {/* la ola de glutamato y BDNF */}
        <Ondas x={PREF[0]} y={PREF[1]} desde={fOla} hasta={fCon + 20} color="255,197,61" radio={420} periodo={20} cantidad={4} />
        {puntos.map((p, i) => (
          <Estallido key={i} x={p[0]} y={p[1]} desde={fOla + 2 + i * 5} color={i % 2 ? TONO_K.bdnf : ORO_K} radio={150} cantidad={14} semilla={`ola${i}`} />
        ))}
        {puntos.map((p, i) => (
          <Estallido key={`b${i}`} x={p[0]} y={p[1]} desde={fProt + i * 4} color={TONO_K.bdnf} radio={120} cantidad={10} semilla={`prot${i}`} />
        ))}
        <Dato texto="Glutamato + BDNF ↑" x={540} y={905} desde={fGlut} color={ORO_K} tamano={40} />
        <Estallido x={540} y={905} desde={fGlut + 5} color={ORO_K} radio={230} cantidad={16} />
        {/* ramas que crecen y se conectan */}
        <div style={{ position: "absolute", left: NEU.x, top: NEU.y, opacity: tramo(f, fCon - 14, fCon - 4) }}>
          <NeuronasCreciendo ancho={NEU.ancho} crecimiento={crece} f={f} />
        </div>
        <Dato texto="Nuevas sinapsis en horas ✓" x={540} y={1335} desde={fHoras} color={M.lima} tamano={40} />
        <Estallido x={540} y={1335} desde={fHoras + 5} color={M.lima} radio={260} cantidad={18} />
        <Dato texto="Depresiones graves: donde nada más funcionaba" x={540} y={250} desde={fPac} color={M.lima} tamano={31} />
        <Dato texto="Solo con control médico 🩺" x={810} y={835} desde={fDep + 6} color={M.celeste} tamano={29} />
      </FondoPanel>
      <Destello en={fOla} color="255,214,120" fuerza={0.35} />
      <Sfx archivo="pop" en={fMicro - 4} volumen={0.2} />
      <Sfx archivo="cerradura" en={fBloq} volumen={0.25} />
      <Sfx archivo="chispa" en={fOla} volumen={0.3} />
      <Sfx archivo="chispa" en={fProt} volumen={0.22} />
      <Sfx archivo="zumbido" en={fCon - 8} volumen={0.08} duracion={Math.max(10, fHoras + 18 - fCon)} />
      <Sfx archivo="ding" en={fHoras} volumen={0.15} />
      <Sfx archivo="pop" en={fPac} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Cierre visual: la misma llave, dos caras
// =====================================================================================
const Cara: React.FC<{ x: number; desde: number; color: string; titulo: string; texto: string }> = ({ x, desde, color, titulo, texto }) => (
  <Aparecer desde={desde} x={x} y={1235} tipo="sube" estallido={color}>
    <div style={{ width: 470, padding: "16px 10px 20px", borderRadius: 26, background: "rgba(10,18,32,0.92)", border: `5px solid ${color}`, textAlign: "center", boxShadow: `0 0 30px ${color}44` }}>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 50, color }}>{titulo}</div>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 35, color: M.tinta, lineHeight: 1.15 }}>{texto}</div>
    </div>
  </Aparecer>
);

const LlaveEscena: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fLlave = useMomento("llave", 0.15);
  const fDesc = useMomento("desconectarte", 0.4);
  const fRec = useMomento("reconectar", 0.72);
  const izq = tramo(f, fDesc - 4, fDesc + 8);
  const der = tramo(f, fRec - 4, fRec + 8);
  const giro = -30 * tramoK(f, fDesc - 4, fDesc + 8, CURVA.rebote) * (1 - tramoK(f, fRec - 8, fRec, CURVA.suave)) + 30 * tramoK(f, fRec - 4, fRec + 8, CURVA.rebote);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, background: "linear-gradient(#3B1220, #150810)", opacity: 0.35 + 0.65 * izq }} />
      <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, background: "linear-gradient(#0E3526, #06150E)", opacity: 0.35 + 0.65 * der }} />
      <div style={{ position: "absolute", left: 537, top: 0, width: 6, height: 1920, background: "rgba(244,247,251,0.25)" }} />
      <Dato texto="LA MISMA LLAVE QUÍMICA" x={540} y={250} desde={fLlave - 6} color={ORO_K} tamano={44} relleno />
      <Aparecer desde={fLlave - 8} x={540} y={600} tipo="gira" duracion={14} estallido={TONO_K.llave}>
        <Llave tam={400} rot={giro} brillo={0.6 + 0.4 * Math.sin(f / 6)} />
      </Aparecer>
      {/* izquierda: cerebro desconectado */}
      <div style={{ position: "absolute", left: 70, top: 800, opacity: 0.3 + 0.7 * izq, filter: "grayscale(0.85) brightness(0.7)" }}>
        <CerebroDetallado ancho={400} id="l-izq" alarma={0.5 * izq} />
      </div>
      <CableCortado a={[150, 760]} b={[390, 760]} corte={tramoK(f, fDesc, fDesc + 8, CURVA.entra)} f={f} color={M.coral} grosor={10} />
      <Ondas x={270} y={960} desde={fDesc} color="255,94,91" radio={210} periodo={26} />
      <Cara x={270} desde={fDesc + 2} color={M.coral} titulo="Abuso:" texto="desconexión y daño" />
      {/* derecha: cerebro que reconecta */}
      <div style={{ position: "absolute", left: 610, top: 800, opacity: 0.3 + 0.7 * der, filter: `saturate(${0.4 + 0.6 * der})` }}>
        <CerebroDetallado ancho={400} id="l-der" actividad={der} resaltar={[{ zona: "prefrontal", color: VERDE, fuerza: der }]} />
      </div>
      <Ondas x={810} y={960} desde={fRec} color="63,224,143" radio={210} periodo={26} />
      <Estallido x={810} y={940} desde={fRec + 2} color={VERDE} radio={220} cantidad={18} />
      <Cara x={810} desde={fRec + 2} color={VERDE} titulo="Uso médico:" texto="reconexión cerebral" />
      <Sfx archivo="metal" en={fLlave - 6} volumen={0.2} />
      <Sfx archivo="desenchufar" en={fDesc} volumen={0.3} />
      <Sfx archivo="chispa" en={fRec} volumen={0.28} />
      <Sfx archivo="ding" en={fRec + 4} volumen={0.14} />
    </AbsoluteFill>
  );
};

// Aviso legal sobre el cierre con redes (reutilizable: cambiar `lineas`).
export const AvisoInformativo: React.FC<{ desde?: number; lineas: string[]; x?: number; y?: number; ancho?: number }> = ({ desde = 10, lineas, x = 50, y = 1108, ancho = 650 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, padding: "12px 20px 14px", borderRadius: 22, background: "rgba(10,18,32,0.94)", border: `4px solid ${ORO_K}`, opacity: tramo(f, desde, desde + 8), translate: `0px ${(1 - tramoK(f, desde, desde + 10, CURVA.entra)) * 30}px`, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, color: ORO_K, letterSpacing: 1, marginBottom: 6 }}>⚠ AVISO</div>
      {lineas.map((l, i) => (
        <div key={i} style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 27, lineHeight: 1.22, color: M.tinta }}>{l}</div>
      ))}
    </div>
  );
};

const Redes: React.FC<PropsEscena> = () => (
  <AbsoluteFill>
    <RedesBase titulo="¿SABÍAS ESTE DATO? *CONTANOS* Y SEGUINOS EN PLATO LÓGICO" />
    <AvisoInformativo lineas={["Contenido de carácter informativo.", "Nada de lo expresado en este video es una recomendación.", "Su uso médico es solo bajo supervisión de un profesional."]} />
  </AbsoluteFill>
);

export const ESCENAS_KETAMINA: Record<string, React.FC<PropsEscena>> = {
  "ketamina/gancho": Gancho,
  "ketamina/historia": Historia,
  "ketamina/nmda": Nmda,
  "ketamina/disociacion": Disociacion,
  "ketamina/medica": Medica,
  "ketamina/llave": LlaveEscena,
  "ketamina/redes": Redes,
};
