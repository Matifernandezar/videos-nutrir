// Esquemas de fisiología: cuerpo con pulmones y circuito de sangre (`CuerpoEsquema`: `respira`, `flujo`)
// y célula con receptor en la membrana que se activa y manda señal (`Celula`: `activa`, `senal`, `union`).
import React from "react";
import { useCurrentFrame } from "remotion";
import { COLOR } from "../../marca/tema";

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

// Esquema del cuerpo: cabeza (con ojo), cuello, tórax con pulmones y corazón, y circulación.
const OJO_CUERPO: P2 = [600, 410];

const CIRCUITO: P2[] = [[560, 1085], [560, 860], [560, 760], [585, 640], [600, 520], [612, 440], [470, 440], [495, 560], [510, 700], [520, 800], [520, 900], [440, 990], [470, 1050], [560, 1085]];

export const CuerpoEsquema: React.FC<{ respira: number; flujo: number }> = ({ respira, flujo }) => {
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

// Célula esquemática con receptores en la membrana.
const CELULA = { cx: 540, cy: 800, rx: 330, ry: 270 };

const RECEPTOR: P2 = [540, CELULA.cy + CELULA.ry - 6];

 // abajo, mirando al vaso
export const Celula: React.FC<{ activa: number; senal: number; union: number }> = ({ activa, senal, union }) => {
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
