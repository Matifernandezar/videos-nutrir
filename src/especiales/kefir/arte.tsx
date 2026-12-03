// Arte de «El secreto del KÉFIR vivo» (Nutrir.salta). Piezas reutilizables para cualquier video de Nutrir:
// CocinaNutrir (cocina cálida/alacena natural en la paleta del logo; `MESADA_Y`), GondolaSuper (góndola fría de supermercado con
// botellas genéricas), LenteMicro (lente circular con aro ocre: lo de adentro con (0,0) en el centro), Reloj24 (reloj de fermentación
// con arco que avanza), Cereal (espiga + granos, para «no son cereales»), MatrizKefiran (red gelatinosa del nódulo), IconoGuardar.
import React, { useId } from "react";
import { random, useCurrentFrame } from "remotion";
import { NUTRIR } from "../../marca/nutrir";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { BotellaBebida } from "../kit/fermentos";

export const MESADA_Y = 1250;
const idSeguro = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "");

// ---------- cocina cálida (1080×1920) ----------
const Pote: React.FC<{ x: number; y: number; ancho: number; alto: number; contenido: string; grano: string; tapa?: string; semilla: string }> = ({ x, y, ancho, alto, contenido, grano, tapa = "#B8955E", semilla }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-ancho / 2} y={-alto} width={ancho} height={alto} rx={ancho * 0.16} fill="rgba(235,245,240,0.45)" stroke="rgba(150,170,160,0.7)" strokeWidth={3} />
    <rect x={-ancho / 2 + 5} y={-alto * 0.72} width={ancho - 10} height={alto * 0.72 - 5} rx={ancho * 0.12} fill={contenido} />
    {Array.from({ length: 14 }, (_, i) => (
      <circle key={i} cx={(random(`${semilla}x${i}`) - 0.5) * (ancho - 20)} cy={-8 - random(`${semilla}y${i}`) * (alto * 0.66)} r={2.5 + random(`${semilla}r${i}`) * 2.5} fill={grano} opacity={0.8} />
    ))}
    <rect x={-ancho / 2 - 4} y={-alto - 16} width={ancho + 8} height={20} rx={6} fill={tapa} />
    <rect x={-ancho * 0.3} y={-alto * 0.5} width={ancho * 0.6} height={alto * 0.2} rx={4} fill="#E7D3AC" opacity={0.95} />
    <rect x={-ancho * 0.38} y={-alto * 0.92} width={ancho * 0.08} height={alto * 0.7} rx={ancho * 0.04} fill="#FFFFFF" opacity={0.45} />
  </g>
);

const Maceta: React.FC<{ x: number; y: number; tam?: number }> = ({ x, y, tam = 120 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = -150 + i * 20 + Math.sin(f / 40 + i) * 2;
        return <path key={i} transform={`rotate(${a})`} d={`M 0 0 C ${tam * 0.2} ${-tam * 0.12} ${tam * 0.55} ${-tam * 0.1} ${tam * 0.75} 0 C ${tam * 0.55} ${tam * 0.1} ${tam * 0.2} ${tam * 0.1} 0 0 Z`} fill={i % 2 ? NUTRIR.oliva : NUTRIR.bosque} />;
      })}
      <path d={`M ${-tam * 0.32} ${-tam * 0.02} L ${tam * 0.32} ${-tam * 0.02} L ${tam * 0.24} ${tam * 0.5} L ${-tam * 0.24} ${tam * 0.5} Z`} fill={NUTRIR.ocre} stroke={NUTRIR.ocreOscuro} strokeWidth={3} />
      <rect x={-tam * 0.36} y={-tam * 0.06} width={tam * 0.72} height={tam * 0.1} rx={4} fill={NUTRIR.ocreOscuro} />
    </g>
  );
};

export const CocinaNutrir: React.FC<{ luz?: number; desenfoque?: number; mesada?: boolean }> = ({ luz = 1, desenfoque = 0, mesada = true }) => {
  const f = useCurrentFrame();
  const id = idSeguro(useId());
  const estante = (y: number) => (
    <g>
      <rect x={50} y={y} width={500} height={18} rx={4} fill="#C99A5E" />
      <rect x={50} y={y + 18} width={500} height={10} rx={3} fill="#9E7440" />
      {[110, 490].map((bx) => <path key={bx} d={`M ${bx} ${y + 28} L ${bx} ${y + 74} L ${bx + 34} ${y + 28} Z`} fill={NUTRIR.bosque} />)}
    </g>
  );
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, filter: desenfoque > 0.2 ? `blur(${desenfoque}px)` : undefined }}>
      <defs>
        <linearGradient id={`pared-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FCF8EE" />
          <stop offset="100%" stopColor="#F1E7CF" />
        </linearGradient>
        <linearGradient id={`cielo-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF6DE" />
          <stop offset="100%" stopColor="#F4D9A0" />
        </linearGradient>
        <radialGradient id={`luz-${id}`} cx="80%" cy="22%" r="70%">
          <stop offset="0%" stopColor="#FFE3A8" stopOpacity={0.55 * luz} />
          <stop offset="100%" stopColor="#FFE3A8" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#pared-${id})`} />
      {/* ventana con luz de tarde */}
      <g>
        <rect x={650} y={210} width={360} height={500} rx={14} fill={`url(#cielo-${id})`} />
        <circle cx={900} cy={330} r={70} fill="#FFF1C9" opacity={0.9} />
        <circle cx={900} cy={330} r={120} fill="#FFE6A6" opacity={0.35} />
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx={680 + i * 80} cy={700 - (i % 2) * 30} rx={70} ry={50} fill={i % 2 ? NUTRIR.oliva : NUTRIR.olivaClaro} opacity={0.75} transform={`rotate(${Math.sin(f / 50 + i) * 2} ${680 + i * 80} 700)`} />
        ))}
        <rect x={650} y={210} width={360} height={500} rx={14} fill="none" stroke={NUTRIR.bosque} strokeWidth={20} />
        <rect x={820} y={210} width={18} height={500} fill={NUTRIR.bosque} />
        <rect x={650} y={450} width={360} height={16} fill={NUTRIR.bosque} />
        <rect x={630} y={706} width={400} height={26} rx={6} fill="#C99A5E" />
      </g>
      {/* estantes con frascos de alacena */}
      {estante(430)}
      <Pote x={140} y={430} ancho={80} alto={120} contenido="#C7944A" grano="#9C6F31" semilla="p1" />
      <Pote x={240} y={430} ancho={70} alto={150} contenido="#6E8A44" grano="#3F5A24" semilla="p2" />
      <Pote x={340} y={430} ancho={90} alto={110} contenido="#EADBB8" grano="#CDB88C" semilla="p3" />
      <Maceta x={460} y={378} tam={110} />
      {estante(650)}
      <Pote x={130} y={650} ancho={90} alto={130} contenido="#8A5A3A" grano="#5E3A22" semilla="p4" tapa="#9C7A48" />
      <Pote x={240} y={650} ancho={80} alto={100} contenido="#F2E6C8" grano="#D9C79E" semilla="p5" />
      <Pote x={350} y={650} ancho={76} alto={140} contenido="#D9A452" grano="#A8772E" semilla="p6" />
      <Pote x={460} y={650} ancho={84} alto={116} contenido="#A9C27A" grano="#6E8A44" semilla="p7" />
      {/* azulejos */}
      <rect x={0} y={900} width={1080} height={MESADA_Y - 900} fill="#F6EEDB" />
      {Array.from({ length: 12 }, (_, i) => <line key={`v${i}`} x1={i * 96} x2={i * 96} y1={900} y2={MESADA_Y} stroke="rgba(47,71,34,0.08)" strokeWidth={3} />)}
      {Array.from({ length: 4 }, (_, i) => <line key={`h${i}`} x1={0} x2={1080} y1={900 + i * 96} y2={900 + i * 96} stroke="rgba(47,71,34,0.08)" strokeWidth={3} />)}
      <rect width={1080} height={1920} fill={`url(#luz-${id})`} />
      <polygon points={`650,240 1010,240 760,${MESADA_Y} 120,${MESADA_Y}`} fill="#FFE6A6" opacity={0.1 * luz} />
      {mesada ? (
        <g>
          <rect x={0} y={MESADA_Y} width={1080} height={40} fill="#C99A5E" />
          <rect x={0} y={MESADA_Y + 40} width={1080} height={10} fill="#9E7440" />
          <rect x={0} y={MESADA_Y + 50} width={1080} height={1920 - MESADA_Y - 50} fill={NUTRIR.bosque} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={30 + i * 350} y={MESADA_Y + 80} width={320} height={520} rx={10} fill="none" stroke={NUTRIR.bosqueOscuro} strokeWidth={6} />
              <rect x={170 + i * 350} y={MESADA_Y + 110} width={40} height={10} rx={5} fill={NUTRIR.ocre} />
            </g>
          ))}
          <rect x={0} y={MESADA_Y + 50} width={1080} height={26} fill="rgba(0,0,0,0.18)" />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- góndola de supermercado (fría, contraste con la cocina) ----------
const PASTELES: [string, string, string][] = [
  ["#F7E6EA", "#E2667F", "#D94F6B"],
  ["#FFF4D2", "#F0B429", "#E09B12"],
  ["#E3F0FA", "#5BA4D9", "#3A86C2"],
  ["#FBE7DA", "#F08A5D", "#DB6E3F"],
];
export const GondolaSuper: React.FC<{ atenuar?: number }> = ({ atenuar = 0 }) => {
  const f = useCurrentFrame();
  const id = idSeguro(useId());
  const estantes = [560, 940, 1320];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`frio-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EEF3F5" />
          <stop offset="100%" stopColor="#CBD6DC" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#frio-${id})`} />
      <rect x={120} y={150} width={840} height={26} rx={13} fill="#FFFFFF" opacity={0.85 + 0.15 * Math.sin(f / 3)} />
      <rect x={100} y={140} width={880} height={46} rx={23} fill="#FFFFFF" opacity={0.25} style={{ filter: "blur(10px)" }} />
      <rect x={40} y={200} width={1000} height={1250} rx={10} fill="#DDE5E9" stroke="#AEBBC2" strokeWidth={6} />
      {estantes.map((y, e) => (
        <g key={y}>
          {Array.from({ length: 6 }, (_, i) => {
            const [c, et, t] = PASTELES[(i + e) % PASTELES.length];
            return <BotellaBebida key={i} x={130 + i * 164} y={y} alto={290} cuerpo={c} etiqueta={et} tapa={t} lineas={i % 2 ? ["BEBIDA", "LÁCTEA"] : ["SABOR", "FRUTAL"]} />;
          })}
          <rect x={40} y={y} width={1000} height={22} fill="#A7B3BA" />
          <rect x={40} y={y + 22} width={1000} height={34} fill="#F3F6F8" stroke="#AEBBC2" strokeWidth={3} />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect x={95 + i * 164} y={y + 26} width={72} height={26} rx={4} fill="#FFD43B" />
              <text x={131 + i * 164} y={y + 46} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={18} fill="#2B2B2B">$ —</text>
            </g>
          ))}
        </g>
      ))}
      <rect x={0} y={1450} width={1080} height={470} fill="#B9C4CA" />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={i * 150} x2={i * 150 - 120} y1={1450} y2={1920} stroke="#A6B2B8" strokeWidth={3} />)}
      {atenuar > 0 ? <rect width={1080} height={1920} fill="#1A2228" opacity={0.55 * atenuar} /> : null}
    </svg>
  );
};

// ---------- lente circular (microscopio de la marca) ----------
// <g> centrado en (x, y): `children` en coordenadas con (0,0) en el centro, recortado al círculo.
export const LenteMicro: React.FC<{ x: number; y: number; r: number; o?: number; escala?: number; children?: React.ReactNode }> = ({ x, y, r, o = 1, escala = 1, children }) => {
  const id = idSeguro(useId());
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} opacity={o}>
      <defs>
        <clipPath id={`lente-${id}`}><circle r={r} /></clipPath>
        <radialGradient id={`fondo-lente-${id}`} cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#33502A" />
          <stop offset="100%" stopColor="#14200E" />
        </radialGradient>
        <radialGradient id={`vineta-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <circle r={r + 34} fill={NUTRIR.ocre} opacity={0.18} style={{ filter: "blur(16px)" }} />
      <g clipPath={`url(#lente-${id})`}>
        <circle r={r} fill={`url(#fondo-lente-${id})`} />
        {children}
        <circle r={r} fill={`url(#vineta-${id})`} />
      </g>
      <circle r={r + 8} fill="none" stroke={NUTRIR.ocreOscuro} strokeWidth={20} />
      <circle r={r + 8} fill="none" stroke={NUTRIR.ocre} strokeWidth={10} />
      <circle r={r + 14} fill="none" stroke={NUTRIR.ocreClaro} strokeWidth={2} opacity={0.7} />
      <path d={`M ${-r * 0.62} ${-r * 0.55} A ${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.1} ${-r * 0.82}`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.22} />
    </g>
  );
};

// ---------- matriz de kefiran (red gelatinosa) ----------
export const MatrizKefiran: React.FC<{ r: number; o?: number; brillo?: number }> = ({ r, o = 1, brillo = 0 }) => {
  const f = useCurrentFrame();
  const hebras = Array.from({ length: 16 }, (_, i) => {
    const y0 = -r + (i + 0.5) * ((2 * r) / 16);
    const amp = 26 + random(`kf${i}`) * 30;
    const fase = random(`kfp${i}`) * 6 + f / 40;
    const pts = Array.from({ length: 9 }, (_, j) => {
      const x = -r + j * (r / 4);
      const y = y0 + Math.sin(j * 1.1 + fase) * amp * 0.5;
      return `${j === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
    return pts;
  });
  return (
    <g opacity={o}>
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={(random(`kb${i}`) - 0.5) * r * 1.6} cy={(random(`kby${i}`) - 0.5) * r * 1.6} r={r * (0.22 + random(`kbr${i}`) * 0.2)} fill="#F6EED6" opacity={0.07 + 0.05 * brillo} />
      ))}
      {hebras.map((d, i) => <path key={i} d={d} stroke="#F6EED6" strokeWidth={i % 3 === 0 ? 5 : 3} fill="none" opacity={0.22 + 0.25 * brillo} strokeLinecap="round" />)}
    </g>
  );
};

// ---------- reloj de fermentación (24 h) ----------
export const Reloj24: React.FC<{ x: number; y: number; r?: number; avance: number; texto?: string; o?: number }> = ({ x, y, r = 110, avance, texto = "24 h", o = 1 }) => {
  const a = Math.max(0.0001, Math.min(0.9999, avance)) * Math.PI * 2;
  const fin: [number, number] = [Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82];
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <circle r={r} fill={NUTRIR.marfil} stroke={NUTRIR.ocre} strokeWidth={8} />
      <path d={`M 0 0 L 0 ${-r * 0.82} A ${r * 0.82} ${r * 0.82} 0 ${a > Math.PI ? 1 : 0} 1 ${fin[0]} ${fin[1]} Z`} fill={NUTRIR.ocre} opacity={0.35} />
      {Array.from({ length: 12 }, (_, i) => {
        const b = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(b) * r * 0.86} y1={-Math.cos(b) * r * 0.86} x2={Math.sin(b) * r * 0.96} y2={-Math.cos(b) * r * 0.96} stroke={NUTRIR.bosque} strokeWidth={4} />;
      })}
      <line x1={0} y1={0} x2={fin[0] * 0.9} y2={fin[1] * 0.9} stroke={NUTRIR.bosque} strokeWidth={7} strokeLinecap="round" />
      <circle r={9} fill={NUTRIR.bosque} />
      <text y={r * 0.52} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={r * 0.34} fill={NUTRIR.bosque}>{texto}</text>
    </g>
  );
};

// ---------- cereal (espiga y granos) ----------
export const Cereal: React.FC<{ x: number; y: number; tam?: number; o?: number }> = ({ x, y, tam = 200, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <path d={`M 0 ${tam * 0.5} C ${tam * 0.04} ${tam * 0.1} ${-tam * 0.02} ${-tam * 0.2} 0 ${-tam * 0.5}`} stroke="#C9A25E" strokeWidth={5} fill="none" />
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i}>
        {[-1, 1].map((s) => (
          <ellipse key={s} cx={s * tam * 0.07} cy={-tam * 0.42 + i * tam * 0.13} rx={tam * 0.05} ry={tam * 0.09} fill="#E2B672" stroke="#B98A44" strokeWidth={2} transform={`rotate(${s * 28} ${s * tam * 0.07} ${-tam * 0.42 + i * tam * 0.13})`} />
        ))}
      </g>
    ))}
    {[[-tam * 0.42, tam * 0.4], [-tam * 0.3, tam * 0.48], [tam * 0.32, tam * 0.44], [tam * 0.42, tam * 0.36]].map(([a, b], i) => (
      <ellipse key={i} cx={a} cy={b} rx={tam * 0.06} ry={tam * 0.035} fill="#E8C98E" stroke="#B98A44" strokeWidth={2} transform={`rotate(${i * 40} ${a} ${b})`} />
    ))}
  </g>
);

// ---------- ícono de «guardar» (marcador) ----------
export const IconoGuardar: React.FC<{ x: number; y: number; tam?: number; lleno?: number; o?: number }> = ({ x, y, tam = 120, lleno = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <path d={`M ${-tam * 0.32} ${-tam * 0.46} L ${tam * 0.32} ${-tam * 0.46} L ${tam * 0.32} ${tam * 0.46} L 0 ${tam * 0.22} L ${-tam * 0.32} ${tam * 0.46} Z`} fill={lleno > 0.5 ? NUTRIR.ocre : "none"} stroke={NUTRIR.bosque} strokeWidth={tam * 0.07} strokeLinejoin="round" />
  </g>
);
