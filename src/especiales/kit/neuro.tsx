// Kit de neurociencia: receptores en la membrana (acoplado a proteína G con 7 hélices, o canal iónico),
// el «gerente» (personaje chico que representa un control que se duerme), cables de colores entre zonas del cerebro,
// nodos que brillan, la máscara de carnaval (una molécula que se hace pasar por otra) y moléculas reales
// para `MoleculaBolas`: psilocibina (con su fosfato = «abrigo»), psilocina, serotonina y muscimol.
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import type { Atomo, Enlace } from "./ciencia";

type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---------- moléculas (unidades: enlace ≈ 60) ----------
// Indol compartido (benceno a la izquierda, pirrol a la derecha) + cadena etilamina en C3.
const INDOL: Atomo[] = [
  { id: "c3a", el: "C", p: [0, -30] },
  { id: "c7a", el: "C", p: [0, 30] },
  { id: "c7", el: "C", p: [-52, 60] },
  { id: "c6", el: "C", p: [-104, 30] },
  { id: "c5", el: "C", p: [-104, -30] },
  { id: "c4", el: "C", p: [-52, -60] },
  { id: "c3", el: "C", p: [57, -48] },
  { id: "c2", el: "C", p: [92, 0] },
  { id: "n1", el: "N", p: [57, 48] },
  { id: "hn1", el: "H", p: [72, 92] },
  { id: "cb", el: "C", p: [78, -104] },
  { id: "ca", el: "C", p: [138, -112] },
  { id: "nam", el: "N", p: [160, -168] },
];
const ENLACES_INDOL: Enlace[] = [
  ["c3a", "c7a"], ["c7a", "c7", 2], ["c7", "c6"], ["c6", "c5", 2], ["c5", "c4"], ["c4", "c3a", 2],
  ["c3a", "c3"], ["c3", "c2", 2], ["c2", "n1"], ["n1", "c7a"], ["n1", "hn1"], ["c3", "cb"], ["cb", "ca"], ["ca", "nam"],
];
// Psilocibina = 4-fosforiloxi-DMT. El fosfato (`FOSFATO_IDS`) es el «abrigo» que se saca: queda la psilocina
// (encender `hO4` con `opacidad`). Moverlo con `mover` para sacarlo de a poco.
export const PSILOCIBINA_ATOMOS: Atomo[] = [
  ...INDOL,
  { id: "me1", el: "C", p: [222, -172] },
  { id: "me2", el: "C", p: [134, -222] },
  { id: "o4", el: "O", p: [-52, -120] },
  { id: "hO4", el: "H", p: [-96, -150] },
  { id: "p", el: "P", p: [-52, -188] },
  { id: "op1", el: "O", p: [-52, -252] },
  { id: "op2", el: "O", p: [-118, -194] },
  { id: "op3", el: "O", p: [14, -200] },
  { id: "hp", el: "H", p: [-150, -222] },
];
export const PSILOCIBINA_ENLACES: Enlace[] = [...ENLACES_INDOL, ["nam", "me1"], ["nam", "me2"], ["c4", "o4"], ["o4", "hO4"], ["o4", "p"], ["p", "op1", 2], ["p", "op2"], ["p", "op3"], ["op2", "hp"]];
export const FOSFATO_IDS = ["p", "op1", "op2", "op3", "hp"];
// Serotonina = 5-hidroxitriptamina (OH en C5 y NH2 al final de la cadena).
export const SEROTONINA_ATOMOS: Atomo[] = [
  ...INDOL,
  { id: "o5", el: "O", p: [-156, -60] },
  { id: "ho5", el: "H", p: [-198, -92] },
  { id: "hn2a", el: "H", p: [204, -146] },
  { id: "hn2b", el: "H", p: [150, -216] },
];
export const SEROTONINA_ENLACES: Enlace[] = [...ENLACES_INDOL, ["c5", "o5"], ["o5", "ho5"], ["nam", "hn2a"], ["nam", "hn2b"]];
// Muscimol = 5-(aminometil)-isoxazol-3-ol.
export const MUSCIMOL_ATOMOS: Atomo[] = [
  { id: "o1", el: "O", p: [-48, -16] },
  { id: "n2", el: "N", p: [-30, 41] },
  { id: "c3", el: "C", p: [30, 41] },
  { id: "c4", el: "C", p: [48, -16] },
  { id: "c5", el: "C", p: [0, -51] },
  { id: "o3", el: "O", p: [66, 90] },
  { id: "ho3", el: "H", p: [116, 98] },
  { id: "cm", el: "C", p: [0, -111] },
  { id: "nm", el: "N", p: [52, -142] },
  { id: "hm1", el: "H", p: [98, -120] },
  { id: "hm2", el: "H", p: [58, -192] },
];
export const MUSCIMOL_ENLACES: Enlace[] = [["o1", "n2"], ["n2", "c3", 2], ["c3", "c4"], ["c4", "c5", 2], ["c5", "o1"], ["c3", "o3"], ["o3", "ho3"], ["c5", "cm"], ["cm", "nm"], ["nm", "hm1"], ["nm", "hm2"]];

// ---------- receptor en la membrana ----------
// (x, y) = centro de la membrana donde está el receptor; `ancho` = largo del tramo de membrana (px).
// tipo "gpcr": 7 hélices con un bolsillo arriba (5-HT2A, etc.); `ocupado` ilumina el bolsillo, `activo` abre la hélice 6
// y enciende la proteína G de abajo. tipo "canal": 5 subunidades con poro central; `activo` lo abre y pasan iones.
export const ReceptorMembrana: React.FC<{ x: number; y: number; ancho?: number; tipo?: "gpcr" | "canal"; color?: string; ocupado?: number; activo?: number; etiqueta?: string; o?: number; id?: string; colorIon?: string }> = ({
  x, y, ancho = 900, tipo = "gpcr", color = "#9B8AFB", ocupado = 0, activo = 0, etiqueta, o = 1, id = "rm", colorIon = "#7CE38B",
}) => {
  const f = useCurrentFrame();
  const n = Math.round(ancho / 34);
  const cabezas = Array.from({ length: n }, (_, i) => x - ancho / 2 + 17 + i * 34).filter((cx) => Math.abs(cx - x) > 190);
  const helices = tipo === "gpcr" ? 7 : 5;
  const anchoH = tipo === "gpcr" ? 40 : 58;
  const sep = tipo === "gpcr" ? 46 : 62;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o, pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`${id}-h`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.45} />
          <stop offset="35%" stopColor={color} />
          <stop offset="100%" stopColor="#1A1440" stopOpacity={0.85} />
        </linearGradient>
        <filter id={`${id}-halo`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      {/* bicapa: colas y cabezas */}
      <rect x={x - ancho / 2} y={y - 44} width={ancho} height={88} fill="rgba(255,214,120,0.10)" />
      {cabezas.map((cx, i) => (
        <g key={i}>
          <path d={`M ${cx - 5} ${y - 40} q 4 20 0 36 M ${cx + 5} ${y - 40} q -4 20 0 36 M ${cx - 5} ${y + 40} q 4 -20 0 -36 M ${cx + 5} ${y + 40} q -4 -20 0 -36`} stroke="#E8C77A" strokeWidth={3} fill="none" opacity={0.6} />
          <circle cx={cx} cy={y - 50} r={14} fill="#FFC53D" stroke="#B98A00" strokeWidth={2} />
          <circle cx={cx} cy={y + 50} r={14} fill="#FFC53D" stroke="#B98A00" strokeWidth={2} />
        </g>
      ))}
      {/* proteína G / interior de la célula */}
      {tipo === "gpcr" ? (
        <g>
          <ellipse cx={x + 40} cy={y + 150} rx={90} ry={44} fill={color} opacity={0.25 + 0.5 * activo} />
          {activo > 0.05 ? <ellipse cx={x + 40} cy={y + 150} rx={120} ry={62} fill={color} opacity={0.5 * activo} filter={`url(#${id}-halo)`} /> : null}
          <text x={x + 40} y={y + 160} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={28} fill="#F4F7FB" opacity={0.5 + 0.5 * activo}>proteína G</text>
        </g>
      ) : null}
      {/* hélices / subunidades */}
      {Array.from({ length: helices }, (_, i) => {
        const cx = x + (i - (helices - 1) / 2) * sep;
        const abre = tipo === "gpcr" ? (i === 5 ? 18 * activo : 0) : (i - (helices - 1) / 2) * 10 * activo;
        const inc = tipo === "gpcr" ? (i % 2 ? -6 : 6) + (i === 5 ? 10 * activo : 0) : 0;
        return (
          <g key={i} transform={`translate(${cx + abre} ${y}) rotate(${inc})`}>
            <rect x={-anchoH / 2} y={-96} width={anchoH} height={192} rx={anchoH / 2} fill={`url(#${id}-h)`} stroke="#1A1440" strokeWidth={3} />
            {tipo === "gpcr" ? Array.from({ length: 6 }, (_, j) => <path key={j} d={`M ${-anchoH / 2 + 4} ${-80 + j * 30} Q 0 ${-66 + j * 30} ${anchoH / 2 - 4} ${-80 + j * 30}`} stroke="rgba(255,255,255,0.35)" strokeWidth={3} fill="none" />) : null}
          </g>
        );
      })}
      {/* bolsillo / poro */}
      {tipo === "gpcr" ? (
        <g>
          {ocupado > 0.02 ? <ellipse cx={x} cy={y - 100} rx={110} ry={50} fill="#FFE08A" opacity={0.7 * ocupado} filter={`url(#${id}-halo)`} /> : null}
          <path d={`M ${x - 92} ${y - 96} Q ${x - 70} ${y - 30} ${x} ${y - 34} Q ${x + 70} ${y - 30} ${x + 92} ${y - 96}`} fill="rgba(10,10,30,0.55)" stroke={ocupado > 0.5 ? "#FFE08A" : "#F4F7FB"} strokeWidth={4} strokeDasharray={ocupado > 0.5 ? undefined : "10 8"} />
        </g>
      ) : (
        <g>
          <rect x={x - 8 - 22 * activo} y={y - 100} width={16 + 44 * activo} height={200} rx={8} fill="rgba(5,10,25,0.8)" />
          {activo > 0.2
            ? Array.from({ length: 5 }, (_, i) => {
                const u = ((f * 0.03 + i / 5) % 1 + 1) % 1;
                return (
                  <g key={i} opacity={lim((activo - 0.2) * 2) * (u < 0.1 ? u * 10 : u > 0.85 ? (1 - u) / 0.15 : 1)}>
                    <circle cx={x + Math.sin(i * 2.1) * 8} cy={y - 170 + u * 340} r={13} fill={colorIon} stroke="#1E6B2A" strokeWidth={2} />
                    <text x={x + Math.sin(i * 2.1) * 8} y={y - 165 + u * 340} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={13} fill="#0A2A10">Cl⁻</text>
                  </g>
                );
              })
            : null}
        </g>
      )}
      {etiqueta ? (
        <text x={x} y={y + (tipo === "gpcr" ? 240 : 150)} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={44} fill={color} stroke="#0A1220" strokeWidth={8} paintOrder="stroke">
          {etiqueta}
        </text>
      ) : null}
    </svg>
  );
};

// ---------- el gerente: personaje chico (traje, corbata, anteojos y planilla) ----------
// (x, y) = pies; `alto` px. `duerme` 0..1 cierra los ojos, inclina la cabeza y suelta «Zzz»; `silba` 0..1 levanta la planilla.
export const Gerente: React.FC<{ x: number; y: number; alto?: number; duerme?: number; manda?: number; o?: number; traje?: string }> = ({ x, y, alto = 240, duerme = 0, manda = 0, o = 1, traje = "#2E3D66" }) => {
  const f = useCurrentFrame();
  const k = alto / 240;
  const cab = -14 * duerme + Math.sin(f / 12) * 2 * (1 - duerme);
  const ojo = 1 - duerme;
  const brazo = -40 * manda * (1 - duerme) + Math.sin(f / 5) * 6 * manda * (1 - duerme);
  return (
    <svg viewBox="-80 -250 160 260" width={160 * k} height={260 * k} style={{ position: "absolute", left: x - 80 * k, top: y - 250 * k, overflow: "visible", opacity: o }}>
      <ellipse cx={0} cy={4} rx={50} ry={8} fill="rgba(0,0,0,0.3)" />
      {/* piernas y zapatos */}
      <rect x={-22} y={-70} width={18} height={70} rx={6} fill="#1E2844" />
      <rect x={4} y={-70} width={18} height={70} rx={6} fill="#1E2844" />
      <ellipse cx={-16} cy={-2} rx={16} ry={7} fill="#111" />
      <ellipse cx={16} cy={-2} rx={16} ry={7} fill="#111" />
      {/* torso con saco */}
      <path d="M -40 -150 Q -42 -168 -20 -172 L 20 -172 Q 42 -168 40 -150 L 36 -66 Q 0 -58 -36 -66 Z" fill={traje} />
      <path d="M -12 -172 L 0 -140 L 12 -172 Z" fill="#FFFFFF" />
      <path d="M -4 -160 L 4 -160 L 8 -110 L 0 -98 L -8 -110 Z" fill="#E8322B" />
      <path d="M -20 -172 L -4 -120 L -26 -150 Z M 20 -172 L 4 -120 L 26 -150 Z" fill="#22305A" />
      {/* brazo izquierdo con la planilla */}
      <g transform={`rotate(${brazo} 36 -160)`}>
        <path d="M 34 -162 L 50 -110" stroke={traje} strokeWidth={16} strokeLinecap="round" />
        <circle cx={52} cy={-104} r={8} fill="#E8B48E" />
        <rect x={44} y={-142} width={36} height={48} rx={4} fill="#C98F5A" transform="rotate(12 62 -118)" />
        <rect x={49} y={-134} width={26} height={34} rx={2} fill="#FFFFFF" transform="rotate(12 62 -118)" />
        <path d="M 52 -126 L 70 -122 M 51 -118 L 69 -114 M 50 -110 L 64 -107" stroke="#6A7A99" strokeWidth={2.5} transform="rotate(12 62 -118)" />
      </g>
      <path d="M -36 -162 L -44 -108" stroke={traje} strokeWidth={16} strokeLinecap="round" />
      <circle cx={-45} cy={-102} r={8} fill="#E8B48E" />
      {/* cabeza */}
      <g transform={`rotate(${cab} 0 -176)`}>
        <rect x={-9} y={-186} width={18} height={16} fill="#D9A07A" />
        <ellipse cx={0} cy={-212} rx={34} ry={38} fill="#E8B48E" />
        <path d="M -34 -216 Q -36 -236 -26 -240 L -22 -222 Z M 34 -216 Q 36 -236 26 -240 L 22 -222 Z" fill="#7A7F8C" />
        <ellipse cx={-12} cy={-246} rx={10} ry={4} fill="#FFFFFF" opacity={0.35} />
        {/* anteojos y ojos */}
        <circle cx={-13} cy={-214} r={11} fill="rgba(255,255,255,0.25)" stroke="#1A1A22" strokeWidth={3} />
        <circle cx={13} cy={-214} r={11} fill="rgba(255,255,255,0.25)" stroke="#1A1A22" strokeWidth={3} />
        <line x1={-2} y1={-214} x2={2} y2={-214} stroke="#1A1A22" strokeWidth={3} />
        {ojo > 0.15 ? (
          <>
            <ellipse cx={-13} cy={-214} rx={3.5} ry={4.5 * ojo} fill="#1A1A22" />
            <ellipse cx={13} cy={-214} rx={3.5} ry={4.5 * ojo} fill="#1A1A22" />
          </>
        ) : (
          <path d="M -19 -212 Q -13 -208 -7 -212 M 7 -212 Q 13 -208 19 -212" stroke="#1A1A22" strokeWidth={3} fill="none" strokeLinecap="round" />
        )}
        <path d={`M -22 -228 L -5 ${-226 + 3 * duerme} M 22 -228 L 5 ${-226 + 3 * duerme}`} stroke="#4A4F5C" strokeWidth={4} strokeLinecap="round" />
        {/* bigote y boca */}
        <path d="M -16 -194 Q -8 -202 0 -196 Q 8 -202 16 -194 Q 8 -190 0 -192 Q -8 -190 -16 -194 Z" fill="#5A5F6C" />
        {duerme > 0.5 ? <ellipse cx={2} cy={-185} rx={5} ry={4} fill="#8E3B2E" /> : <path d={`M -8 -185 Q 0 ${-185 + 4 * (manda - 0.5)} 8 -185`} stroke="#5A2A20" strokeWidth={3} fill="none" strokeLinecap="round" />}
      </g>
      {/* Zzz */}
      {duerme > 0.4
        ? [0, 1, 2].map((i) => {
            const u = ((f / 40 + i / 3) % 1 + 1) % 1;
            return (
              <text key={i} x={30 + u * 50} y={-250 - u * 70} fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={22 + 14 * u} fill="#BFD7FF" opacity={(duerme - 0.4) * 1.6 * (1 - u)}>
                Z
              </text>
            );
          })
        : null}
    </svg>
  );
};

// ---------- cables de colores entre puntos (zonas que se conectan) ----------
// `puntos` en pantalla; `pares` = índices a conectar, en orden de aparición; `avance` 0..1 los va tendiendo;
// cada cable lleva pulsos que corren. `curva` levanta el arco (px).
const PALETA_CABLES = ["#FF5E5B", "#FFC53D", "#B6F23E", "#4DD4EC", "#9B8AFB", "#FF7AD9", "#2FBF9B", "#FF9F43"];
export const CablesCerebro: React.FC<{ puntos: P2[]; pares: [number, number][]; avance: number; curva?: number; grosor?: number; colores?: string[]; o?: number }> = ({ puntos, pares, avance, curva = 120, grosor = 9, colores = PALETA_CABLES, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o, pointerEvents: "none" }}>
      {pares.map(([a, b], i) => {
        const u = lim(avance * pares.length - i);
        if (u <= 0) return null;
        const pa = puntos[a];
        const pb = puntos[b];
        const mx = (pa[0] + pb[0]) / 2;
        const my = (pa[1] + pb[1]) / 2 - curva * (i % 2 ? 1 : -0.6);
        const d = `M ${pa[0]} ${pa[1]} Q ${mx} ${my} ${pb[0]} ${pb[1]}`;
        const c = colores[i % colores.length];
        const L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * 1.25;
        const fase = ((f * 0.025 + i * 0.37) % 1 + 1) % 1;
        const q = (t: number): P2 => [(1 - t) * (1 - t) * pa[0] + 2 * (1 - t) * t * mx + t * t * pb[0], (1 - t) * (1 - t) * pa[1] + 2 * (1 - t) * t * my + t * t * pb[1]];
        const pp = q(fase);
        return (
          <g key={i}>
            <path d={d} stroke={c} strokeWidth={grosor + 10} opacity={0.22} fill="none" strokeLinecap="round" strokeDasharray={`${L * u} ${L}`} />
            <path d={d} stroke={c} strokeWidth={grosor} fill="none" strokeLinecap="round" strokeDasharray={`${L * u} ${L}`} />
            {u >= 1 ? <circle cx={pp[0]} cy={pp[1]} r={grosor * 1.3} fill="#FFFFFF" opacity={0.9} /> : null}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- nodo que brilla (centro de una red) ----------
export const NodoRed: React.FC<{ x: number; y: number; r?: number; luz: number; color?: string }> = ({ x, y, r = 34, luz, color = "#FFC53D" }) => {
  const f = useCurrentFrame();
  const late = 1 + 0.08 * Math.sin(f / 6) * luz;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", scale: String(late), background: `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${color} 45%, rgba(0,0,0,0.6) 100%)`, opacity: 0.25 + 0.75 * luz, boxShadow: `0 0 ${50 * luz}px ${18 * luz}px ${color}88`, border: "4px solid rgba(10,18,32,0.8)" }} />
  );
};

// ---------- máscara de carnaval (antifaz con varilla) ----------
// (x, y) = centro del antifaz; `ancho` px; `texto` debajo opcional.
export const Mascara: React.FC<{ x: number; y: number; ancho?: number; rot?: number; color?: string; texto?: string; o?: number }> = ({ x, y, ancho = 260, rot = 0, color = "#9B8AFB", texto, o = 1 }) => {
  const k = ancho / 260;
  return (
    <svg viewBox="-130 -80 260 200" width={260 * k} height={200 * k} style={{ position: "absolute", left: x - 130 * k, top: y - 80 * k, overflow: "visible", rotate: `${rot}deg`, opacity: o }}>
      <path d="M 110 30 L 150 160" stroke="#C9A227" strokeWidth={9} strokeLinecap="round" />
      <path d="M -122 -18 Q -120 -60 -70 -58 Q -30 -56 0 -34 Q 30 -56 70 -58 Q 120 -60 122 -18 Q 118 30 74 38 Q 30 42 0 14 Q -30 42 -74 38 Q -118 30 -122 -18 Z" fill={color} stroke="#2A1A5C" strokeWidth={4} />
      <path d="M -112 -22 Q -110 -52 -70 -50 Q -34 -48 -6 -28" stroke="#FFE08A" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M 112 -22 Q 110 -52 70 -50 Q 34 -48 6 -28" stroke="#FFE08A" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-58} cy={-12} rx={30} ry={18} fill="#0A1220" />
      <ellipse cx={58} cy={-12} rx={30} ry={18} fill="#0A1220" />
      <path d="M -118 -40 Q -150 -90 -100 -110 Q -120 -70 -96 -52 Z" fill="#FF7AD9" stroke="#2A1A5C" strokeWidth={3} />
      {[-90, -30, 30, 90].map((cx, i) => <circle key={i} cx={cx} cy={24 - Math.abs(cx) * 0.1} r={5} fill="#FFE08A" />)}
      {texto ? (
        <text x={0} y={82} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={34} fill="#FFFFFF" stroke="#2A1A5C" strokeWidth={7} paintOrder="stroke">
          {texto}
        </text>
      ) : null}
    </svg>
  );
};

// ---------- cafeína, adenosina y etanol (para `MoleculaBolas`) ----------
// Cafeína (1,3,7-trimetilxantina) y adenosina comparten el núcleo de purina (mismas coordenadas): por eso la cafeína
// «encaja» en el receptor de adenosina y lo tapa sin activarlo. Sin hidrógenos (esqueleto + heteroátomos), salvo el etanol.
// Núcleo de purina común (hexágono a la izquierda, pentágono a la derecha).
const PURINA: Record<string, P2> = {
  n1: [-104, -30], c2: [-104, 30], n3: [-52, 60], c4: [0, 30], c5: [0, -30], c6: [-52, -60], n7: [57, -48.5], c8: [92, 0], n9: [57, 48.5],
};
export const CAFEINA_ATOMOS: Atomo[] = [
  { id: "n1", el: "N", p: PURINA.n1 }, { id: "c2", el: "C", p: PURINA.c2 }, { id: "n3", el: "N", p: PURINA.n3 }, { id: "c4", el: "C", p: PURINA.c4 },
  { id: "c5", el: "C", p: PURINA.c5 }, { id: "c6", el: "C", p: PURINA.c6 }, { id: "n7", el: "N", p: PURINA.n7 }, { id: "c8", el: "C", p: PURINA.c8 }, { id: "n9", el: "N", p: PURINA.n9 },
  { id: "o2", el: "O", p: [-156, 60] }, { id: "o6", el: "O", p: [-52, -120] },
  { id: "me1", el: "C", p: [-156, -60] }, { id: "me3", el: "C", p: [-52, 120] }, { id: "me7", el: "C", p: [76, -105.5] },
];
export const CAFEINA_ENLACES: Enlace[] = [
  ["n1", "c2"], ["c2", "n3"], ["n3", "c4"], ["c4", "c5", 2], ["c5", "c6"], ["c6", "n1"], ["c5", "n7"], ["n7", "c8"], ["c8", "n9", 2], ["n9", "c4"],
  ["c2", "o2", 2], ["c6", "o6", 2], ["n1", "me1"], ["n3", "me3"], ["n7", "me7"],
];
// Adenosina = adenina (purina con NH2) + ribosa. Centrada (corrida −30, −70 respecto de la purina de la cafeína).
const AD = (p: P2): P2 => [p[0] - 30, p[1] - 70];
export const ADENOSINA_ATOMOS: Atomo[] = [
  ...(["n1", "c2", "n3", "c4", "c5", "c6", "n7", "c8", "n9"] as const).map((id) => ({ id, el: (id[0] === "n" ? "N" : "C") as "N" | "C", p: AD(PURINA[id]) })),
  { id: "n6", el: "N", p: AD([-52, -120]) },
  { id: "c1r", el: "C", p: AD([75.7, 105.5]) }, { id: "c2r", el: "C", p: AD([135.2, 98.1]) }, { id: "c3r", el: "C", p: AD([160.6, 152.4]) },
  { id: "c4r", el: "C", p: AD([116.8, 193.4]) }, { id: "o4r", el: "O", p: AD([64.3, 164.4]) },
  { id: "o2r", el: "O", p: AD([163.2, 47.3]) }, { id: "o3r", el: "O", p: AD([217.6, 163.4]) }, { id: "c5r", el: "C", p: AD([123.9, 251]) }, { id: "o5r", el: "O", p: AD([178, 281]) },
];
export const ADENOSINA_ENLACES: Enlace[] = [
  ["n1", "c2"], ["c2", "n3", 2], ["n3", "c4"], ["c4", "c5", 2], ["c5", "c6"], ["c6", "n1", 2], ["c5", "n7"], ["n7", "c8", 2], ["c8", "n9"], ["n9", "c4"],
  ["c6", "n6"], ["n9", "c1r"], ["c1r", "c2r"], ["c2r", "c3r"], ["c3r", "c4r"], ["c4r", "o4r"], ["o4r", "c1r"], ["c2r", "o2r"], ["c3r", "o3r"], ["c4r", "c5r"], ["c5r", "o5r"],
];
export const ATOMOS_RIBOSA = ["c1r", "c2r", "c3r", "c4r", "o4r", "o2r", "o3r", "c5r", "o5r"];
// Etanol (CH3–CH2–OH) con sus hidrógenos.
export const ETANOL_ATOMOS: Atomo[] = [
  { id: "c1", el: "C", p: [-55, 15] }, { id: "c2", el: "C", p: [0, -15] }, { id: "o", el: "O", p: [55, 15] }, { id: "ho", el: "H", p: [98, -12] },
  { id: "h1a", el: "H", p: [-100, -10] }, { id: "h1b", el: "H", p: [-82, 58] }, { id: "h1c", el: "H", p: [-30, 60] }, { id: "h2a", el: "H", p: [-24, -60] }, { id: "h2b", el: "H", p: [26, -60] },
];
export const ETANOL_ENLACES: Enlace[] = [["c1", "c2"], ["c2", "o"], ["o", "ho"], ["c1", "h1a"], ["c1", "h1b"], ["c1", "h1c"], ["c2", "h2a"], ["c2", "h2b"]];
