// Escenas del Short "¿Por qué la marihuana te da hambre aunque hayas comido?".
// Reutiliza al protagonista, la casa, el símbolo de THC y los recursos de "ojos rojos".
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useFinDePalabra, useMomento, useResorte } from "../comun";
import { Persona, type PropsPersona } from "../ojos-rojos/personajes";
import { Casa, SimboloTHC, Titulo, Ubicar, Zoom, lerp } from "../ojos-rojos/escenas";
import { C, CB1_POS, Cerebro, ChocolateG, Digestivo, Heladera, REG, RUTA_SACIEDAD, Sinapsis } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];

const Hijo: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

// Punto sobre una polilínea (t de 0 a 1).
const puntoEn = (pts: P2[], t: number): P2 => {
  const largos = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = largos.reduce((a, b) => a + b, 0);
  let d = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < largos.length; i++) {
    if (d <= largos[i]) {
      const k = largos[i] ? d / largos[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= largos[i];
  }
  return pts[pts.length - 1];
};

// Encuadre fijo de la cocina (lo comparten las escenas con el protagonista, para la continuidad).
const COCINA = {
  hijo: { x: 380, top: 430, ancho: 820 },
  heladera: { x: 640, y: 430, ancho: 400 },
};
const caraCocina: P2 = [COCINA.hijo.x, COCINA.hijo.top + 190 * (COCINA.hijo.ancho / 600)];
const bolCocina: P2 = [COCINA.heladera.x + 125 * (COCINA.heladera.ancho / 340), COCINA.heladera.y + 340 * (COCINA.heladera.ancho / 340)];

// Cerebro grande, siempre en el mismo lugar.
const CER = { left: 60, top: 430, ancho: 960, k: 0.96 };
const enCerebro = ([x, y]: P2): P2 => [CER.left + x * CER.k, CER.top + y * CER.k];

const Luz: React.FC<{ x: number; y: number; intensidad: number }> = ({ x, y, intensidad }) => (
  <div style={{ position: "absolute", left: x - 420, top: y - 420, width: 840, height: 840, borderRadius: "50%", background: "radial-gradient(circle, rgba(220,245,255,0.38) 0%, rgba(220,245,255,0) 65%)", opacity: intensidad, pointerEvents: "none" }} />
);

// ---------- 1. Llega y abre la heladera ----------
const Heladera1: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAbris = useMomento("abris", 0.6);
  const llega = tramo(f, 0, 26, Easing.out(Easing.quad));
  const estira = tramo(f, fAbris - 6, fAbris + 4);
  const abre = tramo(f, fAbris + 2, fAbris + 18, Easing.out(Easing.cubic));
  const x = interpolate(llega, [0, 1], [-160, COCINA.hijo.x]);
  return (
    <AbsoluteFill>
      <Casa cocina />
      <Heladera x={COCINA.heladera.x} y={COCINA.heladera.y} ancho={COCINA.heladera.ancho} apertura={abre} />
      <Ubicar x={x} y={COCINA.hijo.top}>
        <Hijo
          ancho={COCINA.hijo.ancho}
          sinPiernas
          caminando={llega < 1 ? 1 : 0}
          paso={f / 15}
          ojosRojos={0.45}
          parpado={0.8 + 0.2 * abre}
          mirada={[8 * estira, 2]}
          cejaIzq={{ y: -10 * abre, rot: 0 }}
          cejaDer={{ y: -10 * abre, rot: 0 }}
          boca={{ apertura: 0.1 * abre, curva: 4 + 12 * abre, ancho: 44 }}
          brazoDer={{ hombro: 10 - 85 * estira * (1 - 0.4 * abre), codo: -14 - 10 * estira }}
          brazoDerAdelante
        />
      </Ubicar>
      <Luz x={caraCocina[0] + 60} y={caraCocina[1]} intensidad={abre} />
      <Titulo texto="¿POR QUÉ TANTA *HAMBRE*?" acento="lima" tamano={92} hasta={fAbris} portada />
      <Sfx archivo="paso" en={6} volumen={0.2} />
      <Sfx archivo="paso" en={20} volumen={0.2} />
      <Sfx archivo="heladera" en={fAbris + 2} volumen={0.3} />
    </AbsoluteFill>
  );
};

// ---------- 2. Dulce, salado… y la pregunta ----------
const Antojo: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDulce = useMomento("dulce", 0.04);
  const fSalado = useMomento("salado", 0.18);
  const fNada = useMomento("nada", 0.35);
  const fPor = useMomento("por que", 0.6);
  const { duracion } = useEscena();
  const come = tramo(f, fDulce, fDulce + 10);
  const baja = tramo(f, fSalado - 2, fSalado + 8);
  const mira = tramo(f, fSalado, fSalado + 8);
  const panza = tramo(f, fNada, fNada + 10);
  const zoom = lerp(f, fPor + 6, duracion, 1, 3.4, Easing.in(Easing.cubic));
  const cruce = tramo(f, duracion - 14, duracion);
  const mano = come * (1 - baja);
  return (
    <AbsoluteFill>
      <Zoom origen={caraCocina} escala={zoom} opacidad={1 - cruce}>
        <Casa cocina />
        <Heladera x={COCINA.heladera.x} y={COCINA.heladera.y} ancho={COCINA.heladera.ancho} apertura={1} brilloPapas={mira * (1 - panza * 0.5)} chocolate={false} />
        <Ubicar x={COCINA.hijo.x} y={COCINA.hijo.top}>
          <Hijo
            ancho={COCINA.hijo.ancho}
            sinPiernas
            ojosRojos={0.45}
            mirada={[10 * mira * (1 - panza) , 6 * mira * (1 - panza) + 8 * panza]}
            cabeza={-4 * mira * (1 - panza) + 3 * panza}
            cejaIzq={{ y: -6 - 6 * panza, rot: -10 * panza }}
            cejaDer={{ y: -6 - 6 * panza, rot: 10 * panza }}
            boca={{ apertura: f > fDulce + 6 && f < fDulce + 20 ? 0.5 * Math.abs(Math.sin(f / 2)) : 0, curva: 10 - 18 * panza, ancho: 40 }}
            brazoDer={{ hombro: 10 + 30 * mano, codo: -14 + 164 * mano }}
            objetoDer={
              <g transform="translate(0 -40) rotate(-20)">
                <ChocolateG mordido={tramo(f, fDulce + 10, fDulce + 12)} />
              </g>
            }
            brazoDerAdelante
            brazoIzq={{ hombro: 10 - 35 * panza, codo: -14 + 112 * panza }}
          />
        </Ubicar>
        <Luz x={caraCocina[0] + 60} y={caraCocina[1]} intensidad={1} />
      </Zoom>
      {cruce > 0 ? (
        <AbsoluteFill style={{ opacity: cruce, background: C.fondo }}>
          <div style={{ position: "absolute", left: CER.left, top: CER.top, scale: String(0.6 + 0.4 * cruce) }}>
            <Cerebro ancho={CER.ancho} />
          </div>
        </AbsoluteFill>
      ) : null}
      <div style={{ opacity: 1 - tramo(f, fPor, fPor + 6) }}>
        <Rotulo texto="Dulce" x={250} y={520} aparece={fDulce} color={C.violeta} tamano={46} />
        <Rotulo texto="Salado" x={860} y={380} aparece={fSalado} color={C.ambar} tamano={46} />
      </div>
      <Sfx archivo="mordisco" en={fDulce + 10} volumen={0.35} />
      <Sfx archivo="brillo" en={fSalado} volumen={0.18} />
      <Sfx archivo="whoosh" en={fPor + 6} volumen={0.2} />
    </AbsoluteFill>
  );
};

// ---------- 3. THC y receptores CB1 ----------
const Cb1: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fThc = useMomento("te hache", 0.1);
  const fActiva = useMomento("activa", 0.3);
  const fCb1 = useMomento("ce be", 0.75);
  const llegada = (i: number) => tramo(f, fThc + i * 3, fActiva + 6 + i * 3, Easing.inOut(Easing.quad));
  const cb1 = tramo(f, fActiva - 4, fActiva + 6);
  const lupa = useResorte(fCb1 - 2, { damping: 13 });
  const destinos = [0, 1, 2, 4, 5].map((i) => enCerebro([CB1_POS[i][0], CB1_POS[i][1] - 46]));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #12233C 0%, #0A1220 75%)" }}>
      <div style={{ position: "absolute", left: CER.left, top: CER.top }}>
        <Cerebro ancho={CER.ancho} cb1={cb1} cb1Activos={tramo(f, fActiva + 10, fActiva + 20)} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {destinos.map(([dx, dy], i) => {
          const u = llegada(i);
          const sx = 120 + i * 200;
          const sy = 1340;
          const x = sx + (dx - sx) * u + Math.sin(f / 8 + i) * 10 * (1 - u);
          const y = sy + (dy + 20 - sy) * u;
          return <SimboloTHC key={i} x={x} y={y} tam={20} opacidad={tramo(f, fThc + i * 2, fThc + i * 2 + 6)} rotulo={i === 0} />;
        })}
      </svg>
      {/* lupa sobre un receptor: CB1 con THC unido */}
      {f >= fCb1 - 2 ? (
        <div style={{ position: "absolute", left: 600, top: 1000, width: 400, height: 400, translate: "-50% -50%", scale: String(lupa), borderRadius: "50%", background: "#0E1C30", border: `8px solid ${C.violeta}`, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", overflow: "hidden" }}>
          <svg width={400} height={400} viewBox="-200 -200 400 400">
            <rect x={-200} y={40} width={400} height={160} fill="#1E5A5E" />
            <rect x={-200} y={30} width={400} height={18} fill={C.turquesa} />
            <rect x={-22} y={-10} width={44} height={70} rx={14} fill={C.violeta} />
            <path d="M -60 -20 Q -48 50 0 50 Q 48 50 60 -20" stroke={C.violeta} strokeWidth={22} fill="none" strokeLinecap="round" transform="translate(0 -40)" />
            <SimboloTHC x={0} y={-50} tam={34} />
          </svg>
        </div>
      ) : null}
      <Rotulo texto="CB1" x={600} y={770} aparece={fCb1} color={C.violeta} tamano={70} />
      <Rotulo texto="THC" x={330} y={1300} aparece={fThc + 2} color={C.lima} tamano={48} />
      <Titulo texto="RECEPTORES *CB1*" desde={fActiva} acento="violeta" />
      <Sfx archivo="pop" en={fThc} volumen={0.12} />
      <Sfx archivo="pop" en={fCb1} volumen={0.16} />
    </AbsoluteFill>
  );
};

// Receptor grande (copa sobre la membrana).
const ReceptorGrande: React.FC<{ x: number; y: number; union: number; color?: string }> = ({ x, y, union, color = C.violeta }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-26} y={-10} width={52} height={90} rx={16} fill={color} />
    <path d={`M -70 ${-10 - 10 * union} Q -${70 - 14 * union} 60 0 60 Q ${70 - 14 * union} 60 70 ${-10 - 10 * union}`} stroke={color} strokeWidth={24} fill="none" strokeLinecap="round" transform="translate(0 -60)" />
  </g>
);

// ---------- 4. Señales propias del cuerpo vs THC ----------
const Propias: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fSust = useMomento("sustancias", 0.2);
  const fPropio = useMomento("propio", 0.35);
  const fApetito = useMomento("regulacion", 0.75);
  const cambio = tramo(f, fApetito - 6, fApetito + 6);
  const viaje = tramo(f, fSust - 4, fPropio + 8, Easing.inOut(Easing.cubic));
  const onda = (f / 6) % 1;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #12233C 0%, #0A1220 75%)" }}>
      <AbsoluteFill style={{ opacity: 1 - cambio }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* membrana */}
          <rect x={0} y={900} width={1080} height={300} fill="#1E5A5E" />
          <rect x={0} y={890} width={1080} height={22} fill={C.turquesa} />
          <ReceptorGrande x={320} y={900} union={viaje} />
          <ReceptorGrande x={760} y={900} union={1} />
          {/* señal propia: llega a su receptor */}
          <circle cx={320} cy={interpolate(viaje, [0, 1], [430, 812])} r={38} fill={C.turquesa} stroke="#E6FFF7" strokeWidth={8} />
          {viaje > 0.98 ? <circle cx={320} cy={812} r={60 + onda * 60} fill="none" stroke={C.turquesa} strokeWidth={5} opacity={1 - onda} /> : null}
          {/* THC: ya unido al otro receptor */}
          <SimboloTHC x={760} y={812} tam={40} />
        </svg>
        <Rotulo texto="Señal propia del cuerpo" x={320} y={1270} aparece={fSust} color={C.turquesa} tamano={38} />
        <Rotulo texto="THC" x={760} y={1270} aparece={2} color={C.lima} tamano={44} />
        <Rotulo texto="CB1" x={320} y={1010} aparece={4} color={C.violeta} tamano={40} />
        <Rotulo texto="CB1" x={760} y={1010} aparece={4} color={C.violeta} tamano={40} />
      </AbsoluteFill>
      {cambio > 0 ? (
        <AbsoluteFill style={{ opacity: cambio }}>
          <div style={{ position: "absolute", left: CER.left, top: CER.top }}>
            <Cerebro ancho={CER.ancho} cb1={1} hambre={tramo(f, fApetito, fApetito + 10)} atenuar={0.6} />
          </div>
          <Rotulo texto="Regulación del apetito" x={enCerebro(REG.hipotalamo)[0]} y={enCerebro(REG.hipotalamo)[1] + 150} aparece={fApetito + 2} color={C.ambar} tamano={46} />
        </AbsoluteFill>
      ) : null}
      <Titulo texto="SEÑALES *PROPIAS*" desde={4} hasta={fApetito - 6} acento="turquesa" />
      <Sfx archivo="pop" en={fPropio + 6} volumen={0.12} />
      <Sfx archivo="whoosh" en={fApetito - 6} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 5. Sinapsis: CB1 modifica la liberación de mensajeros; circuitos de hambre y recompensa ----------
const SinapsisEscena: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMod = useMomento("modifican", 0.2);
  const fNeur = useMomento("neuronas", 0.35);
  const fCirc = useMomento("circuitos", 0.5);
  const fHambre = useMomento("hambre", 0.7);
  const fRecomp = useMomento("recompensa", 0.85);
  const entra = lerp(f, 0, 16, 0.4, 1, Easing.out(Easing.cubic));
  const union = useResorte(fMod + 4, { damping: 12 });
  const liberacion = 1.3 - 0.85 * tramo(f, fMod + 8, fNeur + 10);
  const thcY = interpolate(tramo(f, fMod - 10, fMod + 4), [0, 1], [-80, 490]);
  const sale = tramo(f, fCirc - 4, fCirc + 8);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #10283A 0%, #0A1220 80%)" }}>
      <AbsoluteFill style={{ opacity: 1 - sale, scale: String(entra * (1 + 0.4 * sale)) }}>
        <div style={{ position: "absolute", left: 130, top: 330 }}>
          <Sinapsis ancho={820} liberacion={liberacion} union={union} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <SimboloTHC x={130 + 700 * 0.82} y={330 + thcY * 0.82} tam={30} rotulo />
        </svg>
        <Rotulo texto="CB1" x={130 + 700 * 0.82 + 150} y={330 + 470 * 0.82} aparece={fMod} color={C.violeta} tamano={46} />
        <Rotulo texto="Mensajeros" x={260} y={330 + 545 * 0.82} aparece={6} color={C.ambar} tamano={34} />
        <Rotulo texto="Cambia la liberación de mensajeros" x={540} y={1300} aparece={fNeur} color={C.lima} tamano={38} />
      </AbsoluteFill>
      {sale > 0 ? (
        <AbsoluteFill style={{ opacity: sale }}>
          <div style={{ position: "absolute", left: CER.left, top: CER.top }}>
            <Cerebro ancho={CER.ancho} cb1={1} cb1Activos={1} atenuar={1} hambre={tramo(f, fHambre, fHambre + 8)} recompensa={tramo(f, fRecomp, fRecomp + 8)} />
          </div>
          <Rotulo texto="Hambre" x={enCerebro(REG.hipotalamo)[0] + 40} y={enCerebro(REG.hipotalamo)[1] + 130} aparece={fHambre} color={C.ambar} tamano={46} />
          <Rotulo texto="Recompensa de comer" x={enCerebro(REG.accumbens)[0] - 20} y={enCerebro(REG.accumbens)[1] - 230} aparece={fRecomp} color={C.lima} tamano={44} />
        </AbsoluteFill>
      ) : null}
      <Titulo texto="ENTRE *NEURONAS*" desde={4} hasta={fCirc - 6} acento="celeste" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1360, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: COLOR.tintaSuave, opacity: 0.9 }}>Esquema didáctico, no a escala</div>
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="pop" en={fMod + 4} volumen={0.14} />
      <Sfx archivo="whoosh" en={fCirc - 4} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 6. Más ganas de buscar comida y más atractivo (de ciertos alimentos) ----------
const Interes: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fActuar = useMomento("actuar", 0.05);
  const fGanas = useMomento("ganas", 0.4);
  const fAtract = useMomento("atractivo", 0.7);
  const vuelve = tramo(f, 0, 12);
  const mira = tramo(f, fGanas - 4, fGanas + 8);
  const estira = tramo(f, fGanas + 4, fAtract, Easing.inOut(Easing.cubic));
  const brillo = tramo(f, fAtract - 2, fAtract + 10);
  const pulso = 0.5 + 0.5 * Math.sin(f / 5);
  // Línea punteada: del circuito de recompensa a la mano / al bol.
  const desde: P2 = [250, 420];
  return (
    <AbsoluteFill style={{ opacity: vuelve }}>
      <Casa cocina />
      <Heladera x={COCINA.heladera.x} y={COCINA.heladera.y} ancho={COCINA.heladera.ancho} apertura={1} brilloPapas={brillo} chocolate={false} />
      <div style={{ position: "absolute", left: bolCocina[0], top: bolCocina[1], scale: String(1 + 0.12 * brillo * pulso) }}>
        {brillo > 0 ? <div style={{ position: "absolute", left: -110, top: -100, width: 220, height: 180, borderRadius: "50%", boxShadow: `0 0 ${60 * brillo}px ${20 * brillo}px rgba(255,197,61,0.35)` }} /> : null}
      </div>
      <Ubicar x={COCINA.hijo.x} y={COCINA.hijo.top}>
        <Hijo
          ancho={COCINA.hijo.ancho}
          sinPiernas
          ojosRojos={0.45}
          mirada={[11 * mira, 7 * mira]}
          cabeza={-5 * mira}
          parpado={1 + 0.1 * brillo}
          cejaIzq={{ y: -12 * mira, rot: 4 }}
          cejaDer={{ y: -12 * mira, rot: -4 }}
          boca={{ apertura: 0.15 * brillo, curva: 6 + 10 * brillo, ancho: 40 }}
          brazoDer={{ hombro: 10 - 100 * estira, codo: -14 - 73 * estira }}
          brazoDerAdelante
        />
      </Ubicar>
      <Luz x={caraCocina[0] + 60} y={caraCocina[1]} intensidad={1} />
      {/* recuadro del cerebro: el circuito de recompensa se activa */}
      <div style={{ position: "absolute", left: 30, top: 150, width: 440, height: 380, borderRadius: 30, background: "rgba(10,18,32,0.88)", border: `5px solid ${C.lima}`, overflow: "hidden", opacity: tramo(f, fActuar, fActuar + 8) }}>
        <div style={{ position: "absolute", left: -30, top: 20 }}>
          <Cerebro ancho={480} cb1={1} cb1Activos={1} recompensa={1} hambre={0.6} atenuar={1} />
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: tramo(f, fGanas, fGanas + 8) }}>
        <path d={`M ${desde[0]} ${desde[1]} Q ${(desde[0] + bolCocina[0]) / 2} ${desde[1] - 60} ${bolCocina[0]} ${bolCocina[1] - 70}`} stroke={C.lima} strokeWidth={7} strokeDasharray="16 14" strokeDashoffset={-f * 3} fill="none" />
      </svg>
      <Rotulo texto="Más ganas de buscar comida" x={540} y={1300} aparece={fGanas} color={C.lima} tamano={40} />
      <Rotulo texto="Más atractivo" x={bolCocina[0] + 20} y={bolCocina[1] - 190} aparece={fAtract} color={C.ambar} tamano={42} />
      <Sfx archivo="whoosh" en={0} volumen={0.12} />
      <Sfx archivo="brillo" en={fAtract} volumen={0.2} />
    </AbsoluteFill>
  );
};

// Barra horizontal simple (para comparar señales).
const Barra: React.FC<{ texto: string; valor: number; color: string; y: number; aparece: number }> = ({ texto, valor, color, y, aparece }) => {
  const f = useCurrentFrame();
  if (f < aparece) return null;
  return (
    <div style={{ position: "absolute", left: 640, top: y, width: 380 }}>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 34, color: COLOR.tinta, marginBottom: 8 }}>{texto}</div>
      <div style={{ height: 30, borderRadius: 15, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div style={{ width: `${Math.round(valor * 100)}%`, height: "100%", borderRadius: 15, background: color }} />
      </div>
    </div>
  );
};

// ---------- 7. Saciedad del aparato digestivo + motivación: el cerebro combina ambas ----------
const Saciedad: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRegular = useMomento("regular", 0.05);
  const fSenales = useMomento("senales", 0.45);
  const fDigest = useMomento("digestivo", 0.6);
  const fMotiv = useMomento("motivacion", 0.88);
  const comida = 0.3 + 0.7 * tramo(f, fRegular, fRegular + 20);
  const senales = tramo(f, fSenales - 4, fSenales + 8);
  const motiv = tramo(f, fMotiv - 4, fMotiv + 8);
  const pulso = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #12233C 0%, #0A1220 75%)", opacity: tramo(f, 0, 10) }}>
      <Digestivo comida={comida} senales={senales} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* señales de saciedad que suben (se mantienen) */}
        {senales > 0
          ? Array.from({ length: 5 }, (_, i) => {
              const u = ((f / 40 + i / 5) % 1 + 1) % 1;
              const [x, y] = puntoEn(RUTA_SACIEDAD, u);
              return <circle key={i} cx={x} cy={y} r={14} fill={C.turquesa} stroke="#E6FFF7" strokeWidth={3} opacity={senales} />;
            })
          : null}
        {/* motivación: circuito de recompensa en la cabeza */}
        <circle cx={495} cy={225} r={30 + 6 * pulso} fill={C.lima} opacity={0.15 + 0.6 * motiv} />
        <circle cx={575} cy={300} r={26} fill="none" stroke={C.turquesa} strokeWidth={5} opacity={senales * pulso} />
      </svg>
      <Rotulo texto="Señales de saciedad" x={790} y={1000} aparece={fDigest} color={C.turquesa} tamano={38} />
      <Rotulo texto="Motivación" x={290} y={150} aparece={fMotiv} color={C.lima} tamano={40} />
      {/* el cerebro combina las dos: ninguna desaparece */}
      <div style={{ opacity: tramo(f, fMotiv, fMotiv + 8) }}>
        <Barra texto="Saciedad" valor={0.8 * senales} color={C.turquesa} y={440} aparece={fMotiv} />
        <Barra texto="Motivación" valor={0.8 * motiv} color={C.lima} y={560} aparece={fMotiv} />
      </div>
      <Titulo texto="EL CEREBRO *COMBINA*" desde={fRegular} hasta={fMotiv - 6} acento="turquesa" />
      <Sfx archivo="whoosh" en={0} volumen={0.12} />
      <Sfx archivo="flujo" en={fSenales} volumen={0.1} />
      <Sfx archivo="pop" en={fMotiv} volumen={0.14} />
    </AbsoluteFill>
  );
};

// Estómago con comida (recuadro).
const EstomagoLleno: React.FC<{ senal: number }> = ({ senal }) => {
  const f = useCurrentFrame();
  const o = (f / 24) % 1;
  return (
    <svg width={320} height={300} viewBox="0 0 320 300">
      <path d="M 120 40 L 120 90 Q 60 100 60 170 Q 70 260 170 260 Q 280 250 270 160 Q 260 90 190 100 Q 160 104 150 90 L 150 40 Z" fill="#F28C9A" stroke="#C2617A" strokeWidth={8} />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={110 + (i % 4) * 40} cy={230 - Math.floor(i / 4) * 34} r={15} fill={["#E8A93A", "#7DD957", "#C98B64", "#9B8AFB"][i % 4]} />
      ))}
      <circle cx={170} cy={170} r={60 + o * 90} fill="none" stroke={C.turquesa} strokeWidth={5} opacity={senal * (1 - o)} />
    </svg>
  );
};

// ---------- 8. Cierre: lleno y con ganas de otro bocado ----------
const Cierre: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fLleno = useMomento("lleno", 0.2);
  const fOtro = useMomento("otro", 0.38);
  const fSens = useMomento("sensacion", 0.5);
  const fCoinc = useMomento("coinciden", 0.92);
  const fFin = useFinDePalabra("coinciden", 0.95);
  const estira = tramo(f, fOtro - 6, fOtro + 10, Easing.inOut(Easing.cubic));
  const barras = tramo(f, fSens, fSens + 12);
  return (
    <AbsoluteFill style={{ opacity: tramo(f, 0, 10) }}>
      <Casa cocina />
      <Heladera x={COCINA.heladera.x} y={COCINA.heladera.y} ancho={COCINA.heladera.ancho} apertura={1} brilloPapas={1} chocolate={false} />
      <Ubicar x={COCINA.hijo.x} y={COCINA.hijo.top}>
        <Hijo
          ancho={COCINA.hijo.ancho}
          sinPiernas
          ojosRojos={0.45}
          mirada={[11, 7]}
          cabeza={-5}
          cejaIzq={{ y: -10, rot: -6 }}
          cejaDer={{ y: -14, rot: 6 }}
          boca={{ apertura: 0.08, curva: 4, ancho: 40 }}
          brazoIzq={{ hombro: -25, codo: 98 }}
          brazoDer={{ hombro: 10 - 100 * estira, codo: -14 - 73 * estira }}
          brazoDerAdelante
        />
      </Ubicar>
      <Luz x={caraCocina[0] + 60} y={caraCocina[1]} intensidad={1} />
      {/* recuadro: estómago con comida, señal de saciedad presente */}
      <div style={{ position: "absolute", left: 30, top: 920, width: 330, height: 330, borderRadius: 30, background: "rgba(10,18,32,0.9)", border: `5px solid ${C.turquesa}`, opacity: tramo(f, fLleno - 4, fLleno + 6), display: "flex", alignItems: "center", justifyContent: "center" }}>
        <EstomagoLleno senal={1} />
      </div>
      <Rotulo texto="Lleno" x={195} y={1290} aparece={fLleno} color={C.turquesa} tamano={44} />
      <Rotulo texto="Otro bocado" x={bolCocina[0] + 20} y={bolCocina[1] - 190} aparece={fOtro} color={C.lima} tamano={42} />
      {/* llenura y ganas: dos señales distintas que no siempre coinciden */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 150, opacity: barras, display: "flex", gap: 40, padding: "26px 34px", borderRadius: 28, background: "rgba(10,18,32,0.9)", border: "3px solid rgba(255,255,255,0.14)" }}>
        {[
          { t: "Llenura", c: C.turquesa, v: 0.9 },
          { t: "Ganas de comer", c: C.lima, v: 0.85 },
        ].map((b) => (
          <div key={b.t} style={{ flex: 1 }}>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 36, color: COLOR.tinta, marginBottom: 10 }}>{b.t}</div>
            <div style={{ height: 32, borderRadius: 16, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div style={{ width: `${Math.round(b.v * 100 * barras)}%`, height: "100%", borderRadius: 16, background: b.c }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: C.ambar, opacity: tramo(f, fCoinc - 4, fCoinc + 6) }}>no siempre coinciden</div>
      <Sfx archivo="whoosh" en={0} volumen={0.12} />
      <Sfx archivo="pop" en={fSens} volumen={0.14} />
      <Sfx archivo="ding" en={fFin} volumen={0.16} />
    </AbsoluteFill>
  );
};

export const ESCENAS_HAMBRE: Record<string, React.FC<PropsEscena>> = {
  "hambre/heladera": Heladera1,
  "hambre/antojo": Antojo,
  "hambre/cb1": Cb1,
  "hambre/propias": Propias,
  "hambre/sinapsis": SinapsisEscena,
  "hambre/interes": Interes,
  "hambre/saciedad": Saciedad,
  "hambre/cierre": Cierre,
};
