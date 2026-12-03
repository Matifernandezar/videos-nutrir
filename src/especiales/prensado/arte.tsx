// Arte de «Prensado vs. flor» (Plato Lógico): bloque prensado, trozos de planta (tallo, semilla, hoja),
// bandeja de secado con flores, molécula de THC que se oxida a CBN y la mesa de análisis.
// Todo reutilizable: nada de textos del guion adentro.
import React from "react";
import { random } from "remotion";
import { Cogollo, Gotas, SombraPiso, type Atomo, type Enlace } from "../kit";

export type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rango = (x: number, a: number, b: number) => lim((x - a) / (b - a));
const mezcla = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * lim(u))).join(",")})`;
};

// ---------- trozos sueltos de planta (para que caigan al molde o se vean dentro del bloque) ----------
export const Semilla: React.FC<{ tam?: number; rot?: number }> = ({ tam = 22, rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <ellipse rx={tam * 0.62} ry={tam * 0.45} fill="#5A4024" stroke="#2A1C0E" strokeWidth={tam * 0.08} />
    <path d={`M ${-tam * 0.5} 0 Q 0 ${-tam * 0.2} ${tam * 0.5} 0`} stroke="#9A7A50" strokeWidth={tam * 0.08} fill="none" />
    <ellipse cx={-tam * 0.2} cy={-tam * 0.18} rx={tam * 0.16} ry={tam * 0.08} fill="#FFFFFF" opacity={0.35} />
  </g>
);
export const TalloTrozo: React.FC<{ largo?: number; grosor?: number; rot?: number; seco?: number }> = ({ largo = 120, grosor = 14, rot = 0, seco = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-largo / 2} y={-grosor / 2} width={largo} height={grosor} rx={grosor / 2} fill={mezcla("#4E8A3A", "#9A7E4A", seco)} stroke={mezcla("#2C5A24", "#5A4628", seco)} strokeWidth={2.5} />
    <path d={`M ${-largo / 2 + 8} ${-grosor * 0.15} L ${largo / 2 - 8} ${-grosor * 0.15}`} stroke="#FFFFFF" strokeWidth={2} opacity={0.25} />
    {[-0.2, 0.25].map((u) => (
      <rect key={u} x={largo * u - 3} y={-grosor / 2 - 2} width={6} height={grosor + 4} rx={3} fill={mezcla("#3A6E2E", "#7A6238", seco)} />
    ))}
  </g>
);

// ---------- bloque prensado (ladrillo marrón, compacto y agrietado) ----------
// <g> con (0, 0) = centro del borde de abajo de la cara frontal. `grietas` 0..1 las revela; `moho` 0..1 manchas blancas
// que se esparcen; `humedad` 0..1 brillo y gotitas; `tono` 0..1: verde oliva → marrón oscuro.
export const BloquePrensadoG: React.FC<{ ancho?: number; alto?: number; prof?: number; grietas?: number; moho?: number; humedad?: number; tono?: number; t?: number; semilla?: string; id?: string }> = ({ ancho = 300, alto = 170, prof = 70, grietas = 1, moho = 0, humedad = 0, tono = 1, t = 0, semilla = "bp", id = "bp" }) => {
  const x0 = -ancho / 2;
  const y0 = -alto;
  const dx = prof * 0.9;
  const dy = -prof * 0.6;
  const frente = mezcla("#5E5A24", "#4A341C", tono);
  const tapa = mezcla("#76702E", "#5E4424", tono);
  const lado = mezcla("#46421A", "#352412", tono);
  const fibras = (n: number, zona: [number, number, number, number], sem: string, col: string[]) =>
    Array.from({ length: n }, (_, i) => {
      const fx = zona[0] + random(`${sem}x${i}`) * zona[2];
      const fy = zona[1] + random(`${sem}y${i}`) * zona[3];
      const L = 14 + random(`${sem}l${i}`) * 34;
      const a = (random(`${sem}a${i}`) - 0.5) * 0.5;
      return <line key={i} x1={fx} y1={fy} x2={fx + Math.cos(a) * L} y2={fy + Math.sin(a) * L} stroke={col[i % col.length]} strokeWidth={2 + random(`${sem}g${i}`) * 3} strokeLinecap="round" opacity={0.75} />;
    });
  const clip = `${id}-cf`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x={x0} y={y0} width={ancho} height={alto} />
        </clipPath>
        <linearGradient id={`${id}-fg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.1 + 0.2 * humedad} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.25} />
        </linearGradient>
      </defs>
      {/* tapa y lado */}
      <path d={`M ${x0} ${y0} L ${x0 + dx} ${y0 + dy} L ${x0 + ancho + dx} ${y0 + dy} L ${x0 + ancho} ${y0} Z`} fill={tapa} stroke="#1E140A" strokeWidth={3} strokeLinejoin="round" />
      <path d={`M ${x0 + ancho} ${y0} L ${x0 + ancho + dx} ${y0 + dy} L ${x0 + ancho + dx} ${dy} L ${x0 + ancho} 0 Z`} fill={lado} stroke="#1E140A" strokeWidth={3} strokeLinejoin="round" />
      {/* frente */}
      <rect x={x0} y={y0} width={ancho} height={alto} fill={frente} stroke="#1E140A" strokeWidth={3} />
      <g clipPath={`url(#${clip})`}>
        {/* capas comprimidas */}
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M ${x0} ${y0 + (alto * (i + 0.6)) / 6} q ${ancho * 0.25} ${(random(`${semilla}c${i}`) - 0.5) * 10} ${ancho * 0.5} 0 t ${ancho * 0.5} 0`} stroke="#1E140A" strokeWidth={2} fill="none" opacity={0.35} />
        ))}
        {fibras(46, [x0, y0, ancho, alto], `${semilla}f`, [mezcla("#8A8A3A", "#6E5430", tono), mezcla("#3E3A16", "#2E1E0E", tono), mezcla("#A8A050", "#8A6A3A", tono)])}
        {/* tallos aplastados */}
        {Array.from({ length: 5 }, (_, i) => {
          const tx = x0 + random(`${semilla}tx${i}`) * ancho;
          const ty = y0 + 14 + random(`${semilla}ty${i}`) * (alto - 28);
          return <line key={`t${i}`} x1={tx - 50} y1={ty} x2={tx + 50} y2={ty + (random(`${semilla}tr${i}`) - 0.5) * 20} stroke={mezcla("#B0A060", "#A88A52", tono)} strokeWidth={6} strokeLinecap="round" opacity={0.85} />;
        })}
        {/* semillas */}
        {Array.from({ length: 9 }, (_, i) => (
          <g key={`s${i}`} transform={`translate(${(x0 + 16 + random(`${semilla}sx${i}`) * (ancho - 32)).toFixed(1)} ${(y0 + 14 + random(`${semilla}sy${i}`) * (alto - 28)).toFixed(1)})`}>
            <Semilla tam={14 + random(`${semilla}ss${i}`) * 6} rot={random(`${semilla}sr${i}`) * 180} />
          </g>
        ))}
        <rect x={x0} y={y0} width={ancho} height={alto} fill={`url(#${id}-fg)`} />
        {/* grietas */}
        {grietas > 0
          ? [[0.2, 0], [0.62, 0], [0.86, 1]].map(([u, abajo], i) => {
              const gx = x0 + ancho * u;
              const pts: P2[] = Array.from({ length: 6 }, (_, k) => [gx + (random(`${semilla}gk${i}${k}`) - 0.5) * 26, abajo ? -k * (alto / 8) : y0 + k * (alto / 8)]);
              const n = Math.max(2, Math.ceil(pts.length * grietas));
              return <path key={`g${i}`} d={`M ${pts.slice(0, n).map((p) => p.join(" ")).join(" L ")}`} stroke="#120A04" strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />;
            })
          : null}
        {/* moho que se esparce */}
        {moho > 0
          ? Array.from({ length: 9 }, (_, i) => {
              const u = rango(moho, (i / 9) * 0.6, (i / 9) * 0.6 + 0.4);
              const mx = x0 + random(`${semilla}mx${i}`) * ancho;
              const my = y0 + random(`${semilla}my${i}`) * alto;
              const r = (12 + random(`${semilla}mr${i}`) * 22) * u;
              return (
                <g key={`m${i}`} opacity={0.9 * u}>
                  <circle cx={mx} cy={my} r={r * 1.4} fill="#DDE6C8" opacity={0.35} />
                  <circle cx={mx} cy={my} r={r} fill="#EEF3E2" opacity={0.75} />
                  {Array.from({ length: 6 }, (_, k) => (
                    <circle key={k} cx={mx + Math.cos(k + i) * r * 0.7} cy={my + Math.sin(k * 1.7 + i) * r * 0.6} r={r * 0.25} fill="#9DB08A" opacity={0.7} />
                  ))}
                </g>
              );
            })
          : null}
      </g>
      {/* fibras de la tapa */}
      {fibras(14, [x0 + 10, y0 + dy * 0.8, ancho, -dy * 0.6], `${semilla}tp`, [mezcla("#9A9440", "#7E6034", tono), mezcla("#4E4A1C", "#3A2814", tono)])}
      {humedad > 0 ? (
        <g transform={`translate(${x0} ${y0})`}>
          <Gotas ancho={ancho} alto={alto} avance={humedad} t={t} n={14} semilla={`${semilla}h`} color="#9ED8F0" />
        </g>
      ) : null}
    </g>
  );
};

// ---------- bandeja de secado con flores (malla en un marco de madera, vista en leve perspectiva) ----------
// <g> con (0, 0) = centro del borde de adelante de la bandeja. `flores` = cantidad; `t` hace que el aire las mueva apenas.
export const BandejaSecado: React.FC<{ ancho?: number; flores?: number; t?: number; tam?: number; semilla?: string }> = ({ ancho = 640, flores = 5, t = 0, tam = 40, semilla = "bs" }) => {
  const fondo = 70;
  const ret = 60;
  return (
    <g>
      <path d={`M ${-ancho / 2} 0 L ${ancho / 2} 0 L ${ancho / 2 - ret} ${-fondo} L ${-ancho / 2 + ret} ${-fondo} Z`} fill="rgba(240,232,210,0.35)" stroke="#8A6A42" strokeWidth={8} strokeLinejoin="round" />
      {Array.from({ length: 13 }, (_, i) => {
        const u = i / 12;
        return <line key={`v${i}`} x1={-ancho / 2 + ancho * u} y1={0} x2={-ancho / 2 + ret + (ancho - 2 * ret) * u} y2={-fondo} stroke="#CDBB92" strokeWidth={1.6} opacity={0.8} />;
      })}
      {Array.from({ length: 4 }, (_, i) => {
        const u = (i + 1) / 5;
        const w = ancho / 2 - ret * u;
        return <line key={`h${i}`} x1={-w} y1={-fondo * u} x2={w} y2={-fondo * u} stroke="#CDBB92" strokeWidth={1.6} opacity={0.8} />;
      })}
      {Array.from({ length: flores }, (_, i) => {
        const fx = -ancho / 2 + 70 + ((ancho - 140) * i) / Math.max(1, flores - 1) + (random(`${semilla}x${i}`) - 0.5) * 30;
        const fy = -fondo * (0.35 + 0.3 * random(`${semilla}y${i}`));
        const rot = -78 + 156 * random(`${semilla}r${i}`) + Math.sin(t / 30 + i) * 2;
        return (
          <g key={i} transform={`translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(0.9 ${0.62})`}>
            <Cogollo tam={tam * (0.85 + 0.3 * random(`${semilla}s${i}`))} madurez={1} t={t} semilla={i + 2} />
          </g>
        );
      })}
      <rect x={-ancho / 2 - 6} y={-6} width={ancho + 12} height={14} rx={6} fill="#A87A4A" stroke="#6A4A2A" strokeWidth={3} />
    </g>
  );
};

// ---------- estantería con bandejas de secado (cuarto limpio, aireado) ----------
export const EstanteSecado: React.FC<{ x: number; y: number; ancho?: number; pisos?: number; separacion?: number; t?: number; o?: number }> = ({ x, y, ancho = 680, pisos = 3, separacion = 190, t = 0, o = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
    <SombraPiso x={x} y={y + 10} ancho={ancho * 0.9} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={x + s * (ancho / 2 + 6) - 9} y={y - pisos * separacion - 40} width={18} height={pisos * separacion + 50} rx={6} fill="#B98A58" stroke="#6A4A2A" strokeWidth={3} />
          <rect x={x + s * (ancho / 2 - 54) - 7} y={y - pisos * separacion - 110} width={14} height={pisos * separacion + 120} rx={5} fill="#9A7044" stroke="#6A4A2A" strokeWidth={3} />
        </g>
      ))}
      {Array.from({ length: pisos }, (_, i) => (
        <g key={i} transform={`translate(${x} ${y - i * separacion - 20})`}>
          <BandejaSecado ancho={ancho} flores={5} t={t + i * 17} semilla={`es${i}`} />
        </g>
      ))}
    </svg>
  </div>
);

// ---------- molécula de THC (Δ9) y su paso a CBN ----------
// Esqueleto en el plano: anillo A (ciclohexeno) arriba a la izquierda, anillo B (pirano, con el oxígeno) en el medio
// y anillo C (fenol con OH y cadena pentilo) a la derecha. Al oxidarse, el anillo A pierde 4 hidrógenos (h6a, h7, h8, h10a)
// y se vuelve aromático: eso es el CBN. Usar con `MoleculaBolas` (kit) y `enlacesOxidacion(u)`.
export const THC_ATOMOS: Atomo[] = [
  { id: "c10a", el: "C", p: [0, -80] },
  { id: "c10b", el: "C", p: [69.3, -40] },
  { id: "c4a", el: "C", p: [69.3, 40] },
  { id: "o5", el: "O", p: [0, 80] },
  { id: "c6", el: "C", p: [-69.3, 40] },
  { id: "c6a", el: "C", p: [-69.3, -40] },
  { id: "c1", el: "C", p: [138.6, -80] },
  { id: "c2", el: "C", p: [207.8, -40] },
  { id: "c3", el: "C", p: [207.8, 40] },
  { id: "c4", el: "C", p: [138.6, 80] },
  { id: "c10", el: "C", p: [0, -160] },
  { id: "c9", el: "C", p: [-69.3, -200] },
  { id: "c8", el: "C", p: [-138.6, -160] },
  { id: "c7", el: "C", p: [-138.6, -80] },
  { id: "me9", el: "C", p: [-69.3, -280] },
  { id: "o1", el: "O", p: [138.6, -160] },
  { id: "ho", el: "H", p: [190, -196] },
  { id: "me6a", el: "C", p: [-149, 33] },
  { id: "me6b", el: "C", p: [-103, 112] },
  { id: "p1", el: "C", p: [277.1, 80] },
  { id: "p2", el: "C", p: [277.1, 160] },
  { id: "p3", el: "C", p: [346.4, 200] },
  { id: "p4", el: "C", p: [346.4, 280] },
  { id: "p5", el: "C", p: [415.7, 320] },
  { id: "h7", el: "H", p: [-192, -50] },
  { id: "h8", el: "H", p: [-192, -191] },
  { id: "h6a", el: "H", p: [-30, -22] },
  { id: "h10a", el: "H", p: [32, -112] },
];
export const H_QUE_SE_VAN = ["h6a", "h7", "h8", "h10a"];
export const ANILLO_A = ["c6a", "c7", "c8", "c9", "c10", "c10a"];
export const THC_ENLACES: Enlace[] = [
  ["c10a", "c10b"], ["c10b", "c4a", 2], ["c4a", "o5"], ["o5", "c6"], ["c6", "c6a"], ["c6a", "c10a"],
  ["c10b", "c1"], ["c1", "c2", 2], ["c2", "c3"], ["c3", "c4", 2], ["c4", "c4a"],
  // anillo A: versión THC (un doble enlace c9=c10) y versión CBN (aromático), se cruzan con `enlacesOxidacion`
  ["c10a", "c10"], ["c9", "c10", 2], ["c8", "c9"], ["c6a", "c7"],
  ["c10", "c10a", 2], ["c10", "c9"], ["c9", "c8", 2], ["c7", "c6a", 2],
  ["c8", "c7"],
  ["c9", "me9"], ["c1", "o1"], ["o1", "ho"], ["c6", "me6a"], ["c6", "me6b"],
  ["c3", "p1"], ["p1", "p2"], ["p2", "p3"], ["p3", "p4"], ["p4", "p5"],
  ["c7", "h7"], ["c8", "h8"], ["c6a", "h6a"], ["c10a", "h10a"],
];
// u 0..1: 0 = THC, 1 = CBN (se cruzan los enlaces del anillo A).
export const enlacesOxidacion = (u: number): Record<string, number> => {
  const v = lim(u);
  return { "c10a-c10": 1 - v, "c9-c10": 1 - v, "c8-c9": 1 - v, "c6a-c7": 1 - v, "c10-c10a": v, "c10-c9": v, "c9-c8": v, "c7-c6a": v };
};
export const CENTRO_THC: P2 = [112, 20];
