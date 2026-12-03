// Baño visto «desde el espejo» (el espectador es el espejo): pared de azulejos, toallero, cortina de ducha,
// luz de botiquín arriba; mesada con bacha y canilla en primer plano; vidrio del espejo encima (reflejos y marco).
// Sirve para cualquier escena de alguien frente al espejo: gotas, lavarse la cara, dientes, ojeras, resaca, granos.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { limitar } from "./animacion";

// Pared del fondo (1080×1920). `luz` 0..1 intensidad de la luz de arriba.
export const BanoFondo: React.FC<{ luz?: number; cortina?: boolean; toalla?: string; azulejo?: [string, string] }> = ({ luz = 1, cortina = true, toalla = "#FF7A66", azulejo = ["#E6F0EC", "#CFE0DA"] }) => {
  const f = useCurrentFrame();
  const filas = 26;
  const altoAz = 62;
  const anchoAz = 124;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="bano-pared" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={azulejo[0]} />
          <stop offset="100%" stopColor={azulejo[1]} />
        </linearGradient>
        <radialGradient id="bano-luz" cx="50%" cy="6%" r="75%">
          <stop offset="0%" stopColor={`rgba(255,244,214,${(0.55 * luz).toFixed(3)})`} />
          <stop offset="60%" stopColor="rgba(255,244,214,0)" />
        </radialGradient>
        <linearGradient id="bano-cortina" x1="0" y1="0" x2="1" y2="0">
          {Array.from({ length: 9 }, (_, i) => (
            <stop key={i} offset={`${(i / 8) * 100}%`} stopColor={i % 2 ? "#3A9C96" : "#5FC4BB"} />
          ))}
        </linearGradient>
        <linearGradient id="bano-sombra" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(20,40,50,0)" />
          <stop offset="100%" stopColor="rgba(20,40,50,0.35)" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#bano-pared)" />
      {/* azulejos tipo subte, con junta y brillo */}
      {Array.from({ length: filas }, (_, fila) =>
        Array.from({ length: 10 }, (_, c) => {
          const x = c * anchoAz - (fila % 2 ? anchoAz / 2 : 0);
          const y = 150 + fila * altoAz;
          return (
            <g key={`${fila}-${c}`}>
              <rect x={x + 3} y={y + 3} width={anchoAz - 6} height={altoAz - 6} rx={8} fill={random(`az${fila}-${c}`) < 0.5 ? azulejo[0] : "#EEF5F2"} stroke="#B9CCC5" strokeWidth={3} />
              <rect x={x + 10} y={y + 9} width={anchoAz * 0.5} height={6} rx={3} fill="#FFFFFF" opacity={0.55} />
            </g>
          );
        }),
      )}
      {/* guarda decorativa */}
      <rect x={0} y={1050} width={1080} height={26} fill="#2F7F86" />
      <rect x={0} y={1056} width={1080} height={6} fill="#7FD0CC" opacity={0.6} />
      {/* techo y luz de arriba */}
      <rect x={0} y={0} width={1080} height={150} fill="#F4F1EA" />
      <rect x={0} y={140} width={1080} height={12} fill="#D8D2C6" />
      <rect x={300} y={70} width={480} height={44} rx={22} fill="#FFF8E6" style={{ filter: `drop-shadow(0 0 ${30 + 10 * Math.sin(f / 30)}px rgba(255,240,200,${0.9 * luz}))` }} />
      <rect x={0} y={0} width={1080} height={1920} fill="url(#bano-luz)" />
      {/* toallero con toalla (izquierda) */}
      <g transform="translate(120 760)">
        <circle cx={0} cy={0} r={70} fill="none" stroke="#B8C4D0" strokeWidth={12} />
        <circle cx={0} cy={-70} r={14} fill="#8E9CAC" />
        <path d="M -62 20 Q -70 230 -40 330 L 60 330 Q 74 230 62 20 Q 0 50 -62 20 Z" fill={toalla} />
        <path d="M -40 330 L 60 330 L 60 300 L -42 300 Z" fill="rgba(0,0,0,0.18)" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${-40 + i * 28} 60 Q ${-46 + i * 28} 200 ${-30 + i * 28} 320`} stroke="rgba(0,0,0,0.12)" strokeWidth={6} fill="none" />
        ))}
      </g>
      {/* repisa con frascos (izquierda arriba) */}
      <g transform="translate(40 560)">
        <rect x={0} y={0} width={230} height={16} rx={6} fill="#C9D3DE" />
        <rect x={20} y={-80} width={44} height={80} rx={10} fill="#9B8AFB" />
        <rect x={30} y={-96} width={24} height={18} rx={4} fill="#5E50C8" />
        <rect x={84} y={-60} width={60} height={60} rx={14} fill="#FFC53D" />
        <circle cx={180} cy={-28} r={28} fill="#4DD4EC" />
      </g>
      {/* cortina de ducha (derecha) */}
      {cortina ? (
        <g>
          <rect x={720} y={236} width={360} height={12} rx={6} fill="#AFBBC8" />
          {Array.from({ length: 8 }, (_, i) => (
            <circle key={i} cx={740 + i * 46} cy={250} r={10} fill="none" stroke="#8E9CAC" strokeWidth={5} />
          ))}
          <path d={`M 730 258 ${Array.from({ length: 9 }, (_, i) => `Q ${752 + i * 42} ${280 + (i % 2) * 16} ${773 + i * 42} 258`).join(" ")} L 1090 258 L 1090 1920 L ${770 + 6 * Math.sin(f / 40)} 1920 Q 740 1100 730 258 Z`} fill="url(#bano-cortina)" />
          <rect x={720} y={258} width={370} height={1662} fill="url(#bano-sombra)" />
        </g>
      ) : null}
    </svg>
  );
};

// Mesada con bacha en primer plano (lo que está entre la persona y el espejo). `y` = borde de atrás de la mesada.
export const Lavatorio: React.FC<{ y?: number; canilla?: boolean; objetos?: boolean; agua?: number }> = ({ y = 1500, canilla = true, objetos = true, agua = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="lav-marmol" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E9EDF2" />
          <stop offset="100%" stopColor="#C4CDD8" />
        </linearGradient>
        <radialGradient id="lav-bacha" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#DCE3EC" />
          <stop offset="100%" stopColor="#A9B6C6" />
        </radialGradient>
        <linearGradient id="lav-cromo" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7A8798" />
          <stop offset="35%" stopColor="#F4F7FB" />
          <stop offset="60%" stopColor="#AFBBC8" />
          <stop offset="100%" stopColor="#5E6A7A" />
        </linearGradient>
      </defs>
      {/* sombra de la persona sobre la mesada */}
      <path d={`M -20 ${y} L 1100 ${y} L 1100 1920 L -20 1920 Z`} fill="url(#lav-marmol)" />
      <rect x={-20} y={y - 10} width={1120} height={16} fill="#F7F9FC" />
      <ellipse cx={540} cy={y + 40} rx={420} ry={40} fill="rgba(40,50,70,0.18)" />
      {/* vetas del mármol */}
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M ${random(`vt${i}`) * 1080} ${y + 40 + i * 60} q 120 ${20 - 40 * random(`vq${i}`)} 260 ${10 - 20 * random(`vr${i}`)}`} stroke="#AEB9C6" strokeWidth={2.5} fill="none" opacity={0.5} />
      ))}
      {/* bacha */}
      <ellipse cx={540} cy={y + 220} rx={330} ry={120} fill="#B7C2D0" />
      <ellipse cx={540} cy={y + 228} rx={300} ry={104} fill="url(#lav-bacha)" />
      <ellipse cx={540} cy={y + 262} rx={22} ry={9} fill="#7A8798" />
      {agua > 0 ? <ellipse cx={540} cy={y + 250} rx={200 * agua} ry={60 * agua} fill="rgba(160,220,255,0.35)" /> : null}
      {/* canilla (vista desde atrás, del lado del espejo) */}
      {canilla ? (
        <g transform={`translate(540 ${y + 420})`}>
          <rect x={-46} y={-40} width={92} height={160} rx={20} fill="url(#lav-cromo)" />
          <path d="M -26 -36 Q -26 -150 0 -150 Q 26 -150 26 -36 Z" fill="url(#lav-cromo)" />
          <rect x={-90} y={-18} width={40} height={60} rx={14} fill="url(#lav-cromo)" />
          <rect x={50} y={-18} width={40} height={60} rx={14} fill="url(#lav-cromo)" />
          {agua > 0
            ? Array.from({ length: 6 }, (_, i) => <rect key={i} x={-6} y={-150 - ((f * 14 + i * 30) % 180)} width={12} height={24} rx={6} fill="rgba(170,230,255,0.7)" />)
            : null}
        </g>
      ) : null}
      {objetos ? (
        <>
          {/* jabón líquido */}
          <g transform={`translate(150 ${y + 30})`}>
            <rect x={-40} y={-120} width={80} height={130} rx={18} fill="#FFC53D" />
            <rect x={-40} y={-60} width={80} height={36} fill="#FFE27A" opacity={0.7} />
            <rect x={-10} y={-158} width={20} height={40} rx={4} fill="#F4F7FB" />
            <rect x={-10} y={-168} width={50} height={14} rx={6} fill="#F4F7FB" />
            <rect x={-30} y={-112} width={10} height={100} rx={5} fill="#FFFFFF" opacity={0.4} />
          </g>
          {/* vaso con cepillos */}
          <g transform={`translate(930 ${y + 30})`}>
            <rect x={-12} y={-190} width={14} height={120} rx={7} fill="#FF5E5B" transform="rotate(-12)" />
            <rect x={6} y={-196} width={14} height={120} rx={7} fill="#4DD4EC" transform="rotate(10)" />
            <path d="M -46 -110 L 46 -110 L 38 10 L -38 10 Z" fill="rgba(200,230,255,0.55)" stroke="#AFC0D8" strokeWidth={4} />
            <rect x={-34} y={-100} width={10} height={100} rx={5} fill="#FFFFFF" opacity={0.5} />
          </g>
        </>
      ) : null}
    </svg>
  );
};

// Vidrio del espejo encima de todo lo reflejado: reflejos diagonales, borde verdoso, motitas y vapor en las esquinas.
export const VidrioEspejo: React.FC<{ fuerza?: number; vapor?: number; marco?: boolean }> = ({ fuerza = 1, vapor = 0, marco = true }) => {
  const f = useCurrentFrame();
  const corre = (f * 0.6) % 400;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="esp-reflejo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.16)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <radialGradient id="esp-borde" cx="50%" cy="45%" r="75%">
          <stop offset="70%" stopColor="rgba(120,180,170,0)" />
          <stop offset="100%" stopColor="rgba(80,140,130,0.35)" />
        </radialGradient>
        <radialGradient id="esp-vapor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(240,248,250,0.7)" />
          <stop offset="100%" stopColor="rgba(240,248,250,0)" />
        </radialGradient>
      </defs>
      <g opacity={fuerza}>
        <polygon points={`${-200 + corre},0 ${60 + corre},0 ${-460 + corre},1920 ${-720 + corre},1920`} fill="url(#esp-reflejo)" />
        <polygon points={`${380 + corre * 0.5},0 ${460 + corre * 0.5},0 ${-60 + corre * 0.5},1920 ${-140 + corre * 0.5},1920`} fill="url(#esp-reflejo)" />
        <rect x={0} y={0} width={1080} height={1920} fill="url(#esp-borde)" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={random(`mota-x${i}`) * 1080} cy={random(`mota-y${i}`) * 1400} r={2 + random(`mota-r${i}`) * 3} fill="#FFFFFF" opacity={0.25} />
        ))}
      </g>
      {vapor > 0
        ? [
            [80, 1400],
            [1000, 1350],
            [60, 300],
            [1020, 380],
          ].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={380 * limitar(vapor)} ry={300 * limitar(vapor)} fill="url(#esp-vapor)" />)
        : null}
      {marco ? <rect x={8} y={8} width={1064} height={1904} rx={26} fill="none" stroke="#C9D3DE" strokeWidth={16} opacity={0.85} /> : null}
    </svg>
  );
};
