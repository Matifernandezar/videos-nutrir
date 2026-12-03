// «El secreto del KÉFIR vivo (sin sabotear el yogur natural)» — Nutrir.salta, episodio lanzamiento.
// Regla 80 % hook: un contraste, dato o transición con spring() cada 5–8 s.
// Estructura: KefirGrainsHook (frasco en la cocina cálida, coliflor, contador 50, inflamación) → zoom dentro del frasco →
// KefiranMicroscope (pausa 1, verde noche: no son cereales, kefiran, bacterias + levaduras, 24 h, vitaminas B, lactosa) →
// vasos en la cocina (leche pesada vs. kéfir) → pregunta (intestino + 7 días) → StanfordInflammationChart (pausa 2: 10 semanas,
// diversidad ↑↑ / 19 marcadores ↓↓) → trampa del súper (calor + azúcar, cultivos muertos) → PasteurizedTrapCard (industrial vs.
// fermentos vivos reales: kéfir de leche o agua + yogur natural) → cocina con frascos artesanales → placa Nutrir.
// Regla comercial: el yogur natural siempre es aliado del kéfir; el contraste es contra la bebida industrial (sin marcas reales).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { FUENTE_TEXTO, FUENTE_TITULO } from "../../marca/fuentes";
import { CierreNutrir, EtiquetaNutrir, FondoCienciaNutrir, NUTRIR, SelloNutrir } from "../../marca/nutrir";
import { Sfx, tramo, useMomento } from "../comun";
import {
  Bacilo, BotellaBebida, CamaraViva, Coliflor, Contador, CuboAzucar, CURVA, Destello, Estallido, FrascoVidrio, FrascoYogur, IntestinoVivo, Lactosa,
  Levadura, NoduloKefir, Ondas, Tachado, Termometro, VasoG, VitaminaB, lerp, tramoK, useSacudida,
} from "../kit";
import { Cereal, CocinaNutrir, GondolaSuper, IconoGuardar, LenteMicro, MatrizKefiran, MESADA_Y, Reloj24 } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];

const Lienzo: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>{children}</svg>
);
const useResorteK = (desde: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f < desde ? 0 : spring({ frame: f - desde, fps, config: { damping: 13, stiffness: 120, mass: 0.8, ...cfg } });
};
const Sacudir: React.FC<{ golpes: number[]; fuerza?: number; children: React.ReactNode }> = ({ golpes, fuerza = 12, children }) => {
  const [dx, dy, rot] = useSacudida(golpes, fuerza, 12);
  return <AbsoluteFill style={{ translate: `${dx}px ${dy}px`, rotate: `${rot}deg` }}>{children}</AbsoluteFill>;
};

// ---------- frasco de kéfir con nódulos (reutilizable en el video) ----------
const NODULOS_FRASCO: [number, number, number][] = [[-95, -80, 92], [62, -66, 100], [-18, -160, 84], [112, -182, 78], [-122, -236, 74], [22, -270, 86], [-62, -332, 62], [96, -322, 64]];
export const FrascoKefir: React.FC<{ x: number; y: number; ancho?: number; alto?: number; brillo?: number; o?: number; agua?: boolean }> = ({ x, y, ancho = 400, alto = 560, brillo = 0, o = 1, agua = false }) => {
  const f = useCurrentFrame();
  const k = ancho / 400;
  return (
    <FrascoVidrio x={x} y={y} ancho={ancho} alto={alto} nivel={0.8} liquido={agua ? "#F6E2AE" : "#F8F3E4"} liquidoOscuro={agua ? "#E9C77C" : "#EADFC4"} burbujas={agua ? 16 : 10} tapa="tela" o={o}>
      {NODULOS_FRASCO.map(([nx, ny, t], i) => (
        <NoduloKefir key={i} x={nx * k} y={(ny + Math.sin(f / 16 + i * 1.3) * 5) * (alto / 560)} tam={t * k} semilla={`fk${i}`} brillo={brillo} rot={i * 37 + Math.sin(f / 30 + i) * 6} o={agua ? 0.72 : 1} />
      ))}
      {agua ? (
        <g transform={`translate(${-ancho * 0.18} ${-alto * 0.6}) rotate(${Math.sin(f / 25) * 6})`}>
          <circle r={ancho * 0.13} fill="#F4D35E" stroke="#D9A82B" strokeWidth={4} />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 4) * ancho * 0.11} y2={Math.sin((i * Math.PI) / 4) * ancho * 0.11} stroke="#FFF6C8" strokeWidth={3} />)}
        </g>
      ) : null}
    </FrascoVidrio>
  );
};

// microbios que salen del frasco y orbitan alrededor
const MicrobiosOrbita: React.FC<{ desde: number; centro?: P2; boca?: P2; o?: number }> = ({ desde, centro = [540, 1000], boca = [540, 700], o = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <g opacity={o}>
      {Array.from({ length: 10 }, (_, i) => {
        const u = f < desde + i * 3 ? 0 : spring({ frame: f - desde - i * 3, fps, config: { damping: 14, stiffness: 70 } });
        if (u <= 0.001) return null;
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + f / 140;
        const destino: P2 = [centro[0] + Math.cos(a) * 410, centro[1] + Math.sin(a) * 330];
        const x = lerp(boca[0], destino[0], u);
        const y = lerp(boca[1], destino[1], u) - Math.sin(u * Math.PI) * 120;
        return i % 2 ? <Levadura key={i} x={x} y={y} r={30} semilla={i} o={Math.min(1, u * 3)} /> : <Bacilo key={i} x={x} y={y} largo={78} rot={i * 33} semilla={i} o={Math.min(1, u * 3)} />;
      })}
    </g>
  );
};

// ================= 1. GANCHO · KefirGrainsHook =================
const KefirGrainsHook: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion: d } = useEscena();
  const mCol = useMomento("coliflor", 0.22);
  const mViva = useMomento("viva", 0.42);
  const mCin = useMomento("cincuenta", 0.55);
  const mInf = useMomento("inflamacion", 0.82);
  const en = useResorteK(mCol, { damping: 12, stiffness: 140 });
  const sal = useResorteK(mViva - 4, { damping: 16 });
  const comp = en * (1 - sal);
  const escala = 1 - 0.2 * comp;
  const contador = useResorteK(mViva, { damping: 11, stiffness: 150 });
  const llama = 1 - tramo(f, mInf + 12, mInf + 40);
  return (
    <Sacudir golpes={[mInf + 2]}>
      <CamaraViva duracion={d} empuje={0.05} origen={[540, 1000]}>
        <CocinaNutrir />
        <Lienzo>
          <g transform={`translate(540 ${MESADA_Y}) scale(${escala}) translate(-540 ${-MESADA_Y})`}>
            <FrascoKefir x={540} y={MESADA_Y} brillo={0.5 + 0.5 * Math.sin(f / 8) ** 2} />
          </g>
          {/* aro que señala un granito al empezar */}
          {f < mCol + 6 ? <circle cx={515} cy={MESADA_Y - 280} r={78 + Math.sin(f / 4) * 4} fill="none" stroke={NUTRIR.ocre} strokeWidth={7} strokeDasharray="18 12" opacity={tramo(f, 3, 10) * (1 - tramo(f, mCol, mCol + 6))} /> : null}
          {comp > 0.01 ? (
            <g>
              <g transform={`translate(280 610) scale(${comp})`}>
                <circle r={175} fill={NUTRIR.marfil} stroke={NUTRIR.ocre} strokeWidth={10} />
                <NoduloKefir x={0} y={0} tam={250} semilla="gancho" brillo={0.7} />
              </g>
              <g transform={`translate(800 610) scale(${comp})`}>
                <circle r={175} fill={NUTRIR.marfil} stroke={NUTRIR.oliva} strokeWidth={10} />
                <Coliflor x={0} y={-20} tam={260} />
              </g>
              <text x={540} y={650} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={900} fontSize={130 * comp} fill={NUTRIR.ocre}>≈</text>
            </g>
          ) : null}
          <MicrobiosOrbita desde={mViva} boca={[540, MESADA_Y - 540]} />
        </Lienzo>
      </CamaraViva>
      <EtiquetaNutrir texto="Parecen *coliflor*…" x={540} y={330} desde={mCol + 3} hasta={mViva - 6} tono="claro" tam={58} />
      {f >= mViva ? (
        <div style={{ position: "absolute", left: 540, top: 330, translate: "-50% -50%", scale: String(0.3 + 0.7 * contador), opacity: Math.min(1, contador * 2) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "10px 40px 14px", borderRadius: 70, background: NUTRIR.bosque, border: `6px solid ${NUTRIR.ocre}`, boxShadow: "0 14px 30px rgba(20,30,12,0.35)", whiteSpace: "nowrap" }}>
            <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 46, color: NUTRIR.marfil }}>Hasta</span>
            <Contador valor={50} desde={mViva + 4} duracion={Math.max(14, mCin - mViva)} estilo={{ fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 124, color: NUTRIR.ocreClaro, lineHeight: 1 }} />
            <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 44, color: NUTRIR.marfil, lineHeight: 1.05 }}>cepas<br />vivas <span style={{ color: NUTRIR.ocreClaro }}>↑↑</span></span>
          </div>
        </div>
      ) : null}
      <Ondas x={540} y={505} desde={mInf} hasta={mInf + 50} color="199,148,74" radio={260} />
      <EtiquetaNutrir texto="Apaga *inflamación* desde adentro" x={540} y={505} desde={mInf} tono="ocre" tam={44} icono={
        <svg width={44} height={52} viewBox="-22 -46 44 52" style={{ scale: String(0.2 + 0.8 * llama), opacity: 0.25 + 0.75 * llama }}>
          <path d="M 0 4 C -18 4 -20 -14 -10 -26 C -8 -16 -2 -16 -2 -22 C -2 -32 4 -40 6 -44 C 10 -30 20 -22 18 -8 C 16 2 8 4 0 4 Z" fill={NUTRIR.alerta} />
          <path d="M 0 2 C -8 2 -10 -8 -4 -14 C -2 -8 4 -10 4 -16 C 10 -8 10 2 0 2 Z" fill="#F4C26B" />
        </svg>
      } />
      <Sfx archivo="burbujas" en={0} volumen={0.22} />
      <Sfx archivo="pop" en={mCol} volumen={0.3} />
      <Sfx archivo="magia" en={mViva} volumen={0.22} />
      <Sfx archivo="ding" en={mCin} volumen={0.2} />
      <Sfx archivo="golpeblando" en={mInf} volumen={0.3} />
    </Sacudir>
  );
};

// ================= 2. ZOOM DENTRO DEL FRASCO =================
const Nace: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion: d } = useEscena();
  const mKef = useMomento("kefir", 0.25);
  const mAd = useMomento("adentro", 0.55);
  const titulo = useResorteK(mKef, { damping: 10, stiffness: 150 });
  const z = tramoK(f, mAd - 2, d, CURVA.pesada);
  const oscuro = tramo(f, d - 14, d - 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transformOrigin: `562px ${MESADA_Y - 270}px`, scale: String(1 + 6 * z), filter: z > 0.3 ? `blur(${(z - 0.3) * 8}px)` : undefined }}>
        <CocinaNutrir />
        <Lienzo>
          <FrascoKefir x={540} y={MESADA_Y} brillo={0.5 + 0.5 * z} />
          <MicrobiosOrbita desde={-200} boca={[540, MESADA_Y - 540]} o={1 - tramo(f, mAd, mAd + 10)} />
        </Lienzo>
      </AbsoluteFill>
      {f >= mKef ? (
        <div style={{ position: "absolute", left: 540, top: 330, translate: "-50% -50%", scale: String((0.3 + 0.7 * titulo) * (1 + z * 0.6)), opacity: Math.min(1, titulo * 2) * (1 - tramo(f, mAd + 4, mAd + 14)), textAlign: "center" }}>
          <div style={{ fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 170, letterSpacing: 8, color: NUTRIR.bosque, lineHeight: 1, textShadow: `0 6px 0 ${NUTRIR.marfil}, 0 12px 30px rgba(47,71,34,0.25)` }}>KÉFIR</div>
          <svg width={460} height={40} viewBox="0 0 460 40"><path d="M 10 24 Q 230 2 450 22" stroke={NUTRIR.ocre} strokeWidth={12} strokeLinecap="round" fill="none" strokeDasharray={480} strokeDashoffset={480 * (1 - tramo(f, mKef + 4, mKef + 16))} /></svg>
        </div>
      ) : null}
      <AbsoluteFill style={{ background: NUTRIR.noche, opacity: oscuro }} />
      <Sfx archivo="whoosh" en={mAd} volumen={0.3} />
    </AbsoluteFill>
  );
};

// ================= 3–4. PAUSA 1 · KefiranMicroscope =================
const LENTE = { x: 540, y: 830, r: 350 };
const BACILOS_LENTE: [number, number, number][] = [[-200, -120, 20], [-60, -228, -30], [150, -170, 60], [222, 40, 10], [-232, 92, -50], [40, 205, 30], [-88, 52, 70]];
const LEVADURAS_LENTE: [number, number, number][] = [[-128, -22, 34], [92, -44, 40], [-24, -128, 30], [186, 168, 32], [-170, 214, 28]];
const PAREJAS: [number, number][] = [[0, 0], [2, 1], [3, 3], [4, 4], [6, 0]];

const ContenidoLente: React.FC<{ brillo?: number; equipo?: number; apagado?: number }> = ({ brillo = 0, equipo = 0, apagado = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <MatrizKefiran r={LENTE.r} brillo={brillo} />
      {equipo > 0
        ? PAREJAS.map(([b, l], i) => {
            const [bx, by] = BACILOS_LENTE[b];
            const [lx, ly] = LEVADURAS_LENTE[l];
            return <line key={i} x1={bx} y1={by} x2={lx} y2={ly} stroke={NUTRIR.ocreClaro} strokeWidth={5} strokeDasharray="10 10" strokeDashoffset={-f * 1.5} opacity={equipo * (0.55 + 0.35 * Math.sin(f / 5 + i))} />;
          })
        : null}
      {BACILOS_LENTE.map(([x, y, r], i) => <Bacilo key={`b${i}`} x={x} y={y} rot={r} largo={84} semilla={i} apagado={apagado} />)}
      {LEVADURAS_LENTE.map(([x, y, r], i) => <Levadura key={`l${i}`} x={x} y={y} r={r} semilla={i + 3} brote={i % 2 ? 0.7 : 0.4} apagado={apagado} />)}
    </g>
  );
};

const KefiranMicroscope: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const mCer = useMomento("cereales", 0.2);
  const mCom = useMomento("comunidad", 0.45);
  const mKef = useMomento("kefiran", 0.82);
  const entra = tramoK(f, 0, 16, CURVA.entra);
  const aLente = useResorteK(mCom - 2, { damping: 14, stiffness: 110 });
  const nod = 1 - tramo(f, mCom - 2, mCom + 10);
  const tarjeta = useResorteK(mCer, { damping: 12, stiffness: 150 });
  const sinTarjeta = 1 - tramo(f, mCom - 4, mCom + 4);
  return (
    <AbsoluteFill>
      <FondoCienciaNutrir centro={[540, LENTE.y]} />
      <Lienzo>
        {nod > 0.01 ? (
          <g transform={`translate(${LENTE.x} ${LENTE.y}) scale(${(1.8 - 0.8 * entra) * (1 + 0.8 * (1 - nod))})`} opacity={nod}>
            <NoduloKefir x={0} y={0} tam={560} semilla="pausa" brillo={0.9} rot={f / 4} />
          </g>
        ) : null}
        {aLente > 0.01 ? (
          <LenteMicro x={LENTE.x} y={LENTE.y} r={LENTE.r} escala={0.4 + 0.6 * aLente} o={Math.min(1, aLente * 2)}>
            <ContenidoLente brillo={tramo(f, mKef, mKef + 20)} />
          </LenteMicro>
        ) : null}
        {f >= mCer && sinTarjeta > 0 ? (
          <g transform={`translate(540 360) scale(${tarjeta * (0.8 + 0.2 * sinTarjeta)})`} opacity={sinTarjeta}>
            <circle r={125} fill={NUTRIR.marfil} stroke={NUTRIR.ocre} strokeWidth={8} />
            <Cereal x={0} y={0} tam={175} />
          </g>
        ) : null}
      </Lienzo>
      {f >= mCer + 6 && sinTarjeta > 0 ? (
        <div style={{ position: "absolute", left: 540 - 105, top: 360 - 105, width: 210, height: 210, opacity: sinTarjeta }}>
          <Tachado desde={mCer + 6} ancho={210} alto={210} color={NUTRIR.alerta} grosor={16} />
        </div>
      ) : null}
      <SelloNutrir lineas={["NO SON CEREALES ✕"]} x={540} y={560} desde={mCer + 10} hasta={mCom - 6} tam={56} />
      <EtiquetaNutrir texto="Bacterias lácticas" x={300} y={1262} desde={mCom + 8} tono="oliva" tam={38} />
      <EtiquetaNutrir texto="Levaduras benéficas" x={790} y={1262} desde={mCom + 14} tono="ocre" tam={38} />
      <EtiquetaNutrir texto="Kefiran · *matriz natural*" x={540} y={330} desde={mKef} tono="oscuro" tam={50} />
      <Sfx archivo="cepo" en={mCer + 10} volumen={0.25} />
      <Sfx archivo="escaner" en={mCom} volumen={0.2} />
      <Sfx archivo="magia" en={mKef} volumen={0.18} />
    </AbsoluteFill>
  );
};

const VITAMINAS: { texto: string; desde: P2; hasta: P2 }[] = [
  { texto: "B1", desde: [LENTE.x - 200, LENTE.y - 120], hasta: [150, 300] },
  { texto: "B2", desde: [LENTE.x - 24, LENTE.y - 128], hasta: [290, 260] },
  { texto: "B9", desde: [LENTE.x + 92, LENTE.y - 44], hasta: [430, 300] },
  { texto: "B12", desde: [LENTE.x + 150, LENTE.y - 170], hasta: [580, 260] },
];

const Equipo: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mV = useMomento("veinticuatro", 0.1);
  const mEq = useMomento("equipo", 0.35);
  const mVit = useMomento("vitaminas", 0.55);
  const mPre = useMomento("predigieren", 0.75);
  const mLac = useMomento("lactosa", 0.88);
  const reloj = useResorteK(mV, { damping: 12 });
  const equipo = tramo(f, mEq, mEq + 10) * (1 - tramo(f, mVit + 30, mVit + 45) * 0.6);
  const entraLac = useResorteK(mPre, { damping: 15, stiffness: 80 });
  const corte = useResorteK(mLac + 2, { damping: 10, stiffness: 160 });
  return (
    <AbsoluteFill>
      <FondoCienciaNutrir centro={[540, LENTE.y]} />
      <Lienzo>
        <LenteMicro x={LENTE.x} y={LENTE.y} r={LENTE.r}>
          <ContenidoLente brillo={1} equipo={equipo} />
          {[[150, 150, 10], [-150, 240, -16]].map(([lx, ly, rot], i) => (
            <Lactosa key={i} x={lerp(LENTE.r + 160, lx, entraLac)} y={ly} tam={170} corte={corte} rot={rot + (1 - entraLac) * 40} o={entraLac > 0.01 ? 1 : 0} />
          ))}
        </LenteMicro>
        {f >= mV ? <Reloj24 x={880} y={330} r={105} avance={tramo(f, mV, mV + 50, CURVA.suave)} o={Math.min(1, reloj * 2)} /> : null}
        {VITAMINAS.map((v, i) => {
          const u = f < mVit + i * 4 ? 0 : spring({ frame: f - mVit - i * 4, fps, config: { damping: 12, stiffness: 90 } });
          if (u <= 0.001) return null;
          const x = lerp(v.desde[0], v.hasta[0], u);
          const y = lerp(v.desde[1], v.hasta[1], u) - Math.sin(u * Math.PI) * 90;
          return <VitaminaB key={v.texto} x={x} y={y + Math.sin(f / 10 + i) * 5 * u} tam={92} texto={v.texto} rot={Math.sin(f / 14 + i) * 8} />;
        })}
      </Lienzo>
      <EtiquetaNutrir texto="Trabajan en *equipo*" x={330} y={330} desde={mEq} hasta={mVit - 4} tono="oscuro" tam={46} />
      <EtiquetaNutrir texto="Vitaminas *B* ✓" x={360} y={410} desde={mVit + 12} tono="oliva" tam={42} />
      {[[LENTE.x + 150, LENTE.y + 150], [LENTE.x - 150, LENTE.y + 240]].map(([x, y], i) => <Estallido key={i} x={x} y={y} desde={mLac + 4} color={NUTRIR.ocreClaro} radio={110} />)}
      <EtiquetaNutrir texto="Predigiere *lactosa* ✓" x={540} y={1262} desde={mLac + 8} tono="oliva" tam={44} />
      <Sfx archivo="tictac" en={mV} volumen={0.2} duracion={45} />
      <Sfx archivo="chispa" en={mEq} volumen={0.15} />
      <Sfx archivo="pop" en={mVit} volumen={0.25} />
      <Sfx archivo="apretar" en={mLac + 2} volumen={0.25} />
    </AbsoluteFill>
  );
};

// ================= 5. LECHE PESADA vs. KÉFIR (cocina) =================
const Pesa: React.FC<{ x: number; y: number; tam?: number }> = ({ x, y, tam = 150 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-tam * 0.5} 0 L ${-tam * 0.36} ${-tam * 0.7} L ${tam * 0.36} ${-tam * 0.7} L ${tam * 0.5} 0 Z`} fill="#3E4339" stroke="#22261F" strokeWidth={4} />
    <path d={`M ${-tam * 0.16} ${-tam * 0.7} Q 0 ${-tam * 1.02} ${tam * 0.16} ${-tam * 0.7}`} stroke="#3E4339" strokeWidth={tam * 0.1} fill="none" />
    <text y={-tam * 0.2} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={900} fontSize={tam * 0.34} fill={NUTRIR.marfil}>kg</text>
  </g>
);

const LecheVsKefir: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion: d } = useEscena();
  const mPes = useMomento("pesada", 0.3);
  const mTol = useMomento("tolera", 0.7);
  const cae = tramoK(f, mPes, mPes + 9, CURVA.sale);
  const yPesa = f < mPes ? -300 : lerp(-300, MESADA_Y, cae) - (f > mPes + 9 ? Math.abs(Math.sin((f - mPes - 9) / 2.2)) * 30 * Math.exp(-(f - mPes - 9) / 5) : 0);
  const ok = useResorteK(mTol, { damping: 10, stiffness: 160 });
  return (
    <Sacudir golpes={[mPes + 9]} fuerza={14}>
      <CamaraViva duracion={d} empuje={0.04} origen={[540, 1000]}>
        <CocinaNutrir />
        <Lienzo>
          {ok > 0.01 ? <circle cx={750} cy={MESADA_Y - 160} r={230} fill={NUTRIR.ocreClaro} opacity={0.45 * ok} style={{ filter: "blur(30px)" }} /> : null}
          <VasoG x={330} y={MESADA_Y} alto={330} liquido="#FFFFFF" nivel={0.82} />
          <VasoG x={750} y={MESADA_Y} alto={330} liquido="#F7F1E1" nivel={0.82} burbujas />
          <Pesa x={150} y={yPesa} />
          {ok > 0.01 ? (
            <g transform={`translate(750 640) scale(${ok})`}>
              <circle r={78} fill={NUTRIR.oliva} stroke={NUTRIR.marfil} strokeWidth={8} />
              <path d="M -32 2 L -8 26 L 36 -24" stroke={NUTRIR.marfil} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          ) : null}
        </Lienzo>
      </CamaraViva>
      <EtiquetaNutrir texto="Leche común" x={330} y={820} desde={4} tono="claro" tam={44} />
      <EtiquetaNutrir texto="Kéfir" x={750} y={820} desde={10} tono="claro" tam={44} />
      <EtiquetaNutrir texto="Pesada" x={330} y={640} desde={mPes + 10} tono="alerta" tam={50} />
      <Ondas x={330} y={1080} desde={mPes + 9} hasta={mPes + 50} color="194,65,45" radio={220} />
      <Estallido x={750} y={640} desde={mTol} color={NUTRIR.ocre} radio={150} />
      <Sfx archivo="golpegrave" en={mPes + 9} volumen={0.35} />
      <Sfx archivo="ding" en={mTol} volumen={0.22} />
    </Sacudir>
  );
};

// ================= 6. PREGUNTA: tu cuerpo + todos los días =================
const DIAS = ["L", "M", "M", "J", "V", "S", "D"];
const Pregunta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mCue = useMomento("cuerpo", 0.3);
  const mFer = useMomento("fermentos", 0.55);
  const preg = useResorteK(mCue, { damping: 8, stiffness: 160 });
  const div = 0.22 + 0.6 * tramo(f, mFer, mFer + 45);
  return (
    <AbsoluteFill>
      <FondoCienciaNutrir centro={[540, 860]} semilla="preg" />
      <Lienzo>
        <circle cx={540} cy={410} r={88} fill="rgba(250,245,232,0.05)" stroke={NUTRIR.marfil} strokeOpacity={0.4} strokeWidth={6} />
        <path d="M 500 494 L 500 520 Q 360 530 320 610 L 300 1160 Q 300 1200 340 1200 L 740 1200 Q 780 1200 780 1160 L 760 610 Q 720 530 580 520 L 580 494" fill="rgba(250,245,232,0.05)" stroke={NUTRIR.marfil} strokeOpacity={0.4} strokeWidth={6} />
        <IntestinoVivo x={540} y={900} tam={400} diversidad={div} />
        {f >= mCue ? (
          <text x={850} y={500} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={900} fontSize={230 * preg} fill={NUTRIR.ocre} transform={`rotate(${Math.sin(f / 9) * 6} 850 430)`}>?</text>
        ) : null}
        {DIAS.map((dia, i) => {
          const u = f < mFer + i * 5 ? 0 : spring({ frame: f - mFer - i * 5, fps, config: { damping: 11, stiffness: 160 } });
          const x = 210 + i * 110;
          return (
            <g key={i} transform={`translate(${x} 1290)`} opacity={tramo(f, mFer - 10, mFer)}>
              <circle r={44} fill={u > 0.5 ? NUTRIR.oliva : "rgba(250,245,232,0.08)"} stroke={NUTRIR.ocre} strokeWidth={4} />
              <text y={14} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={38} fill={NUTRIR.marfil} opacity={1 - u * 0.75}>{dia}</text>
              {u > 0.01 ? <path transform={`scale(${u})`} d="M -16 0 L -4 12 L 18 -12" stroke={NUTRIR.marfil} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
            </g>
          );
        })}
      </Lienzo>
      <Sfx archivo="duda" en={mCue} volumen={0.22} />
      <Sfx archivo="clic" en={mFer} volumen={0.2} />
    </AbsoluteFill>
  );
};

// ================= 7–8. PAUSA 2 · StanfordInflammationChart =================
const SEMANAS = Array.from({ length: 10 }, (_, i) => 150 + i * 86.7);
const LineaSemanas: React.FC<{ desde: number; y?: number; escala?: number }> = ({ desde, y = 650, escala = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(540 ${y}) scale(${escala}) translate(-540 ${-y})`}>
      <line x1={SEMANAS[0]} x2={SEMANAS[9]} y1={y} y2={y} stroke={NUTRIR.marfil} strokeOpacity={0.25} strokeWidth={8} strokeLinecap="round" />
      <line x1={SEMANAS[0]} x2={lerp(SEMANAS[0], SEMANAS[9], tramo(f, desde, desde + 50))} y1={y} y2={y} stroke={NUTRIR.oliva} strokeWidth={8} strokeLinecap="round" />
      {SEMANAS.map((x, i) => {
        const u = tramo(f, desde + i * 5, desde + i * 5 + 8);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={30} fill={u > 0.5 ? NUTRIR.oliva : NUTRIR.noche} stroke={u > 0.5 ? NUTRIR.ocreClaro : "rgba(250,245,232,0.35)"} strokeWidth={4} />
            <text x={x} y={y + 11} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={28} fill={NUTRIR.marfil}>{i + 1}</text>
          </g>
        );
      })}
    </g>
  );
};

const StanfordIntro: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const mEns = useMomento("ensayo", 0.05);
  const mSta = useMomento("stanford", 0.25);
  const mSem = useMomento("semanas", 0.45);
  const mKef = useMomento("kefir", 0.8);
  const mYog = useMomento("yogur", 0.9);
  const kef = useResorteK(mKef, { damping: 11, stiffness: 150 });
  const yog = useResorteK(mYog, { damping: 11, stiffness: 150 });
  return (
    <AbsoluteFill>
      <FondoCienciaNutrir centro={[540, 700]} semilla="stan" />
      <Lienzo>
        {f >= mSem - 6 ? <LineaSemanas desde={mSem} /> : null}
        <ellipse cx={390} cy={1160} rx={170 * kef} ry={26 * kef} fill={NUTRIR.ocre} opacity={0.25} />
        <ellipse cx={700} cy={1160} rx={170 * yog} ry={26 * yog} fill={NUTRIR.ocre} opacity={0.25} />
        {kef > 0.01 ? <g transform={`translate(390 1150) scale(${kef}) translate(-390 -1150)`}><VasoG x={390} y={1150} alto={290} liquido="#F7F1E1" burbujas /></g> : null}
        {yog > 0.01 ? <g transform={`translate(700 1150) scale(${yog}) translate(-700 -1150)`}><FrascoYogur x={700} y={1150} ancho={240} /></g> : null}
        {yog > 0.01 ? <text x={548} y={1070} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={900} fontSize={110 * yog} fill={NUTRIR.ocre}>+</text> : null}
      </Lienzo>
      <EtiquetaNutrir texto="ENSAYO *CLÍNICO*" x={540} y={290} desde={mEns} tono="oscuro" tam={56} />
      <EtiquetaNutrir texto="Universidad de Stanford" x={540} y={400} desde={mSta} tono="ocre" tam={44} />
      <Estallido x={540} y={400} desde={mSta} color={NUTRIR.ocreClaro} radio={200} />
      <EtiquetaNutrir texto="*10* semanas" x={540} y={545} desde={mSem} tono="claro" tam={42} />
      <EtiquetaNutrir texto="Kéfir" x={390} y={1222} desde={mKef + 4} tono="claro" tam={36} />
      <EtiquetaNutrir texto="Yogur natural" x={700} y={1222} desde={mYog + 4} tono="claro" tam={36} />
      <Sfx archivo="ding" en={mSta} volumen={0.2} />
      <Sfx archivo="tictac" en={mSem} volumen={0.18} duracion={50} />
      <Sfx archivo="pop" en={mKef} volumen={0.25} />
      <Sfx archivo="pop" en={mYog} volumen={0.25} />
    </AbsoluteFill>
  );
};

const BASE_Y = 1150;
const ALTO_MAX = 600;
const Columna: React.FC<{ x: number; valor: number; antes: number; color: string; borde: string; mostrarAntes: number }> = ({ x, valor, antes, color, borde, mostrarAntes }) => {
  const h = ALTO_MAX * Math.max(0.02, valor);
  return (
    <g>
      <rect x={x - 115} y={BASE_Y - h} width={230} height={h} rx={22} fill={color} stroke={borde} strokeWidth={6} />
      <rect x={x - 90} y={BASE_Y - h + 14} width={30} height={Math.max(0, h - 28)} rx={15} fill="#FFFFFF" opacity={0.25} />
      {mostrarAntes > 0 ? (
        <g opacity={mostrarAntes}>
          <line x1={x - 150} x2={x + 150} y1={BASE_Y - ALTO_MAX * antes} y2={BASE_Y - ALTO_MAX * antes} stroke={NUTRIR.marfil} strokeWidth={4} strokeDasharray="14 10" opacity={0.6} />
          <text x={x + 150} y={BASE_Y - ALTO_MAX * antes - 12} textAnchor="end" fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={26} fill={NUTRIR.marfil} opacity={0.75}>antes</text>
        </g>
      ) : null}
    </g>
  );
};

const StanfordInflammationChart: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const mSor = useMomento("sorprendio", 0.08);
  const mDiv = useMomento("diversidad", 0.32);
  const m19 = useMomento("diecinueve", 0.62);
  const mMis = useMomento("mismo", 0.9);
  const sube = useResorteK(mDiv, { damping: 9, stiffness: 110 });
  const cae = useResorteK(m19, { damping: 8, stiffness: 140 });
  const verde = 0.42 + 0.5 * sube;
  const dorada = 0.78 - 0.56 * cae;
  const xV = 330;
  const xD = 750;
  return (
    <Sacudir golpes={[m19 + 4]} fuerza={10}>
      <FondoCienciaNutrir centro={[540, 800]} semilla="graf" />
      <Lienzo>
        <line x1={150} x2={930} y1={BASE_Y} y2={BASE_Y} stroke={NUTRIR.marfil} strokeOpacity={0.5} strokeWidth={6} strokeLinecap="round" />
        <Columna x={xV} valor={verde} antes={0.42} color={NUTRIR.oliva} borde={NUTRIR.olivaClaro} mostrarAntes={tramo(f, mDiv + 6, mDiv + 16)} />
        <Columna x={xD} valor={dorada} antes={0.78} color={NUTRIR.ocre} borde={NUTRIR.ocreClaro} mostrarAntes={tramo(f, m19 + 6, m19 + 16)} />
        {f >= mDiv + 8 ? <text x={xV} y={BASE_Y - ALTO_MAX * verde - 34} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={900} fontSize={88} fill={NUTRIR.olivaClaro} opacity={tramo(f, mDiv + 8, mDiv + 14)}>↑↑</text> : null}
      </Lienzo>
      {f >= m19 ? (
        <div style={{ position: "absolute", left: xD, top: BASE_Y - ALTO_MAX * dorada - 100, translate: "-50% -50%", display: "flex", alignItems: "center", gap: 10, opacity: tramo(f, m19, m19 + 6), whiteSpace: "nowrap" }}>
          <Contador valor={19} desde={m19} duracion={16} estilo={{ fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 130, color: NUTRIR.ocreClaro, lineHeight: 1 }} />
          <span style={{ fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 88, color: NUTRIR.ocreClaro }}>↓↓</span>
        </div>
      ) : null}
      <EtiquetaNutrir texto="Resultado a las *10 semanas*" x={540} y={290} desde={0} tono="oscuro" tam={48} />
      <EtiquetaNutrir texto="Diversidad intestinal" x={xV} y={1228} desde={mDiv} tono="oliva" tam={34} ancho={330} />
      <EtiquetaNutrir texto="19 marcadores de inflamación en sangre" x={xD} y={1240} desde={m19} tono="ocre" tam={31} ancho={400} />
      <EtiquetaNutrir texto="¡Al *mismo tiempo*!" x={540} y={420} desde={mMis} tono="claro" tam={46} />
      <Ondas x={xV} y={BASE_Y - ALTO_MAX * verde} desde={mMis} hasta={mMis + 40} color="138,163,94" radio={200} />
      <Ondas x={xD} y={BASE_Y - ALTO_MAX * dorada} desde={mMis} hasta={mMis + 40} color="199,148,74" radio={200} />
      <Destello en={mSor} color="250,245,232" fuerza={0.4} />
      <Sfx archivo="rayo" en={mSor} volumen={0.2} />
      <Sfx archivo="whoosh" en={mDiv} volumen={0.25} />
      <Sfx archivo="golpe" en={m19 + 4} volumen={0.3} />
      <Sfx archivo="ding" en={mMis} volumen={0.2} />
    </Sacudir>
  );
};

// ================= 9. TRAMPA DEL SÚPER =================
const AZUCAR: [number, number, number][] = [[195, 1288, 8], [265, 1290, -6], [335, 1286, 12], [230, 1232, -10], [300, 1230, 4], [265, 1176, -4]];
const Trampa: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion: d } = useEscena();
  const mOjo = useMomento("ojo", 0.05);
  const mCom = useMomento("comerciales", 0.3);
  const mPas = useMomento("pasteurizan", 0.4);
  const mMat = useMomento("mata", 0.62);
  const mAz = useMomento("azucar", 0.9);
  const botella = useResorteK(mCom, { damping: 13, stiffness: 90 });
  const calor = tramo(f, mPas, mPas + 25);
  const muerte = tramo(f, mMat, mMat + 22);
  const sello = Math.min(d - 34, Math.max(mAz + 22, d - 50));
  return (
    <Sacudir golpes={[sello + 6]} fuerza={10}>
      <CamaraViva duracion={d} empuje={0.04} origen={[540, 900]}>
        <GondolaSuper atenuar={tramo(f, mCom, mCom + 12)} />
        <Lienzo>
          {calor > 0 ? <ellipse cx={540} cy={960} rx={330} ry={420} fill="#E8743B" opacity={0.45 * calor * (0.8 + 0.2 * Math.sin(f / 4))} style={{ filter: "blur(50px)" }} /> : null}
          {calor > 0
            ? [300, 380, 700, 780].map((x, i) => (
                <path key={i} d={`M ${x} 1250 q 22 -60 0 -120 q -22 -60 0 -120 q 22 -60 0 -120 q -22 -60 0 -120`} stroke="#F2A35E" strokeWidth={8} strokeLinecap="round" fill="none" opacity={calor * 0.7} strokeDasharray="60 40" strokeDashoffset={f * 4 + i * 25} />
              ))
            : null}
          {botella > 0.01 ? (
            <g transform={`translate(540 ${1300 + (1 - botella) * 500}) scale(${0.4 + 0.6 * botella}) translate(-540 -1300)`}>
              <BotellaBebida x={540} y={1300} alto={720} lineas={["BEBIDA", "LÁCTEA"]} />
              <LenteMicro x={540} y={830} r={118}>
                {[[-50, -40, 20], [40, 30, -30], [-30, 55, 60]].map(([x, y, r], i) => <Bacilo key={i} x={x} y={y} rot={r} largo={64} apagado={muerte} semilla={i} />)}
                {[[50, -50], [-60, 10]].map(([x, y], i) => <Levadura key={i} x={x} y={y} r={22} apagado={muerte} semilla={i + 4} />)}
              </LenteMicro>
            </g>
          ) : null}
          {AZUCAR.map(([x, y, rot], i) => {
            const t0 = mAz + i * 3;
            if (f < t0) return null;
            const u = tramoK(f, t0, t0 + 10, CURVA.sale);
            const rebote = f > t0 + 10 ? Math.abs(Math.sin((f - t0 - 10) / 2)) * 18 * Math.exp(-(f - t0 - 10) / 4) : 0;
            return <CuboAzucar key={i} x={x} y={lerp(-80, y, u) - rebote} tam={64} rot={rot + (1 - u) * 90} />;
          })}
        </Lienzo>
      </CamaraViva>
      {f >= mPas ? <Termometro x={890} y={860} alto={380} valor={0.1 + 0.85 * calor} color={NUTRIR.alerta} /> : null}
      <Ondas x={540} y={300} desde={mOjo} hasta={mOjo + 40} color="194,65,45" radio={300} />
      <EtiquetaNutrir texto="¡OJO! La *trampa* del súper" x={540} y={300} desde={mOjo} tono="alerta" tam={54} />
      <EtiquetaNutrir texto="Calor *después* de fermentar" x={540} y={430} desde={mPas + 4} tono="ocre" tam={40} />
      <EtiquetaNutrir texto="+ Azúcar" x={265} y={1090} desde={mAz + 12} tono="ocre" tam={40} />
      <SelloNutrir lineas={["PASTEURIZADO + AZÚCAR", "CULTIVOS MUERTOS ✕"]} x={540} y={640} desde={sello} tam={54} />
      <Sfx archivo="pitido" en={mOjo} volumen={0.18} />
      <Sfx archivo="whoosh" en={mCom} volumen={0.25} />
      <Sfx archivo="zumbido" en={mPas} volumen={0.15} duracion={40} />
      <Sfx archivo="desenchufar" en={mMat} volumen={0.25} />
      <Sfx archivo="golpeblando" en={mAz + 10} volumen={0.25} />
      <Sfx archivo="cepo" en={sello} volumen={0.25} />
    </Sacudir>
  );
};

// ================= 10. PasteurizedTrapCard: industrial vs. fermentos vivos reales =================
const PasteurizedTrapCard: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion: d } = useEscena();
  const mRea = useMomento("reales", 0.12);
  const mYog = useMomento("yogur", 0.38);
  const mKef = useMomento("kefir", 0.5);
  const mAgua = useMomento("agua", 0.8);
  const derecha = useResorteK(mRea, { damping: 14, stiffness: 100 });
  const yog = useResorteK(mYog, { damping: 11, stiffness: 150 });
  const kef = useResorteK(mKef, { damping: 11, stiffness: 150 });
  const agua = useResorteK(mAgua, { damping: 11, stiffness: 150 });
  const apaga = tramo(f, mRea, mRea + 14);
  const tilde = useResorteK(mRea + 10, { damping: 9, stiffness: 170 });
  const suma = Math.max(mAgua + 24, d - 60);
  const escalaEn = (x: number, y: number, s: number) => `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, #D5DDE2 0%, #D5DDE2 50%, #FAF5E8 50%, #F3EAD3 100%)" }} />
      {/* izquierda: botella industrial */}
      <AbsoluteFill style={{ scale: String(1 - 0.06 * apaga), transformOrigin: "280px 760px", filter: apaga > 0.01 ? `saturate(${1 - 0.7 * apaga}) brightness(${1 - 0.12 * apaga})` : undefined }}>
        <div style={{ position: "absolute", left: 40, top: 250, width: 480, height: 990, borderRadius: 36, background: "#E9EEF1", border: "5px solid #AEBBC2" }} />
        <div style={{ position: "absolute", left: 60, top: 280, width: 440, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 38, lineHeight: 1.12, color: "#46525A" }}>Botella industrial<br />del súper</div>
        <Lienzo>
          <BotellaBebida x={280} y={1160} alto={560} />
        </Lienzo>
        <SelloNutrir lineas={["PASTEURIZADO + AZÚCAR", "CULTIVOS MUERTOS ✕"]} x={280} y={800} desde={0} tam={30} rot={-10} />
      </AbsoluteFill>
      {/* derecha: fermentos vivos reales */}
      {f >= mRea ? (
        <AbsoluteFill style={{ translate: `${(1 - derecha) * 560}px 0px`, opacity: Math.min(1, derecha * 2) }}>
          <div style={{ position: "absolute", left: 560, top: 250, width: 480, height: 990, borderRadius: 36, background: "#FFFDF6", border: `6px solid ${NUTRIR.bosque}`, boxShadow: "0 16px 40px rgba(31,49,22,0.25)" }} />
          <div style={{ position: "absolute", left: 580, top: 280, width: 440, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 40, lineHeight: 1.12, color: NUTRIR.bosque }}>Fermentos <span style={{ color: NUTRIR.ocreOscuro }}>vivos</span><br />reales</div>
          <Lienzo>
            {agua > 0.01 ? <g transform={escalaEn(800, 690, agua)}><FrascoKefir x={800} y={690} ancho={170} alto={230} agua /></g> : null}
            {yog > 0.01 ? <g transform={escalaEn(690, 1090, yog)}><FrascoYogur x={690} y={1090} ancho={190} /></g> : null}
            {kef > 0.01 ? <g transform={escalaEn(905, 1090, kef)}><FrascoKefir x={905} y={1090} ancho={180} alto={250} /></g> : null}
            {kef > 0.01 ? <text x={796} y={1010} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={900} fontSize={84 * kef} fill={NUTRIR.ocre}>+</text> : null}
            <g transform={`translate(1024 262) scale(${tilde})`}>
              <circle r={44} fill={NUTRIR.oliva} stroke={NUTRIR.marfil} strokeWidth={6} />
              <path d="M -18 0 L -4 14 L 20 -14" stroke={NUTRIR.marfil} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </Lienzo>
          <EtiquetaNutrir texto="Kéfir de agua" x={800} y={728} desde={mAgua + 6} tono="oliva" tam={32} />
          <EtiquetaNutrir texto="Kéfir vivo (leche o agua) + Yogur natural ✓" x={800} y={1165} desde={mKef + 10} tono="claro" tam={32} ancho={430} />
        </AbsoluteFill>
      ) : null}
      <div style={{ position: "absolute", left: 540, top: 250, width: 6, height: 990, translate: "-50% 0", background: NUTRIR.ocre, opacity: 0.8, borderRadius: 3 }} />
      <EtiquetaNutrir texto="Suma *cepas distintas* en tu intestino" x={540} y={1300} desde={suma} tono="oscuro" tam={40} />
      <Sfx archivo="whoosh" en={mRea} volumen={0.25} />
      <Sfx archivo="pop" en={mYog} volumen={0.25} />
      <Sfx archivo="pop" en={mKef} volumen={0.25} />
      <Sfx archivo="burbujas" en={mAgua} volumen={0.2} />
      <Sfx archivo="ding" en={suma} volumen={0.2} />
    </AbsoluteFill>
  );
};

// ================= 11. CIERRE en la cocina =================
const CierreCocina: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion: d } = useEscena();
  const mYa = useMomento("probaste", 0.12);
  const mCasa = useMomento("casa", 0.6);
  const mGua = useMomento("guarda", 0.85);
  const guarda = useResorteK(mGua, { damping: 9, stiffness: 170 });
  const pos = (i: number) => interpolate(f, [i * 4, i * 4 + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: CURVA.rebote });
  return (
    <AbsoluteFill>
      <CamaraViva duracion={d} empuje={0.05} origen={[540, 1000]}>
        <CocinaNutrir luz={1.2} />
        <Lienzo>
          <g transform={`translate(0 ${(1 - pos(0)) * 60})`} opacity={pos(0)}><FrascoKefir x={280} y={MESADA_Y} ancho={260} alto={360} brillo={0.3} /></g>
          <g transform={`translate(0 ${(1 - pos(1)) * 60})`} opacity={pos(1)}><FrascoKefir x={545} y={MESADA_Y} ancho={190} alto={270} agua /></g>
          <g transform={`translate(0 ${(1 - pos(2)) * 60})`} opacity={pos(2)}><FrascoYogur x={800} y={MESADA_Y} ancho={230} /></g>
          {guarda > 0.01 ? <IconoGuardar x={540} y={660} tam={190 * guarda} /> : null}
        </Lienzo>
      </CamaraViva>
      <EtiquetaNutrir texto="¿Ya probaste *kéfir*?" x={540} y={330} desde={mYa} tono="claro" tam={56} />
      <EtiquetaNutrir texto="Aprendé a sumarlo en *casa*" x={540} y={455} desde={mCasa} tono="oliva" tam={42} />
      <Estallido x={540} y={660} desde={mGua} color={NUTRIR.ocre} radio={170} />
      <EtiquetaNutrir texto="Guardá este video" x={540} y={820} desde={mGua + 6} tono="ocre" tam={42} />
      <Sfx archivo="notificacion" en={mYa} volumen={0.2} />
      <Sfx archivo="pop" en={mGua} volumen={0.3} />
    </AbsoluteFill>
  );
};

// ================= 12. PLACA FINAL =================
const Redes: React.FC<PropsEscena> = () => (
  <AbsoluteFill>
    <CierreNutrir titulo="Seguinos en *Nutrir Salta*" lineas={["Visitanos o escribinos por mensaje"]} />
    <div style={{ position: "absolute", left: 90, right: 90, top: 1410, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: NUTRIR.tinta, opacity: 0.75 }}>
      Contenido educativo. No reemplaza la consulta con un profesional de la salud.
    </div>
    <Sfx archivo="ding" en={4} volumen={0.18} />
  </AbsoluteFill>
);

export const ESCENAS_KEFIR: Record<string, React.FC<PropsEscena>> = {
  "kefir/gancho": KefirGrainsHook,
  "kefir/nace": Nace,
  "kefir/nodulo": KefiranMicroscope,
  "kefir/equipo": Equipo,
  "kefir/lactosa": LecheVsKefir,
  "kefir/pregunta": Pregunta,
  "kefir/stanford": StanfordIntro,
  "kefir/resultado": StanfordInflammationChart,
  "kefir/trampa": Trampa,
  "kefir/reales": PasteurizedTrapCard,
  "kefir/cierre": CierreCocina,
  "kefir/redes": Redes,
};
