// Efecto rebote, tolerancia y círculos viciosos: piezas para gotas descongestivas, aerosoles nasales, café, laxantes,
// pastillas para dormir… (todo lo que «funciona» y, si se usa seguido, deja el problema peor que antes).
// - CurvaRebote: gráfico del ancho del vaso (o del síntoma) en el tiempo, con cada dosis: baja, vuelve y se pasa de largo.
// - CicloVicioso: rueda de pasos con flechas que giran.
// - Cepo: trampa de metal que se cierra de golpe («la trampa oculta»).
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { CURVA, lerp, limitar } from "./animacion";

import { COLOR } from "../../marca/tema";
type P2 = [number, number];

export type CicloRebote = { baja: number; sube: number }; // cuánto baja con la dosis y hasta dónde rebota (0 = normal)
export const CICLOS_REBOTE: CicloRebote[] = [
  { baja: 0.85, sube: 0.48 },
  { baja: 0.64, sube: 0.72 },
  { baja: 0.44, sube: 0.95 },
  { baja: 0.26, sube: 1.18 },
];
// Valor de la curva en u (0..1): antes de la primera dosis está en `inicio` (irritado). Cada ciclo: dosis → baja rápido,
// se sostiene un rato, el efecto se va y sube por encima del nivel anterior (rebote). Las bajadas se achican (tolerancia).
export const valorRebote = (u: number, ciclos: CicloRebote[] = CICLOS_REBOTE, inicio = 0.32): number => {
  const n = ciclos.length;
  const P = 1 / n;
  const i = Math.min(n - 1, Math.max(0, Math.floor(u / P)));
  const s = (u - i * P) / P;
  const prev = i === 0 ? inicio : ciclos[i - 1].sube;
  const c = ciclos[i];
  const e = CURVA.suave;
  if (s < 0.06) return prev;
  if (s < 0.2) return lerp(prev, -c.baja, e((s - 0.06) / 0.14));
  if (s < 0.42) return -c.baja + 0.04 * Math.sin((s - 0.2) * 30);
  if (s < 0.8) return lerp(-c.baja, c.sube, e((s - 0.42) / 0.38));
  return c.sube;
};
export const momentoDosis = (i: number, n = CICLOS_REBOTE.length) => (i + 0.06) / n; // u en que cae la dosis i
const geo = (x: number, y: number, ancho: number, alto: number) => ({ x0: x + 70, x1: x + ancho - 20, base: y + alto * 0.56, k: alto * 0.36 });
// Punto de la curva en pantalla (para poner rótulos o el ojito que acompaña).
export const puntoRebote = (x: number, y: number, ancho: number, alto: number, u: number, ciclos: CicloRebote[] = CICLOS_REBOTE, inicio = 0.32): P2 => {
  const g = geo(x, y, ancho, alto);
  return [lerp(g.x0, g.x1, u), g.base - valorRebote(u, ciclos, inicio) * g.k];
};

export const CurvaRebote: React.FC<{
  x: number;
  y: number;
  ancho: number;
  alto: number;
  avance: number; // 0..1 hasta dónde se dibujó
  ciclos?: CicloRebote[];
  inicio?: number;
  titulo?: string;
  arriba?: string; // zona por encima de lo normal
  abajo?: string;
  normal?: string;
  dosis?: string; // rótulo de cada dosis (p. ej. «Día 1» → se numera solo)
  o?: number;
}> = ({ x, y, ancho, alto, avance, ciclos = CICLOS_REBOTE, inicio = 0.32, titulo = "Ancho de los vasos", arriba = "Más rojo", abajo = "Blanco", normal = "Normal", dosis = "Día", o = 1 }) => {
  const f = useCurrentFrame();
  const g = geo(x, y, ancho, alto);
  const n = 220;
  const pts = Array.from({ length: n + 1 }, (_, i) => (i / n) * limitar(avance)).map((u) => puntoRebote(x, y, ancho, alto, u, ciclos, inicio));
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const fin = pts[pts.length - 1];
  const vFin = valorRebote(limitar(avance), ciclos, inicio);
  const colorFin = vFin > 0.05 ? COLOR.coral : vFin < -0.05 ? COLOR.tintaClara : COLOR.ambar;
  return (
    <svg width={ancho} height={alto} viewBox={`${x} ${y} ${ancho} ${alto}`} style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: o }}>
      <defs>
        <linearGradient id="rebote-arriba" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,94,91,0.38)" />
          <stop offset="100%" stopColor="rgba(255,94,91,0.04)" />
        </linearGradient>
        <linearGradient id="rebote-abajo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(244,247,251,0.03)" />
          <stop offset="100%" stopColor="rgba(244,247,251,0.22)" />
        </linearGradient>
        <filter id="rebote-brillo" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect x={x} y={y} width={ancho} height={alto} rx={28} fill="rgba(24,38,18,0.88)" stroke="rgba(250,245,232,0.3)" strokeWidth={3} />
      <rect x={g.x0} y={y + 60} width={g.x1 - g.x0} height={g.base - y - 60} fill="url(#rebote-arriba)" />
      <rect x={g.x0} y={g.base} width={g.x1 - g.x0} height={y + alto - 54 - g.base} fill="url(#rebote-abajo)" />
      <text x={g.x0 + 12} y={y + 92} fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={30} fill="#FF8A88">
        {arriba} ↑
      </text>
      <text x={g.x0 + 12} y={y + alto - 70} fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={30} fill={COLOR.tintaClara}>
        {abajo} ↓
      </text>
      <text x={x + 40} y={g.base} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={26} fill={COLOR.tintaClaraSuave} transform={`rotate(-90 ${x + 40} ${g.base})`} textAnchor="middle">
        {titulo}
      </text>
      <line x1={g.x0} y1={g.base} x2={g.x1} y2={g.base} stroke="#FFC53D" strokeWidth={4} strokeDasharray="14 12" />
      <text x={g.x1 - 6} y={g.base - 12} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={26} fill="#FFC53D" textAnchor="end">
        {normal}
      </text>
      {/* dosis: gotita y día */}
      {ciclos.map((_, i) => {
        const u = momentoDosis(i, ciclos.length);
        const px = lerp(g.x0, g.x1, u);
        const visible = avance >= u - 0.01;
        return (
          <g key={i} opacity={visible ? 1 : 0.25}>
            <line x1={px} y1={y + 56} x2={px} y2={y + alto - 50} stroke="rgba(77,212,236,0.35)" strokeWidth={3} strokeDasharray="6 8" />
            <path d={`M ${px} ${y + 18} q 14 20 14 30 a 14 14 0 0 1 -28 0 q 0 -10 14 -30 Z`} fill="#4DD4EC" stroke="#E6FBFF" strokeWidth={2.5} />
            <text x={px} y={y + alto - 16} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={26} fill={COLOR.tintaClaraSuave} textAnchor="middle">
              {dosis} {i + 1}
            </text>
          </g>
        );
      })}
      {avance > 0 ? (
        <>
          <path d={d} stroke="#FF5E5B" strokeWidth={14} fill="none" opacity={0.45} filter="url(#rebote-brillo)" strokeLinejoin="round" />
          <path d={d} stroke="#FF7A78" strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={fin[0]} cy={fin[1]} r={16 + 3 * Math.sin(f / 4)} fill={colorFin} stroke={COLOR.pausa} strokeWidth={4} />
        </>
      ) : null}
    </svg>
  );
};

// Rueda de pasos (círculo vicioso). `avance` = cuántos pasos se ven (puede ser fraccionario); las flechas corren con `giro`.
export type PasoCiclo = { texto: string; color: string; icono?: React.ReactNode };
export const CicloVicioso: React.FC<{ x: number; y: number; radio?: number; pasos: PasoCiclo[]; avance: number; centro?: string; colorCentro?: string; tamano?: number; o?: number }> = ({ x, y, radio = 300, pasos, avance, centro, colorCentro = COLOR.coral, tamano = 34, o = 1 }) => {
  const f = useCurrentFrame();
  const n = pasos.length;
  const ang = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;
  const pos = (i: number): P2 => [x + Math.cos(ang(i)) * radio, y + Math.sin(ang(i)) * radio];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <marker id="ciclo-punta" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 Z" fill={COLOR.tintaClara} />
          </marker>
        </defs>
        {pasos.map((_, i) => {
          const u = limitar(avance - i - 0.4);
          if (u <= 0) return null;
          const a0 = ang(i) + 0.42;
          const a1 = ang(i) + 0.42 + ((Math.PI * 2) / n - 0.84) * u;
          const p0: P2 = [x + Math.cos(a0) * radio, y + Math.sin(a0) * radio];
          const p1: P2 = [x + Math.cos(a1) * radio, y + Math.sin(a1) * radio];
          return (
            <g key={i}>
              <path d={`M ${p0[0]} ${p0[1]} A ${radio} ${radio} 0 0 1 ${p1[0]} ${p1[1]}`} stroke="rgba(244,247,251,0.85)" strokeWidth={9} fill="none" strokeLinecap="round" markerEnd={u > 0.9 ? "url(#ciclo-punta)" : undefined} strokeDasharray="22 14" strokeDashoffset={-f * 1.6} />
            </g>
          );
        })}
      </svg>
      {centro ? (
        <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(0.7 + 0.3 * limitar(avance / n)), fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano * 1.1, color: colorCentro, textAlign: "center", lineHeight: 1.05, opacity: limitar(avance - n + 1), textShadow: "0 4px 18px rgba(0,0,0,0.6)", whiteSpace: "pre" }}>{centro}</div>
      ) : null}
      {pasos.map((p, i) => {
        const e = CURVA.rebote(limitar(avance - i));
        if (e <= 0) return null;
        const [px, py] = pos(i);
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, translate: "-50% -50%", scale: String(0.4 + 0.6 * e), opacity: limitar(e * 2), display: "flex", alignItems: "center", gap: 10, padding: `${tamano * 0.26}px ${tamano * 0.56}px`, borderRadius: 999, background: COLOR.panelFuerte, border: `5px solid ${p.color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, color: p.color, whiteSpace: "nowrap", boxShadow: `0 10px 26px rgba(0,0,0,0.5), 0 0 22px ${p.color}55` }}>
            {p.icono}
            {p.texto}
          </div>
        );
      })}
    </div>
  );
};

// Cepo (trampa de metal). `cierre` 0 abierto (mandíbulas acostadas) .. 1 cerrado (de pie, dientes trabados).
export const Cepo: React.FC<{ x: number; y: number; ancho?: number; cierre: number; o?: number; brillo?: number }> = ({ x, y, ancho = 520, cierre, o = 1, brillo = 0 }) => {
  const R = ancho * 0.36;
  const th = (Math.PI / 2) * limitar(cierre);
  // mandíbula: semicírculo en un plano que gira alrededor del eje horizontal (las bisagras)
  const proy = (r: number, phi: number, lado: 1 | -1): P2 => [r * Math.cos(phi), -r * Math.sin(phi) * Math.sin(th) * 0.95 + lado * r * Math.sin(phi) * Math.cos(th) * 0.32];
  const mandibula = (lado: 1 | -1) => {
    const ext = Array.from({ length: 41 }, (_, i) => proy(R, (i / 40) * Math.PI, lado));
    const int = Array.from({ length: 41 }, (_, i) => proy(R - 16, Math.PI - (i / 40) * Math.PI, lado));
    const dientes = Array.from({ length: 11 }, (_, i) => {
      const phi = ((i + 0.5) / 11) * Math.PI;
      const a = proy(R - 16, phi - 0.06, lado);
      const b = proy(R - 16, phi + 0.06, lado);
      const p = proy(R - 46, phi + (lado > 0 ? 0.02 : -0.02), lado);
      return `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${p[0].toFixed(1)} ${p[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)} Z`;
    });
    return (
      <g>
        <path d={`M ${ext.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")} L ${int.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ")} Z`} fill={lado > 0 ? "url(#cepo-metal)" : "#5E6A7A"} stroke="#2A323E" strokeWidth={4} />
        {dientes.map((dd, i) => (
          <path key={i} d={dd} fill={lado > 0 ? "#C9D3DE" : "#7A8798"} stroke="#2A323E" strokeWidth={3} />
        ))}
      </g>
    );
  };
  return (
    <svg width={ancho} height={ancho} viewBox={`${-ancho / 2} ${-ancho * 0.6} ${ancho} ${ancho}`} style={{ position: "absolute", left: x - ancho / 2, top: y - ancho * 0.6, overflow: "visible", opacity: o }}>
      <defs>
        <linearGradient id="cepo-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E3E9F0" />
          <stop offset="50%" stopColor="#9AA7B8" />
          <stop offset="100%" stopColor="#5E6A7A" />
        </linearGradient>
        <filter id="cepo-halo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      {brillo > 0 ? <ellipse cx={0} cy={-R * 0.4} rx={R * 1.3} ry={R} fill="#FF5E5B" opacity={0.35 * brillo} filter="url(#cepo-halo)" /> : null}
      <ellipse cx={0} cy={R * 0.42 + 20} rx={R * 1.35} ry={R * 0.28} fill="rgba(0,0,0,0.35)" />
      {mandibula(-1)}
      {/* base, resortes y plato */}
      <rect x={-R * 1.32} y={-14} width={R * 2.64} height={28} rx={14} fill="#4A5566" stroke="#2A323E" strokeWidth={4} />
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${s * R * 1.05} 0 ${Array.from({ length: 7 }, (_, i) => `L ${s * (R * 1.05 + 10 + i * 8)} ${i % 2 ? -18 : 18}`).join(" ")}`} stroke="#AFBBC8" strokeWidth={6} fill="none" />
      ))}
      <ellipse cx={0} cy={6} rx={R * 0.42} ry={R * 0.14} fill="#7A8798" stroke="#2A323E" strokeWidth={4} />
      <ellipse cx={0} cy={2} rx={R * 0.36} ry={R * 0.1} fill="#AFBBC8" />
      {mandibula(1)}
      {/* cadena */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={-R * 1.32 - 26 - i * 34} cy={10 + i * 6} rx={20} ry={11} fill="none" stroke="#7A8798" strokeWidth={7} />
      ))}
    </svg>
  );
};
