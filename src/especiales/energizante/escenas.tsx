// «La trampa de mezclar alcohol con energizante» (Plato Lógico), regla 80 % hook.
// Estructura: juntada nocturna (Matute sirve una lata genérica en un vaso con hielo, toma, se le enciende un tablero
// «alerta al máximo / coordinación baja» y apoya el vaso en el aire) → el triple → PAUSA en el fondo azul espacial:
// balanza (¿uno anula al otro? MITO) → cerebro que se apaga (depresor) → tablero de auto con la luz de cansancio = freno →
// la cafeína tapa los receptores de adenosina → batería llena vs. coordinación baja → cinta negra sobre la luz que sigue
// titilando → hígado a velocidad fija + alcoholemia igual → 3× riesgo → corazón y deshidratación →
// regreso a la juntada: Matute elige el vaso de agua → el amigo de la lata → cierre con redes.
// Latas, vasos y botellas genéricos, sin marcas.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { AvisoInformativo } from "../ketamina/escenas";
import { AMIGO } from "../cerveza/escenas";
import { HigadoLab } from "../brownie/arte";
import { M, MarcoPausa } from "../matute/arte";
import { MatuteDePie, Panel, REPOSO_D, REPOSO_I, type Gesto } from "../matute/ep2";
import { Mano, brazoNatural, mezclarBrazo, posMano, type Brazo } from "../ojos-rojos/personajes";
import {
  ADENOSINA_ATOMOS, ADENOSINA_ENLACES, Alerta, BalanzaPlatos, BarraNivel, Bateria, BotellaLicorG, CAFEINA_ATOMOS, CAFEINA_ENLACES, CerebroDetallado,
  Chorro, ColumnaDato, CorazonRitmo, CURVA, Destello, Electro, EngranajeG, Estallido, Estrellas, ETANOL_ATOMOS, ETANOL_ENLACES, Gotas, LataG, LIQUIDO,
  Medidor, MesaBistro, MoleculaBolas, Ondas, Pildora, Placa, ReceptorMembrana, Sacudida, Sello, TableroAuto, Tachado, VasoTrago, VasoTragoG,
  VidrioRoto, estiloEntrada, faseAcelerada, lerp, tramoK,
} from "../kit";
import { BolSnacksG, JuntadaNoche, PIE_JUNTADA } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- Matute de pie junto a la mesa de la juntada ----------
const MAT = { x: 400, top: 455 };
const K = 560 / 600;
const enP = (u: P2): P2 => [MAT.x + u[0] * K, MAT.top + (u[1] + 40) * K];
const aU = (p: P2): P2 => [(p[0] - MAT.x) / K, (p[1] - MAT.top) / K - 40];
const MESA = { x: 830, y: 1085, ancho: 400 };
const SOBRE = MESA.y + 14; // base de lo que se apoya en la mesa
const VASO_AGUA: P2 = [690, SOBRE + 18];
const VASO_ANCHO = 100; // unidades del personaje
const VASO_MEDIO = 52; // de la mano a la base del vaso (unidades)
const LATA_ALTO = 170;

// brazos clave
const B_VASO_PECHO = brazoNatural(1, [105, 560]);
const B_VASO_BOCA = brazoNatural(1, [52, 292]);
const B_LATA_SIRVE = brazoNatural(-1, [-35, 395]);
const B_LATA_COSTADO = brazoNatural(-1, [-185, 600]);
const SOLTAR: P2 = [585, 1032]; // donde «apoya» el vaso: en el aire, al lado de la mesa
const B_VASO_SUELTA = brazoNatural(1, aU(SOLTAR));
const B_AGUA_MESA = brazoNatural(1, aU([VASO_AGUA[0], VASO_AGUA[1] - VASO_MEDIO * K]));

// objetos en la mano (coordenadas de la mano; el vaso se agarra por la mitad)
const vasoEnMano = (id: string, nivel: number, t: number, rot = 0, liquido: string = LIQUIDO.energizante, hielo = 3) => (
  <g transform={`rotate(${rot}) translate(0 ${VASO_MEDIO})`}>
    <VasoTragoG ancho={VASO_ANCHO} nivel={nivel} liquido={liquido} hielo={hielo} t={t} id={id} rot={rot} />
  </g>
);
const lataEnMano = (id: string, rot = 0) => (
  <g transform={`rotate(${rot}) translate(0 ${LATA_ALTO / 2})`}>
    <LataG alto={LATA_ALTO} id={id} gotas />
  </g>
);
// pico de la lata (unidades del personaje) para una mano y un giro
const picoEnMano = (mano: P2, rot: number): P2 => {
  const a = (rot * Math.PI) / 180;
  const px = -LATA_ALTO * 0.055;
  const py = -LATA_ALTO / 2;
  return [mano[0] + px * Math.cos(a) - py * Math.sin(a), mano[1] + px * Math.sin(a) + py * Math.cos(a)];
};

type EstadoJuntada = {
  g?: Gesto;
  bI?: Brazo;
  bD?: Brazo;
  objI?: React.ReactNode;
  objD?: React.ReactNode;
  sobreCara?: boolean;
  aguaEnMesa?: boolean;
  charco?: boolean;
  lataMesa?: boolean;
};
const MundoJuntada: React.FC<EstadoJuntada> = ({ g = {}, bI = REPOSO_I, bD = REPOSO_D, objI, objD, sobreCara = false, aguaEnMesa = true, charco = false, lataMesa = false }) => (
  <>
    <JuntadaNoche />
    <MesaBistro x={MESA.x} y={MESA.y} ancho={MESA.ancho} piso={PIE_JUNTADA} tapa={["#B98A5E", "#7A5536"]} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <g transform={`translate(${MESA.x + 110} ${SOBRE - 8})`}>
        <BotellaLicorG alto={250} nivel={0.6} id="j-bot" />
      </g>
      <g transform={`translate(${MESA.x + 10} ${SOBRE + 4})`}>
        <BolSnacksG ancho={140} />
      </g>
      {lataMesa ? (
        <g transform={`translate(${MESA.x + 160} ${SOBRE + 26})`}>
          <LataG alto={150} id="j-lata2" />
        </g>
      ) : null}
    </svg>
    {aguaEnMesa ? <VasoTrago x={VASO_AGUA[0]} y={VASO_AGUA[1]} ancho={VASO_ANCHO * K} nivel={0.82} liquido={LIQUIDO.agua} hielo={2} burbujas={false} id="j-agua" /> : null}
    {charco ? <VidrioRoto x={SOLTAR[0] - 10} y={PIE_JUNTADA + 20} desde={-80} /> : null}
    <MatuteDePie x={MAT.x} top={MAT.top} t={0} g={g} brazoI={bI} brazoD={bD} extra={{ ojosRojos: 0, objetoIzq: objI, objetoDer: objD, brazoDerSobreCara: sobreCara }} />
  </>
);

// ---------- tablero doble (sobre la cabeza): alerta ⚡ vs. coordinación ↓ ----------
const TableroDoble: React.FC<{ x: number; y: number; desde: number; alerta: number; coord: number; escala?: number; hasta?: number }> = ({ x, y, desde, alerta, coord, escala = 1, hasta }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const sale = hasta !== undefined ? 1 - tramo(f, hasta, hasta + 8) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, ...estiloEntrada(f, desde, "pop", 12), opacity: sale * Math.min(1, (f - desde) / 6) }}>
      <div style={{ position: "absolute", left: 0, top: 0, scale: String(escala) }}>
        <div style={{ position: "absolute", left: -340, top: -180, width: 680, height: 360, borderRadius: 30, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.lima}`, boxShadow: `0 16px 40px rgba(0,0,0,0.5), 0 0 30px ${M.lima}33` }} />
        <Bateria x={0} y={-82} ancho={250} valor={alerta} titulo="SENSACIÓN DE ALERTA ⚡" color={M.lima} brillo={alerta} />
        <BarraNivel x={0} y={88} ancho={470} valor={coord} titulo="COORDINACIÓN REAL" nota="↓" />
      </div>
    </div>
  );
};

// =====================================================================================
// 1. Gancho: sirve, toma, tablero, y apoya el vaso en el aire
// =====================================================================================
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fEnergizante = useMomento("energizante", 0.2);
  const fDespeja = useMomento("despeja", 0.36);
  const fCabeza = useMomento("cabeza", 0.46);
  const fConvierte = useMomento("convierte", 0.6);
  const fBorracho = useMomento("borracho", 0.76);
  // sirve
  const finSirve = Math.max(34, Math.min(fEnergizante + 16, fDespeja - 24));
  const chorro = tramoK(f, 3, 9, CURVA.entra);
  const corte = tramoK(f, finSirve - 4, finSirve + 2, CURVA.sale);
  const nivel = lerp(0.12, 0.78, tramoK(f, 6, finSirve, CURVA.suave));
  // toma un sorbo
  const sorbo0 = finSirve + 2;
  const sube = tramoK(f, sorbo0, sorbo0 + 12, CURVA.suave);
  const finSorbo = Math.max(sorbo0 + 22, fDespeja + 4);
  const baja = tramoK(f, finSorbo, finSorbo + 10, CURVA.suave);
  const tilt = -32 * sube * (1 - baja);
  // lo lleva a la mesa… pero queda en el aire
  const va0 = Math.max(finSorbo + 10, fConvierte - 12);
  const fSuelta = Math.max(va0 + 14, fBorracho - 20);
  const va = tramoK(f, va0, fSuelta, CURVA.suave);
  const vuelve = tramoK(f, fSuelta + 18, fSuelta + 32, CURVA.suave);
  const enMano = f < fSuelta;
  const fCae = fSuelta;
  const tCae = Math.max(0, f - fCae);
  const g = 2.2;
  const baseSuelta: P2 = [SOLTAR[0], SOLTAR[1] + VASO_MEDIO * K];
  const yCae = Math.min(PIE_JUNTADA + 14, baseSuelta[1] + 0.5 * g * tCae * tCae);
  const fChoque = fCae + Math.ceil(Math.sqrt((2 * (PIE_JUNTADA + 14 - baseSuelta[1])) / g));
  const roto = f >= fChoque;
  // brazos
  const bD0 = mezclarBrazo(mezclarBrazo(B_VASO_PECHO, B_VASO_BOCA, sube), B_VASO_PECHO, baja);
  const bD = mezclarBrazo(mezclarBrazo(bD0, B_VASO_SUELTA, va), REPOSO_D, vuelve);
  const bI = mezclarBrazo(B_LATA_SIRVE, B_LATA_COSTADO, tramoK(f, finSirve, finSirve + 12, CURVA.suave));
  const rotLata = 118 * (1 - tramoK(f, finSirve - 2, finSirve + 10, CURVA.suave));
  const manoI = posMano(-1, bI);
  const pico = enP(picoEnMano(manoI, rotLata));
  const bocaVaso = enP([posMano(1, B_VASO_PECHO)[0], posMano(1, B_VASO_PECHO)[1]]);
  // expresión
  const alerta = tramoK(f, fDespeja + 2, fDespeja + 22, CURVA.entra);
  const susto = tramoK(f, fChoque, fChoque + 6, CURVA.rebote);
  const gesto: Gesto = {
    parpado: lerp(1, 1.22, alerta) - 0.9 * sube * (1 - baja) * (f > sorbo0 + 8 ? 0.4 : 0),
    sorpresa: 0.25 * alerta + 0.6 * susto,
    mira: susto > 0 ? [10, 16] : va > 0.05 ? [12, 10] : sube > 0.5 && baja < 0.5 ? [0, 4] : [4, 12],
    boca: susto > 0.05 ? { apertura: 0.35 * susto, curva: lerp(16, -8, susto), ancho: 34 } : { apertura: 0.08 + 0.06 * alerta, curva: 4 + 14 * alerta, ancho: 38 + 8 * alerta },
  };
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fChoque]} fuerza={9}>
        <Zoom origen={[560, 900]} escala={1.06 - 0.04 * tramo(f, 0, 200)}>
          <MundoJuntada g={gesto} bI={bI} bD={bD} objI={lataEnMano("g-lata", rotLata)} objD={enMano ? vasoEnMano("g-vaso", nivel - 0.1 * sube * (f > sorbo0 + 10 ? 1 : 0), f, tilt) : undefined} sobreCara={sube > 0.3 && baja < 0.7} />
          <Chorro desde={pico} hasta={[bocaVaso[0], bocaVaso[1] - 10]} avance={chorro} corte={corte} color={LIQUIDO.energizante} grosor={11} t={f} />
          {!enMano && !roto ? <VasoTrago x={baseSuelta[0] + 0.6 * tCae} y={yCae} ancho={VASO_ANCHO * K} nivel={0.66} liquido={LIQUIDO.energizante} rot={Math.min(80, tCae * 4)} id="g-cae" /> : null}
          <VidrioRoto x={SOLTAR[0] + 14} y={PIE_JUNTADA + 14} desde={fChoque} liquido={LIQUIDO.energizante} />
        </Zoom>
      </Sacudida>
      {/* portada: el tema desde el cuadro 0 */}
      <div style={{ position: "absolute", left: 540, top: 250, translate: "-50% -50%", padding: "18px 34px", borderRadius: 26, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.ambar}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 54, color: M.tinta, whiteSpace: "nowrap", opacity: 1 - tramo(f, fDespeja - 6, fDespeja) }}>
        ALCOHOL + ENERGIZANTE <span style={{ color: M.ambar }}>⚡</span> = ¿?
      </div>
      <TableroDoble x={560} y={300} desde={fDespeja} alerta={lerp(0.25, 1, alerta)} coord={lerp(0.85, 0.2, tramoK(f, fCabeza, fCabeza + 20, CURVA.suave))} hasta={fChoque + 2} />
      <Sello texto="«BORRACHO DESPIERTO»" x={540} y={330} desde={fChoque + 2} color={M.coral} tamano={64} rot={-7} />
      <Estallido x={540} y={330} desde={fChoque + 2} color={M.coral} radio={420} />
      <Destello en={fChoque} color="255,255,255" fuerza={0.3} />
      <Sfx archivo="burbujas" en={2} volumen={0.22} duracion={finSirve} />
      <Sfx archivo="sorbo" en={sorbo0 + 10} volumen={0.3} />
      <Sfx archivo="rayo" en={fDespeja + 2} volumen={0.22} />
      <Sfx archivo="pitido" en={fCabeza + 6} volumen={0.12} />
      <Sfx archivo="whoosh" en={fSuelta} volumen={0.16} />
      <Sfx archivo="vidrio" en={fChoque} volumen={0.4} />
      <Sfx archivo="golpegrave" en={fChoque + 2} volumen={0.24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 2. El triple: tres vasos que caen sobre la barra, uno atrás de otro
// =====================================================================================
const Triple: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTomes = useMomento("piden", 0.22);
  const fTres = useMomento("tres", 0.42);
  const fVeces = useMomento("veces", 0.58);
  const fCuenta = useMomento("riesgo", 0.7);
  const llegadas = [fTomes, fTres, Math.max(fTres + 6, fVeces - 2)];
  const BARRA = 1190;
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={llegadas} fuerza={6}>
        <div style={{ position: "absolute", inset: 0, filter: "blur(8px)" }}>
          <Zoom origen={[700, 900]} escala={1.5}>
            <MundoJuntada g={{ parpado: 1.2, mira: [10, 12], boca: { apertura: 0.1, curva: 16, ancho: 46 } }} charco aguaEnMesa />
          </Zoom>
        </div>
        <AbsoluteFill style={{ background: "rgba(10,18,32,0.35)" }} />
        {/* barra de madera en primer plano */}
        <div style={{ position: "absolute", left: -20, right: -20, top: BARRA - 10, height: 300, background: "linear-gradient(180deg, #B98A5E 0%, #7A5536 30%, #4A3220 100%)", boxShadow: "0 -6px 20px rgba(0,0,0,0.4)" }} />
        <div style={{ position: "absolute", left: -20, right: -20, top: BARRA - 10, height: 12, background: "rgba(255,255,255,0.22)" }} />
        {llegadas.map((l, i) => {
          if (f < l) return null;
          const caida = tramoK(f, l, l + 7, CURVA.sale);
          const y = lerp(BARRA - 520, BARRA + 6, caida);
          return <VasoTrago key={i} x={250 + i * 290} y={y} ancho={210} nivel={0.8} liquido={LIQUIDO.energizante} hielo={3} id={`tr-${i}`} />;
        })}
        {llegadas.map((l, i) => (
          <Estallido key={i} x={250 + i * 290} y={BARRA - 100} desde={l + 7} color={M.ambar} radio={180} semilla={`tr${i}`} />
        ))}
      </Sacudida>
      <div style={{ position: "absolute", left: 540, top: 430, translate: "-50% -50%", textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, color: M.ambar, WebkitTextStroke: "8px #0A1220", textShadow: "0 10px 0 #0A1220, 0 0 40px rgba(255,197,61,0.6)", ...estiloEntrada(f, fVeces, "pop", 10) }}>
        <div style={{ fontSize: 200, lineHeight: 1 }}>3×</div>
        <div style={{ fontSize: 76, color: M.tinta, WebkitTextStroke: "5px #0A1220" }}>RIESGO</div>
      </div>
      <Pildora texto="MÁS RIESGO DE TOMAR DE MÁS ⚠" x={540} y={640} desde={fCuenta} color={M.coral} tamano={44} />
      {llegadas.map((l, i) => (
        <Sfx key={i} archivo="vidrio" en={l + 6} volumen={0.16} duracion={14} />
      ))}
      <Sfx archivo="golpe" en={llegadas[2] + 7} volumen={0.2} />
      <Sfx archivo="pop" en={fCuenta} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 3. Pausa: ¿uno anula al otro? (balanza) — MITO
// =====================================================================================
const CABEZA_M = enP([0, 180]);
const ErrorEsc: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fError = useMomento("error", 0.15);
  const fAnula = useMomento("anula", 0.7);
  const fOtro = useMomento("otro", 0.9);
  const panel = tramo(f, 2, 16);
  const vaiven = Math.sin(f / 6) * 0.5 * (1 - tramoK(f, fAnula - 10, fAnula + 4, CURVA.suave));
  return (
    <AbsoluteFill>
      <Zoom origen={CABEZA_M} escala={1 + 2.2 * panel}>
        <MundoJuntada g={{ parpado: 1.2, sorpresa: 0.6, mira: [10, 16], boca: { apertura: 0.3, curva: -8, ancho: 34 } }} charco />
      </Zoom>
      <MarcoPausa opacidad={panel * (1 - tramo(f, 30, 40))} />
      <Panel o={panel}>
        <Estrellas o={0.75} cantidad={60} semilla="en-e" />
        <Rotulo texto="¿UNO ANULA AL OTRO?" x={540} y={250} aparece={Math.min(8, fError)} color={M.ambar} tamano={54} />
        <div style={{ position: "absolute", inset: 0, opacity: tramo(f, 6, 16) }}>
          <BalanzaPlatos
            x={540}
            y={640}
            ancho={720}
            altoPie={560}
            inclinacion={vaiven}
            izquierda={
              <svg width={140} height={290} viewBox="-70 -280 140 290" style={{ overflow: "visible" }}>
                <BotellaLicorG alto={250} nivel={0.6} id="er-bot" />
              </svg>
            }
            derecha={
              <svg width={110} height={240} viewBox="-55 -230 110 240" style={{ overflow: "visible" }}>
                <LataG alto={220} id="er-lata" />
              </svg>
            }
          />
        </div>
        <Pildora texto="ALCOHOL 😴 ↓" x={250} y={1300} desde={10} color={M.violeta} tamano={40} />
        <Pildora texto="ENERGIZANTE ⚡ ↑" x={830} y={1300} desde={14} color={M.ambar} tamano={40} />
        <div style={{ position: "absolute", left: 540, top: 470, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 92, color: M.tinta, ...estiloEntrada(f, fAnula, "pop", 10) }}>
          = 0 ?
          <div style={{ position: "absolute", inset: -10 }}>
            <Tachado desde={fOtro + 4} ancho={300} alto={120} />
          </div>
        </div>
        <Sello texto="MITO ✕" x={720} y={430} desde={fOtro + 8} color={M.coral} tamano={90} rot={-10} />
      </Panel>
      <Sfx archivo="whoosh" en={2} volumen={0.2} />
      <Sfx archivo="metal" en={fAnula} volumen={0.14} />
      <Sfx archivo="golpegrave" en={fOtro + 8} volumen={0.24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 4. Depresor: el cerebro baja la actividad → sueño y pesadez
// =====================================================================================
const CEREBRO = { x: 540, y: 790, ancho: 940 };
const Depresor: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDepresor = useMomento("depresor", 0.25);
  const fNervioso = useMomento("nervioso", 0.45);
  const fSueno = useMomento("sueño", 0.78);
  const fPesadez = useMomento("pesadez", 0.92);
  const baja = tramoK(f, fDepresor, fNervioso + 20, CURVA.suave);
  const hunde = tramoK(f, fPesadez, fPesadez + 14, CURVA.pesada);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.75} cantidad={60} semilla="en-d" />
        <div style={{ position: "absolute", left: CEREBRO.x - CEREBRO.ancho / 2, top: CEREBRO.y - CEREBRO.ancho * 0.4 + 40 * hunde, filter: `brightness(${(1 - 0.45 * baja).toFixed(2)}) saturate(${(1 - 0.4 * baja).toFixed(2)})`, ...estiloEntrada(f, 0, "escala", 12) }}>
          <CerebroDetallado ancho={CEREBRO.ancho} actividad={1 - 0.85 * baja} id="en-cd" />
        </div>
        {/* gotas de alcohol que caen sobre el cerebro */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {Array.from({ length: 6 }, (_, i) => {
            const t0 = fDepresor - 6 + i * 5;
            const u = tramoK(f, t0, t0 + 16, CURVA.sale);
            if (u <= 0 || u >= 1) return null;
            return <path key={i} d="M 0 -26 Q 16 0 0 14 Q -16 0 0 -26 Z" transform={`translate(${380 + i * 64} ${lerp(330, 640, u)})`} fill={M.violeta} opacity={0.9} />;
          })}
        </svg>
        <Rotulo texto="ALCOHOL = DEPRESOR ↓" x={540} y={260} aparece={fDepresor} color={M.violeta} tamano={54} />
        <Pildora texto="del sistema nervioso" x={540} y={360} desde={fNervioso} color={M.violeta} tamano={36} />
        {/* Zzz */}
        {f >= fSueno
          ? Array.from({ length: 3 }, (_, i) => {
              const u = ((f - fSueno) / 40 + i / 3) % 1;
              return (
                <div key={i} style={{ position: "absolute", left: 760 + 60 * u + i * 20, top: 560 - 220 * u, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 60 + 30 * u, color: M.celeste, opacity: Math.sin(u * Math.PI) }}>
                  Z
                </div>
              );
            })
          : null}
        <Pildora texto="😴 SUEÑO" x={300} y={1230} desde={fSueno} color={M.celeste} tamano={46} />
        <Pildora texto="🪨 PESADEZ" x={780} y={1230} desde={fPesadez} color={M.ambar} tamano={46} />
      </Panel>
      <Sfx archivo="gota" en={fDepresor} volumen={0.18} />
      <Sfx archivo="gota" en={fDepresor + 10} volumen={0.14} />
      <Sfx archivo="susurro" en={fSueno} volumen={0.16} duracion={30} />
      <Sfx archivo="golpeblando" en={fPesadez + 6} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 5. El freno natural: tablero de auto dentro del cerebro con la luz de cansancio
// =====================================================================================
const TAB = { x: 540, y: 820, ancho: 960 };
const Freno: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCansancio = useMomento("cansancio", 0.3);
  const fFreno = useMomento("freno", 0.5);
  const fAvisarte = useMomento("avisarte", 0.72);
  const fParar = useMomento("parar", 0.92);
  const entra = tramoK(f, 0, 16, CURVA.entra);
  const luz = tramoK(f, fCansancio, fCansancio + 6, CURVA.entra);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.75} cantidad={60} semilla="en-f" />
        {/* el cerebro se agranda y queda de marco */}
        <div style={{ position: "absolute", left: 540 - 650, top: 820 - 560, opacity: 0.22 + 0.2 * (1 - entra), scale: String(lerp(0.65, 1.3, entra)), filter: "brightness(0.8)" }}>
          <CerebroDetallado ancho={1300} id="en-cf" />
        </div>
        <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, 4, "escala", 14) }}>
          <TableroAuto x={TAB.x} y={TAB.y} ancho={TAB.ancho} icono="sueno" alerta={luz} color="#FF3B3B" rotulo="CANSANCIO" velocidad={lerp(0.55, 0.22, tramoK(f, fFreno, fParar + 10, CURVA.suave))} rpm={lerp(0.5, 0.25, tramoK(f, fFreno, fParar + 10, CURVA.suave))} id="en-tf" />
        </div>
        {luz > 0 ? <Ondas x={TAB.x} y={TAB.y - 40} desde={fCansancio} color="255,59,59" radio={260} /> : null}
        <Rotulo texto="TU TABLERO INTERNO" x={540} y={260} aparece={6} color={M.celeste} tamano={50} />
        <Pildora texto="CANSANCIO = FRENO 😴🛑" x={540} y={1150} desde={fFreno} color={M.coral} tamano={46} />
        <Pildora texto="la señal de que ya es hora de parar" x={540} y={1250} desde={fAvisarte} color={M.ambar} tamano={34} />
      </Panel>
      <Alerta texto="¡HORA DE PARAR!" desde={fParar} y={400} />
      <Sfx archivo="interruptor" en={fCansancio} volumen={0.22} />
      <Sfx archivo="pitido" en={fCansancio + 2} volumen={0.14} />
      <Sfx archivo="freno" en={fFreno} volumen={0.2} />
      <Sfx archivo="sirena" en={fParar} volumen={0.1} duracion={30} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 6. Cafeína: tapa los receptores de adenosina
// =====================================================================================
const RECEPTOR: P2 = [540, 1120];
const BOLSILLO: P2 = [RECEPTOR[0], RECEPTOR[1] - 120];
const Cafeina: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fEnergizante = useMomento("energizante", 0.12);
  const fCafeina = useMomento("cafeína", 0.25);
  const fEnganoso = useMomento("engañoso", 0.4);
  const fBloquea = useMomento("bloquea", 0.6);
  const fAdenosina = useMomento("adenosina", 0.72);
  const fApaga = useMomento("apaga", 0.85);
  // la lata entra arriba a la izquierda y se inclina
  const lataIn = tramoK(f, fEnergizante - 8, fEnergizante + 6, CURVA.rebote);
  const inclina = tramoK(f, fEnergizante + 4, fCafeina, CURVA.suave);
  // la cafeína cae y se mete en el bolsillo
  const cae = tramoK(f, fCafeina, Math.max(fCafeina + 16, fBloquea - 4), CURVA.entra);
  const pCaf = mezP([300, 520], [BOLSILLO[0], BOLSILLO[1] - 20], cae);
  const ocupado = tramoK(f, fBloquea - 6, fBloquea + 2, CURVA.suave);
  // la adenosina llega por la derecha, choca y rebota
  const llega = tramoK(f, 0, Math.max(30, fBloquea + 2), CURVA.suave);
  const rebota = tramoK(f, fBloquea + 2, fBloquea + 22, CURVA.entra);
  const pAd: P2 = mezP(mezP([960, 520], [BOLSILLO[0] + 215, BOLSILLO[1] - 110], llega), [900, 560], rebota);
  const sueno = 1 - tramoK(f, fApaga, fApaga + 8, CURVA.suave);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.75} cantidad={60} semilla="en-c" />
        <Rotulo texto="RECEPTOR DE ADENOSINA" x={540} y={1380 - 60} aparece={6} color={M.violeta} tamano={36} />
        <ReceptorMembrana x={RECEPTOR[0]} y={RECEPTOR[1]} ancho={1080} tipo="gpcr" color={M.violeta} ocupado={ocupado} activo={0} id="en-rm" />
        {/* adenosina = señal de sueño */}
        <MoleculaBolas atomos={ADENOSINA_ATOMOS} enlaces={ADENOSINA_ENLACES} x={pAd[0]} y={pAd[1]} escala={0.5} id="en-ad" brillo={0.5} colorBrillo={M.celeste} rot={-10 + 20 * rebota} />
        <Pildora texto="ADENOSINA 😴" x={pAd[0]} y={pAd[1] - 120} desde={6} color={M.celeste} tamano={34} />
        {/* lata */}
        {f >= fEnergizante - 8 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
            <g transform={`translate(${lerp(-150, 250, lataIn)} 470) rotate(${118 * inclina} 0 -110)`}>
              <LataG alto={220} id="en-lc" gotas />
            </g>
          </svg>
        ) : null}
        {f >= fCafeina - 2 ? (
          <>
            <MoleculaBolas atomos={CAFEINA_ATOMOS} enlaces={CAFEINA_ENLACES} x={pCaf[0]} y={pCaf[1]} escala={0.55} id="en-caf" brillo={0.6} colorBrillo={M.ambar} rot={lerp(-40, 0, cae)} />
            <Pildora texto="CAFEÍNA ⚡" x={pCaf[0] - 230} y={pCaf[1] - 10} desde={fCafeina} color={M.ambar} tamano={34} />
          </>
        ) : null}
        <Estallido x={BOLSILLO[0]} y={BOLSILLO[1]} desde={fBloquea} color={M.ambar} radio={220} />
        <Sello texto="BLOQUEADO ✕" x={780} y={880} desde={fBloquea + 4} color={M.coral} tamano={58} rot={-8} />
        <Pildora texto="algo engañoso 🎭" x={540} y={250} desde={fEnganoso} hasta={fAdenosina + 10} color={M.coral} tamano={40} />
        {/* indicador de sueño que se apaga */}
        <div style={{ position: "absolute", left: 540, top: 250, translate: "-50% -50%", ...estiloEntrada(f, fAdenosina + 12, "pop", 10), display: "flex", alignItems: "center", gap: 18, padding: "16px 30px", borderRadius: 999, background: "rgba(10,18,32,0.92)", border: `5px solid ${sueno > 0.5 ? M.celeste : "#4A5266"}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 46, color: M.tinta, whiteSpace: "nowrap" }}>
          <span style={{ opacity: 0.3 + 0.7 * sueno }}>😴 SENSACIÓN DE SUEÑO</span>
          <span style={{ color: sueno > 0.5 ? M.lima : M.coral }}>{sueno > 0.5 ? "ON" : "OFF"}</span>
        </div>
      </Panel>
      <Sfx archivo="whoosh" en={fEnergizante - 6} volumen={0.16} />
      <Sfx archivo="burbujas" en={fCafeina - 2} volumen={0.16} duracion={24} />
      <Sfx archivo="clic" en={fBloquea} volumen={0.28} />
      <Sfx archivo="golpeblando" en={fBloquea + 4} volumen={0.18} />
      <Sfx archivo="interruptor" en={fApaga} volumen={0.26} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 7. Energía falsa: batería llena, coordinación en el piso
// =====================================================================================
const Energia: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fEnergia = useMomento("energía", 0.3);
  const fReflejos = useMomento("reflejos", 0.6);
  const fLentos = useMomento("lentos", 0.92);
  const carga = tramoK(f, fEnergia - 6, fEnergia + 14, CURVA.entra);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.75} cantidad={60} semilla="en-en" />
        <TableroDoble x={540} y={760} desde={0} alerta={lerp(0.3, 1, carga)} coord={0.2 + 0.03 * Math.sin(f / 5)} escala={1.35} />
        <Rotulo texto="LO QUE SENTÍS vs. LO QUE HAY" x={540} y={260} aparece={4} color={M.celeste} tamano={46} />
        <Pildora texto="REFLEJOS 🐢" x={300} y={1180} desde={fReflejos} color={M.coral} tamano={46} />
        <Pildora texto="COORDINACIÓN 🐢" x={760} y={1180} desde={fReflejos + 8} color={M.coral} tamano={46} />
        <Sello texto="IGUAL DE LENTOS" x={540} y={1300} desde={fLentos} color={M.coral} tamano={64} rot={-5} />
      </Panel>
      <Sfx archivo="rayo" en={fEnergia - 4} volumen={0.22} />
      <Sfx archivo="pitido" en={fReflejos} volumen={0.12} />
      <Sfx archivo="golpegrave" en={fLentos} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 8. Cinta negra sobre la luz del tablero: la luz sigue titilando abajo
// =====================================================================================
const TAB2 = { x: 540, y: 800, ancho: 1000 };
const LUZ2: P2 = [TAB2.x, TAB2.y - 40];
const Cinta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCinta = useMomento("cinta", 0.25);
  const fAuto = useMomento("auto", 0.5);
  const fProblema = useMomento("problema", 0.68);
  const fVerlo = useMomento("verlo", 0.92);
  const c1 = tramoK(f, fCinta - 2, fCinta + 12, CURVA.suave);
  const c2 = tramoK(f, fCinta + 16, Math.max(fCinta + 30, fAuto + 4), CURVA.suave);
  const cinta = 0.5 * c1 + 0.5 * c2;
  // la mano lleva la punta de la cinta
  const tira1: [P2, P2] = [[LUZ2[0] - 150, LUZ2[1] - 120], [LUZ2[0] + 150, LUZ2[1] + 120]];
  const tira2: [P2, P2] = [[LUZ2[0] + 150, LUZ2[1] - 120], [LUZ2[0] - 150, LUZ2[1] + 120]];
  const enTira2 = c1 >= 1 && f >= fCinta + 14;
  const punta = enTira2 ? mezP(tira2[0], tira2[1], c2) : mezP(tira1[0], tira1[1], c1);
  const manoO = tramo(f, fCinta - 10, fCinta - 2) * (1 - tramo(f, fAuto + 8, fAuto + 16));
  const manoSale = tramoK(f, fAuto + 6, fAuto + 18, CURVA.sale);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.6} cantidad={50} semilla="en-ci" />
        <TableroAuto x={TAB2.x} y={TAB2.y} ancho={TAB2.ancho} icono="sueno" alerta={1} color="#FF3B3B" rotulo="CANSANCIO" cinta={cinta} velocidad={0.62 + 0.02 * Math.sin(f / 4)} rpm={0.58} tiembla={0.3} id="en-tc" />
        {f >= fProblema ? <Ondas x={LUZ2[0]} y={LUZ2[1]} desde={fProblema} color="255,59,59" radio={240} /> : null}
        <div style={{ position: "absolute", left: punta[0] + 30 + 300 * manoSale, top: punta[1] + 40 + 200 * manoSale, translate: "-50% -50%", opacity: manoO }}>
          <Mano lado={-1} tam={150} rot={-30} />
        </div>
        <Rotulo texto="CAFEÍNA = CINTA NEGRA" x={540} y={260} aparece={Math.min(10, fCinta)} color={M.ambar} tamano={50} />
        <Pildora texto="EL PROBLEMA SIGUE AHÍ ⚠" x={540} y={1150} desde={fProblema} color={M.coral} tamano={46} />
        <Pildora texto="vos dejás de verlo 🙈" x={540} y={1250} desde={fVerlo} color={M.ambar} tamano={40} />
      </Panel>
      <Sfx archivo="roce" en={fCinta - 2} volumen={0.26} />
      <Sfx archivo="roce" en={fCinta + 16} volumen={0.26} />
      <Sfx archivo="pitido" en={fProblema} volumen={0.12} />
      <Sfx archivo="duda" en={fVerlo} volumen={0.18} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 9. Hígado a velocidad fija: la cafeína no lo apura; misma alcoholemia
// =====================================================================================
const Higado: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCafeina = useMomento("cafeína", 0.12);
  const fAcelera = useMomento("acelera", 0.24);
  const fHigado = useMomento("hígado", 0.45);
  const fSangre = useMomento("sangre", 0.68);
  const fMismo = useMomento("mismo", 0.95);
  const vel = 3; // px por cuadro: velocidad FIJA
  const llegaCaf = tramoK(f, fCafeina, fAcelera + 4, CURVA.entra);
  const choque = f >= fAcelera + 4;
  const tiembla = choque ? Math.max(0, 1 - (f - fAcelera - 4) / 30) : 0;
  return (
    <AbsoluteFill style={{ background: "#0A1220" }}>
      <Panel o={1}>
        <Estrellas o={0.6} cantidad={50} semilla="en-h" />
      </Panel>
      <div style={{ position: "absolute", inset: 0, translate: "0 -60px" }}>
        <HigadoLab f={f * vel / 3} luz={0.3} />
        {/* moléculas de alcohol en la cinta, todas al mismo paso */}
        {Array.from({ length: 5 }, (_, i) => {
          const x = ((i * 260 + f * vel) % 1300) - 110;
          return <MoleculaBolas key={i} atomos={ETANOL_ATOMOS} enlaces={ETANOL_ENLACES} x={x} y={760} escala={0.34} id={`en-et${i}`} letras={false} />;
        })}
        {/* engranajes */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
          <g transform="translate(330 610)">
            <EngranajeG radio={86} dientes={12} giro={f * 2} color="#C9CFDA" />
          </g>
          <g transform="translate(462 560)">
            <EngranajeG radio={62} dientes={9} giro={-f * 2 * (86 / 62) + 10} color="#B7BECB" />
          </g>
        </svg>
      </div>
      {/* la cafeína llega como rayo y choca */}
      {f >= fCafeina && !choque ? (
        <div style={{ position: "absolute", left: lerp(1100, 470, llegaCaf), top: lerp(260, 520, llegaCaf), translate: "-50% -50%", fontSize: 110, filter: "drop-shadow(0 0 20px #FFC53D)" }}>⚡</div>
      ) : null}
      <Estallido x={460} y={520} desde={fAcelera + 4} color={M.ambar} radio={240} />
      <Rotulo texto="HÍGADO: VELOCIDAD FIJA" x={540} y={250} aparece={Math.min(fHigado, 10)} color={M.coral} tamano={50} />
      <Sello texto="NO LIMPIA MÁS RÁPIDO ✕" x={560} y={360} desde={fAcelera + 8} color={M.coral} tamano={50} rot={-5} />
      <Medidor x={280} y={1250} radio={185} valor={0.45} tiembla={tiembla} izquierda="lenta" derecha="rápida" colores={[M.lima, M.coral]} tamano={30} />
      <Pildora texto="VELOCIDAD DEL HÍGADO" x={280} y={1340} desde={0} color={M.lima} tamano={30} />
      <Medidor x={800} y={1250} radio={185} valor={0.62} o={tramo(f, fSangre - 4, fSangre + 6)} izquierda="0" derecha="alto" colores={[M.ambar, M.coral]} tamano={30} />
      <Pildora texto="ALCOHOL EN SANGRE" x={800} y={1340} desde={fSangre} color={M.ambar} tamano={30} />
      <Pildora texto="MISMA ALCOHOLEMIA ✓" x={800} y={990} desde={fMismo - 6} color={M.ambar} tamano={38} />
      <Sfx archivo="maquina" en={0} volumen={0.1} />
      <Sfx archivo="rayo" en={fCafeina} volumen={0.2} />
      <Sfx archivo="metal" en={fAcelera + 4} volumen={0.26} />
      <Sfx archivo="golpegrave" en={fAcelera + 8} volumen={0.2} />
      <Sfx archivo="pitido" en={fSangre} volumen={0.12} />
      <Sfx archivo="ding" en={fMismo - 6} volumen={0.18} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 10. 3× riesgo de exceso
// =====================================================================================
const Riesgo: React.FC<PropsEscena> = () => {
  const fEstudios = useMomento("estudios", 0.1);
  const fMezclan = useMomento("mezclan", 0.4);
  const fTres = useMomento("tres", 0.62);
  const fExceso = useMomento("exceso", 0.88);
  const BASE = 1180;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.75} cantidad={60} semilla="en-r" />
        <Sacudida golpes={[fTres + 10]} fuerza={10}>
          <Rotulo texto="RIESGO DE TERMINAR EN EXCESO" x={540} y={250} aparece={4} color={M.coral} tamano={44} />
          <Pildora texto="🏥 Estudios de salud pública" x={540} y={350} desde={fEstudios} color={M.celeste} tamano={36} />
          <ColumnaDato etiqueta="Solo alcohol" valor={1} desde={8} color={M.violeta} x={300} y={BASE} altoMax={210} ancho={200} texto="1×" />
          <ColumnaDato etiqueta="Alcohol + energizante" valor={3} desde={Math.max(fMezclan, fTres - 14)} color={M.coral} x={780} y={BASE} altoMax={210} ancho={200} texto="3×" />
          <Sello texto="3×" x={600} y={BASE - 560} desde={fTres + 10} color={M.coral} tamano={120} rot={-8} />
          <Estallido x={780} y={BASE - 630} desde={fTres + 10} color={M.coral} radio={300} />
        </Sacudida>
        <Pildora texto="exceso ⚠" x={300} y={760} desde={fExceso} color={M.ambar} tamano={36} />
      </Panel>
      <Sfx archivo="pop" en={8} volumen={0.14} />
      <Sfx archivo="ascensor" en={Math.max(fMezclan, fTres - 14)} volumen={0.12} duracion={24} />
      <Sfx archivo="golpegrave" en={fTres + 10} volumen={0.28} />
      <Sfx archivo="sirena" en={fExceso} volumen={0.08} duracion={24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 11. Deshidratación y corazón exigido
// =====================================================================================
const Corazon: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDeshidratacion = useMomento("deshidratación", 0.3);
  const fCorazon = useMomento("corazón", 0.75);
  const agua = lerp(0.8, 0.3, tramoK(f, fDeshidratacion - 4, fDeshidratacion + 30, CURVA.suave));
  const fase = faseAcelerada(f, fCorazon - 4, fCorazon + 20, 1 / 26, 1 / 11);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.75} cantidad={60} semilla="en-co" />
        <BarraNivel x={540} y={360} ancho={560} valor={agua} titulo="HIDRATACIÓN 💧" colores={[M.coral, M.celeste]} />
        <div style={{ position: "absolute", left: 540 - 280, top: 420, width: 560, height: 200, opacity: tramo(f, fDeshidratacion, fDeshidratacion + 8) }}>
          <Gotas ancho={560} alto={200} avance={tramoK(f, fDeshidratacion, fDeshidratacion + 30)} t={f} n={14} color="#8FD8FF" semilla="en-g" />
        </div>
        <Pildora texto="💧 alcohol + 💧 cafeína" x={540} y={240} desde={fDeshidratacion} color={M.celeste} tamano={38} />
        <CorazonRitmo x={540} y={880} fase={fase} tam={360} o={tramo(f, 0, 10)} />
        {f >= fCorazon ? <Ondas x={540} y={880} desde={fCorazon} color="255,94,91" radio={300} /> : null}
        <Electro x={160} y={1110} ancho={760} o={tramo(f, 4, 14)} velocidad={f >= fCorazon ? 7 : 3} />
        <Pildora texto="❤️ CORAZÓN EXIGIDO ⚠" x={540} y={1290} desde={fCorazon} color={M.coral} tamano={44} />
      </Panel>
      <Sfx archivo="gota" en={fDeshidratacion} volumen={0.18} />
      <Sfx archivo="gota" en={fDeshidratacion + 8} volumen={0.14} />
      <Sfx archivo="latido" en={fCorazon} volumen={0.3} duracion={40} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 12. Regreso a la juntada: no te despierta, te apaga la alarma → Matute elige el agua
// =====================================================================================
const Alarma: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDespierta = useMomento("despierta", 0.2);
  const fAlarma = useMomento("alarma", 0.85);
  const zoom = lerp(1.6, 1, tramoK(f, 0, 18, CURVA.entra));
  const va = tramoK(f, 6, 22, CURVA.suave);
  const agarra = f >= 22;
  const sube = tramoK(f, 24, 38, CURVA.suave);
  const bD = agarra ? mezclarBrazo(B_AGUA_MESA, B_VASO_PECHO, sube) : mezclarBrazo(REPOSO_D, B_AGUA_MESA, va);
  const sonrisa = tramo(f, 30, 42);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={[560, 820]} escala={zoom}>
        <MundoJuntada g={{ parpado: 1, mira: agarra ? [4, 6] : [12, 14], boca: { apertura: 0.08 + 0.1 * sonrisa, curva: 6 + 14 * sonrisa, ancho: 40 + 6 * sonrisa } }} bD={bD} objD={agarra ? vasoEnMano("al-agua", 0.82, f, 0, LIQUIDO.agua, 2) : undefined} aguaEnMesa={!agarra} lataMesa />
      </Zoom>
      <Placa titulo="NO TE DESPIERTA" sub="solo te apaga la alarma 🚨" x={540} y={290} desde={fDespierta} color={M.coral} tam={54} />
      <Sello texto="CUIDÁ LA ALARMA ✓" x={600} y={560} desde={fAlarma + 4} color={M.lima} tamano={62} rot={-6} />
      <Estallido x={600} y={560} desde={fAlarma + 4} color={M.lima} radio={280} />
      <Sfx archivo="whoosh" en={0} volumen={0.18} />
      <Sfx archivo="vidrio" en={22} volumen={0.12} duracion={10} />
      <Sfx archivo="ding" en={fAlarma + 4} volumen={0.24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 13. «Mandáselo a ese amigo» — entra el amigo con la lata
// =====================================================================================
const Cta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAmigo = useMomento("amigo", 0.35);
  const fMezcla = useMomento("mezcla", 0.85);
  const entra = tramoK(f, 0, 26, CURVA.entra);
  const xA = lerp(1300, 860, entra);
  const brindis = tramoK(f, fMezcla - 6, fMezcla + 6, CURVA.rebote);
  const bAmigo = mezclarBrazo(brazoNatural(-1, [-170, 600]), brazoNatural(-1, [-150, 300]), brindis);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <MundoJuntada g={{ mira: [16, 4], ceno: 0.25, boca: { apertura: 0.1, curva: 14, ancho: 44 } }} bD={B_VASO_PECHO} objD={vasoEnMano("ct-agua", 0.8, f, 0, LIQUIDO.agua, 2)} aguaEnMesa={false} lataMesa />
      <MatuteDePie x={xA} top={MAT.top + 10} t={f} camina={1 - entra} g={{ mira: [-14, 4], boca: { apertura: 0.12 + 0.1 * brindis, curva: 18, ancho: 48 } }} brazoD={REPOSO_D} brazoI={bAmigo} extra={{ ...AMIGO, objetoIzq: lataEnMano("ct-lata", 0) }} />
      <Placa titulo="MANDÁSELO A ESE AMIGO" sub="el que siempre pide esa mezcla ⚡🍸" x={540} y={300} desde={fAmigo} color={M.lima} tam={50} />
      <Sfx archivo="pasos" en={0} volumen={0.16} duracion={26} />
      <Sfx archivo="pop" en={fAmigo} volumen={0.18} />
      <Sfx archivo="destapar" en={fMezcla} volumen={0.2} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => (
  <AbsoluteFill>
    <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />
    <AvisoInformativo y={1150} lineas={["Contenido educativo: no reemplaza la consulta profesional.", "Si tomás alcohol, no manejes."]} />
  </AbsoluteFill>
);

export const ESCENAS_ENERGIZANTE: Record<string, React.FC<PropsEscena>> = {
  "energizante/gancho": Gancho,
  "energizante/triple": Triple,
  "energizante/error": ErrorEsc,
  "energizante/depresor": Depresor,
  "energizante/freno": Freno,
  "energizante/cafeina": Cafeina,
  "energizante/energia": Energia,
  "energizante/cinta": Cinta,
  "energizante/higado": Higado,
  "energizante/riesgo": Riesgo,
  "energizante/corazon": Corazon,
  "energizante/alarma": Alarma,
  "energizante/cta": Cta,
  "energizante/redes": Redes,
};
