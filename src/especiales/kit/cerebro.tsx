// Cerebro detallado (vista lateral, frente a la izquierda) con volumen, circunvoluciones, cerebelo plegado y tronco.
// Mismo sistema de coordenadas que `Cerebro` de hambre/arte.tsx (viewBox 1000 × 800), así sirven los mismos puntos
// (`enCerebro`, `REG`). Estados: `alarma` (late en rojo, neuronas disparando), `actividad` (chispas que recorren
// la corteza) y `resaltar` (ilumina zonas con nombre).
import React from "react";
import { random, useCurrentFrame } from "remotion";

type P2 = [number, number];
export const ZONAS_CEREBRO = {
  frontal: { c: [300, 300] as P2, r: [150, 130] as P2 },
  prefrontal: { c: [230, 360] as P2, r: [80, 90] as P2 },
  parietal: { c: [600, 220] as P2, r: [150, 100] as P2 },
  occipital: { c: [790, 380] as P2, r: [80, 100] as P2 },
  temporal: { c: [470, 520] as P2, r: [150, 70] as P2 },
  hipotalamo: { c: [520, 505] as P2, r: [52, 36] as P2 },
  amigdala: { c: [470, 540] as P2, r: [34, 28] as P2 },
  cerebelo: { c: [760, 580] as P2, r: [118, 78] as P2 },
  tronco: { c: [640, 680] as P2, r: [44, 90] as P2 },
};
export type ZonaCerebro = keyof typeof ZONAS_CEREBRO;

const CONTORNO = "M 170 420 C 120 260 260 110 460 110 C 660 100 830 200 860 360 C 880 450 840 520 760 520 C 700 560 600 560 560 600 C 470 620 380 600 320 580 C 230 560 190 500 170 420 Z";
// Surcos principales y secundarios (dibujados a mano, con relieve: sombra + brillo desplazado).
const SURCOS = [
  "M 520 118 C 500 190 520 250 488 320 C 470 360 476 400 462 430", // central
  "M 250 470 C 330 452 420 470 500 452 C 560 440 610 410 660 400", // lateral (Silvio)
  "M 230 300 C 270 260 320 280 350 240 C 370 210 410 220 430 180",
  "M 200 380 C 250 360 300 390 350 350 C 380 330 420 350 450 320",
  "M 290 200 C 330 190 350 160 400 150",
  "M 260 420 C 300 410 330 430 380 410 C 410 400 430 420 460 400",
  "M 560 160 C 600 190 640 170 690 200 C 720 220 760 210 790 240",
  "M 540 260 C 590 280 630 250 680 280 C 720 300 760 290 820 320",
  "M 560 340 C 600 360 650 330 700 360 C 740 380 780 370 830 400",
  "M 330 530 C 380 540 430 520 480 540 C 520 552 560 540 600 520",
  "M 700 430 C 730 450 770 440 800 460",
  "M 400 120 C 410 160 380 190 400 230",
  "M 620 130 C 610 170 640 200 620 240",
  "M 720 180 C 710 220 740 250 730 290",
];

export const CerebroDetallado: React.FC<{
  ancho: number;
  alarma?: number; // 0..1: tono rojo que late + venas encendidas
  actividad?: number; // 0..1: chispas que recorren la corteza
  resaltar?: { zona: ZonaCerebro; color: string; fuerza: number }[];
  id?: string; // para no repetir ids de SVG si hay dos cerebros en pantalla
}> = ({ ancho, alarma = 0, actividad = 0, resaltar = [], id = "cd" }) => {
  const f = useCurrentFrame();
  const late = Math.pow(Math.max(0, Math.sin((f / 9) * Math.PI)), 3);
  const alto = ancho * 0.8;
  return (
    <svg width={ancho} height={alto} viewBox="0 0 1000 800" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <radialGradient id={`${id}-corteza`} cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFD3DC" />
          <stop offset="45%" stopColor="#F2A3B4" />
          <stop offset="100%" stopColor="#C9667E" />
        </radialGradient>
        <radialGradient id={`${id}-alarma`} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#FF5E5B" stopOpacity={0.85} />
          <stop offset="100%" stopColor="#FF5E5B" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-tronco`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E7A0B0" />
          <stop offset="100%" stopColor="#B85A72" />
        </linearGradient>
        <radialGradient id={`${id}-cerebelo`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#F0A6B7" />
          <stop offset="100%" stopColor="#B85A72" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={CONTORNO} />
        </clipPath>
        <clipPath id={`${id}-clip-cb`}>
          <ellipse cx={760} cy={580} rx={118} ry={78} />
        </clipPath>
        <filter id={`${id}-suave`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${id}-brillo`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* sombra proyectada */}
      <ellipse cx={520} cy={760} rx={330} ry={26} fill="rgba(0,0,0,0.35)" filter={`url(#${id}-suave)`} />

      {/* tronco encefálico */}
      <path d="M 600 590 Q 660 640 668 700 Q 676 760 660 790 L 606 790 Q 612 740 600 690 Q 586 640 548 610 Z" fill={`url(#${id}-tronco)`} stroke="#A84E66" strokeWidth={5} />
      <path d="M 616 640 Q 628 700 622 770" stroke="rgba(255,255,255,0.3)" strokeWidth={6} fill="none" strokeLinecap="round" />

      {/* cerebelo con láminas (folia) */}
      <ellipse cx={760} cy={580} rx={118} ry={78} fill={`url(#${id}-cerebelo)`} stroke="#A84E66" strokeWidth={6} />
      <g clipPath={`url(#${id}-clip-cb)`}>
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M 630 ${520 + i * 16} Q 760 ${500 + i * 18} 890 ${530 + i * 14}`} stroke="#A84E66" strokeWidth={4} fill="none" opacity={0.7} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <path key={`b${i}`} d={`M 630 ${524 + i * 16} Q 760 ${504 + i * 18} 890 ${534 + i * 14}`} stroke="rgba(255,255,255,0.22)" strokeWidth={3} fill="none" />
        ))}
      </g>

      {/* corteza */}
      <path d={CONTORNO} fill={`url(#${id}-corteza)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* sombra interna inferior para dar volumen */}
        <ellipse cx={520} cy={640} rx={420} ry={140} fill="#9C4560" opacity={0.45} filter={`url(#${id}-suave)`} />
        {/* lóbulos levemente diferenciados */}
        <ellipse cx={300} cy={300} rx={170} ry={150} fill="#FFB8C6" opacity={0.18} />
        <ellipse cx={470} cy={530} rx={170} ry={70} fill="#D9798F" opacity={0.2} />
        {/* surcos con relieve */}
        {SURCOS.map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#A84E66" strokeWidth={i < 2 ? 12 : 8} fill="none" strokeLinecap="round" opacity={0.75} />
            <path d={d} transform="translate(-3 -5)" stroke="rgba(255,236,240,0.55)" strokeWidth={i < 2 ? 5 : 4} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* zonas resaltadas */}
        {resaltar.map((r, i) => {
          const z = ZONAS_CEREBRO[r.zona];
          return <ellipse key={i} cx={z.c[0]} cy={z.c[1]} rx={z.r[0]} ry={z.r[1]} fill={r.color} opacity={r.fuerza * (0.45 + 0.25 * Math.sin(f / 6))} filter={`url(#${id}-brillo)`} />;
        })}
        {/* alarma: el cerebro se tiñe de rojo y late */}
        {alarma > 0 ? <rect x={100} y={80} width={820} height={580} fill={`url(#${id}-alarma)`} opacity={alarma * (0.35 + 0.55 * late)} /> : null}
        {alarma > 0
          ? SURCOS.slice(2, 10).map((d, i) => (
              <path key={`v${i}`} d={d} stroke="#FF3B3B" strokeWidth={6} fill="none" strokeLinecap="round" opacity={alarma * (0.3 + 0.7 * late) * (0.5 + 0.5 * Math.sin(f / 4 + i))} filter={`url(#${id}-brillo)`} />
            ))
          : null}
        {/* brillo especular arriba a la izquierda */}
        <ellipse cx={360} cy={190} rx={150} ry={60} fill="rgba(255,255,255,0.35)" filter={`url(#${id}-suave)`} />
      </g>
      {/* borde con luz de contorno */}
      <path d={CONTORNO} fill="none" stroke="#A84E66" strokeWidth={8} />
      <path d="M 200 330 C 220 220 320 130 460 120 C 600 112 740 170 810 260" fill="none" stroke="rgba(255,240,244,0.6)" strokeWidth={4} strokeLinecap="round" />

      {/* chispas de actividad (neuronas que disparan) */}
      {actividad > 0
        ? Array.from({ length: 22 }, (_, i) => {
            const vida = 18 + Math.floor(random(`cd-v${i}`) * 16);
            const t0 = Math.floor(random(`cd-t${i}`) * vida);
            const u = (((f + t0) % vida) + vida) % vida / vida;
            const ciclo = Math.floor((f + t0) / vida);
            const x = 230 + random(`cd-x${i}-${ciclo}`) * 580;
            const y = 170 + random(`cd-y${i}-${ciclo}`) * 380;
            const ang = random(`cd-a${i}-${ciclo}`) * Math.PI * 2;
            const largo = 40 + 50 * u;
            const o = actividad * Math.sin(u * Math.PI);
            const col = alarma > 0.5 ? "#FFE1A8" : "#FFF3A8";
            return (
              <g key={i} clipPath={`url(#${id}-clip)`} opacity={o}>
                <line x1={x} y1={y} x2={x + Math.cos(ang) * largo} y2={y + Math.sin(ang) * largo} stroke={col} strokeWidth={4} strokeLinecap="round" />
                <circle cx={x + Math.cos(ang) * largo} cy={y + Math.sin(ang) * largo} r={8} fill={col} filter={`url(#${id}-brillo)`} />
                <circle cx={x + Math.cos(ang) * largo} cy={y + Math.sin(ang) * largo} r={4} fill="#FFFFFF" />
              </g>
            );
          })
        : null}
    </svg>
  );
};
