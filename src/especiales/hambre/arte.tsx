// Arte del Short "¿Por qué la marihuana te da hambre aunque hayas comido?".
// Heladera, alimentos genéricos (sin marcas), cerebro de perfil con circuitos, sinapsis y aparato digestivo.
// Todo son esquemas didácticos, no reproducciones anatómicas ni moleculares exactas.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

export const C = {
  lima: "#B6F23E",
  turquesa: "#2FBF9B",
  celeste: "#4DD4EC",
  violeta: "#9B8AFB",
  ambar: "#FFC53D",
  coral: "#FF5E5B",
  tinta: "#F4F7FB",
  fondo: "#0A1220",
};

// ---------- alimentos ----------
export const Chocolate: React.FC<{ tam?: number; mordido?: number }> = ({ tam = 120, mordido = 0 }) => (
  <svg width={tam} height={tam * 0.6} viewBox="-60 -36 120 72" style={{ overflow: "visible", position: "absolute", left: -tam / 2, top: -tam * 0.3 }}>
    <rect x={-52} y={-30} width={104} height={60} rx={8} fill="#6B3A22" />
    {[-1, 0, 1].map((i) =>
      [-1, 1].map((j) => <rect key={`${i}${j}`} x={i * 34 - 15} y={j * 14 - 11} width={30} height={22} rx={4} fill="#8A4E2E" />),
    )}
    <rect x={-60} y={-36} width={60} height={72} rx={6} fill="#E8E4F0" />
    <rect x={-60} y={-36} width={60} height={72} rx={6} fill="#9B8AFB" opacity={0.6} />
    {mordido > 0 ? <circle cx={52} cy={-24} r={20 * mordido} fill="#0A1220" opacity={0.0} /> : null}
    {mordido > 0 ? <path d={`M 52 ${-30} a 16 16 0 0 0 0 ${28 * mordido}`} fill="#1B2638" /> : null}
  </svg>
);

// Barra de chocolate como grupo SVG (para sostenerla en la mano del personaje). `mordido` 0..1.
export const ChocolateG: React.FC<{ mordido?: number }> = ({ mordido = 0 }) => (
  <g>
    <rect x={-52} y={-30} width={104} height={60} rx={8} fill="#6B3A22" />
    {[-1, 0, 1].map((i) => [-1, 1].map((j) => <rect key={`${i}${j}`} x={i * 34 - 15} y={j * 14 - 11} width={30} height={22} rx={4} fill="#8A4E2E" />))}
    <rect x={-60} y={-36} width={56} height={72} rx={6} fill="#B9AEF5" />
    {mordido > 0 ? <circle cx={52} cy={-26} r={22 * mordido} fill="#2A1F2E" /> : null}
  </g>
);

// Bol de papas fritas (salado). `brillo` 0..1 = más atractivo.
export const BolPapas: React.FC<{ tam?: number; brillo?: number }> = ({ tam = 200, brillo = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={tam} height={tam * 0.75} viewBox="-100 -80 200 150" style={{ overflow: "visible", position: "absolute", left: -tam / 2, top: -tam * 0.4 }}>
      {brillo > 0 ? <circle cx={0} cy={-10} r={110} fill={C.ambar} opacity={0.18 * brillo + 0.08 * brillo * Math.sin(f / 5)} /> : null}
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse key={i} cx={-60 + i * 15} cy={-18 - (i % 3) * 12} rx={22} ry={12} fill={i % 2 ? "#F2C14E" : "#E8A93A"} transform={`rotate(${(i * 37) % 60 - 30} ${-60 + i * 15} ${-18 - (i % 3) * 12})`} />
      ))}
      <path d="M -95 -10 Q 0 6 95 -10 L 70 60 Q 0 72 -70 60 Z" fill="#4DD4EC" />
      <path d="M -95 -10 Q 0 6 95 -10" stroke="#9BEAF7" strokeWidth={6} fill="none" />
      {brillo > 0.05
        ? [[-80, -70], [70, -60], [0, -86]].map(([x, y], i) => (
            <path key={i} d={`M ${x} ${y - 14} L ${x + 4} ${y - 4} L ${x + 14} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 14} L ${x - 4} ${y + 4} L ${x - 14} ${y} L ${x - 4} ${y - 4} Z`} fill="#FFF3C4" opacity={brillo * (0.5 + 0.5 * Math.abs(Math.sin(f / 6 + i)))} />
          ))
        : null}
    </svg>
  );
};

const Leche: React.FC = () => (
  <g>
    <rect x={-28} y={-70} width={56} height={110} rx={6} fill="#F4F7FB" />
    <path d="M -28 -70 L 0 -96 L 28 -70 Z" fill="#DCE4EF" />
    <rect x={-28} y={-30} width={56} height={30} fill="#4DD4EC" />
  </g>
);
const Lechuga: React.FC = () => (
  <g>
    <circle cx={0} cy={0} r={34} fill="#5FBF4A" />
    <circle cx={-14} cy={-8} r={22} fill="#7DD957" />
    <circle cx={14} cy={6} r={20} fill="#4FAE3B" />
  </g>
);

// Heladera vista de frente. `apertura` 0..1 (la puerta gira hacia la cámara, bisagra a la derecha).
// `brilloPapas` hace más atractivo el bol (no todos los alimentos cambian).
export const Heladera: React.FC<{ x: number; y: number; ancho: number; apertura: number; brilloPapas?: number; chocolate?: boolean }> = ({
  x,
  y,
  ancho,
  apertura,
  brilloPapas = 0,
  chocolate = true,
}) => {
  const alto = ancho * 2.1;
  const ang = apertura * 80;
  const k = ancho / 340;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto }}>
      {/* luz interior que sale hacia afuera */}
      <div style={{ position: "absolute", left: -ancho * 1.4, top: -alto * 0.1, width: ancho * 2.4, height: alto * 1.1, background: `radial-gradient(ellipse at 90% 45%, rgba(220,245,255,${0.55 * apertura}) 0%, rgba(220,245,255,0) 60%)`, pointerEvents: "none" }} />
      <svg width={ancho} height={alto} viewBox={`0 0 340 ${340 * 2.1}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect x={0} y={0} width={340} height={714} rx={26} fill="#C9D3E2" />
        <rect x={14} y={14} width={312} height={686} rx={16} fill={`rgb(${200 + 40 * apertura}, ${215 + 35 * apertura}, ${230 + 25 * apertura})`} />
        {[230, 420, 590].map((yy) => (
          <rect key={yy} x={14} y={yy} width={312} height={10} fill="#9FB5D1" />
        ))}
        {/* estantes con alimentos */}
        <g transform="translate(90 214)"><Leche /></g>
        <g transform="translate(250 400)"><Lechuga /></g>
        <g transform="translate(120 580)"><circle r={30} fill="#FF5E5B" /><path d="M 0 -30 q 6 -14 16 -18" stroke="#4FAE3B" strokeWidth={6} fill="none" /></g>
        {chocolate ? (
          <g transform="translate(240 200)">
            <rect x={-46} y={-22} width={92} height={44} rx={6} fill="#6B3A22" />
            <rect x={-46} y={-22} width={50} height={44} rx={6} fill="#B9AEF5" />
          </g>
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: 125 * k, top: 340 * k }}>
        <BolPapas tam={170 * k} brillo={brilloPapas} />
      </div>
      {/* puerta */}
      <svg width={ancho} height={alto} viewBox={`0 0 340 ${340 * 2.1}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(340 0) scale(${Math.cos((ang * Math.PI) / 180) * (1 - apertura * 0.2) + apertura * 0.25} 1) skewY(${ang * 0.12})`}>
          <rect x={-340} y={0} width={340} height={714} rx={26} fill="#E6EDF7" />
          <rect x={-340} y={250} width={340} height={8} fill="#C9D3E2" />
          <rect x={-310} y={300} width={16} height={160} rx={8} fill="#8E9BB0" />
        </g>
      </svg>
    </div>
  );
};

// ---------- cerebro de perfil (mirando a la izquierda) ----------
// Regiones aproximadas y simplificadas para enseñar: hipotálamo (hambre), circuito de recompensa
// (área tegmental ventral → núcleo accumbens) y tronco encefálico (recibe señales del aparato digestivo).
export const REG = {
  hipotalamo: [520, 505] as [number, number],
  vta: [585, 545] as [number, number],
  accumbens: [415, 455] as [number, number],
  tronco: [640, 650] as [number, number],
};
export const CB1_POS: [number, number][] = [
  [520, 505],
  [415, 455],
  [585, 545],
  [300, 300],
  [470, 230],
  [690, 300],
  [770, 560],
];

export const Cerebro: React.FC<{
  ancho: number;
  hambre?: number; // 0..1 hipotálamo activo
  recompensa?: number; // 0..1 circuito de recompensa activo
  tronco?: number; // 0..1 tronco recibe saciedad
  cb1?: number; // 0..1 receptores visibles
  cb1Activos?: number; // 0..1 los de circuitos de alimentación se encienden
  atenuar?: number; // 0..1 oscurece el resto para que no parezca activación uniforme
}> = ({ ancho, hambre = 0, recompensa = 0, tronco = 0, cb1 = 0, cb1Activos = 0, atenuar = 0 }) => {
  const f = useCurrentFrame();
  const pulso = 0.6 + 0.4 * Math.sin(f / 6);
  const alto = ancho * 0.8;
  const t = ((f / 30) % 1 + 1) % 1;
  const [ax, ay] = REG.vta;
  const [bx, by] = REG.accumbens;
  return (
    <svg width={ancho} height={alto} viewBox="0 0 1000 800" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <radialGradient id="cer-fondo" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#F5B7C3" />
          <stop offset="100%" stopColor="#E08DA0" />
        </radialGradient>
      </defs>
      {/* cerebro (corteza), cerebelo y tronco */}
      <path d="M 640 610 Q 700 720 690 780 L 620 780 Q 610 700 560 640 Z" fill="#D9798F" />
      <ellipse cx={760} cy={560} rx={120} ry={80} fill="#D9798F" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M ${670 + i * 22} ${500 + (i % 2) * 6} q 10 60 0 120`} stroke="#B95A72" strokeWidth={5} fill="none" opacity={0.6} />
      ))}
      <path d="M 170 420 C 120 260 260 110 460 110 C 660 100 830 200 860 360 C 880 450 840 520 760 520 C 700 560 600 560 560 600 C 470 620 380 600 320 580 C 230 560 190 500 170 420 Z" fill="url(#cer-fondo)" stroke="#C2617A" strokeWidth={8} />
      {/* surcos */}
      {[
        "M 260 260 q 60 -40 120 0 q 50 30 110 -10",
        "M 230 380 q 70 30 140 -10 q 60 -30 120 20",
        "M 520 200 q 40 40 120 30",
        "M 600 330 q 60 -20 160 30",
        "M 330 480 q 80 20 150 -20",
        "M 680 430 q 40 30 100 10",
      ].map((d, i) => (
        <path key={i} d={d} stroke="#C2617A" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
      ))}
      {/* atenuado del resto */}
      <path d="M 170 420 C 120 260 260 110 460 110 C 660 100 830 200 860 360 C 880 450 840 520 760 520 C 700 560 600 560 560 600 C 470 620 380 600 320 580 C 230 560 190 500 170 420 Z" fill="#0A1220" opacity={0.45 * atenuar} />
      {/* tronco: recibe señales de saciedad */}
      <ellipse cx={REG.tronco[0]} cy={REG.tronco[1]} rx={40} ry={52} fill={C.turquesa} opacity={tronco * (0.55 + 0.35 * pulso)} />
      {/* hipotálamo: hambre */}
      <ellipse cx={REG.hipotalamo[0]} cy={REG.hipotalamo[1]} rx={52} ry={36} fill={C.ambar} opacity={0.15 + hambre * (0.6 + 0.3 * pulso)} />
      {/* circuito de recompensa: VTA → accumbens, con señales que viajan */}
      <path d={`M ${ax} ${ay} Q ${(ax + bx) / 2} ${ay + 40} ${bx} ${by}`} stroke={C.lima} strokeWidth={12} fill="none" opacity={0.15 + 0.75 * recompensa} strokeLinecap="round" />
      <circle cx={bx} cy={by} r={34} fill={C.lima} opacity={0.12 + recompensa * (0.55 + 0.3 * pulso)} />
      {recompensa > 0.05
        ? [0, 0.33, 0.66].map((o, i) => {
            const u = (t + o) % 1;
            const x = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * ((ax + bx) / 2) + u * u * bx;
            const y = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * (ay + 40) + u * u * by;
            return <circle key={i} cx={x} cy={y} r={10} fill="#F4FFD6" opacity={recompensa} />;
          })
        : null}
      {/* receptores CB1 (iconos): están en muchas zonas; se encienden los de los circuitos de alimentación */}
      {CB1_POS.map(([x, y], i) => {
        const deAlimentacion = i < 3;
        const on = deAlimentacion ? cb1Activos : 0;
        return (
          <g key={i} transform={`translate(${x + (i < 3 ? 0 : 0)} ${y - 46})`} opacity={cb1}>
            {on > 0 ? <circle r={30} fill={C.lima} opacity={on * (0.25 + 0.25 * pulso)} /> : null}
            <path d="M -16 -6 Q -16 16 0 16 Q 16 16 16 -6" stroke={on > 0.5 ? C.lima : C.violeta} strokeWidth={8} fill="none" strokeLinecap="round" />
            <rect x={-5} y={14} width={10} height={16} rx={4} fill={on > 0.5 ? C.lima : C.violeta} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- sinapsis ----------
// Terminal presináptica arriba con vesículas y CB1 en su membrana; neurona postsináptica abajo.
// `liberacion` controla cuántos mensajeros cruzan; `thc` y `propia` muestran qué se une al CB1.
export const Sinapsis: React.FC<{
  ancho: number;
  liberacion: number; // 0..1.4 ritmo de liberación de mensajeros
  union: number; // 0..1 THC unido al CB1
  propia?: number; // 0..1 señal propia (endocannabinoide) viajando de abajo hacia arriba
  semilla?: string;
}> = ({ ancho, liberacion, union, propia = 0, semilla = "sin" }) => {
  const f = useCurrentFrame();
  const alto = ancho * 1.1;
  const cb1: [number, number] = [700, 430];
  return (
    <svg width={ancho} height={alto} viewBox="0 0 1000 1100" style={{ overflow: "visible", display: "block" }}>
      {/* neurona presináptica (terminal) */}
      <path d="M 380 -40 L 380 160 Q 200 220 200 360 Q 200 470 330 470 L 670 470 Q 800 470 800 360 Q 800 220 620 160 L 620 -40 Z" fill="#1E5A5E" stroke={C.turquesa} strokeWidth={10} />
      {/* vesículas con mensajeros */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = 300 + (i % 5) * 100 + (i > 4 ? 50 : 0);
        const y = 300 + (i > 4 ? 90 : 0) + Math.sin(f / 10 + i) * 6;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={34} fill="#2A7A7A" stroke="#7FE3C8" strokeWidth={4} />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={x - 10 + k * 10} cy={y + (k % 2) * 8 - 4} r={6} fill={C.ambar} />
            ))}
          </g>
        );
      })}
      {/* hendidura */}
      <rect x={160} y={480} width={680} height={140} fill="rgba(77,212,236,0.06)" />
      {/* neurona postsináptica */}
      <path d="M 160 630 L 840 630 Q 860 640 860 680 L 860 1140 L 140 1140 L 140 680 Q 140 640 160 630 Z" fill="#203A5E" stroke={C.celeste} strokeWidth={10} />
      {/* receptores postsinápticos */}
      {[280, 420, 560, 700].map((x) => (
        <rect key={x} x={x - 22} y={616} width={44} height={26} rx={8} fill={C.celeste} />
      ))}
      {/* mensajeros cruzando: la cantidad depende de `liberacion` */}
      {Array.from({ length: 16 }, (_, i) => {
        const fase = random(`${semilla}-${i}`);
        const activo = fase < Math.min(1, liberacion / 1.4);
        if (!activo) return null;
        const u = ((f / 40 + fase * 3) % 1 + 1) % 1;
        const x = 260 + random(`${semilla}-x-${i}`) * 480;
        const y = 470 + u * 150;
        return <circle key={i} cx={x} cy={y} r={9} fill={C.ambar} opacity={u < 0.9 ? 1 : (1 - u) * 10} />;
      })}
      {/* señal propia: endocannabinoide (redondo, turquesa) que sube desde la neurona de abajo */}
      {propia > 0
        ? [0, 1, 2].map((k) => {
            const u = ((f / 36 + k / 3) % 1 + 1) % 1;
            return <circle key={k} cx={cb1[0] - 40 + k * 30} cy={640 - u * 170} r={14} fill={C.turquesa} stroke="#E6FFF7" strokeWidth={4} opacity={propia * (u < 0.85 ? 1 : (1 - u) * 6)} />;
          })
        : null}
      {/* CB1 en la membrana presináptica */}
      <g transform={`translate(${cb1[0]} ${cb1[1]})`}>
        <rect x={-14} y={-34} width={28} height={50} rx={10} fill={C.violeta} />
        <path d={`M -38 ${18 - 6 * union} Q -${38 - 12 * union} 64 0 64 Q ${38 - 12 * union} 64 38 ${18 - 6 * union}`} stroke={C.violeta} strokeWidth={14} fill="none" strokeLinecap="round" />
        {union > 0 ? <circle r={70} cy={30} fill="none" stroke={C.lima} strokeWidth={6} opacity={union * (0.5 + 0.5 * Math.sin(f / 4))} /> : null}
      </g>
      <text x={500} y={-60} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={34} fill="#AFC0D8">neurona que envía</text>
      <text x={500} y={1100} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={34} fill="#AFC0D8">neurona que recibe</text>
    </svg>
  );
};

// ---------- cuerpo con aparato digestivo y nervio que lleva señales de saciedad ----------
export const RUTA_SACIEDAD: [number, number][] = [
  [640, 1060],
  [640, 960],
  [610, 800],
  [580, 620],
  [570, 440],
  [575, 330],
];

export const Digestivo: React.FC<{ comida: number; senales: number }> = ({ comida, senales }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* silueta */}
      <path d="M 540 260 m -150 0 a 150 165 0 1 0 300 0 a 150 165 0 1 0 -300 0" fill="#16263F" stroke={C.turquesa} strokeWidth={6} />
      <path d="M 490 420 L 490 560 L 300 620 Q 240 640 236 720 L 236 1360 L 844 1360 L 844 720 Q 840 640 780 620 L 590 560 L 590 420" fill="#16263F" stroke={C.turquesa} strokeWidth={6} />
      {/* esófago, estómago, intestino */}
      <path d="M 540 420 L 540 1000 Q 540 1060 600 1080" stroke="#F28C9A" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d="M 560 1080 C 520 1000 600 940 680 980 C 780 1030 760 1180 640 1210 C 560 1230 520 1170 560 1080 Z" fill="#F28C9A" stroke="#C2617A" strokeWidth={8} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={600 + (i % 3) * 40 + Math.sin(f / 15 + i) * 3} cy={1170 - Math.floor(i / 3) * 36} r={15} fill={["#E8A93A", "#7DD957", "#C98B64"][i % 3]} opacity={i < Math.round(comida * 9) ? 1 : 0} />
      ))}
      <path d="M 640 1210 Q 560 1260 470 1240 Q 380 1220 400 1290 Q 430 1340 520 1320" stroke="#E07A93" strokeWidth={22} fill="none" strokeLinecap="round" />
      {/* nervio hacia el tronco encefálico */}
      <path d={`M ${RUTA_SACIEDAD.map((p) => p.join(" ")).join(" L ")}`} stroke={C.turquesa} strokeWidth={8} fill="none" strokeDasharray="14 10" opacity={0.35 + 0.65 * senales} />
      {/* cerebro chico en la cabeza */}
      <ellipse cx={540} cy={240} rx={110} ry={80} fill="#E08DA0" stroke="#C2617A" strokeWidth={6} />
      <ellipse cx={575} cy={300} rx={22} ry={26} fill={C.turquesa} opacity={0.3 + 0.6 * senales} />
    </svg>
  );
};
