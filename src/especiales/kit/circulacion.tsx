// Circulación reutilizable: arteria que se dilata o se contrae, silueta de cuerpo entero con reparto de sangre,
// corazón con ritmo variable y monitor de signos vitales. (Salieron del video de «la pálida»; sirven para presión,
// desmayos, ejercicio, calor, deshidratación, alcohol, cafeína, estrés, etc.)
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { limitar } from "./animacion";

type P2 = [number, number];
const CORAL = "#FF5E5B";

// Arteria en corte longitudinal con glóbulos rojos que circulan. (x, y) = centro. `dilata` 0..1 ensancha la luz del vaso
// (negativo la estrecha). Los glóbulos van más lentos y separados cuando está dilatada. `flechas` muestra el sentido del cambio.
export const Arteria: React.FC<{ x: number; y: number; largo?: number; dilata?: number; o?: number; flechas?: number; cantidad?: number }> = ({ x, y, largo = 880, dilata = 0, o = 1, flechas = 0, cantidad = 16 }) => {
  const f = useCurrentFrame();
  const h = 52 + 58 * dilata; // media altura de la luz
  const pared = 30 - 8 * limitar(dilata);
  const x0 = -largo / 2;
  const onda = (i: number) => Math.sin(f / 5 + i * 0.9) * 3;
  const borde = (s: 1 | -1, r: number) => `M ${x0} ${s * r} ${Array.from({ length: 12 }, (_, i) => `L ${x0 + ((i + 1) * largo) / 12} ${s * (r + onda(i))}`).join(" ")}`;
  return (
    <svg width={largo} height={420} viewBox={`${x0} -210 ${largo} 420`} style={{ position: "absolute", left: x + x0, top: y - 210, opacity: o, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <linearGradient id="art-luz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5A0F1A" />
          <stop offset="50%" stopColor="#A01E2C" />
          <stop offset="100%" stopColor="#5A0F1A" />
        </linearGradient>
        <linearGradient id="art-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity={0} />
          <stop offset="10%" stopColor="#fff" stopOpacity={1} />
          <stop offset="90%" stopColor="#fff" stopOpacity={1} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id="art-mask">
          <rect x={x0} y={-210} width={largo} height={420} fill="url(#art-fade)" />
        </mask>
      </defs>
      <g mask="url(#art-mask)">
        <rect x={x0} y={-h} width={largo} height={h * 2} fill="url(#art-luz)" />
        {Array.from({ length: cantidad }, (_, i) => {
          const vel = 5.2 - 2.2 * limitar(dilata);
          const gx = x0 + ((((i * largo) / cantidad + f * vel + random(`art-x${i}`) * 40) % largo) + largo) % largo;
          const gy = (random(`art-y${i}`) * 2 - 1) * (h - 24) + Math.sin(f / 9 + i) * 4;
          const r = 17 + random(`art-r${i}`) * 5;
          return (
            <g key={i} transform={`translate(${gx} ${gy}) rotate(${Math.sin(f / 12 + i * 2) * 24})`}>
              <ellipse rx={r} ry={r * 0.72} fill="#E8394A" stroke="#FF8A92" strokeWidth={2.5} />
              <ellipse rx={r * 0.45} ry={r * 0.3} fill="#B31E30" />
            </g>
          );
        })}
        {([1, -1] as const).map((s) => (
          <g key={s}>
            <path d={borde(s, h + pared / 2)} stroke="#C4576A" strokeWidth={pared} fill="none" />
            <path d={borde(s, h + pared)} stroke="#FFB3BE" strokeWidth={4} fill="none" opacity={0.8} />
            <path d={borde(s, h + 3)} stroke="#7E2638" strokeWidth={6} fill="none" />
          </g>
        ))}
      </g>
      {flechas > 0
        ? [-0.3, 0, 0.3].map((u) =>
            ([1, -1] as const).map((s) => {
              const yy = s * (h + pared + 22 + 8 * Math.sin(f / 4));
              return <path key={`${u}${s}`} d={`M ${u * largo} ${yy} L ${u * largo} ${yy + s * 34} M ${u * largo - 14} ${yy + s * 18} L ${u * largo} ${yy + s * 36} L ${u * largo + 14} ${yy + s * 18}`} stroke="#FFC53D" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={flechas} />;
            }),
          )
        : null}
    </svg>
  );
};

// Silueta de cuerpo entero de pie (lienzo 400 × 1000) con el reparto de la sangre.
// `cabeza` 0..1 = cuánta sangre llega a la cabeza; `piernas` 0..1 = sangre acumulada en las piernas;
// `baja` / `sube` 0..1 = glóbulos que viajan hacia las piernas o de regreso a la cabeza. (x, y) = esquina superior izquierda.
export const SILUETA = { cabeza: [200, 92] as P2, corazon: [222, 300] as P2, piernas: [200, 800] as P2 };
export const enSilueta = (x: number, y: number, alto: number, p: P2): P2 => [x + (p[0] * alto) / 1000, y + (p[1] * alto) / 1000];
export const SiluetaSangre: React.FC<{ x: number; y: number; alto?: number; cabeza?: number; piernas?: number; baja?: number; sube?: number; o?: number }> = ({ x, y, alto = 850, cabeza = 1, piernas = 0, baja = 0, sube = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const k = alto / 1000;
  const LIMBOS = "M 112 228 L 78 520 M 288 228 L 322 520 M 158 520 L 150 940 M 242 520 L 250 940";
  const TORSO = "M 100 200 Q 200 172 300 200 L 276 540 Q 200 560 124 540 Z";
  const VASOS: P2[][] = [
    [[200, 300], [176, 520], [150, 930]],
    [[200, 300], [224, 520], [250, 930]],
  ];
  const punto = (pts: P2[], u: number): P2 => (u < 0.4 ? [pts[0][0] + (pts[1][0] - pts[0][0]) * (u / 0.4), pts[0][1] + (pts[1][1] - pts[0][1]) * (u / 0.4)] : [pts[1][0] + (pts[2][0] - pts[1][0]) * ((u - 0.4) / 0.6), pts[1][1] + (pts[2][1] - pts[1][1]) * ((u - 0.4) / 0.6)]);
  return (
    <svg width={400 * k} height={alto} viewBox="0 0 400 1000" style={{ position: "absolute", left: x, top: y, opacity: o, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <linearGradient id="sil-piernas" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8394A" stopOpacity={0.15} />
          <stop offset="100%" stopColor="#FF4458" stopOpacity={1} />
        </linearGradient>
        <clipPath id="sil-clip-piernas">
          <rect x={100} y={520} width={200} height={470} />
        </clipPath>
      </defs>
      {/* contorno */}
      <g stroke="rgba(120,200,235,0.6)" fill="rgba(120,200,235,0.6)" strokeLinecap="round" strokeLinejoin="round">
        <path d={LIMBOS} strokeWidth={66} fill="none" />
        <path d={TORSO} strokeWidth={8} />
        <circle cx={200} cy={92} r={76} />
        <rect x={176} y={150} width={48} height={50} />
        <path d="M 120 950 L 164 950 M 236 950 L 280 950" strokeWidth={50} />
      </g>
      {/* relleno */}
      <g stroke="#14294A" fill="#14294A" strokeLinecap="round" strokeLinejoin="round">
        <path d={LIMBOS} strokeWidth={58} fill="none" />
        <path d={TORSO} strokeWidth={1} />
        <circle cx={200} cy={92} r={72} />
        <rect x={180} y={150} width={40} height={54} />
        <path d="M 120 950 L 164 950 M 236 950 L 280 950" strokeWidth={42} />
      </g>
      {/* sangre en la cabeza (se apaga cuando llega menos) */}
      <circle cx={200} cy={92} r={64} fill="#E8394A" opacity={0.08 + 0.72 * cabeza} />
      <circle cx={200} cy={92} r={64} fill="none" stroke="#9FD8F0" strokeWidth={5} strokeDasharray="6 12" opacity={0.7 * (1 - cabeza)} />
      {/* vasos centrales */}
      <path d="M 200 300 L 200 130" stroke="#E8394A" strokeWidth={12} strokeLinecap="round" opacity={0.25 + 0.6 * cabeza} />
      <path d="M 200 300 L 176 520 L 150 930 M 200 300 L 224 520 L 250 930" stroke="#E8394A" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.55} />
      {/* sangre acumulada en las piernas */}
      <g clipPath="url(#sil-clip-piernas)" opacity={piernas * (0.85 + 0.15 * Math.sin(f / 6))}>
        <path d="M 158 520 L 150 940 M 242 520 L 250 940" stroke="url(#sil-piernas)" strokeWidth={52} strokeLinecap="round" fill="none" />
      </g>
      {/* glóbulos que bajan a las piernas / suben a la cabeza */}
      {baja > 0
        ? VASOS.map((v, j) =>
            Array.from({ length: 5 }, (_, i) => {
              const u = (f * 0.022 + i / 5 + j * 0.1) % 1;
              const [px, py] = punto(v, u);
              return <circle key={`b${j}${i}`} cx={px} cy={py} r={11} fill="#FF8A92" opacity={baja * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6)} />;
            }),
          )
        : null}
      {Array.from({ length: 3 }, (_, i) => {
        const u = (f * 0.02 + i / 3) % 1;
        const fuerza = Math.max(cabeza * 0.9, sube);
        return <circle key={`s${i}`} cx={200} cy={300 - 170 * u} r={9} fill="#FF8A92" opacity={fuerza * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6)} />;
      })}
      {sube > 0
        ? VASOS.map((v, j) =>
            Array.from({ length: 4 }, (_, i) => {
              const u = 1 - ((f * 0.024 + i / 4 + j * 0.12) % 1);
              const [px, py] = punto(v, u);
              return <circle key={`u${j}${i}`} cx={px} cy={py} r={11} fill="#FFC58A" opacity={sube * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6)} />;
            }),
          )
        : null}
    </svg>
  );
};

// Corazón con ritmo variable: `fase` = latidos acumulados (usar `faseAcelerada` del kit para acelerar o frenar sin saltos).
export const CorazonRitmo: React.FC<{ x: number; y: number; fase: number; tam?: number; o?: number; color?: string; fuerza?: number }> = ({ x, y, fase, tam = 300, o = 1, color = CORAL, fuerza = 1 }) => {
  const u = ((fase % 1) + 1) % 1;
  // «lub-dub»: golpe fuerte y rebote corto
  const k = Math.max(Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, u / 0.3))), 2), 0.55 * Math.pow(Math.max(0, Math.sin(Math.PI * limitar((u - 0.34) / 0.26))), 2)) * fuerza;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: tam * 2.4, height: tam * 2.4, translate: "-50% -50%", borderRadius: "50%", background: `radial-gradient(circle, ${color}99 0%, ${color}00 62%)`, opacity: 0.35 + 0.65 * k }} />
      <svg width={tam} height={tam} viewBox="-58 -56 116 112" style={{ position: "absolute", left: -tam / 2, top: -tam / 2, scale: String(1 + 0.16 * k), overflow: "visible" }}>
        <defs>
          <radialGradient id="cr-vol" cx="36%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#FF9A8F" />
            <stop offset="50%" stopColor={color} />
            <stop offset="100%" stopColor="#A0222E" />
          </radialGradient>
        </defs>
        {/* aorta y vasos */}
        <path d="M 6 -30 C 6 -52 30 -56 34 -40" stroke="#D9404C" strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M -12 -32 L -14 -54" stroke="#5B7FD9" strokeWidth={11} strokeLinecap="round" />
        <path d="M 0 46 C -62 6 -54 -40 -24 -40 C -10 -40 0 -30 0 -22 C 0 -30 10 -40 24 -40 C 54 -40 62 6 0 46 Z" fill="url(#cr-vol)" stroke="#FFD2CF" strokeWidth={3.5} />
        <path d="M -4 -18 C -14 4 -6 22 2 40" stroke="rgba(120,20,30,0.45)" strokeWidth={3} fill="none" strokeLinecap="round" />
        <path d="M -34 -22 Q -40 -6 -28 8" stroke="rgba(255,255,255,0.5)" strokeWidth={5} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// Monitor de signos vitales (tarjeta con trazo de electro y renglones). (x, y) = centro (sin ellos queda en el flujo, para envolver con `Aparecer`). `ritmo` = velocidad del trazo;
// `alerta` 0..1 hace parpadear el borde. Cada renglón: texto + color.
export const MonitorVital: React.FC<{ x?: number; y?: number; ancho?: number; lineas: { texto: string; color?: string }[]; ritmo?: number; alerta?: number; color?: string; tamano?: number }> = ({ x, y, ancho = 430, lineas, ritmo = 4, alerta = 1, color = CORAL, tamano = 44 }) => {
  const f = useCurrentFrame();
  const parpadeo = 1 - 0.5 * alerta * (Math.sin(f / 2.2) > 0 ? 1 : 0);
  const n = Math.round((ancho - 48) / 6);
  const pts = Array.from({ length: n }, (_, i) => {
    const fase = (((i * 3 + f * ritmo) % 26) + 26) % 26 / 26;
    const v = fase < 0.07 ? -30 : fase < 0.13 ? 20 : fase < 0.19 ? -6 : 0;
    return `${i * 6},${v}`;
  }).join(" ");
  return (
    <div style={{ position: x === undefined ? "relative" : "absolute", left: x, top: y, translate: x === undefined ? undefined : "-50% -50%", width: ancho, padding: "16px 24px 18px", boxSizing: "border-box", borderRadius: 26, background: "rgba(10,14,24,0.94)", border: `5px solid ${color}`, boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 ${30 * parpadeo}px ${color}`, opacity: 0.55 + 0.45 * parpadeo + 0.45 * (1 - alerta) }}>
      <svg width={ancho - 48} height={70} viewBox={`0 -38 ${ancho - 48} 70`} style={{ display: "block" }}>
        <polyline points={pts} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {lineas.map((l, i) => (
        <div key={i} style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, lineHeight: 1.18, color: l.color ?? color, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{l.texto}</div>
      ))}
    </div>
  );
};
