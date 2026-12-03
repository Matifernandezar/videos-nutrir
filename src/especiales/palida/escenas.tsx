// «¿Por qué te da la pálida?» (Plato Lógico).
// Estructura: Matute descompuesto en el living (gancho) → pausa 1: vasos, caída de presión y taquicardia →
// pausa 2: efecto bifásico y amígdala → regreso: se acuesta, levanta las piernas y se le pasa.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { Aparecer, Arteria, CerebroDetallado, CorazonRitmo, CURVA, Dato, Destello, Electro, Estallido, Llamada, Medidor, MonitorVital, Ondas, Sacudida, SiluetaSangre, Tachado, TextoPorPalabras, Trazo, VisionTunel, enSilueta, faseAcelerada, SILUETA, tramoK } from "../kit";
import { M, MarcoPausa } from "../matute/arte";
import { Panel } from "../matute/ep2";
import { Mol, ORO, enRuta } from "../brownie/arte";
import { CABEZA_ACOSTADO, CABEZA_PIE, MundoPalida, PECHO_PIE, RUTA_REGRESO, type EstadoPalida, type P2 } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const LATIDO_RAPIDO = 13; // cuadros entre latidos a ≈ 140 por minuto

const CONGELADO: EstadoPalida = { t: 150, palida: 1, pecho: 1, mira: [0, 6] };

// ---------- 1. Gancho: se apaga la vista, sudor frío, corazón a 140 ----------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTransp = useMomento("transpiras", 0.12);
  const fCorazon = useMomento("corazon", 0.2);
  const fMorir = useMomento("morir", 0.4);
  const fPeligro = useMomento("peligro", 0.55);
  const fAsi = useMomento("asi", 0.62);
  const fCuerpo = useMomento("cuerpo", 0.8);
  const fPalida = useMomento("palida", 0.93);
  const abre = tramo(f, fAsi - 12, fAsi + 6);
  const tunel = (0.42 * tramoK(f, 0, 30, CURVA.entra) + 0.16 * tramo(f, fMorir - 4, fMorir + 8)) * (1 - 0.72 * abre);
  const zoom = lerp(lerp(1.66, 1.48, tramoK(f, 0, 50, CURVA.entra)), 1, abre);
  const palida = 0.7 + 0.3 * tramo(f, 0, fTransp);
  let mira = mezP([0, 10], [8, -4], tramo(f, fCorazon - 4, fCorazon + 6));
  mira = mezP(mira, [-9, 2], tramo(f, fMorir - 4, fMorir + 4));
  mira = mezP(mira, [0, 5], tramo(f, fPeligro, fPeligro + 8));
  const centro: P2 = [440 + (CABEZA_PIE[0] - 440) * zoom, 860 + (CABEZA_PIE[1] + 90 - 860) * zoom];
  const pecho: P2 = [440 + (PECHO_PIE[0] - 440) * zoom, 860 + (PECHO_PIE[1] - 860) * zoom];
  const latidos = Array.from({ length: Math.max(1, Math.floor((fAsi - 8) / LATIDO_RAPIDO)) }, (_, i) => i * LATIDO_RAPIDO);
  const oTitulo = tramo(f, fAsi - 4, fAsi + 4);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[0, fMorir]} fuerza={10}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 1500px", rotate: `${(1 - abre) * Math.sin(f / 13) * 1.3}deg` }}>
          <Zoom origen={[440, 860]} escala={zoom}>
            <MundoPalida t={f} palida={palida} pecho={1} mira={mira} />
          </Zoom>
        </div>
      </Sacudida>
      <Ondas x={pecho[0]} y={pecho[1]} desde={0} hasta={fAsi - 10} color="255,94,91" radio={170} periodo={LATIDO_RAPIDO} cantidad={2} />
      <VisionTunel fuerza={tunel} centro={centro} />
      <Aparecer desde={3} hasta={fAsi - 12} x={806} y={330} tipo="pop">
        <MonitorVital ancho={410} lineas={[{ texto: "140 BPM ↑" }, { texto: "Presión ↓↓", color: ORO }]} ritmo={5} />
      </Aparecer>
      <Dato texto="Se apaga la vista" x={236} y={372} desde={8} hasta={fTransp - 2} color={M.violeta} tamano={34} />
      <Dato texto="Sudor frío" x={150} y={500} desde={fTransp} hasta={fAsi - 10} color={M.celeste} tamano={36} />
      <Dato texto="«Me voy a morir»" x={300} y={1240} desde={fMorir - 2} hasta={fPeligro + 2} color={M.coral} tamano={38} />
      <Dato texto="Tu vida no corre peligro ✓" x={540} y={1250} desde={fPeligro - 2} hasta={fAsi + 30} color={M.lima} tamano={36} />
      {/* título */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 168, padding: "14px 10px 20px", borderRadius: 34, background: "rgba(10,18,32,0.86)", border: `4px solid ${M.lima}`, opacity: oTitulo, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <TextoPorPalabras texto="¿POR QUÉ TE DA" desde={fAsi - 2} tamano={60} fuente={FUENTE_TEXTO} />
        <TextoPorPalabras texto="*«LA* *PÁLIDA»?*" desde={fAsi + 6} tamano={92} fuente={FUENTE_TEXTO} />
      </div>
      <Dato texto="Engaña a tu cuerpo" x={540} y={452} desde={fCuerpo - 8} color={ORO} tamano={36} />
      <Estallido x={540} y={300} desde={fPalida} color={M.lima} radio={260} cantidad={18} />
      {latidos.map((en, i) => (
        <Sfx key={i} archivo="latido" en={en} volumen={i < 5 ? 0.55 : 0.2} />
      ))}
      <Sfx archivo="pitido" en={0} volumen={0.16} />
      <Sfx archivo="pop" en={fTransp} volumen={0.2} />
      <Sfx archivo="golpe" en={fMorir} volumen={0.22} />
      <Sfx archivo="ding" en={fPeligro - 2} volumen={0.16} />
      <Sfx archivo="whoosh" en={fAsi - 10} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1: los vasos se dilatan, la sangre baja a las piernas y el corazón acelera
// =====================================================================================
const ART_Y = 650;
const Vasos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fVasos = useMomento("vasos", 0.12);
  const fDosis = useMomento("dosis", 0.3);
  const fHache = useMomento("hache", 0.42);
  const fDilata = useMomento("dilata", 0.5);
  const fGolpe = useMomento("golpe", 0.66);
  const fBaje = useMomento("baje", 0.8);
  const fPresion = useMomento("presion", 0.9);
  const panel = tramo(f, 2, 14, ease);
  const dilata = tramoK(f, fDilata, fDilata + 16, CURVA.rebote);
  const yMol = ART_Y - (52 + 58 * dilata) - 74;
  return (
    <AbsoluteFill>
      <Zoom origen={PECHO_PIE} escala={1 + 1.5 * panel}>
        <MundoPalida {...CONGELADO} />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Sacudida golpes={[fGolpe]} fuerza={12}>
          <Rotulo texto="TUS VASOS SANGUÍNEOS" x={540} y={236} aparece={Math.min(10, fVasos)} color={M.coral} tamano={44} />
          <Aparecer desde={4} x={540} y={ART_Y} tipo="escala" duracion={14}>
            <div style={{ position: "relative", width: 1000, height: 420 }}>
              <Arteria x={500} y={210} largo={1000} dilata={dilata} flechas={tramo(f, fDilata, fDilata + 6) * (1 - tramo(f, fBaje, fBaje + 10))} />
            </div>
          </Aparecer>
          <Dato texto="Dosis alta de THC" x={540} y={386} desde={fDosis} color={M.lima} tamano={36} />
          {[250, 540, 830].map((x, i) => (
            <Aparecer key={x} desde={fHache + i * 4} x={x} y={yMol + Math.sin(f / 8 + i * 2) * 4} tipo="baja">
              <Mol tipo="thc" tam={128} />
            </Aparecer>
          ))}
          <Estallido x={540} y={ART_Y} desde={fDilata + 4} color={ORO} radio={280} cantidad={18} />
          <Dato texto="Vasodilatación" x={540} y={900} desde={fDilata + 4} color={ORO} tamano={40} />
          <Aparecer desde={fGolpe + 6} x={540} y={1150} tipo="sube">
            <div style={{ position: "relative", width: 420, height: 300 }}>
              <Medidor x={210} y={236} radio={170} valor={lerp(0.56, 0.13, tramoK(f, fBaje, fBaje + 22, CURVA.pesada))} colores={[M.coral, M.lima, ORO]} titulo="Presión arterial" izquierda="baja" derecha="alta" tiembla={1} />
            </div>
          </Aparecer>
          <Dato texto="Baja la presión ↓" x={838} y={1010} desde={fPresion - 4} color={M.coral} tamano={32} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={1} volumen={0.2} />
      <Sfx archivo="pop" en={fDosis} volumen={0.2} />
      <Sfx archivo="golpeblando" en={fDilata + 2} volumen={0.3} />
      <Sfx archivo="pulso" en={fGolpe} volumen={0.22} />
      <Sfx archivo="desenchufar" en={fBaje} volumen={0.22} />
    </AbsoluteFill>
  );
};

const SIL = { x: 110, y: 350, alto: 850 };
const Caida: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fParas = useMomento("paras", 0.06);
  const fCerrado = useMomento("cerrado", 0.2);
  const fSangre = useMomento("sangre", 0.26);
  const fPiernas = useMomento("piernas", 0.36);
  const fMenos = useMomento("menos", 0.44);
  const fCerebro = useMomento("cerebro", 0.5);
  const fPalidez = useMomento("palidez", 0.64);
  const fSudor = useMomento("sudor", 0.72);
  const fNauseas = useMomento("nauseas", 0.82);
  const fTunel = useMomento("tunel", 0.95);
  const sube = tramoK(f, fParas - 2, fParas + 10, CURVA.rebote);
  const cabeza = 1 - 0.88 * tramo(f, fMenos, fCerebro + 10);
  const pCabeza = enSilueta(SIL.x, SIL.y, SIL.alto, SILUETA.cabeza);
  const pPiernas = enSilueta(SIL.x, SIL.y, SIL.alto, [250, 760]);
  const sintomas: [string, number, string][] = [["Palidez", fPalidez, M.tinta], ["Sudor frío", fSudor, M.celeste], ["Náuseas", fNauseas, M.lima], ["Visión de túnel", fTunel, M.violeta]];
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fParas + 8]} fuerza={9}>
          <Rotulo texto="LA SANGRE SE VA A LAS PIERNAS" x={540} y={236} aparece={3} color={M.coral} tamano={38} />
          <div style={{ position: "absolute", inset: 0, opacity: tramo(f, 0, 8), transformOrigin: `${SIL.x + 170}px ${SIL.y + SIL.alto}px`, scale: `${1.06 - 0.06 * sube} ${0.8 + 0.2 * sube}` }}>
            <SiluetaSangre x={SIL.x} y={SIL.y} alto={SIL.alto} cabeza={cabeza} piernas={tramo(f, fSangre + 4, fPiernas + 14)} baja={tramo(f, fSangre, fSangre + 8)} />
          </div>
          <Dato texto="Te parás rápido ↑" x={770} y={410} desde={fParas} color={ORO} tamano={32} />
          <Dato texto="Lugar cerrado" x={770} y={492} desde={fCerrado} color={ORO} tamano={32} />
          <Llamada punto={pPiernas} etiqueta={[500, 1262]} texto="La sangre baja ↓" desde={fPiernas - 4} color={M.coral} tamano={32} />
          <Llamada punto={[pCabeza[0] + 40, pCabeza[1]]} etiqueta={[500, 620]} texto="Menos flujo al cerebro ↓" desde={fMenos} color={M.celeste} tamano={30} />
          {sintomas.map(([texto, desde, color], i) => (
            <Dato key={texto} texto={texto} x={790} y={760 + i * 92} desde={desde} color={color} tamano={36} />
          ))}
        </Sacudida>
      </Panel>
      <VisionTunel fuerza={0.5 * tramo(f, fTunel, fTunel + 12)} centro={[540, 800]} />
      <Sfx archivo="whoosh" en={fParas - 2} volumen={0.2} />
      <Sfx archivo="pop" en={fCerrado} volumen={0.18} />
      <Sfx archivo="ascensor" en={fSangre} volumen={0.2} duracion={50} />
      <Sfx archivo="duda" en={fMenos} volumen={0.22} />
      <Sfx archivo="pop" en={fPalidez} volumen={0.2} />
      <Sfx archivo="pop" en={fSudor} volumen={0.2} />
      <Sfx archivo="pop" en={fNauseas} volumen={0.2} />
      <Sfx archivo="zumbido" en={fTunel} volumen={0.16} duracion={40} />
    </AbsoluteFill>
  );
};

const COR: P2 = [540, 905];
const Taquicardia: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fComp = useMomento("compensar", 0.08);
  const fCorazon = useMomento("corazon", 0.42);
  const fAcel = useMomento("acelerador", 0.58);
  const fTaqui = useMomento("taquicardia", 0.82);
  const rapido = tramo(f, fAcel, fAcel + 14);
  const lentos = Array.from({ length: Math.max(0, Math.ceil((fAcel - 6) / 25)) }, (_, i) => 6 + i * 25).filter((x) => x < fAcel);
  const rapidos = Array.from({ length: 12 }, (_, i) => fAcel + 10 + i * LATIDO_RAPIDO);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fAcel + 2]} fuerza={12}>
          <Rotulo texto="EL CORAZÓN COMPENSA" x={540} y={236} aparece={3} color={M.coral} tamano={44} />
          <Aparecer desde={2} x={280} y={540} tipo="pop">
            <div style={{ position: "relative", width: 340, height: 250 }}>
              <Medidor x={170} y={196} radio={132} valor={0.13} colores={[M.coral, M.lima, ORO]} titulo="Presión" izquierda="baja" derecha="alta" tiembla={1} tamano={26} />
            </div>
          </Aparecer>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <Trazo d="M 470 540 L 600 540 M 574 514 L 604 540 L 574 566" desde={fComp} duracion={10} color={ORO} grosor={9} />
          </svg>
          <Aparecer desde={fComp + 6} x={800} y={540} tipo="pop">
            <div style={{ position: "relative", width: 340, height: 250 }}>
              <Medidor x={170} y={196} radio={132} valor={lerp(0.36, 0.92, tramoK(f, fAcel, fAcel + 20, CURVA.rebote))} colores={[M.celeste, M.lima, M.coral]} titulo="Ritmo" izquierda="lento" derecha="rápido" tiembla={rapido} tamano={26} />
            </div>
          </Aparecer>
          <Ondas x={COR[0]} y={COR[1]} desde={fAcel + 2} color="255,94,91" radio={330} periodo={LATIDO_RAPIDO} />
          <Aparecer desde={Math.max(4, fCorazon - 14)} x={COR[0]} y={COR[1]} tipo="pop">
            <div style={{ position: "relative", width: 10, height: 10 }}>
              <CorazonRitmo x={5} y={5} tam={330} fase={faseAcelerada(f, fAcel, fAcel + 14, 1 / 25, 1 / LATIDO_RAPIDO)} />
            </div>
          </Aparecer>
          <Estallido x={COR[0]} y={COR[1]} desde={fAcel + 2} color={M.coral} radio={300} cantidad={20} />
          <Electro x={190} y={1100} ancho={700} velocidad={2} o={tramo(f, fCorazon - 6, fCorazon + 2) * (1 - rapido)} />
          <Electro x={190} y={1100} ancho={700} velocidad={5} o={rapido} />
          <Dato texto="Taquicardia refleja ↑↑" x={540} y={1290} desde={fTaqui} color={M.coral} tamano={40} />
          <Estallido x={540} y={1290} desde={fTaqui + 4} color={M.coral} radio={220} />
        </Sacudida>
        <Destello en={fAcel + 2} color="255,94,91" fuerza={0.28} />
      </Panel>
      <Sfx archivo="pop" en={fComp} volumen={0.2} />
      {lentos.map((en, i) => (
        <Sfx key={`l${i}`} archivo="latido" en={en} volumen={0.3} />
      ))}
      <Sfx archivo="motor" en={fAcel} volumen={0.14} duracion={30} />
      {rapidos.map((en, i) => (
        <Sfx key={`r${i}`} archivo="latido" en={en} volumen={0.5} />
      ))}
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2: el efecto bifásico y la amígdala
// =====================================================================================
const CB = { x: 160, y: 380, ancho: 760 };
const enCb = (u: number, v: number): P2 => [CB.x + (u * CB.ancho) / 1000, CB.y + (v * CB.ancho) / 1000];
const AMIG = enCb(470, 540);
const ETQ_AMIG: P2 = [480, 972];

const Amigdala: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTrampa = useMomento("trampa", 0.1);
  const fBajas = useMomento("bajas", 0.3);
  const fRelaja = useMomento("relaja", 0.42);
  const fAltas = useMomento("altas", 0.54);
  const fContrario = useMomento("contrario", 0.66);
  const fAmig = useMomento("amigdala", 0.8);
  const fAlarma = useMomento("alarma", 0.92);
  const enc = tramo(f, fAmig - 4, fAmig + 6);
  const aguja = lerp(lerp(0.5, 0.13, tramoK(f, fBajas, fBajas + 14, CURVA.pesada)), 0.9, tramoK(f, fAltas, fAltas + 16, CURVA.rebote));
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fAmig]} fuerza={10}>
          <Rotulo texto="LA SEGUNDA TRAMPA: TU CABEZA" x={540} y={236} aparece={Math.max(3, fTrampa - 6)} color={M.violeta} tamano={38} />
          <Aparecer desde={0} x={540} y={CB.y + CB.ancho * 0.4} tipo="escala" duracion={14}>
            <div style={{ filter: `brightness(${0.9 + 0.12 * enc})` }}>
              <CerebroDetallado ancho={CB.ancho} actividad={0.25 + 0.5 * tramo(f, fAltas, fAltas + 12)} alarma={0.55 * tramo(f, fAlarma, fAlarma + 10)} resaltar={[{ zona: "amigdala", color: M.coral, fuerza: enc * (0.75 + 0.25 * Math.sin(f / 3)) }]} id="pa" />
            </div>
          </Aparecer>
          <Ondas x={AMIG[0]} y={AMIG[1]} desde={fAmig} color="255,94,91" radio={150} periodo={18} />
          <Estallido x={AMIG[0]} y={AMIG[1]} desde={fAmig} color={M.coral} radio={170} cantidad={14} />
          <Llamada punto={AMIG} etiqueta={ETQ_AMIG} texto="Amígdala · alarma del miedo" desde={fAmig} color={M.coral} tamano={30} />
          <Aparecer desde={fBajas - 12} x={540} y={1200} tipo="sube">
            <div style={{ position: "relative", width: 400, height: 280 }}>
              <Medidor x={200} y={214} radio={150} valor={aguja} colores={[M.lima, ORO, M.coral]} titulo="Dosis de THC" izquierda="baja" derecha="alta" tiembla={tramo(f, fAltas + 10, fAltas + 16)} />
            </div>
          </Aparecer>
          <Dato texto="Dosis baja: calma" x={222} y={1070} desde={fRelaja - 4} color={M.lima} tamano={32} />
          <Dato texto="Dosis alta: alarma ⚠" x={842} y={1070} desde={fContrario - 4} color={M.coral} tamano={32} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={0} volumen={0.18} />
      <Sfx archivo="ding" en={fRelaja - 4} volumen={0.16} />
      <Sfx archivo="extraneza" en={fContrario - 4} volumen={0.22} />
      <Sfx archivo="pulso" en={fAmig} volumen={0.28} />
      <Sfx archivo="sirena" en={fAlarma} volumen={0.1} duracion={36} />
    </AbsoluteFill>
  );
};

const COR2: P2 = [540, 1190];
const Panico: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fSiente = useMomento("siente", 0.14);
  const fCorazon = useMomento("corazon", 0.22);
  const fMil = useMomento("mil", 0.36);
  const fPanico = useMomento("panico", 0.66);
  const fCreer = useMomento("creer", 0.8);
  const fPeligro = useMomento("peligro", 0.9);
  const fReal = useMomento("real", 0.96);
  const panico = tramo(f, fPanico, fPanico + 8);
  const corazon = Math.max(2, fCorazon - 12);
  const latidos = Array.from({ length: 14 }, (_, i) => corazon + 6 + i * LATIDO_RAPIDO);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fPanico]} fuerza={16}>
          <Rotulo texto="LA SEGUNDA TRAMPA: TU CABEZA" x={540} y={236} aparece={-30} color={M.violeta} tamano={38} />
          <div style={{ position: "absolute", left: CB.x, top: CB.y }}>
            <CerebroDetallado ancho={CB.ancho} actividad={0.75} alarma={0.55 + 0.45 * panico} resaltar={[{ zona: "amigdala", color: M.coral, fuerza: 0.75 + 0.25 * Math.sin(f / 3) }]} id="pa" />
          </div>
          <Ondas x={AMIG[0]} y={AMIG[1]} desde={-10} color="255,94,91" radio={150 + 90 * panico} periodo={18 - 6 * panico} />
          <Llamada punto={AMIG} etiqueta={ETQ_AMIG} texto="Amígdala · alarma del miedo" desde={-40} color={M.coral} tamano={30} />
          {/* el latido sube como señal hasta la amígdala */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <Trazo d={`M ${COR2[0]} ${COR2[1] - 110} C ${COR2[0] + 60} 1000 ${AMIG[0] + 70} 900 ${AMIG[0]} ${AMIG[1] + 14}`} desde={fSiente} duracion={12} color={M.coral} grosor={6} punteado />
            {Array.from({ length: 4 }, (_, i) => {
              const u = ((f - fSiente) / 22 + i / 4) % 1;
              const a: P2 = [COR2[0] + 34 * Math.sin(Math.PI * u), lerp(COR2[1] - 110, AMIG[1] + 14, u)];
              return f >= fSiente + 6 ? <circle key={i} cx={lerp(a[0], AMIG[0], u * u)} cy={a[1]} r={12} fill="#FFB0A4" opacity={Math.min(1, u * 5) * Math.min(1, (1 - u) * 5)} /> : null;
            })}
          </svg>
          <Aparecer desde={corazon} x={COR2[0]} y={COR2[1]} tipo="pop">
            <div style={{ position: "relative", width: 10, height: 10 }}>
              <CorazonRitmo x={5} y={5} tam={190} fase={f / LATIDO_RAPIDO} />
            </div>
          </Aparecer>
          <Dato texto="Latidos a mil" x={826} y={1190} desde={fMil - 4} color={M.coral} tamano={34} />
          <Aparecer desde={fPanico} x={820} y={1050} tipo="pop" estallido={M.coral}>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 70, color: M.coral, textShadow: "0 5px 0 #6E1418, 0 0 26px rgba(255,94,91,0.7)", whiteSpace: "nowrap", rotate: "-4deg" }}>¡PÁNICO!</div>
          </Aparecer>
          <Aparecer desde={fPeligro - 2} x={236} y={1090} tipo="pop">
            <div style={{ position: "relative", padding: "12px 26px", borderRadius: 18, background: "rgba(10,18,32,0.92)", border: `5px solid ${ORO}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: ORO, whiteSpace: "nowrap" }}>
              ⚠ PELIGRO
              <Tachado desde={fPeligro + 8} ancho={300} alto={78} />
            </div>
          </Aparecer>
          <Dato texto="Falsa alarma ✓" x={236} y={1190} desde={fReal} color={M.lima} tamano={34} />
          <Dato texto="Lee los latidos como peligro" x={540} y={1326} desde={fCreer - 4} color={M.violeta} tamano={30} />
        </Sacudida>
        <Destello en={fPanico} color="255,94,91" fuerza={0.4} />
      </Panel>
      {latidos.map((en, i) => (
        <Sfx key={i} archivo="latido" en={en} volumen={0.4} />
      ))}
      <Sfx archivo="sirena" en={fPanico} volumen={0.16} duracion={40} />
      <Sfx archivo="pop" en={fPeligro - 2} volumen={0.2} />
      <Sfx archivo="roce" en={fPeligro + 8} volumen={0.3} />
    </AbsoluteFill>
  );
};

// ---------- Regreso: se acuesta, levanta las piernas y se corta el circuito ----------
const Solucion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fLuchar = useMomento("luchar", 0.22);
  const fAcost = useMomento("acostarse", 0.42);
  const fLevantar = useMomento("levantar", 0.52);
  const fPiernas = useMomento("piernas", 0.64);
  const fDevuelve = useMomento("devuelve", 0.7);
  const fCerebro = useMomento("cerebro", 0.84);
  const fCorta = useMomento("corta", 0.9);
  const zoom = lerp(2.5, 1, tramoK(f, 0, 16, CURVA.entra));
  const acostado = tramo(f, fAcost, fAcost + 9);
  const mejora = tramo(f, fCerebro - 6, fCerebro + 26);
  const flujo = tramo(f, fDevuelve, fDevuelve + 8);
  let mira = mezP([0, 6], [10, 4], tramo(f, fLevantar, fLevantar + 8));
  mira = mezP(mira, [0, 4], tramo(f, fCerebro, fCerebro + 10));
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fAcost + 8]} fuerza={8}>
        <Zoom origen={PECHO_PIE} escala={zoom}>
          <MundoPalida t={150 + f} palida={1 - mejora} pecho={1} acostado={acostado} piernas={tramoK(f, fLevantar, fPiernas + 4, CURVA.suave)} alivio={mejora} mira={mira} />
        </Zoom>
      </Sacudida>
      {/* la sangre regresa de las piernas a la cabeza */}
      {Array.from({ length: 9 }, (_, i) => {
        const u = ((f - fDevuelve) / 34 + i / 9) % 1;
        const p = enRuta(RUTA_REGRESO, u);
        const o = flujo * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6);
        return f >= fDevuelve ? <div key={i} style={{ position: "absolute", left: p[0] - 13, top: p[1] - 13 + Math.sin(f / 4 + i) * 5, width: 26, height: 26, borderRadius: 13, background: "#FF9A5B", boxShadow: "0 0 22px #FF7A3D, 0 0 6px #FFE0B0 inset", opacity: o }} /> : null;
      })}
      <Ondas x={CABEZA_ACOSTADO[0]} y={CABEZA_ACOSTADO[1]} desde={fCerebro} hasta={fCerebro + 50} color="255,154,91" radio={170} periodo={22} />
      <VisionTunel fuerza={0.44 * (1 - tramo(f, fDevuelve + 8, fCerebro + 14))} centro={acostado > 0.5 ? [CABEZA_ACOSTADO[0] + 200, CABEZA_ACOSTADO[1] - 60] : [CABEZA_PIE[0], CABEZA_PIE[1] + 90]} />
      <Dato texto="No luches contra la sensación" x={540} y={300} desde={fLuchar - 4} hasta={fAcost + 6} color={M.violeta} tamano={36} />
      <Dato texto="Acostate" x={300} y={820} desde={fAcost + 8} color={M.lima} tamano={38} />
      <Dato texto="Piernas arriba ↑" x={810} y={850} desde={fPiernas - 4} color={M.lima} tamano={36} />
      <Aparecer desde={fCerebro + 8} x={540} y={330} tipo="pop" estallido={M.lima}>
        <div style={{ padding: "14px 34px", borderRadius: 999, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.lima}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: M.tinta, whiteSpace: "nowrap", boxShadow: `0 10px 30px rgba(0,0,0,0.45), 0 0 26px ${M.lima}55` }}>Flujo cerebral restaurado ✓</div>
      </Aparecer>
      <Aparecer desde={fCorta} x={828} y={560} tipo="pop">
        <MonitorVital ancho={330} lineas={[{ texto: "Ritmo ↓" }]} ritmo={2} alerta={0} color={M.lima} tamano={40} />
      </Aparecer>
      <Sfx archivo="whoosh" en={0} volumen={0.2} />
      <Sfx archivo="golpeblando" en={fAcost + 6} volumen={0.32} />
      <Sfx archivo="roce" en={fLevantar} volumen={0.25} />
      <Sfx archivo="ascensor" en={fDevuelve} volumen={0.18} duracion={40} />
      <Sfx archivo="ding" en={fCerebro + 8} volumen={0.2} />
      <Sfx archivo="notificacion" en={fCorta} volumen={0.18} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMand = useMomento("mandaselo", 0.38);
  const fDijo = useMomento("amigo", 0.6);
  const mira = mezP([0, 4], [6, -8], tramo(f, fDijo, fDijo + 8));
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <MundoPalida t={400 + f} palida={0} pecho={1} acostado={1} piernas={1} alivio={1} mira={mira} />
      <Dato texto="Contanos tu peor «pálida» ↓" x={540} y={330} desde={3} hasta={fMand - 4} color={M.lima} tamano={42} />
      <Dato texto="Mandáselo o etiquetá a ese amigo" x={540} y={330} desde={fMand + 2} color={M.lima} tamano={42} />
      <Aparecer desde={fDijo + 2} x={540} y={640} tipo="pop" estallido={M.violeta}>
        <div style={{ width: 760, padding: "22px 20px 26px", borderRadius: 36, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.violeta}`, boxShadow: "0 12px 34px rgba(0,0,0,0.5)", display: "flex", justifyContent: "center" }}>
          <TextoPorPalabras texto="Al que *siempre* le agarra *la* *pálida*" desde={fDijo + 6} tamano={52} fuente={FUENTE_TEXTO} ancho={700} acento={M.violeta} />
        </div>
      </Aparecer>
      <Sfx archivo="pop" en={3} volumen={0.2} />
      <Sfx archivo="whoosh" en={fMand} volumen={0.16} />
      <Sfx archivo="duda" en={fDijo + 2} volumen={0.22} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="CONTANOS TU PEOR PÁLIDA Y *SEGUINOS* EN PLATO LÓGICO" />;

export const ESCENAS_PALIDA: Record<string, React.FC<PropsEscena>> = {
  "palida/gancho": Gancho,
  "palida/vasos": Vasos,
  "palida/caida": Caida,
  "palida/taquicardia": Taquicardia,
  "palida/amigdala": Amigdala,
  "palida/panico": Panico,
  "palida/solucion": Solucion,
  "palida/cta": Cta,
  "palida/redes": Redes,
};
