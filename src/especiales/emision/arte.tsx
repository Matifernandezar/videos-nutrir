// Arte del Short "Sueños húmedos": canasto de ropa, colectivo, esquema del sistema nervioso y
// vista anatómica lateral simplificada (vejiga, próstata, vesículas seminales, conductos y uretra,
// músculos de la pelvis). Diagramas neutros y didácticos, no a escala.
import React from "react";
import { random, useCurrentFrame } from "remotion";

export const E = {
  lima: "#B6F23E",
  turquesa: "#2FBF9B",
  celeste: "#4DD4EC",
  violeta: "#9B8AFB",
  ambar: "#FFC53D",
  coral: "#FF5E5B",
  tinta: "#F4F7FB",
  noche: "#0B1428",
};

type P2 = [number, number];
export const puntoEn = (pts: P2[], t: number): P2 => {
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
const camino = (pts: P2[]) => `M ${pts.map((p) => p.join(" ")).join(" L ")}`;

// ---------- canasto de ropa para lavar ----------
export const Canasto: React.FC<{ tam: number; prenda?: number }> = ({ tam, prenda = 0 }) => (
  <svg width={tam} height={tam} viewBox="-100 -120 200 220" style={{ overflow: "visible", display: "block" }}>
    {/* prenda que cae adentro (calzoncillo genérico) */}
    {prenda > 0 ? (
      <g transform={`translate(${(1 - prenda) * -90} ${-110 + prenda * 90}) rotate(${(1 - prenda) * -160})`}>
        <path d="M -34 -20 L 34 -20 L 30 18 L 8 18 L 0 4 L -8 18 L -30 18 Z" fill="#4DD4EC" stroke="#2A8FA8" strokeWidth={4} />
        <rect x={-34} y={-24} width={68} height={8} rx={3} fill="#2A8FA8" />
      </g>
    ) : null}
    <path d="M -86 -30 L 86 -30 L 70 90 L -70 90 Z" fill="#C9A06A" stroke="#8C6A3E" strokeWidth={6} />
    {Array.from({ length: 6 }, (_, i) => (
      <line key={i} x1={-70 + i * 28} y1={-24} x2={-58 + i * 24} y2={86} stroke="#8C6A3E" strokeWidth={4} opacity={0.6} />
    ))}
    {[0, 1, 2].map((i) => (
      <line key={`h${i}`} x1={-82 + i * 4} y1={0 + i * 30} x2={82 - i * 4} y2={0 + i * 30} stroke="#8C6A3E" strokeWidth={4} opacity={0.6} />
    ))}
    <rect x={-92} y={-38} width={184} height={14} rx={7} fill="#A9824F" />
    <path d="M -60 -40 Q -40 -64 -10 -48 Q 20 -70 50 -44" fill="#9B8AFB" opacity={0.9} />
  </svg>
);

// ---------- colectivo genérico que se va ----------
export const Colectivo: React.FC<{ ancho: number }> = ({ ancho }) => {
  const f = useCurrentFrame();
  const rueda = (f * 12) % 360;
  return (
    <svg width={ancho} height={ancho * 0.5} viewBox="0 0 300 150" style={{ overflow: "visible", display: "block" }}>
      <rect x={10} y={20} width={280} height={100} rx={18} fill="#FFC53D" />
      <rect x={10} y={80} width={280} height={14} fill="#E59A1E" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={30 + i * 60} y={36} width={46} height={34} rx={6} fill="#9FD7F0" />
      ))}
      <rect x={262} y={36} width={22} height={50} rx={4} fill="#9FD7F0" />
      {[70, 230].map((x) => (
        <g key={x} transform={`translate(${x} 122) rotate(${rueda})`}>
          <circle r={20} fill="#1B2638" />
          <rect x={-3} y={-14} width={6} height={28} fill="#8E9BB0" />
        </g>
      ))}
      {/* humo del escape */}
      <circle cx={0} cy={110} r={8 + (f % 20) * 0.6} fill="#AEB8C6" opacity={0.6 - (f % 20) * 0.025} />
    </svg>
  );
};

// ---------- sistema nervioso (vista lateral, mirando a la derecha) ----------
export const MEDULA: P2[] = [
  [470, 560],
  [455, 700],
  [450, 860],
  [460, 1000],
  [480, 1110],
];
export const NERVIO_PELVIS: P2[] = [
  [470, 1060],
  [540, 1100],
  [600, 1140],
  [640, 1180],
];

export const SistemaNervioso: React.FC<{ cerebro: number; medula: number; nervios: number; generador: number; atenuarCerebro?: number }> = ({ cerebro, medula, nervios, generador, atenuarCerebro = 0 }) => {
  const f = useCurrentFrame();
  const pulso = 0.6 + 0.4 * Math.sin(f / 6);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* silueta lateral */}
      <path d="M 540 300 C 650 300 690 400 660 480 C 650 520 640 530 620 540 L 640 600 C 700 640 720 760 700 900 C 690 1000 700 1100 690 1180 L 470 1230 C 420 1120 400 1000 410 860 C 410 760 420 640 450 560 C 400 520 390 420 430 360 C 460 320 500 300 540 300 Z" fill="#16263F" stroke={E.turquesa} strokeWidth={6} />
      {/* cerebro */}
      <ellipse cx={530} cy={410} rx={95} ry={70} fill="#E08DA0" stroke="#C2617A" strokeWidth={6} opacity={1 - 0.45 * atenuarCerebro} />
      <ellipse cx={530} cy={410} rx={95} ry={70} fill={E.lima} opacity={cerebro * (0.15 + 0.2 * pulso) * (1 - 0.6 * atenuarCerebro)} />
      {/* médula espinal */}
      <path d={camino([[500, 470], ...MEDULA])} stroke="#F2C6CF" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={camino([[500, 470], ...MEDULA])} stroke={E.ambar} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.6 * medula} />
      {/* nervios hacia la pelvis */}
      <path d={camino(NERVIO_PELVIS)} stroke={E.ambar} strokeWidth={8} fill="none" strokeDasharray="12 8" opacity={0.3 + 0.7 * nervios} />
      {/* generador espinal (región lumbar) */}
      <circle cx={455} cy={1010} r={34 + 6 * pulso} fill={E.lima} opacity={0.6 * generador} />
      {/* señales */}
      {medula > 0.05
        ? [0, 1, 2].map((i) => {
            const u = ((f / 40 + i / 3) % 1 + 1) % 1;
            const [x, y] = puntoEn([[500, 470], ...MEDULA], u);
            return <circle key={i} cx={x} cy={y} r={12} fill="#FFF3C4" opacity={medula} />;
          })
        : null}
      {nervios > 0.05
        ? [0, 1].map((i) => {
            const u = ((f / 24 + i / 2) % 1 + 1) % 1;
            const [x, y] = puntoEn(NERVIO_PELVIS, u);
            return <circle key={`n${i}`} cx={x} cy={y} r={10} fill="#FFF3C4" opacity={nervios} />;
          })
        : null}
    </svg>
  );
};

// ---------- anatomía lateral simplificada (mirando a la derecha) ----------
export const A = {
  vejiga: [500, 680] as P2,
  cuello: [500, 812] as P2,
  prostata: [500, 885] as P2,
  vesicula: [360, 800] as P2,
  musculo: [600, 1040] as P2,
};
export const DEFERENTE: P2[] = [
  [770, 1160],
  [800, 1000],
  [760, 680],
  [640, 540],
  [450, 540],
  [370, 650],
  [400, 800],
  [470, 870],
  [500, 905],
];
export const URETRA: P2[] = [
  [500, 815],
  [500, 960],
  [540, 1030],
  [640, 1060],
  [800, 1070],
  [900, 1070],
];
const DUCTO_VESICULA: P2[] = [
  [390, 840],
  [450, 880],
  [500, 905],
];

export const Anatomia: React.FC<{
  rotulos?: number;
  contraccion: number; // 0..1 contracciones internas (fase de emisión)
  espermas: number; // 0..1 avance de los espermatozoides
  liquidos: number; // 0..1 avance de los líquidos de próstata y vesículas
  mezcla: number; // 0..1 semen formado en la uretra
  cuello: number; // 0..1 cierre del cuello de la vejiga
  expulsion: number; // 0..1 avance del semen por la uretra hacia afuera
  musculos: number; // 0..1 contracciones rítmicas de la pelvis
}> = ({ contraccion, espermas, liquidos, mezcla, cuello, expulsion, musculos }) => {
  const f = useCurrentFrame();
  const late = contraccion * Math.max(0, Math.sin(f / 4)) * 0.05;
  const ritmo = musculos * Math.max(0, Math.sin(f / 4.5)) ** 2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* contorno de la pelvis (referencia) */}
      <path d="M 300 520 Q 260 900 380 1180 L 820 1180 Q 900 900 840 520" fill="#132238" stroke="#24395A" strokeWidth={6} />
      {/* conducto deferente */}
      <path d={camino(DEFERENTE)} stroke="#F2C6CF" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* vejiga */}
      <ellipse cx={A.vejiga[0]} cy={A.vejiga[1]} rx={150} ry={130} fill="#F6E7B0" stroke="#C9A93E" strokeWidth={7} />
      {/* vesícula seminal */}
      <g transform={`translate(${A.vesicula[0]} ${A.vesicula[1]}) rotate(-35) scale(${1 + late})`}>
        <ellipse rx={70} ry={30} fill="#F2B880" stroke="#C98B4E" strokeWidth={6} />
        {[-40, -14, 12, 38].map((x) => (
          <path key={x} d={`M ${x} -24 q 6 24 0 48`} stroke="#C98B4E" strokeWidth={4} fill="none" opacity={0.6} />
        ))}
      </g>
      <path d={camino(DUCTO_VESICULA)} stroke="#F2B880" strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* uretra */}
      <path d={camino(URETRA)} stroke="#F2C6CF" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={camino(URETRA)} stroke="#E79AAB" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
      {/* próstata */}
      <ellipse cx={A.prostata[0]} cy={A.prostata[1]} rx={88 * (1 + late)} ry={66 * (1 + late)} fill="#E8A0B0" stroke="#C2617A" strokeWidth={7} opacity={0.92} />
      <path d={camino([[500, 830], [500, 945]])} stroke="#F2C6CF" strokeWidth={24} />
      {/* músculos de la pelvis alrededor de la uretra */}
      <g transform={`translate(${A.musculo[0]} ${A.musculo[1]}) scale(${1 - 0.12 * ritmo})`}>
        <ellipse rx={110} ry={58} fill="none" stroke="#D94F5C" strokeWidth={30} opacity={0.85} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <line key={i} x1={Math.cos(a) * 96} y1={Math.sin(a) * 46} x2={Math.cos(a) * 124} y2={Math.sin(a) * 70} stroke="#F08A92" strokeWidth={4} />;
        })}
      </g>
      {/* cuello de la vejiga: barrera que se cierra */}
      <g transform={`translate(${A.cuello[0]} ${A.cuello[1]})`}>
        <path d={`M -46 0 L ${-46 + 40 * cuello} ${-6 * cuello}`} stroke={E.lima} strokeWidth={14} strokeLinecap="round" opacity={0.3 + 0.7 * cuello} />
        <path d={`M 46 0 L ${46 - 40 * cuello} ${-6 * cuello}`} stroke={E.lima} strokeWidth={14} strokeLinecap="round" opacity={0.3 + 0.7 * cuello} />
      </g>
      {/* espermatozoides (cabeza + cola) por el conducto deferente */}
      {espermas > 0
        ? Array.from({ length: 7 }, (_, i) => {
            const u = Math.min(1, espermas * 1.1 - i * 0.05 + ((f / 60) % 0.05));
            if (u <= 0) return null;
            const [x, y] = puntoEn(DEFERENTE, u);
            const [x2, y2] = puntoEn(DEFERENTE, Math.max(0, u - 0.015));
            const ang = (Math.atan2(y - y2, x - x2) * 180) / Math.PI;
            const ondula = Math.sin(f / 2 + i) * 6;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`} opacity={1 - mezcla * 0.8}>
                <path d={`M -34 0 q 8 ${ondula} 16 0 q 8 ${-ondula} 16 0`} stroke="#F4F7FB" strokeWidth={3} fill="none" />
                <ellipse cx={4} cy={0} rx={9} ry={6} fill="#F4F7FB" />
              </g>
            );
          })
        : null}
      {/* líquidos: próstata (celeste) y vesículas seminales (ámbar) */}
      {liquidos > 0
        ? Array.from({ length: 8 }, (_, i) => {
            const deVesicula = i % 2 === 0;
            const u = Math.min(1, liquidos * 1.2 - (i % 4) * 0.08);
            if (u <= 0) return null;
            const [x, y] = deVesicula ? puntoEn(DUCTO_VESICULA, u) : [A.prostata[0] + (random(`p${i}`) - 0.5) * 80 * (1 - u), A.prostata[1] + (random(`py${i}`) - 0.5) * 60 * (1 - u)];
            return <circle key={i} cx={x} cy={y} r={11} fill={deVesicula ? E.ambar : E.celeste} opacity={0.95 * (1 - mezcla * 0.8)} />;
          })
        : null}
      {/* semen formado en la uretra; durante la expulsión avanza hacia afuera */}
      {mezcla > 0
        ? Array.from({ length: 6 }, (_, i) => {
            const u = 0.08 + i * 0.03 + expulsion * 0.88;
            const [x, y] = puntoEn(URETRA, Math.min(0.98, u));
            return <circle key={`m${i}`} cx={x} cy={y} r={13} fill="#EDEFF7" stroke={i % 2 ? E.ambar : E.celeste} strokeWidth={4} opacity={mezcla * (u > 0.97 ? 0.4 : 1)} />;
          })
        : null}
    </svg>
  );
};
