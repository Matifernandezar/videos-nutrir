// Arte del video «¿La ketamina es una droga para caballos?» (Plato Lógico). Piezas reutilizables, sin textos del guion:
// Caballo (silueta de cabeza), Frasco (vial con etiqueta), Llave (la «llave química»), SinapsisNMDA (receptores como
// interruptores que una llave bloquea), CableCortado, Vejiga (con daño), NeuronasCreciendo (ramas que se conectan) y
// MonitorRespiracion.
import React from "react";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { M } from "../matute/arte";

type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mezcla = (a: string, b: string, u: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], lim(u)))).join(",")})`;
};
export const ORO_K = "#FFC53D";
export const TONO_K = { glutamato: "#FFC53D", calcio: "#4DD4EC", llave: "#BFEFFF", bdnf: "#B6F23E", dano: "#FF5E5B" };

// ---------- silueta de cabeza de caballo (mira a la izquierda) ----------
export const Caballo: React.FC<{ ancho?: number; color?: string; borde?: string; f?: number; ojo?: boolean }> = ({ ancho = 400, color = "#141E33", borde = "rgba(255,197,61,0.45)", f = 0, ojo = true }) => (
  <svg width={ancho} height={(ancho * 480) / 400} viewBox="0 0 400 480" style={{ overflow: "visible", display: "block", transformOrigin: "70% 100%", rotate: `${Math.sin(f / 28) * 1.6}deg` }}>
    {/* crin */}
    <path d="M 256 60 C 300 66 330 110 338 150 L 372 150 L 348 196 L 384 214 L 354 250 L 392 284 L 358 310 L 394 356 L 360 372 L 388 430 L 350 430 C 352 330 330 180 256 60 Z" fill={color} stroke={borde} strokeWidth={5} strokeLinejoin="round" />
    {/* cabeza y cuello */}
    <path d="M 350 480 C 362 340 332 170 262 80 L 252 10 L 214 70 C 188 82 168 104 150 136 L 62 262 C 38 294 44 334 78 342 C 104 348 124 334 142 314 C 172 304 198 304 216 286 C 226 338 198 400 166 480 Z" fill={color} stroke={borde} strokeWidth={5} strokeLinejoin="round" />
    {/* oreja de atrás, quijada, hocico */}
    <path d="M 262 80 L 286 26 L 296 96" fill={color} stroke={borde} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 216 286 C 236 250 232 206 208 178" fill="none" stroke={borde} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    <ellipse cx={72} cy={298} rx={9} ry={13} fill="rgba(255,197,61,0.5)" transform="rotate(-24 72 298)" />
    <path d="M 60 326 C 84 330 104 322 118 308" fill="none" stroke={borde} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    {ojo ? (
      <>
        <ellipse cx={186} cy={156} rx={17} ry={13} fill="#F4F7FB" opacity={0.92} />
        <circle cx={182} cy={157} r={8.5} fill="#0A1220" />
        <circle cx={179} cy={153} r={3} fill="#FFFFFF" />
      </>
    ) : null}
  </svg>
);

// ---------- frasco tipo vial (vidrio, líquido, tapa metálica) con etiqueta de hasta 2 renglones ----------
export const Frasco: React.FC<{ ancho?: number; etiqueta: string[]; f?: number; colorEtiqueta?: string }> = ({ ancho = 300, etiqueta, f = 0, colorEtiqueta = "#F4F1E4" }) => (
  <svg width={ancho} height={(ancho * 470) / 300} viewBox="0 0 300 470" style={{ overflow: "visible", display: "block" }}>
    <defs>
      <linearGradient id="fr-vidrio" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#8FD8EE" stopOpacity={0.55} />
        <stop offset="35%" stopColor="#D9F5FF" stopOpacity={0.28} />
        <stop offset="100%" stopColor="#4C9FBE" stopOpacity={0.6} />
      </linearGradient>
      <linearGradient id="fr-liq" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E9FBFF" stopOpacity={0.75} />
        <stop offset="100%" stopColor="#8FD3EA" stopOpacity={0.85} />
      </linearGradient>
      <linearGradient id="fr-metal" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#7C8798" />
        <stop offset="40%" stopColor="#E6ECF4" />
        <stop offset="100%" stopColor="#5B6677" />
      </linearGradient>
    </defs>
    {/* cuerpo */}
    <path d="M 36 150 C 36 118 96 112 106 92 L 106 70 L 194 70 L 194 92 C 204 112 264 118 264 150 L 264 430 Q 264 462 232 462 L 68 462 Q 36 462 36 430 Z" fill="#0E1B2E" opacity={0.55} />
    <path d={`M 46 ${190 + Math.sin(f / 16) * 3} Q 150 ${178 + Math.sin(f / 13) * 4} 254 ${190 - Math.sin(f / 16) * 3} L 254 428 Q 254 452 230 452 L 70 452 Q 46 452 46 428 Z`} fill="url(#fr-liq)" />
    <path d="M 36 150 C 36 118 96 112 106 92 L 106 70 L 194 70 L 194 92 C 204 112 264 118 264 150 L 264 430 Q 264 462 232 462 L 68 462 Q 36 462 36 430 Z" fill="url(#fr-vidrio)" stroke="#CFF1FF" strokeWidth={5} />
    {/* tapa */}
    <rect x={92} y={18} width={116} height={58} rx={12} fill="url(#fr-metal)" stroke="#39424F" strokeWidth={4} />
    <rect x={92} y={52} width={116} height={10} fill="rgba(0,0,0,0.22)" />
    <ellipse cx={150} cy={22} rx={30} ry={8} fill="#C9564E" stroke="#7C2D28" strokeWidth={3} />
    {/* etiqueta */}
    <rect x={30} y={224} width={240} height={150} rx={10} fill={colorEtiqueta} stroke="#B9B39C" strokeWidth={4} />
    <rect x={30} y={224} width={240} height={26} rx={10} fill="#C9564E" />
    <rect x={30} y={354} width={240} height={20} rx={8} fill="rgba(0,0,0,0.12)" />
    {etiqueta.map((t, i) => (
      <text key={i} x={150} y={(etiqueta.length === 1 ? 318 : 294) + i * 44} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={Math.min(40, 346 / Math.max(...etiqueta.map((x) => x.length)))} fill="#1B2436">
        {t}
      </text>
    ))}
    {/* brillo */}
    <path d="M 62 150 L 62 214 M 62 388 L 62 436" stroke="rgba(255,255,255,0.7)" strokeWidth={9} strokeLinecap="round" />
  </svg>
);

// ---------- la «llave química»: cabeza hexagonal (anillo) y paleta con dientes. Origen = centro de la cabeza, paleta hacia abajo ----------
export const LlaveG: React.FC<{ k?: number; color?: string; brillo?: number }> = ({ k = 1, color = TONO_K.llave, brillo = 0 }) => (
  <g transform={`scale(${k})`}>
    {brillo > 0 ? <circle r={46} fill={color} opacity={0.28 * brillo} /> : null}
    <rect x={-7} y={22} width={14} height={78} rx={5} fill={color} stroke="#1D5E77" strokeWidth={3} />
    <path d="M 7 62 L 22 62 L 22 72 L 7 72 Z M 7 80 L 28 80 L 28 92 L 7 92 Z" fill={color} stroke="#1D5E77" strokeWidth={3} strokeLinejoin="round" />
    <polygon points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14" fill="#0C1628" stroke={color} strokeWidth={9} strokeLinejoin="round" />
    <polygon points="0,-28 24,-14 24,14 0,28 -24,14 -24,-14" fill="none" stroke="#1D5E77" strokeWidth={2} strokeLinejoin="round" />
    <circle cx={34} cy={-20} r={7} fill={color} stroke="#1D5E77" strokeWidth={2.5} />
    <line x1={24} y1={-14} x2={30} y2={-18} stroke={color} strokeWidth={5} />
  </g>
);
export const Llave: React.FC<{ tam?: number; rot?: number; color?: string; brillo?: number }> = ({ tam = 200, rot = 0, color = TONO_K.llave, brillo = 0 }) => (
  <svg width={tam * 0.6} height={tam} viewBox="-48 -40 96 150" style={{ overflow: "visible", display: "block", rotate: `${rot}deg`, filter: `drop-shadow(0 0 ${10 + 14 * brillo}px ${color})` }}>
    <LlaveG color={color} brillo={brillo} />
  </svg>
);

// ---------- sinapsis con receptores NMDA dibujados como interruptores ----------
// `llave` 0..1: las llaves bajan y entran en el poro de cada receptor; `bloqueo` 0..1: la palanca baja a OFF y el calcio deja de entrar.
export const NMDA_CANALES = [250, 450, 650];
export const SinapsisNMDA: React.FC<{ ancho?: number; f: number; llave: number; bloqueo: number; id?: string }> = ({ ancho = 760, f, llave, bloqueo, id = "sn" }) => {
  const W = 900;
  const H = 720;
  const ves: P2[] = [[330, 170], [450, 130], [570, 170], [390, 250], [510, 250]];
  const b = lim(bloqueo);
  return (
    <svg width={ancho} height={(ancho * H) / W} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id={`${id}-pre`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4B5FC0" />
          <stop offset="100%" stopColor="#2A3778" />
        </linearGradient>
        <linearGradient id={`${id}-post`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A6A82" />
          <stop offset="100%" stopColor="#12303F" />
        </linearGradient>
        <radialGradient id={`${id}-ves`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#B9C6FF" />
          <stop offset="100%" stopColor="#6577D6" />
        </radialGradient>
        <linearGradient id={`${id}-oro`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFE08A" />
          <stop offset="100%" stopColor="#C78A12" />
        </linearGradient>
        <filter id={`${id}-brillo`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      {/* terminal presináptica con vesículas de glutamato */}
      <path d="M 340 -20 L 340 80 C 210 100 150 200 180 280 C 200 330 300 350 450 350 C 600 350 700 330 720 280 C 750 200 690 100 560 80 L 560 -20 Z" fill={`url(#${id}-pre)`} stroke="#8FA0F0" strokeWidth={6} />
      <path d="M 220 250 C 200 190 250 130 340 106" stroke="rgba(255,255,255,0.3)" strokeWidth={8} fill="none" strokeLinecap="round" />
      {ves.map(([vx, vy], i) => (
        <g key={i} transform={`translate(${vx} ${vy + Math.sin(f / 20 + i * 1.3) * 5})`}>
          <circle r={34} fill={`url(#${id}-ves)`} stroke="#D5DCFF" strokeWidth={3} opacity={0.95} />
          {Array.from({ length: 5 }, (_, j) => (
            <circle key={j} cx={Math.cos(j * 1.26 + f / 30) * 15} cy={Math.sin(j * 1.26 + f / 30) * 15} r={6.5} fill={TONO_K.glutamato} />
          ))}
        </g>
      ))}
      {/* glutamato que cruza la hendidura */}
      {Array.from({ length: 12 }, (_, i) => {
        const vida = 34;
        const u = ((((f + i * 9) % vida) + vida) % vida) / vida;
        const x0 = 330 + ((i * 53) % 240);
        return <circle key={`g${i}`} cx={lerp(x0, NMDA_CANALES[i % 3] + ((i % 2) * 2 - 1) * 30, u)} cy={lerp(352, 452, u)} r={7} fill={TONO_K.glutamato} opacity={Math.sin(u * Math.PI) * 0.95} />;
      })}
      {/* neurona postsináptica */}
      <path d="M 40 740 L 40 528 C 180 480 720 480 860 528 L 860 740 Z" fill={`url(#${id}-post)`} stroke="#6CC4DC" strokeWidth={6} />
      {/* calcio que entra mientras el receptor no está bloqueado */}
      {NMDA_CANALES.map((cx, c) =>
        Array.from({ length: 5 }, (_, i) => {
          const vida = 26;
          const u = ((((f + i * 5 + c * 3) % vida) + vida) % vida) / vida;
          return <circle key={`ca${c}-${i}`} cx={cx + Math.sin(u * 5 + i) * 4} cy={lerp(430, 580, u)} r={9} fill={TONO_K.calcio} opacity={(1 - b) * Math.sin(u * Math.PI)} />;
        }),
      )}
      {/* receptores: dos mitades doradas con poro + interruptor con palanca */}
      {NMDA_CANALES.map((cx, c) => {
        const late = 0.5 + 0.5 * Math.sin(f / 4 + c);
        const luz = mezcla(M.lima, M.coral, b);
        return (
          <g key={`c${c}`}>
            <ellipse cx={cx} cy={498} rx={84} ry={76} fill={luz} opacity={0.16 + 0.12 * late} filter={`url(#${id}-brillo)`} />
            <rect x={cx - 52} y={440} width={38} height={116} rx={17} fill={`url(#${id}-oro)`} stroke="#7A5208" strokeWidth={3} />
            <rect x={cx + 14} y={440} width={38} height={116} rx={17} fill={`url(#${id}-oro)`} stroke="#7A5208" strokeWidth={3} />
            <rect x={cx - 46} y={448} width={8} height={96} rx={4} fill="rgba(255,255,255,0.45)" />
            <rect x={cx + 20} y={448} width={8} height={96} rx={4} fill="rgba(255,255,255,0.45)" />
            {/* interruptor */}
            <g transform={`translate(${cx} 636)`}>
              <rect x={-36} y={-48} width={72} height={96} rx={16} fill="#0C1628" stroke={ORO_K} strokeWidth={5} />
              <rect x={-13} y={-32} width={26} height={64} rx={13} fill="#1C2B45" />
              <circle cx={0} cy={lerp(-19, 19, b)} r={15} fill={luz} stroke="#0C1628" strokeWidth={3} />
              <circle cx={0} cy={lerp(-19, 19, b)} r={24} fill={luz} opacity={0.22 + 0.2 * late} />
            </g>
          </g>
        );
      })}
      {/* llaves que bajan y traban el poro */}
      {NMDA_CANALES.map((cx, c) => {
        const u = lim((llave - c * 0.14) / 0.72);
        if (u <= 0) return null;
        const e = 1 - Math.pow(1 - u, 3);
        const x = lerp(cx + (c - 1) * 150 + 60, cx, e);
        const y = lerp(-150, 418, e);
        return (
          <g key={`ll${c}`} transform={`translate(${x} ${y}) rotate(${(1 - e) * (150 + c * 40)})`} style={{ filter: `drop-shadow(0 0 10px ${TONO_K.llave})` }}>
            <LlaveG color={TONO_K.llave} brillo={u >= 1 ? 0.6 + 0.4 * Math.sin(f / 5 + c) : 0} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- cable entre dos puntos que se corta al medio (con chispas) ----------
export const CableCortado: React.FC<{ a: P2; b: P2; corte: number; f: number; color?: string; grosor?: number }> = ({ a, b, corte, f, color = M.violeta, grosor = 12 }) => {
  const c = lim(corte);
  const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 34];
  const pi: P2 = [m[0] - 16 - 34 * c, m[1] + 96 * c];
  const pd: P2 = [m[0] + 16 + 34 * c, m[1] + 112 * c];
  const mitad = (p: P2, q: P2, lado: number) => `M ${p[0]} ${p[1]} Q ${lerp(p[0], q[0], 0.55)} ${Math.max(p[1], q[1]) + 26 * (1 - c) + lado} ${q[0]} ${q[1]}`;
  const chispea = c > 0.02 && c < 1 ? 1 : c >= 1 ? (Math.sin(f / 1.7) > 0.55 ? 0.8 : 0) : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      {c <= 0.02 ? (
        <path d={`M ${a[0]} ${a[1]} Q ${m[0]} ${m[1] + 30} ${b[0]} ${b[1]}`} stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      ) : (
        <>
          <path d={mitad(a, pi, 0)} stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round" />
          <path d={mitad(b, pd, 4)} stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round" />
          {[pi, pd].map((p, i) => (
            <g key={i} transform={`translate(${p[0]} ${p[1]})`}>
              {[-22, 0, 22].map((g) => (
                <line key={g} x1={0} y1={0} x2={Math.sin(((g + (i ? 180 : 0)) * Math.PI) / 180) * 5 + (i ? -9 : 9)} y2={14 + Math.abs(g) * 0.1} stroke={ORO_K} strokeWidth={4} strokeLinecap="round" transform={`rotate(${g})`} />
              ))}
              <circle r={16 + 10 * Math.sin(f / 2 + i)} fill={ORO_K} opacity={0.35 * chispea} />
              {[0, 1, 2, 3].map((j) => (
                <line key={j} x1={0} y1={0} x2={Math.cos(j * 1.7 + f + i) * 34} y2={Math.sin(j * 1.7 + f + i) * 34} stroke="#FFF3C4" strokeWidth={4} strokeLinecap="round" opacity={chispea} />
              ))}
            </g>
          ))}
        </>
      )}
      {[a, b].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={grosor} fill="#0C1628" stroke={color} strokeWidth={5} />
      ))}
    </svg>
  );
};

// ---------- vejiga (esquema): `dano` 0..1 inflama la pared, la engrosa, achica la cavidad y marca úlceras ----------
export const Vejiga: React.FC<{ tam?: number; dano: number; f: number; id?: string }> = ({ tam = 260, dano, f, id = "vj" }) => {
  const d = lim(dano);
  const pared = mezcla("#F2A3B4", "#D8362F", d);
  const late = 0.5 + 0.5 * Math.sin(f / 4);
  const CUERPO = "M 0 -80 C 96 -80 128 0 106 74 C 90 126 34 148 0 156 C -34 148 -90 126 -106 74 C -128 0 -96 -80 0 -80 Z";
  const ULCERAS: [number, number, number][] = [[-84, 10, 0.15], [70, -44, 0.3], [88, 62, 0.45], [-58, 96, 0.55], [-30, -66, 0.7], [30, 122, 0.8]];
  return (
    <svg width={tam} height={(tam * 380) / 320} viewBox="-160 -190 320 380" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <radialGradient id={`${id}-orina`} cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#FFF0B0" />
          <stop offset="100%" stopColor="#E3B94A" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={36} rx={150} ry={150} fill={TONO_K.dano} opacity={d * (0.14 + 0.12 * late)} />
      {/* uréteres y uretra */}
      <path d="M -118 -186 C -112 -120 -84 -80 -56 -56 M 118 -186 C 112 -120 84 -80 56 -56" stroke={pared} strokeWidth={15} fill="none" strokeLinecap="round" />
      <path d="M 0 150 L 0 186" stroke={pared} strokeWidth={20} strokeLinecap="round" />
      {/* pared (gruesa) y cavidad */}
      <path d={CUERPO} fill={pared} stroke="#7A2A36" strokeWidth={5} />
      <g transform={`translate(0 38) scale(${lerp(0.8, 0.5, d)}) translate(0 -38)`}>
        <path d={CUERPO} fill={`url(#${id}-orina)`} stroke="#7A2A36" strokeWidth={4} opacity={0.95} />
        <path d="M -60 -30 C -40 -56 10 -62 40 -50" stroke="rgba(255,255,255,0.6)" strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
      {/* úlceras y grietas en la pared */}
      {ULCERAS.map(([x, y, u], i) => {
        const o = lim((d - u) / 0.2);
        if (o <= 0) return null;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * o})`} opacity={o}>
            <circle r={13} fill="#5E0F14" />
            <circle r={7} fill="#200306" />
            <path d="M -20 -4 L -8 2 L -16 12 M 20 -6 L 8 0 L 18 10 M -4 -22 L 2 -9" stroke="#5E0F14" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- dos neuronas cuyas ramas crecen y se conectan (`crecimiento` 0..1) ----------
const RAMAS: { d: string; s: number; lado: 0 | 1 }[] = [
  { d: "M 160 180 C 240 120 320 132 404 102", s: 0, lado: 0 },
  { d: "M 740 180 C 660 112 570 122 414 100", s: 0.05, lado: 1 },
  { d: "M 166 206 C 260 212 340 190 442 200", s: 0.15, lado: 0 },
  { d: "M 734 206 C 650 216 560 190 454 200", s: 0.2, lado: 1 },
  { d: "M 158 230 C 240 292 330 282 424 312", s: 0.3, lado: 0 },
  { d: "M 742 230 C 660 302 560 292 434 312", s: 0.35, lado: 1 },
  { d: "M 300 124 C 330 80 372 60 426 50", s: 0.42, lado: 0 },
  { d: "M 600 118 C 560 70 500 60 436 52", s: 0.47, lado: 1 },
  { d: "M 320 284 C 360 330 404 346 456 350", s: 0.52, lado: 0 },
  { d: "M 580 290 C 540 340 500 350 466 352", s: 0.57, lado: 1 },
];
export const SINAPSIS_NUEVAS: [number, number, number][] = [[409, 101, 0.45], [448, 200, 0.6], [429, 312, 0.75], [431, 51, 0.87], [461, 351, 0.97]];
export const NeuronasCreciendo: React.FC<{ ancho?: number; crecimiento: number; f: number; id?: string }> = ({ ancho = 860, crecimiento, f, id = "nc" }) => {
  const c = lim(crecimiento);
  const Soma: React.FC<{ x: number; espejo?: boolean }> = ({ x, espejo }) => (
    <g transform={`translate(${x} 205) scale(${espejo ? -1 : 1} 1)`}>
      <path d="M -40 -6 L -112 -40 M -38 16 L -108 46 M -18 -42 L -44 -106 M -16 44 L -40 108 M -112 -40 L -140 -30 M -112 -40 L -128 -68 M -108 46 L -140 44" stroke="#7F8CF0" strokeWidth={11} fill="none" strokeLinecap="round" />
      <circle r={52} fill={`url(#${id}-soma)`} stroke="#B9C6FF" strokeWidth={5} />
      <circle cx={-6} cy={-4} r={20} fill="#2A3778" opacity={0.8} />
      <circle cx={-18} cy={-22} r={8} fill="rgba(255,255,255,0.55)" />
    </g>
  );
  return (
    <svg width={ancho} height={(ancho * 410) / 900} viewBox="0 0 900 410" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <radialGradient id={`${id}-soma`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#A9B6FF" />
          <stop offset="100%" stopColor="#4B5FC0" />
        </radialGradient>
      </defs>
      {RAMAS.map((r, i) => {
        const u = lim((c - r.s) / 0.4);
        if (u <= 0) return null;
        return (
          <g key={i}>
            <path d={r.d} pathLength={1} stroke={TONO_K.bdnf} strokeWidth={17} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - u} opacity={0.22} />
            <path d={r.d} pathLength={1} stroke={r.lado ? "#D7F58C" : TONO_K.bdnf} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - u} />
          </g>
        );
      })}
      <Soma x={112} />
      <Soma x={788} espejo />
      {SINAPSIS_NUEVAS.map(([x, y, s], i) => {
        const o = lim((c - s) / 0.05);
        if (o <= 0) return null;
        const late = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.3);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={(20 + 12 * late) * o} fill={ORO_K} opacity={0.3} />
            <circle r={11 * o} fill="#FFF3C4" stroke={ORO_K} strokeWidth={4} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- monitor con la onda de la respiración (sigue pareja = respira solo) ----------
export const MonitorRespiracion: React.FC<{ ancho?: number; alto?: number; f: number; titulo?: string; color?: string; periodo?: number }> = ({ ancho = 420, alto = 190, f, titulo = "RESPIRACIÓN", color = M.lima, periodo = 60 }) => {
  const n = 60;
  const fase = (f / periodo) * Math.PI * 2;
  const y = (i: number) => alto * 0.62 - Math.max(0, Math.sin((i / n) * Math.PI * 4 - fase)) ** 1.4 * alto * 0.36;
  const d = Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"} ${(24 + (i / n) * (ancho - 48)).toFixed(1)} ${y(i).toFixed(1)}`).join(" ");
  return (
    <div style={{ width: ancho, height: alto, borderRadius: 22, background: "rgba(8,14,26,0.94)", border: `4px solid ${color}`, boxShadow: `0 12px 34px rgba(0,0,0,0.5), 0 0 26px ${color}33`, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 22, top: 12, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: alto * 0.15, letterSpacing: 2, color }}>{titulo}</div>
      <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0 }}>
        {[0.3, 0.5, 0.7, 0.9].map((u) => (
          <line key={u} x1={16} y1={alto * u} x2={ancho - 16} y2={alto * u} stroke="rgba(175,192,216,0.1)" strokeWidth={2} />
        ))}
        <path d={d} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
        <circle cx={ancho - 24} cy={y(n)} r={10} fill="#FFFFFF" />
      </svg>
    </div>
  );
};
