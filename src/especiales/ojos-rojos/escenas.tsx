// Escenas del Short "¿Por qué la marihuana te deja los ojos rojos?".
// Cada acción se engancha a una palabra de la narración (useMomento), así sigue a la voz real.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import canal from "../../../config/canal.json";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { Flecha } from "../../componentes/Flecha";
import { Insignia } from "../../componentes/Insignia";
import { Rotulo, Sfx, tramo, useBocaEntre, useFinDePalabra, useMomento, useResorte } from "../comun";
import { Persona, type PropsPersona } from "./personajes";
import { CorteOjo, OjoFrente, Vaso } from "./esquemas";

type PropsEscena = { escena: EscenaAnimada };
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PIEL_HIJO = "#D9A07A";

// ---------- piezas comunes ----------

export const Ubicar: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}>{children}</div>
);

export const Zoom: React.FC<{ origen: [number, number]; escala: number; children: React.ReactNode; opacidad?: number }> = ({ origen, escala, children, opacidad = 1 }) => (
  <div style={{ position: "absolute", inset: 0, transformOrigin: `${origen[0]}px ${origen[1]}px`, scale: String(escala), opacity: opacidad }}>{children}</div>
);

export const Titulo: React.FC<{ texto: string; desde?: number; hasta?: number; acento?: "lima" | "coral" | "ambar" | "celeste" | "turquesa" | "violeta"; tamano?: number; top?: number; portada?: boolean }> = ({
  texto,
  desde = 0,
  hasta = 99999,
  acento = "lima",
  tamano = 84,
  top = 150,
  portada = false,
}) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const sale = 1 - tramo(frame, hasta, hasta + 8);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: top + tamano * 3.2, opacity: sale, background: "linear-gradient(180deg, rgba(10,18,32,0.9) 0%, rgba(10,18,32,0.55) 70%, rgba(10,18,32,0) 100%)" }}>
      <div style={{ position: "absolute", left: 80, right: 80, top, display: "flex", justifyContent: "center" }}>
        <TextoDestacado texto={texto} tamano={tamano} desde={desde} acento={acento} anchoMax={920} visibleDesdeInicio={portada} />
      </div>
    </div>
  );
};

// Casa de noche: pared, zócalo, piso, cuadro, lámpara y (opcional) puerta que se abre.
export const Casa: React.FC<{ puerta?: number; cocina?: boolean }> = ({ puerta, cocina = false }) => {
  const frame = useCurrentFrame();
  const ang = (puerta ?? 0) * 78; // grados de apertura
  const ancho = Math.cos((ang * Math.PI) / 180);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: cocina ? "linear-gradient(180deg, #16304A 0%, #12233C 100%)" : "linear-gradient(180deg, #1A2B4A 0%, #12233C 70%)" }} />
      {cocina ? (
        // azulejos de la cocina
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={`v${i}`} x1={i * 90} y1={420} x2={i * 90} y2={1100} stroke="#1E3A5A" strokeWidth={4} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={420 + i * 90} x2={1080} y2={420 + i * 90} stroke="#1E3A5A" strokeWidth={4} />
          ))}
          <rect x={0} y={1100} width={1080} height={60} fill="#2A3F5E" />
          <rect x={60} y={140} width={420} height={260} rx={18} fill="#22385A" />
          <rect x={560} y={140} width={420} height={260} rx={18} fill="#22385A" />
          <circle cx={460} cy={270} r={10} fill="#C9D3E2" />
          <circle cx={580} cy={270} r={10} fill="#C9D3E2" />
        </svg>
      ) : (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* luz cálida de la lámpara */}
          <defs>
            <radialGradient id="casa-luz" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,197,61,0.35)" />
              <stop offset="100%" stopColor="rgba(255,197,61,0)" />
            </radialGradient>
          </defs>
          <circle cx={180} cy={520} r={380} fill="url(#casa-luz)" />
          <rect x={120} y={430} width={120} height={70} rx={14} fill="#FFC53D" opacity={0.9} />
          <rect x={174} y={500} width={12} height={900} fill="#2A3F5E" />
          {/* cuadro */}
          <rect x={300} y={560} width={220} height={160} rx={10} fill="#2A3F5E" stroke="#4A6286" strokeWidth={8} />
          <path d="M 316 700 L 380 620 L 430 670 L 470 630 L 504 700 Z" fill="#2FBF9B" opacity={0.7} />
          <rect x={0} y={1430} width={1080} height={490} fill="#0E1A2E" />
          <rect x={0} y={1420} width={1080} height={24} fill="#22385A" />
          {/* puerta */}
          {puerta !== undefined ? (
            <g>
              <rect x={620} y={680} width={320} height={750} fill="#0A1220" />
              {/* afuera: noche con estrellas */}
              <rect x={632} y={692} width={296} height={738} fill="#0D1B33" />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle key={i} cx={660 + i * 56} cy={740 + (i % 2) * 60} r={3} fill="#F4F7FB" opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 10 + i))} />
              ))}
              <g transform={`translate(932 692) scale(${ancho} 1) skewY(${-ang * 0.12})`}>
                <rect x={-296} y={0} width={296} height={738} fill="#7A4E34" />
                <rect x={-266} y={40} width={236} height={300} rx={10} fill="#8C5C40" />
                <rect x={-266} y={390} width={236} height={300} rx={10} fill="#8C5C40" />
                <circle cx={-252} cy={380} r={14} fill="#FFC53D" />
              </g>
              <rect x={606} y={666} width={348} height={20} fill="#4A6286" />
              <rect x={606} y={666} width={20} height={770} fill="#4A6286" />
              <rect x={934} y={666} width={20} height={770} fill="#4A6286" />
            </g>
          ) : null}
        </svg>
      )}
    </AbsoluteFill>
  );
};

// Encuadre de primer plano del protagonista (lo comparten varias escenas para que los cortes empalmen).
const PP = { ancho: 1500, x: 540, top: 325 };
const OJO_PP: [number, number] = [PP.x + 42 * (PP.ancho / 600), PP.top + 190 * (PP.ancho / 600)]; // (645, 800)

// Ojo de frente alineado con el ojo del primer plano (para el acercamiento sin saltos).
const OJO_GRANDE = { ancho: 1400, left: OJO_PP[0] - 700, top: OJO_PP[1] - 462 };
const VASO_EN_OJO: [number, number] = [OJO_GRANDE.left + 200 * 1.4, OJO_GRANDE.top + 330 * 1.4]; // zona de vasos

const Hijo: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;
const Mama: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="mama" {...p} />;

export const ease = Easing.inOut(Easing.cubic);
export const lerp = (f: number, a: number, b: number, va: number, vb: number, e = ease) => interpolate(f, [a, Math.max(a + 1, b)], [va, vb], { ...CLAMP, easing: e });

// ---------- 1. Llegada a casa ----------
const Llegada: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fOjos = useMomento("ojos", 0.3);
  const fRojos = useMomento("rojos", 0.42);
  const fLaser = useMomento("laser", 0.8);
  const { duracion } = useEscena();
  const puerta = lerp(f, 2, 16, 0, 1);
  const camina = tramo(f, 12, fOjos - 2, Easing.out(Easing.quad));
  const ancho = 300 + 260 * camina;
  const x = 790 - 250 * camina;
  const top = 1440 - ancho * 1.833 + camina * 160;
  const zoom = lerp(f, fOjos, fOjos + 16, 1, 2.05);
  const caraY = top + 190 * (ancho / 600);
  const rojo = 0.7 + 0.3 * tramo(f, fRojos, fRojos + 8);
  // Láser: brevísimo (exageración cómica).
  const laser = f >= fLaser && f < fLaser + 9 ? 1 - (f - fLaser) / 9 : 0;
  const nota = tramo(f, duracion - 14, duracion - 6); // descubre a la madre
  const ojoDx = 42 * (ancho / 600);
  return (
    <AbsoluteFill>
      <Zoom origen={[540, 760]} escala={zoom}>
        <Casa puerta={puerta} />
        <div style={{ opacity: tramo(f, 7, 13) }}>
        <Ubicar x={x} y={top}>
          <Hijo
            ancho={ancho}
            caminando={f < fOjos - 2 && f > 12 ? 1 : 0}
            paso={f / 17}
            ojosRojos={rojo}
            mirada={[nota * 9, 0]}
            cejaIzq={{ y: -14 * nota, rot: 4 * nota }}
            cejaDer={{ y: -14 * nota, rot: -4 * nota }}
            boca={{ apertura: 0.25 * nota, curva: 6 - 8 * nota, ancho: 40 - 14 * nota }}
            cabeza={-3 * nota}
          />
        </Ubicar>
        </div>
        {laser > 0 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {[-1, 1].map((s) => (
              <g key={s}>
                <line x1={x + s * ojoDx} y1={caraY} x2={s < 0 ? -400 : 1480} y2={caraY + 900} stroke="#FF2B3A" strokeWidth={26 * laser} strokeLinecap="round" opacity={0.9} />
                <line x1={x + s * ojoDx} y1={caraY} x2={s < 0 ? -400 : 1480} y2={caraY + 900} stroke="#FFFFFF" strokeWidth={8 * laser} strokeLinecap="round" />
                <circle cx={x + s * ojoDx} cy={caraY} r={46 * laser} fill="#FF2B3A" opacity={0.7} />
              </g>
            ))}
          </svg>
        ) : null}
      </Zoom>
      <AbsoluteFill style={{ background: "#FF2B3A", opacity: laser * 0.22 }} />
      <Titulo texto="¿POR QUÉ LOS OJOS *ROJOS*?" acento="coral" tamano={92} hasta={fOjos} portada />
      <Sfx archivo="puerta" en={0} volumen={0.35} />
      {[16, 33, 50].filter((p) => p < fOjos).map((p) => (
        <Sfx key={p} archivo="paso" en={p} volumen={0.25} />
      ))}
      <Sfx archivo="whoosh" en={fOjos - 2} volumen={0.18} />
      <Sfx archivo="zap" en={fLaser} volumen={0.22} />
    </AbsoluteFill>
  );
};

// ---------- 2. La mirada de la madre ----------
const MamaMira: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMira = useMomento("mira", 0.15);
  const fDos = useMomento("dos", 0.25);
  const fSeg = useMomento("segundos", 0.35);
  const fVos = useMomento("vos", 0.65);
  const fFin = useFinDePalabra("fumaste", 0.85);
  const boca = useBocaEntre(fVos - 1, fFin);
  const levanta = tramo(f, fMira, fMira + 8);
  const sospecha = tramo(f, fDos, fDos + 8, Easing.out(Easing.back(2)));
  const plano = f < fSeg ? "A" : f < fVos - 3 ? "B" : f < fFin + 4 ? "C" : "D";
  const empuje = 1 + 0.0016 * f;
  return (
    <AbsoluteFill>
      {plano === "A" || plano === "C" ? (
        <Zoom origen={[540, 800]} escala={plano === "A" ? empuje : 1.02 + 0.002 * (f - fVos)}>
          <Casa cocina />
          <Ubicar x={540} y={plano === "A" ? 495 : 260}>
            <Mama
              ancho={plano === "A" ? 900 : 1300}
              sinPiernas
              cabeza={6 * (1 - levanta) + (plano === "C" ? 4 : 0)}
              mirada={[-5 * levanta, 10 * (1 - levanta)]}
              parpado={1 - 0.48 * sospecha}
              cejaDer={{ y: -24 * sospecha, rot: -14 * sospecha }}
              cejaIzq={{ y: 7 * sospecha, rot: 9 * sospecha }}
              brazosCruzados={plano === "A" ? sospecha : 1}
              boca={{ apertura: boca * 0.9, curva: -3 - 3 * sospecha + boca * 2, ancho: 36 }}
            />
          </Ubicar>
        </Zoom>
      ) : (
        // Protagonista congelado (B) y, después de la pregunta, nervioso (D).
        <Zoom origen={[540, 800]} escala={1 + 0.0012 * (f - fSeg)}>
          <Casa />
          <Ubicar x={PP.x} y={PP.top}>
            <Hijo
              ancho={PP.ancho}
              sinPiernas
              ojosRojos={1}
              parpado={plano === "B" ? 1.2 : 1}
              sudor={plano === "B" ? tramo(f, fSeg + 6, fSeg + 16) : 1}
              temblor={plano === "B" ? 0.35 : 0}
              respiracion={false}
              mirada={plano === "D" ? [Math.sin((f - fFin) / 3) * 10, 0] : [-6, 0]}
              cejaIzq={{ y: -18, rot: plano === "D" ? -8 : 6 }}
              cejaDer={{ y: -18, rot: plano === "D" ? 8 : -6 }}
              boca={plano === "D" ? { apertura: 0.12, curva: 14, ancho: 52 } : { apertura: 0, curva: 0, ancho: 24 }}
            />
          </Ubicar>
        </Zoom>
      )}
      <Sfx archivo="golpe" en={fDos} volumen={0.3} />
      <Sfx archivo="whoosh" en={fSeg - 2} volumen={0.1} />
      <Sfx archivo="glup" en={fFin + 6} volumen={0.3} />
    </AbsoluteFill>
  );
};

// Corte del ojo, ubicado igual en las escenas 5 y 6.
const CORTE = { ancho: 900, left: 90, top: 441, k: 900 / 760 };
const puntoConjuntiva = (sep: number, angulo = -56): [number, number] => {
  const rc = 242 + sep * 38;
  const a = (angulo * Math.PI) / 180;
  return [CORTE.left + (320 + rc * Math.cos(a)) * CORTE.k, CORTE.top + (320 + rc * Math.sin(a)) * CORTE.k];
};

// Flechas que empujan las paredes hacia afuera.
const FlechasAfuera: React.FC<{ yArriba: number; yAbajo: number; opacidad: number }> = ({ yArriba, yAbajo, opacidad }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: opacidad }}>
    {[200, 540, 880].map((x) => (
      <g key={x}>
        <path d={`M ${x} ${yArriba + 70} L ${x} ${yArriba - 40} M ${x - 34} ${yArriba - 6} L ${x} ${yArriba - 44} L ${x + 34} ${yArriba - 6}`} stroke={COLOR.lima} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${x} ${yAbajo - 70} L ${x} ${yAbajo + 40} M ${x - 34} ${yAbajo + 6} L ${x} ${yAbajo + 44} L ${x + 34} ${yAbajo + 6}`} stroke={COLOR.lima} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
  </svg>
);


// Punto sobre una polilínea (t de 0 a 1, proporcional a la longitud).
type P2 = [number, number];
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

// Símbolo de THC (esquema: hexágono lima). No es una representación molecular exacta.
export const SimboloTHC: React.FC<{ x: number; y: number; tam: number; opacidad?: number; rotulo?: boolean }> = ({ x, y, tam, opacidad = 1, rotulo = false }) => {
  const pts = Array.from({ length: 6 }, (_, k) => `${(Math.cos((k * Math.PI) / 3) * tam).toFixed(1)},${(Math.sin((k * Math.PI) / 3) * tam).toFixed(1)}`).join(" ");
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacidad}>
      <circle r={tam * 1.5} fill="rgba(182,242,62,0.18)" />
      <polygon points={pts} fill="rgba(182,242,62,0.35)" stroke="#B6F23E" strokeWidth={Math.max(2.5, tam * 0.22)} strokeLinejoin="round" />
      {rotulo ? (
        <text y={-tam * 1.9} fontSize={tam * 1.25} fontWeight={800} fill="#F4F7FB" textAnchor="middle" fontFamily={FUENTE_TEXTO} stroke="#0A1220" strokeWidth={tam * 0.3} paintOrder="stroke">
          THC
        </text>
      ) : null}
    </g>
  );
};

// ---------- 3. La pregunta: acercamiento al ojo y paso al esquema del cuerpo ----------
const Pregunta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fOjos = useMomento("ojos", 0.5);
  const { duracion } = useEscena();
  const z1 = lerp(f, 4, fOjos, 1, 7, Easing.in(Easing.cubic));
  const cruce = tramo(f, fOjos - 8, fOjos);
  const z2 = lerp(f, fOjos, duracion, 1, 1.6, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Zoom origen={OJO_PP} escala={z1} opacidad={1 - cruce}>
        <Casa />
        <Ubicar x={PP.x} y={PP.top}>
          <Hijo ancho={PP.ancho} sinPiernas ojosRojos={1} sudor={1} parpadeoAuto={false} mirada={[0, 0]} cejaIzq={{ y: -14, rot: -4 }} cejaDer={{ y: -20, rot: 6 }} boca={{ apertura: 0, curva: 0, ancho: 30 }} />
        </Ubicar>
      </Zoom>
      {cruce > 0 ? (
        <AbsoluteFill style={{ opacity: cruce }}>
          <Zoom origen={OJO_PP} escala={z2}>
            <AbsoluteFill style={{ background: PIEL_HIJO }} />
            <Ubicar x={OJO_GRANDE.left} y={OJO_GRANDE.top}>
              <OjoFrente ancho={OJO_GRANDE.ancho} rojo={0.9} vasos={1.8} parpadea={false} flujo={1} />
            </Ubicar>
          </Zoom>
          <Rotulo texto="Venitas sobre el blanco" x={330} y={1240} aparece={fOjos + 4} color={COLOR.coral} tamano={42} />
        </AbsoluteFill>
      ) : null}
      <Titulo texto="¿POR QUÉ SE PONEN *ROJOS*?" desde={2} hasta={fOjos - 18} acento="coral" />
      <Sfx archivo="whoosh" en={4} volumen={0.22} />
    </AbsoluteFill>
  );
};

// Esquema del cuerpo: cabeza (con ojo), cuello, tórax con pulmones y corazón, y circulación.
const OJO_CUERPO: P2 = [600, 410];
const RUTA_IZQ: P2[] = [[420, 990], [470, 1050], [540, 1085], [560, 980], [560, 860], [560, 760], [585, 640], [600, 520], [OJO_CUERPO[0], OJO_CUERPO[1] + 6]];
const RUTA_DER: P2[] = [[665, 990], [620, 1050], [575, 1085], [560, 980], [560, 860], [560, 760], [585, 640], [600, 520], [OJO_CUERPO[0], OJO_CUERPO[1] + 6]];
const CIRCUITO: P2[] = [[560, 1085], [560, 860], [560, 760], [585, 640], [600, 520], [612, 440], [470, 440], [495, 560], [510, 700], [520, 800], [520, 900], [440, 990], [470, 1050], [560, 1085]];

const CuerpoEsquema: React.FC<{ respira: number; flujo: number }> = ({ respira, flujo }) => {
  const f = useCurrentFrame();
  const camino = `M ${CIRCUITO.map((p) => p.join(" ")).join(" L ")}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* silueta */}
      <path d="M 540 400 m -150 0 a 150 170 0 1 0 300 0 a 150 170 0 1 0 -300 0" fill="#16263F" stroke={COLOR.turquesa} strokeWidth={6} />
      <path d="M 490 560 L 490 700 L 300 760 Q 240 780 236 860 L 236 1360 L 844 1360 L 844 860 Q 840 780 780 760 L 590 700 L 590 560" fill="#16263F" stroke={COLOR.turquesa} strokeWidth={6} />
      {/* ojo en la cabeza */}
      <path d={`M ${OJO_CUERPO[0] - 46} ${OJO_CUERPO[1]} Q ${OJO_CUERPO[0]} ${OJO_CUERPO[1] - 34} ${OJO_CUERPO[0] + 46} ${OJO_CUERPO[1]} Q ${OJO_CUERPO[0]} ${OJO_CUERPO[1] + 34} ${OJO_CUERPO[0] - 46} ${OJO_CUERPO[1]} Z`} fill="#FBE4E1" stroke="#F4F7FB" strokeWidth={4} />
      <circle cx={OJO_CUERPO[0]} cy={OJO_CUERPO[1]} r={13} fill="#4A2C1A" />
      <path d={`M ${OJO_CUERPO[0] - 54} ${OJO_CUERPO[1] - 40} Q ${OJO_CUERPO[0]} ${OJO_CUERPO[1] - 62} ${OJO_CUERPO[0] + 54} ${OJO_CUERPO[1] - 42}`} stroke="#F4F7FB" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
      <path d="M 434 410 Q 480 384 526 410 Q 480 436 434 410 Z" fill="#FBE4E1" stroke="#F4F7FB" strokeWidth={4} opacity={0.8} />
      <circle cx={480} cy={410} r={13} fill="#4A2C1A" opacity={0.8} />
      {/* tráquea y pulmones (respiran) */}
      <path d="M 540 640 L 540 860 M 540 860 Q 500 880 470 900 M 540 860 Q 580 880 610 900" stroke="#9FB5D1" strokeWidth={18} fill="none" strokeLinecap="round" />
      {[
        [420, 990],
        [665, 990],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${1 + 0.07 * respira})`}>
          <ellipse cx={0} cy={0} rx={115} ry={175} fill="#F28C9A" opacity={0.9} />
          <ellipse cx={i ? 18 : -18} cy={-30} rx={60} ry={100} fill="#FFB3BE" opacity={0.6} />
        </g>
      ))}
      {/* circulación: vasos y glóbulos que circulan */}
      <path d={camino} stroke="#B3202C" strokeWidth={22} fill="none" strokeLinejoin="round" />
      <path d={camino} stroke="#E0313D" strokeWidth={10} fill="none" strokeLinejoin="round" />
      {Array.from({ length: 22 }, (_, i) => {
        const [x, y] = puntoEn(CIRCUITO, ((i / 22 + (f * 0.004 * flujo)) % 1 + 1) % 1);
        return <circle key={i} cx={x} cy={y} r={8} fill="#FF6B74" stroke="#7A1520" strokeWidth={2} />;
      })}
      {/* corazón */}
      <g transform={`translate(560 1085) scale(${1 + 0.06 * Math.abs(Math.sin(f / 8))})`}>
        <path d="M 0 40 C -70 -10 -50 -70 0 -40 C 50 -70 70 -10 0 40 Z" fill="#E0313D" stroke="#7A1520" strokeWidth={5} />
      </g>
    </svg>
  );
};

// ---------- 4. Recorrido: pulmones → sangre → tejidos del ojo ----------
const Recorrido: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fFumas = useMomento("fumas", 0.05);
  const fThc = useMomento("te hache", 0.18);
  const fPulm = useMomento("pulmones", 0.32);
  const fSangre = useMomento("sangre", 0.45);
  const fLlega = useMomento("llega", 0.62);
  const fOjo = useMomento("ojo", 0.85);
  const { duracion } = useEscena();
  // Escala: llega desde el ojo (acercado), muestra todo el cuerpo y vuelve al ojo al final.
  const zoom = f < fLlega ? lerp(f, 0, 20, 3.4, 1, Easing.out(Easing.cubic)) : lerp(f, fOjo - 6, duracion, 1, 3.6, Easing.in(Easing.cubic));
  const respira = Math.max(0, Math.sin(((f - fFumas) / 30) * Math.PI)) * tramo(f, fFumas, fFumas + 4) * (1 - tramo(f, fSangre, fSangre + 10));
  const aire = tramo(f, fFumas, fFumas + 24);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)" }}>
      <Zoom origen={OJO_CUERPO} escala={zoom}>
        <CuerpoEsquema respira={respira} flujo={1 + tramo(f, fSangre, fSangre + 10)} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* aire que entra por la tráquea (esquema) */}
          {f >= fFumas && f < fThc + 20
            ? Array.from({ length: 6 }, (_, i) => {
                const t = ((f - fFumas) / 26 + i / 6) % 1;
                return <circle key={i} cx={540 + (i % 2 ? 1 : -1) * 70 * Math.max(0, t - 0.55) * 2} cy={640 + t * 300} r={9} fill="#C9D3E2" opacity={0.6 * aire * (1 - tramo(f, fThc, fThc + 20))} />;
              })
            : null}
          {/* símbolos de THC: aparecen en los pulmones, pasan a la sangre y llegan al ojo */}
          {Array.from({ length: 8 }, (_, i) => {
            const ruta = i % 2 ? RUTA_DER : RUTA_IZQ;
            const aparece = tramo(f, fThc + i * 2, fThc + i * 2 + 8);
            const jitter: P2 = [Math.sin(f / 9 + i * 1.7) * 40, Math.cos(f / 11 + i) * 70];
            const aSangre = tramo(f, fSangre - 4 + i * 2, fSangre + 14 + i * 2);
            const alOjo = tramo(f, fLlega + i * 3, fOjo + 4 + i * 3, Easing.inOut(Easing.quad));
            const tRuta = 0.32 * aSangre + 0.68 * alOjo;
            const [rx, ry] = puntoEn(ruta, tRuta);
            const x = rx + jitter[0] * (1 - aSangre);
            const y = ry + jitter[1] * (1 - aSangre);
            return <SimboloTHC key={i} x={x} y={y} tam={18} opacidad={aparece} rotulo={i === 0 && f >= fThc} />;
          })}
          {/* destello en el ojo cuando llegan */}
          <circle cx={OJO_CUERPO[0]} cy={OJO_CUERPO[1]} r={70} fill="none" stroke={COLOR.lima} strokeWidth={6} opacity={tramo(f, fOjo, fOjo + 6) * (0.5 + 0.5 * Math.sin(f / 3))} />
        </svg>
        <div style={{ opacity: 1 - tramo(f, fOjo - 8, fOjo) }}>
          <Rotulo texto="Pulmones" x={300} y={1230} aparece={fPulm} color={COLOR.coral} tamano={40} />
          <Rotulo texto="Sangre" x={790} y={1150} aparece={fSangre} color="#FF5E5B" tamano={40} />
        </div>
      </Zoom>
      <Rotulo texto="Tejidos del ojo" x={540} y={1180} aparece={fOjo + 2} color={COLOR.lima} tamano={48} />
      <Titulo texto="EL *RECORRIDO* DEL THC" desde={8} hasta={fOjo - 4} acento="lima" />
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="flujo" en={fSangre} volumen={0.1} />
      <Sfx archivo="pop" en={fPulm} volumen={0.12} />
      <Sfx archivo="pop" en={fSangre} volumen={0.12} />
      <Sfx archivo="whoosh" en={fOjo - 4} volumen={0.15} />
    </AbsoluteFill>
  );
};

// Célula esquemática con receptores en la membrana.
const CELULA = { cx: 540, cy: 800, rx: 330, ry: 270 };
const RECEPTOR: P2 = [540, CELULA.cy + CELULA.ry - 6]; // abajo, mirando al vaso
const Celula: React.FC<{ activa: number; senal: number; union: number }> = ({ activa, senal, union }) => {
  const f = useCurrentFrame();
  const borde = Array.from({ length: 48 }, (_, k) => {
    const a = (k / 48) * Math.PI * 2;
    const w = 1 + 0.02 * Math.sin(a * 5 + f / 14) + 0.02 * activa * Math.sin(a * 3 + f / 4);
    return `${(CELULA.cx + Math.cos(a) * CELULA.rx * w).toFixed(1)},${(CELULA.cy + Math.sin(a) * CELULA.ry * w).toFixed(1)}`;
  }).join(" ");
  const receptores: P2[] = [RECEPTOR, [CELULA.cx - 260, CELULA.cy + 150], [CELULA.cx + 260, CELULA.cy + 150], [CELULA.cx - 300, CELULA.cy - 60], [CELULA.cx + 300, CELULA.cy - 60]];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* células vecinas */}
      <ellipse cx={90} cy={560} rx={190} ry={170} fill="#163A44" stroke="#2FBF9B" strokeWidth={5} opacity={0.6} />
      <ellipse cx={1010} cy={600} rx={200} ry={180} fill="#163A44" stroke="#2FBF9B" strokeWidth={5} opacity={0.6} />
      <polygon points={borde} fill={`rgba(47,191,155,${0.16 + 0.12 * activa})`} stroke="#2FBF9B" strokeWidth={10} />
      {/* núcleo */}
      <ellipse cx={CELULA.cx + 40} cy={CELULA.cy - 40} rx={110} ry={90} fill="#1E5A5E" stroke="#4FD8B5" strokeWidth={5} />
      <ellipse cx={CELULA.cx + 40} cy={CELULA.cy - 40} rx={110} ry={90} fill="none" stroke={COLOR.lima} strokeWidth={8} opacity={activa * (0.4 + 0.4 * Math.sin(f / 4))} />
      {/* señal: ondas que entran desde el receptor y recorren la célula */}
      {senal > 0
        ? [0, 1, 2].map((k) => {
            const t = (((f / 26) + k / 3) % 1);
            return <ellipse key={k} cx={RECEPTOR[0]} cy={RECEPTOR[1] - 20} rx={40 + t * 330} ry={30 + t * 250} fill="none" stroke={COLOR.lima} strokeWidth={6} opacity={senal * (1 - t) * 0.8} />;
          })
        : null}
      {senal > 0
        ? Array.from({ length: 6 }, (_, k) => {
            const t = (((f - k * 5) / 24) % 1 + 1) % 1;
            const [x, y] = puntoEn([[RECEPTOR[0], RECEPTOR[1] - 30], [CELULA.cx - 60, CELULA.cy + 100], [CELULA.cx + 40, CELULA.cy + 40]], t);
            return <circle key={`s${k}`} cx={x} cy={y} r={11} fill={COLOR.lima} opacity={senal * 0.9} />;
          })
        : null}
      {/* receptores cannabinoides (esquema): copa que abraza al THC */}
      {receptores.map(([x, y], i) => {
        const ang = (Math.atan2(y - CELULA.cy, x - CELULA.cx) * 180) / Math.PI - 90;
        const cierra = i === 0 ? union : 0;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
            <rect x={-12} y={-46} width={24} height={60} rx={10} fill="#9B8AFB" />
            <path d={`M -34 ${14 - 6 * cierra} Q -${34 - 10 * cierra} 52 0 52 Q ${34 - 10 * cierra} 52 34 ${14 - 6 * cierra}`} stroke="#9B8AFB" strokeWidth={14} fill="none" strokeLinecap="round" />
            {i === 0 ? <circle cx={0} cy={0} r={60} fill="none" stroke={COLOR.lima} strokeWidth={5} opacity={cierra * (0.5 + 0.5 * Math.sin(f / 3))} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- 5. Receptores cannabinoides ----------
const Receptores: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fUnirse = useMomento("unirse", 0.12);
  const fRecep = useMomento("receptores", 0.25);
  const fProt = useMomento("proteinas", 0.5);
  const fSenales = useMomento("senales", 0.62);
  const fModif = useMomento("modifican", 0.78);
  const entra = lerp(f, 0, 18, 0.25, 1, Easing.out(Easing.cubic));
  const cruce = tramo(f, 0, 10);
  // THC: sale del vaso (abajo) y se une al receptor.
  const viaje = tramo(f, fUnirse - 10, fUnirse + 10, Easing.inOut(Easing.cubic));
  const tx = interpolate(viaje, [0, 1], [380, RECEPTOR[0]]);
  const ty = interpolate(viaje, [0, 1], [1245, RECEPTOR[1] + 34]) + Math.sin(f / 6) * 6 * (1 - viaje);
  const union = useResorte(fUnirse + 8, { damping: 10 });
  const senal = tramo(f, fSenales, fSenales + 8);
  const activa = tramo(f, fModif, fModif + 10);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #10283A 0%, #0A1220 80%)" }}>
      <AbsoluteFill style={{ opacity: cruce, scale: String(entra) }}>
        {/* vaso pequeño abajo, con sangre que circula */}
        <div style={{ position: "absolute", left: 0, top: 1130, width: 1080, height: 230, overflow: "hidden", borderRadius: 30 }}>
          <Vaso ancho={1080} alto={230} diametro={1.1} thc={0.6} escalaMolecula={0.6} semilla="rec" />
        </div>
        <Celula activa={activa} senal={senal} union={union} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <SimboloTHC x={tx} y={ty} tam={28} rotulo />
        </svg>
        <Rotulo texto="Receptor cannabinoide" x={790} y={RECEPTOR[1] - 110} aparece={fRecep} color="#9B8AFB" tamano={40} />
        <Rotulo texto="Proteína en la membrana" x={290} y={470} aparece={fProt} color={COLOR.turquesa} tamano={36} />
        <Rotulo texto="Señal" x={820} y={720} aparece={fSenales} color={COLOR.lima} tamano={40} />
        <Rotulo texto="Cambia la actividad de la célula" x={540} y={420} aparece={fModif} color={COLOR.lima} tamano={36} />
      </AbsoluteFill>
      <Titulo texto="RECEPTORES *CANNABINOIDES*" desde={fRecep} hasta={fModif - 4} acento="violeta" tamano={76} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1375, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: COLOR.tintaSuave, opacity: tramo(f, fUnirse, fUnirse + 10) }}>
        Representación esquemática, no a escala
      </div>
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="pop" en={fUnirse + 8} volumen={0.18} />
      <Sfx archivo="ding" en={fSenales} volumen={0.1} />
    </AbsoluteFill>
  );
};

// ---------- 6. Dilatación de un vaso pequeño ----------
const Dilatacion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDilat = useMomento("dilatacion", 0.3);
  const fDiam = useMomento("diametro", 0.55);
  const fCircula = useMomento("circula", 0.72);
  // Acercamiento: el vaso chico de la escena anterior pasa a ocupar la pantalla.
  const acerca = lerp(f, 0, 20, 0.3, 1, Easing.out(Easing.cubic));
  const ens = useResorte(fDiam, { damping: 16, stiffness: 60 });
  const diam = 0.62 + 0.72 * ens + 0.04 * tramo(f, fDilat, fDilat + 12);
  const vel = 0.7 + 1.8 * tramo(f, fCircula, fCircula + 16);
  const radio = 384 * diam;
  return (
    <AbsoluteFill style={{ background: "#F3DCD6" }}>
      <Zoom origen={[540, 1350]} escala={acerca}>
        <Vaso ancho={1080} alto={1920} diametro={diam} velocidad={vel} semilla="dil" />
        <FlechasAfuera yArriba={960 - radio - 30} yAbajo={960 + radio + 30} opacidad={tramo(f, fDiam, fDiam + 6)} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: tramo(f, fCircula, fCircula + 8) }}>
          {Array.from({ length: 5 }, (_, i) => {
            const x = ((i * 260 + f * 16) % 1300) - 110;
            return <path key={i} d={`M ${x} 900 L ${x + 60} 960 L ${x} 1020`} stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />;
          })}
        </svg>
        <Rotulo texto="Aumenta el diámetro" x={540} y={Math.max(400, 960 - radio - 130)} aparece={fDiam} />
        <Rotulo texto="Circula más sangre" x={540} y={1180} aparece={fCircula} color={COLOR.coral} tamano={48} />
      </Zoom>
      <Titulo texto="*DILATACIÓN* DEL VASO" desde={fDilat} acento="lima" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1350, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: "#5A1F22", opacity: tramo(f, fCircula + 10, fCircula + 20) }}>
        La sangre sigue dentro del vaso
      </div>
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="flujo" en={fCircula} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 7. La conjuntiva ----------
const Conjuntiva: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fConj = useMomento("conjuntiva", 0.25);
  const fMemb = useMomento("membrana", 0.55);
  const fBlanco = useMomento("blanco", 0.8);
  const encoge = lerp(f, 0, 14, 1, 0.03, Easing.in(Easing.cubic));
  const cruce = tramo(f, 6, 14);
  const sep = 0.45 * useResorte(fConj + 2, { damping: 12 });
  const brillo = Math.max(tramo(f, fConj, fConj + 8) * 0.6, tramo(f, fMemb, fMemb + 10));
  const pConj = puntoConjuntiva(sep, -62);
  const pBlanco: [number, number] = [CORTE.left + (320 + 230 * Math.cos(2.6)) * CORTE.k, CORTE.top + (320 + 230 * Math.sin(2.6)) * CORTE.k];
  return (
    <AbsoluteFill style={{ background: COLOR.fondo }}>
      <AbsoluteFill style={{ opacity: cruce, background: "radial-gradient(circle at 50% 45%, #1A2E4E 0%, #0A1220 70%)" }}>
        <Ubicar x={CORTE.left} y={CORTE.top}>
          <CorteOjo ancho={CORTE.ancho} separacion={sep} brillo={brillo} vasos={1.4} />
        </Ubicar>
        <Rotulo texto="Conjuntiva" x={300} y={400} aparece={fConj} color={COLOR.celeste} tamano={56} />
        <Flecha de={[400, 440]} a={[pConj[0] - 20, pConj[1] - 10]} desde={fConj + 2} color={COLOR.celeste} grosor={9} curva={-60} />
        <Rotulo texto="Membrana transparente con vasos" x={600} y={1270} aparece={fMemb} color={COLOR.tinta} tamano={36} />
        <Rotulo texto="Blanco del ojo" x={300} y={1170} aparece={fBlanco} color={COLOR.tinta} tamano={44} />
        <Flecha de={[300, 1130]} a={[pBlanco[0] + 6, pBlanco[1] + 20]} desde={fBlanco + 2} color={COLOR.tinta} grosor={8} curva={50} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1335, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: COLOR.tintaSuave, opacity: tramo(f, fConj + 10, fConj + 20) }}>
          Esquema didáctico: la capa se separa un poco solo para mostrarla
        </div>
      </AbsoluteFill>
      {cruce < 1 ? (
        <Zoom origen={puntoConjuntiva(0)} escala={encoge} opacidad={1 - cruce}>
          <Vaso ancho={1080} alto={1920} diametro={1.34} velocidad={2.5} semilla="dil" />
        </Zoom>
      ) : null}
      <Titulo texto="LA *CONJUNTIVA*" desde={fConj} acento="celeste" />
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="pop" en={fConj} volumen={0.14} />
      <Sfx archivo="pop" en={fBlanco} volumen={0.1} />
    </AbsoluteFill>
  );
};

// ---------- 8. Aparece el enrojecimiento y volvemos al mismo ojo ----------
const Enrojecimiento: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fVen = useMomento("se ven", 0.08);
  const fEns = useMomento("ensancharse", 0.3);
  const fSangre = useMomento("sangre", 0.42);
  const fVisible = useMomento("visible", 0.58);
  const fAparece = useMomento("aparece", 0.8);
  const fFin = useFinDePalabra("enrojecimiento", 0.88);
  const cruce = tramo(f, 0, 12);
  // Primero: superficie del blanco vista de cerca, con la membrana transparente encima.
  const vasos = 0.85 + 1.6 * tramo(f, fEns, fVisible + 10);
  const rojo = 0.15 + 0.85 * tramo(f, fSangre, fAparece + 6);
  const flujo = tramo(f, fSangre, fSangre + 8);
  // Al final: se aleja hasta el ojo completo y luego hasta la cara del protagonista (el ojo del comienzo).
  const zInt = lerp(f, fAparece - 4, fAparece + 18, 3, 1, Easing.inOut(Easing.cubic));
  const a0 = fAparece + 18;
  const a1 = Math.max(a0 + 20, fFin + 4);
  const zExt = lerp(f, a0, a1, 1, 1 / 7, Easing.inOut(Easing.cubic));
  const caraVisible = tramo(f, a0 + (a1 - a0) * 0.35, a0 + (a1 - a0) * 0.6);
  const brillo = (Math.sin(f / 10) + 1) / 2;
  return (
    <AbsoluteFill style={{ background: COLOR.fondo }}>
      <AbsoluteFill style={{ opacity: cruce * (1 - caraVisible) }}>
        <Zoom origen={OJO_PP} escala={zExt}>
          <Zoom origen={VASO_EN_OJO} escala={zInt}>
            <AbsoluteFill style={{ background: PIEL_HIJO }} />
            <Ubicar x={OJO_GRANDE.left} y={OJO_GRANDE.top}>
              <OjoFrente ancho={OJO_GRANDE.ancho} rojo={rojo} vasos={vasos} flujo={flujo} parpadea={false} />
            </Ubicar>
            {/* membrana transparente: brillo que se desliza sobre el blanco */}
            <div style={{ position: "absolute", left: OJO_GRANDE.left + 40, top: OJO_GRANDE.top + 120, width: 520, height: 650, borderRadius: "50%", background: `linear-gradient(${110 + brillo * 30}deg, rgba(190,245,255,0) 30%, rgba(190,245,255,0.28) 50%, rgba(190,245,255,0) 70%)`, opacity: 1 - tramo(f, fAparece - 4, fAparece + 6) }} />
          </Zoom>
        </Zoom>
        <Rotulo texto="Membrana transparente" x={540} y={420} aparece={fVen} color={COLOR.celeste} tamano={42} />
        <Rotulo texto="Vasos más anchos = más visibles" x={540} y={1250} aparece={fVisible} color={COLOR.coral} tamano={40} />
      </AbsoluteFill>
      {caraVisible > 0 ? (
        <AbsoluteFill style={{ opacity: caraVisible }}>
          <Zoom origen={OJO_PP} escala={Math.max(1, 7 * zExt)}>
            <Casa />
            <Ubicar x={PP.x} y={PP.top}>
              <Hijo ancho={PP.ancho} sinPiernas ojosRojos={1} mirada={[0, 0]} cejaIzq={{ y: -8, rot: 0 }} cejaDer={{ y: -8, rot: 0 }} boca={{ apertura: 0, curva: 6, ancho: 34 }} />
            </Ubicar>
          </Zoom>
        </AbsoluteFill>
      ) : null}
      <Titulo texto="APARECE EL *ENROJECIMIENTO*" desde={fAparece} hasta={fFin + 6} acento="coral" tamano={76} />
      {/* cola sin narración: marca y aviso (no se locutan) */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: tramo(f, fFin + 10, fFin + 20) }}>
        <Insignia tamano={34} conUsuario />
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 30, color: COLOR.tinta, textAlign: "center", maxWidth: 900, lineHeight: 1.25, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{canal.aviso}</div>
      </div>
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="flujo" en={fSangre} volumen={0.1} />
      <Sfx archivo="whoosh" en={fAparece} volumen={0.18} />
      <Sfx archivo="ding" en={fFin + 2} volumen={0.18} />
    </AbsoluteFill>
  );
};

export const ESCENAS_OJOS_ROJOS: Record<string, React.FC<PropsEscena>> = {
  "ojos-rojos/llegada": Llegada,
  "ojos-rojos/mama": MamaMira,
  "ojos-rojos/pregunta": Pregunta,
  "ojos-rojos/recorrido": Recorrido,
  "ojos-rojos/receptores": Receptores,
  "ojos-rojos/dilatacion": Dilatacion,
  "ojos-rojos/conjuntiva": Conjuntiva,
  "ojos-rojos/enrojecimiento": Enrojecimiento,
};
