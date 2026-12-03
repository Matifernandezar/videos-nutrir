// Arte del video «Tu cerebro con índica vs. sativa: ¿qué cambia adentro?» (Plato Lógico).
// Gráficos nuevos: moléculas en fórmula de esqueleto, membrana con receptores CB1, sinapsis GABA con canales,
// velocímetro, tren de disparos, volante, pedal de freno, barra de ánimo, memoria de trabajo, etiqueta,
// biblioteca, caja de libros y escoba. Sin humo, pipas ni cigarrillos (criterio editorial del canal).
import React from "react";
import { random } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { M } from "../matute/arte";

type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export const TONO = {
  thc: "#B6F23E",
  mirceno: "#B79CFF",
  linalol: "#F0A3FF",
  limoneno: "#FFD84A",
  pineno: "#7FE0C4",
  gaba: "#3FE08F",
  serotonina: "#FFD84A",
  dopamina: "#FF9F43",
  cloro: "#7FE3F5",
};

// ---------- moléculas (fórmula de esqueleto estilizada, con átomos que brillan) ----------
export type TipoMolecula = "thc" | "mirceno" | "linalol" | "limoneno" | "pineno";
type Enlace = [number, number, number, number, boolean?];
const hexa = (cx: number, cy: number, r: number): P2[] => Array.from({ length: 6 }, (_, i) => [cx + r * Math.cos(((-90 + 60 * i) * Math.PI) / 180), cy + r * Math.sin(((-90 + 60 * i) * Math.PI) / 180)] as P2);
const anillo = (p: P2[], dobles: number[] = []): Enlace[] => p.map((a, i) => [a[0], a[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], dobles.includes(i)] as Enlace);
const cadena = (p: P2[], dobles: number[] = []): Enlace[] => p.slice(0, -1).map((a, i) => [a[0], a[1], p[i + 1][0], p[i + 1][1], dobles.includes(i)] as Enlace);

const FORMAS: Record<TipoMolecula, { enlaces: Enlace[]; oh?: P2; caja: [number, number, number, number] }> = (() => {
  const hL = hexa(0, 4, 26);
  const a = hexa(-31.2, 0, 18);
  const b = hexa(0, 0, 18);
  const c = hexa(15.6, -27, 18);
  const hP = hexa(0, 0, 26);
  return {
    limoneno: { enlaces: [...anillo(hL, [0]), [0, -22, 0, -44], [0, 30, 0, 50], [0, 50, -17, 62], [0, 50, 17, 62, true]], caja: [-50, -56, 100, 130] },
    mirceno: { enlaces: [...cadena([[-52, 10], [-32, -8], [-12, 10], [8, -8], [28, 10], [48, -8]], [0, 4]), [-32, -8, -32, -30], [8, -8, 8, -30, true]], caja: [-64, -42, 128, 66] },
    linalol: { enlaces: [...cadena([[-52, 10], [-32, -8], [-12, 10], [8, -8], [28, 10], [48, -8]], [0, 4]), [-32, -8, -32, -30], [8, -8, 8, -30]], oh: [8, -34], caja: [-64, -52, 128, 76] },
    thc: { enlaces: [...anillo(a, [1, 3, 5]), ...anillo(b), ...anillo(c, [0]), ...cadena([[-46.8, 9], [-62, 20], [-77, 10], [-92, 20], [-107, 10]]), [15.6, 9, 30, 22]], oh: [-31.2, -26], caja: [-116, -56, 162, 96] },
    pineno: { enlaces: [...anillo(hP, [5]), [hP[1][0], hP[1][1], hP[4][0], hP[4][1]], [0, -26, 0, -46], [hP[3][0], hP[3][1], -8, 48], [hP[3][0], hP[3][1], 14, 46]], caja: [-46, -58, 92, 118] },
  };
})();

export const Molecula: React.FC<{ tipo: TipoMolecula; tam?: number; brillo?: number; rot?: number }> = ({ tipo, tam = 120, brillo = 1, rot = 0 }) => {
  const forma = FORMAS[tipo];
  const color = TONO[tipo];
  const [x, y, w, h] = forma.caja;
  const alto = (tam * h) / w;
  const atomos = new Map<string, P2>();
  forma.enlaces.forEach(([x1, y1, x2, y2]) => {
    atomos.set(`${x1.toFixed(0)},${y1.toFixed(0)}`, [x1, y1]);
    atomos.set(`${x2.toFixed(0)},${y2.toFixed(0)}`, [x2, y2]);
  });
  return (
    <svg width={tam} height={alto} viewBox={`${x} ${y} ${w} ${h}`} style={{ overflow: "visible", display: "block", rotate: `${rot}deg`, filter: `drop-shadow(0 0 ${6 + 10 * brillo}px ${color})` }}>
      {forma.enlaces.map(([x1, y1, x2, y2, doble], i) => {
        const nx = -(y2 - y1);
        const ny = x2 - x1;
        const n = Math.hypot(nx, ny) || 1;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={5} strokeLinecap="round" />
            {doble ? <line x1={lerp(x1, x2, 0.18) + (nx / n) * 7} y1={lerp(y1, y2, 0.18) + (ny / n) * 7} x2={lerp(x1, x2, 0.82) + (nx / n) * 7} y2={lerp(y1, y2, 0.82) + (ny / n) * 7} stroke={color} strokeWidth={3.5} strokeLinecap="round" opacity={0.8} /> : null}
          </g>
        );
      })}
      {[...atomos.values()].map(([ax, ay], i) => (
        <g key={`a${i}`}>
          <circle cx={ax} cy={ay} r={6.5} fill="#0C1628" stroke={color} strokeWidth={3} />
          <circle cx={ax - 1.5} cy={ay - 1.5} r={2} fill="#FFFFFF" opacity={0.8} />
        </g>
      ))}
      {forma.oh ? (
        <g>
          <circle cx={forma.oh[0]} cy={forma.oh[1]} r={10} fill="#FF5E5B" stroke="#FFD0CF" strokeWidth={2} />
          <text x={forma.oh[0]} y={forma.oh[1] + 4} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={10} fill="#FFFFFF">OH</text>
        </g>
      ) : null}
    </svg>
  );
};

// Ficha de molécula: dibujo + nombre (para presentar a los «acompañantes»).
export const FichaMolecula: React.FC<{ tipo: TipoMolecula; nombre: string; ancho?: number; nota?: string }> = ({ tipo, nombre, ancho = 230, nota }) => (
  <div style={{ width: ancho, padding: "18px 12px 12px", borderRadius: 24, background: "rgba(10,18,32,0.9)", border: `4px solid ${TONO[tipo]}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, boxShadow: `0 10px 30px rgba(0,0,0,0.45), 0 0 26px ${TONO[tipo]}44` }}>
    <div style={{ height: 96, display: "flex", alignItems: "center" }}>
      <Molecula tipo={tipo} tam={tipo === "limoneno" || tipo === "pineno" ? 70 : 150} />
    </div>
    <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 32, color: M.tinta, whiteSpace: "nowrap" }}>{nombre}</div>
    {nota ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 22, color: TONO[tipo], whiteSpace: "nowrap", marginTop: -8 }}>{nota}</div> : null}
  </div>
);

// Rodaja de limón (para el limoneno; dibujada, sin depender de emojis).
export const Limon: React.FC<{ tam?: number; rot?: number }> = ({ tam = 110, rot = 0 }) => (
  <svg width={tam} height={tam} viewBox="-60 -60 120 120" style={{ display: "block", rotate: `${rot}deg`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.4))" }}>
    <circle r={56} fill="#F2C230" />
    <circle r={49} fill="#FFF3B0" />
    {Array.from({ length: 8 }, (_, i) => {
      const a0 = ((i * 45 + 4) * Math.PI) / 180;
      const a1 = ((i * 45 + 41) * Math.PI) / 180;
      return <path key={i} d={`M ${Math.cos((a0 + a1) / 2) * 7} ${Math.sin((a0 + a1) / 2) * 7} L ${Math.cos(a0) * 44} ${Math.sin(a0) * 44} A 44 44 0 0 1 ${Math.cos(a1) * 44} ${Math.sin(a1) * 44} Z`} fill="#FFDD4A" stroke="#F7CB2D" strokeWidth={1.5} strokeLinejoin="round" />;
    })}
    <circle r={5} fill="#FFF8D0" />
    <path d="M -40 -28 A 50 50 0 0 1 -6 -48" stroke="rgba(255,255,255,0.75)" strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

// ---------- membrana de una neurona con tres receptores CB1 (7 hélices) ----------
// `llegada[i]` 0..1: la molécula de THC baja y encaja; `activo[i]` 0..1: el receptor se enciende y manda señal hacia adentro.
export const MembranaCB1: React.FC<{ ancho?: number; f: number; llegada: number[]; activo: number[]; dopamina?: number }> = ({ ancho = 900, f, llegada, activo, dopamina = 0 }) => {
  const W = 900;
  const H = 300;
  const xs = [170, 450, 730];
  return (
    <svg width={ancho} height={(ancho * H) / W} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id="cb1-helice" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3FD0C0" />
          <stop offset="55%" stopColor="#2A9E9B" />
          <stop offset="100%" stopColor="#1B6F78" />
        </linearGradient>
        <linearGradient id="cb1-dentro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(30,58,96,0.9)" />
          <stop offset="100%" stopColor="rgba(14,26,48,0)" />
        </linearGradient>
      </defs>
      {/* interior de la neurona */}
      <rect x={0} y={200} width={W} height={100} fill="url(#cb1-dentro)" />
      <text x={W - 8} y={292} textAnchor="end" fontFamily="Inter" fontWeight={800} fontSize={22} fill="rgba(175,192,216,0.7)">interior de la neurona</text>
      {/* bicapa lipídica: cabezas y colas */}
      {Array.from({ length: 41 }, (_, i) => {
        const x = 10 + i * 22;
        if (xs.some((c) => Math.abs(x - c) < 84)) return null;
        const o = Math.sin(f / 14 + i * 0.7) * 2;
        return (
          <g key={i}>
            <path d={`M ${x - 4} ${118 + o} L ${x - 4} ${148} M ${x + 4} ${118 + o} L ${x + 4} ${148} M ${x - 4} ${152} L ${x - 4} ${182 - o} M ${x + 4} ${152} L ${x + 4} ${182 - o}`} stroke="#8C7A4E" strokeWidth={3} strokeLinecap="round" />
            <circle cx={x} cy={108 + o} r={10} fill="#E9C46A" stroke="#B8923C" strokeWidth={2} />
            <circle cx={x} cy={192 - o} r={10} fill="#E9C46A" stroke="#B8923C" strokeWidth={2} />
            <circle cx={x - 3} cy={105 + o} r={3} fill="rgba(255,255,255,0.6)" />
          </g>
        );
      })}
      {xs.map((cx, r) => {
        const a = lim(activo[r] ?? 0);
        const ll = lim(llegada[r] ?? 0);
        const late = a * (0.5 + 0.5 * Math.sin(f / 3 + r));
        return (
          <g key={r}>
            {/* halo de activación */}
            <ellipse cx={cx} cy={150} rx={100} ry={90} fill={TONO.thc} opacity={0.1 * a + 0.12 * late} />
            {/* lazos entre hélices (arriba y abajo, alternados) */}
            {Array.from({ length: 6 }, (_, i) => {
              const x0 = cx - 66 + i * 22;
              const arriba = i % 2 === 0;
              return <path key={`l${i}`} d={arriba ? `M ${x0} 96 C ${x0} ${70 - (i === 2 ? 0 : 6)} ${x0 + 22} ${70 - (i === 2 ? 0 : 6)} ${x0 + 22} 96` : `M ${x0} 204 C ${x0} 232 ${x0 + 22} 232 ${x0 + 22} 204`} stroke="#58E0D0" strokeWidth={6} fill="none" strokeLinecap="round" />;
            })}
            {/* 7 hélices transmembrana */}
            {Array.from({ length: 7 }, (_, i) => {
              const abre = (i - 3) * 1.6 * a;
              return (
                <g key={i} transform={`translate(${cx - 66 + i * 22 + abre} 0)`}>
                  <rect x={-9} y={92} width={18} height={116} rx={9} fill="url(#cb1-helice)" stroke="#12525C" strokeWidth={2} />
                  {Array.from({ length: 5 }, (_, j) => (
                    <path key={j} d={`M -9 ${108 + j * 21} L 9 ${100 + j * 21}`} stroke="rgba(255,255,255,0.28)" strokeWidth={3} />
                  ))}
                </g>
              );
            })}
            {/* bolsillo de unión */}
            <path d={`M ${cx - 26} 84 Q ${cx} 104 ${cx + 26} 84`} stroke={a > 0.1 ? TONO.thc : "#9FEFE4"} strokeWidth={5} fill="none" strokeLinecap="round" />
            <text x={cx} y={262} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={a > 0.3 ? TONO.thc : "#9FEFE4"}>CB1</text>
            {/* señal hacia adentro: chispas que bajan */}
            {a > 0
              ? Array.from({ length: 4 }, (_, i) => {
                  const u = (((f + i * 7 + r * 5) % 24) + 24) % 24 / 24;
                  return <circle key={`s${i}`} cx={cx - 30 + i * 20 + Math.sin(u * 6 + i) * 6} cy={212 + u * 70} r={6 * (1 - u * 0.5)} fill={dopamina > 0.5 ? TONO.dopamina : TONO.thc} opacity={a * (1 - u)} />;
                })
              : null}
            {/* THC que baja y encaja */}
            {ll > 0 ? (
              <g transform={`translate(${cx} ${lerp(-70, 66, ll)}) rotate(${(1 - ll) * 40}) scale(0.62)`} opacity={lim(ll * 3)}>
                {FORMAS.thc.enlaces.map(([x1, y1, x2, y2], i) => (
                  <line key={i} x1={x1 + 30} y1={y1} x2={x2 + 30} y2={y2} stroke={TONO.thc} strokeWidth={7} strokeLinecap="round" />
                ))}
                <circle cx={-1.2} cy={-26} r={11} fill="#FF5E5B" />
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- sinapsis GABA: terminal, vesículas, hendidura y canales GABA-A que se abren ----------
// gaba 0..1 (liberación), terpeno 0..1 (mirceno y linalol llegan y se acoplan), apertura 0..1 (canal abierto, entra cloro).
export const SinapsisGaba: React.FC<{ ancho?: number; f: number; gaba: number; terpeno: number; apertura: number }> = ({ ancho = 760, f, gaba, terpeno, apertura }) => {
  const W = 900;
  const H = 640;
  const canales = [250, 450, 650];
  const ves: P2[] = [[330, 170], [450, 130], [570, 170], [390, 250], [510, 250]];
  const ap = lim(apertura);
  return (
    <svg width={ancho} height={(ancho * H) / W} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id="sg-pre" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4B5FC0" />
          <stop offset="100%" stopColor="#2A3778" />
        </linearGradient>
        <linearGradient id="sg-post" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A6A82" />
          <stop offset="100%" stopColor="#12303F" />
        </linearGradient>
        <radialGradient id="sg-ves" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#B9C6FF" />
          <stop offset="100%" stopColor="#6577D6" />
        </radialGradient>
        <linearGradient id="sg-canal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#58F0A8" />
          <stop offset="100%" stopColor="#1F9B62" />
        </linearGradient>
        <filter id="sg-brillo" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      {/* terminal presináptica */}
      <path d="M 340 -20 L 340 80 C 210 100 150 200 180 280 C 200 330 300 350 450 350 C 600 350 700 330 720 280 C 750 200 690 100 560 80 L 560 -20 Z" fill="url(#sg-pre)" stroke="#8FA0F0" strokeWidth={6} />
      <path d="M 220 250 C 200 190 250 130 340 106" stroke="rgba(255,255,255,0.3)" strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* vesículas con GABA */}
      {ves.map(([vx, vy], i) => {
        const baja = Math.sin(f / 20 + i * 1.3) * 5;
        return (
          <g key={i} transform={`translate(${vx} ${vy + baja})`}>
            <circle r={34} fill="url(#sg-ves)" stroke="#D5DCFF" strokeWidth={3} opacity={0.95} />
            {Array.from({ length: 5 }, (_, j) => (
              <circle key={j} cx={Math.cos(j * 1.26 + f / 30) * 15} cy={Math.sin(j * 1.26 + f / 30) * 15} r={6.5} fill={TONO.gaba} />
            ))}
          </g>
        );
      })}
      {/* GABA que cruza la hendidura */}
      {Array.from({ length: 12 }, (_, i) => {
        const vida = 34;
        const u = (((f + i * 9) % vida) + vida) % vida / vida;
        const destino = canales[i % 3];
        const x0 = 330 + ((i * 53) % 240);
        if (i / 12 > gaba) return null;
        return <circle key={`g${i}`} cx={lerp(x0, destino + ((i % 2) * 2 - 1) * 14, u)} cy={lerp(350, 438, u)} r={7} fill={TONO.gaba} opacity={Math.sin(u * Math.PI) * 0.95} />;
      })}
      {/* neurona postsináptica */}
      <path d="M 40 660 L 40 500 C 180 452 720 452 860 500 L 860 660 Z" fill="url(#sg-post)" stroke="#6CC4DC" strokeWidth={6} />
      {/* cloro que entra por los canales abiertos */}
      {canales.map((cx, c) =>
        Array.from({ length: 5 }, (_, i) => {
          const vida = 26;
          const u = (((f + i * 5 + c * 3) % vida) + vida) % vida / vida;
          return (
            <g key={`cl${c}-${i}`} opacity={ap * Math.sin(u * Math.PI)}>
              <circle cx={cx + Math.sin(u * 5 + i) * 5 * u} cy={lerp(410, 610, u)} r={11} fill={TONO.cloro} />
              <text x={cx + Math.sin(u * 5 + i) * 5 * u} y={lerp(410, 610, u) + 4} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={11} fill="#0C3A48">Cl</text>
            </g>
          );
        }),
      )}
      {/* canales GABA-A: dos mitades que se separan */}
      {canales.map((cx, c) => {
        const hueco = 5 + 22 * ap;
        const late = 0.5 + 0.5 * Math.sin(f / 4 + c);
        return (
          <g key={`c${c}`}>
            <ellipse cx={cx} cy={470} rx={76} ry={70} fill={TONO.gaba} opacity={ap * (0.18 + 0.14 * late)} filter="url(#sg-brillo)" />
            <rect x={cx - hueco / 2 - 38} y={412} width={38} height={116} rx={17} fill="url(#sg-canal)" stroke="#0E6A40" strokeWidth={3} />
            <rect x={cx + hueco / 2} y={412} width={38} height={116} rx={17} fill="url(#sg-canal)" stroke="#0E6A40" strokeWidth={3} />
            <rect x={cx - hueco / 2 - 32} y={420} width={8} height={96} rx={4} fill="rgba(255,255,255,0.35)" />
            <rect x={cx + hueco / 2 + 6} y={420} width={8} height={96} rx={4} fill="rgba(255,255,255,0.35)" />
            {/* sitio donde se acopla el terpeno */}
            <circle cx={cx - hueco / 2 - 44} cy={432} r={9} fill="#0C1628" stroke={terpeno > 0.9 ? (c === 1 ? TONO.linalol : TONO.mirceno) : "#9FEFC8"} strokeWidth={3} />
          </g>
        );
      })}
      {/* terpenos (mirceno / linalol) que llegan y se acoplan */}
      {canales.map((cx, c) => {
        const u = lim((terpeno - c * 0.12) / 0.76);
        if (u <= 0) return null;
        const e = 1 - Math.pow(1 - u, 3);
        const hueco = 5 + 22 * ap;
        const x = lerp(-60 + c * 120, cx - hueco / 2 - 62, e);
        const y = lerp(-40 - c * 30, 424, e) - Math.sin(e * Math.PI) * 60;
        const col = c === 1 ? TONO.linalol : TONO.mirceno;
        return (
          <g key={`t${c}`} transform={`translate(${x} ${y}) rotate(${(1 - e) * 120 + (u >= 1 ? Math.sin(f / 9 + c) * 5 : 0)}) scale(0.6)`}>
            {FORMAS.mirceno.enlaces.map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={8} strokeLinecap="round" />
            ))}
            {c === 1 ? <circle cx={8} cy={-34} r={11} fill="#FF5E5B" /> : null}
            <circle cx={0} cy={0} r={44} fill={col} opacity={0.18} filter="url(#sg-brillo)" />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- velocímetro (0 = lento/verde, 1 = alto/rojo) ----------
export const Velocimetro: React.FC<{ ancho?: number; valor: number; f: number }> = ({ ancho = 380, valor, f }) => {
  const R = 170;
  const pt = (u: number, r: number): P2 => [210 + Math.cos(Math.PI * (1 + u)) * r, 220 + Math.sin(Math.PI * (1 + u)) * r];
  const arco = (u0: number, u1: number, r: number) => `M ${pt(u0, r)[0]} ${pt(u0, r)[1]} A ${r} ${r} 0 0 1 ${pt(u1, r)[0]} ${pt(u1, r)[1]}`;
  const v = lim(valor + Math.sin(f / 2.3) * 0.012, 0.02, 0.98);
  const [nx, ny] = pt(v, R - 34);
  const color = v < 0.35 ? TONO.gaba : v < 0.68 ? M.ambar : M.coral;
  return (
    <svg width={ancho} height={(ancho * 250) / 420} viewBox="0 0 420 250" style={{ overflow: "visible", display: "block" }}>
      <path d={arco(0, 1, R)} stroke="rgba(10,18,32,0.9)" strokeWidth={50} fill="none" strokeLinecap="round" />
      <path d={arco(0.01, 0.34, R)} stroke={TONO.gaba} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={arco(0.36, 0.66, R)} stroke={M.ambar} strokeWidth={30} fill="none" />
      <path d={arco(0.68, 0.99, R)} stroke={M.coral} strokeWidth={30} fill="none" strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => {
        const a = pt(i / 10, R - 22);
        const b = pt(i / 10, R - (i % 5 === 0 ? 46 : 36));
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#F4F7FB" strokeWidth={i % 5 === 0 ? 5 : 3} strokeLinecap="round" opacity={0.85} />;
      })}
      <line x1={210} y1={220} x2={nx} y2={ny} stroke="#0A1220" strokeWidth={16} strokeLinecap="round" />
      <line x1={210} y1={220} x2={nx} y2={ny} stroke={color} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      <circle cx={210} cy={220} r={22} fill="#0A1220" stroke={color} strokeWidth={6} />
      <circle cx={210} cy={220} r={7} fill="#F4F7FB" />
    </svg>
  );
};

// ---------- tren de disparos de una neurona (ritmo 1 = rápido, 0 = lento) ----------
export const TrenDisparos: React.FC<{ ancho?: number; alto?: number; ritmo: number; f: number; color?: string }> = ({ ancho = 460, alto = 150, ritmo, f, color = M.coral }) => {
  const paso = lerp(190, 44, lim(ritmo));
  const base = alto * 0.72;
  const h = alto * 0.62;
  const corre = (f * 7) % paso;
  let d = `M 0 ${base}`;
  for (let x = -corre; x < ancho + paso; x += paso) {
    if (x > 6 && x < ancho - 16) d += ` L ${x - 6} ${base} L ${x} ${base - h} L ${x + 7} ${base + h * 0.22} L ${x + 14} ${base}`;
  }
  d += ` L ${ancho} ${base}`;
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ display: "block", overflow: "visible" }}>
      <rect x={0} y={0} width={ancho} height={alto} rx={18} fill="rgba(10,18,32,0.88)" stroke="rgba(175,192,216,0.35)" strokeWidth={3} />
      {[0.25, 0.5, 0.75].map((u) => (
        <line key={u} x1={ancho * u} x2={ancho * u} y1={8} y2={alto - 8} stroke="rgba(175,192,216,0.12)" strokeWidth={2} />
      ))}
      <path d={d} stroke={color} strokeWidth={12} fill="none" opacity={0.2} strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// ---------- volante ----------
export const Volante: React.FC<{ tam?: number; giro?: number }> = ({ tam = 300, giro = 0 }) => (
  <svg width={tam} height={tam} viewBox="-200 -200 400 400" style={{ display: "block", overflow: "visible", rotate: `${giro}deg`, filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.5))" }}>
    <defs>
      <linearGradient id="vol-aro" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#3B4C73" />
        <stop offset="100%" stopColor="#17233D" />
      </linearGradient>
    </defs>
    {/* rayos */}
    <path d="M -150 -6 L -40 -14 L -40 22 L -150 30 Z M 150 -6 L 40 -14 L 40 22 L 150 30 Z M -22 40 L 22 40 L 16 156 L -16 156 Z" fill="#2A3A5E" stroke="#0E1830" strokeWidth={5} strokeLinejoin="round" />
    <circle r={166} fill="none" stroke="#0E1830" strokeWidth={46} />
    <circle r={166} fill="none" stroke="url(#vol-aro)" strokeWidth={36} />
    <path d="M -150 -78 A 170 170 0 0 1 -60 -158" stroke="rgba(255,255,255,0.32)" strokeWidth={8} fill="none" strokeLinecap="round" />
    {/* agarres */}
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * 160} -44 A 166 166 0 0 ${s === 1 ? 1 : 0} ${s * 160} 44`} stroke={M.lima} strokeWidth={36} fill="none" strokeLinecap="round" opacity={0.9} />
    ))}
    {/* marca superior */}
    <rect x={-9} y={-186} width={18} height={40} rx={6} fill={M.ambar} />
    {/* centro */}
    <circle r={62} fill="#17233D" stroke="#0E1830" strokeWidth={6} />
    <circle r={44} fill="#22345A" />
    <circle cx={-14} cy={-16} r={12} fill="rgba(255,255,255,0.18)" />
  </svg>
);

// ---------- pedal de freno (apretado 0..1) ----------
export const Pedal: React.FC<{ tam?: number; apretado: number }> = ({ tam = 260, apretado }) => {
  const a = lim(apretado);
  const color = a > 0.4 ? TONO.gaba : "#AFC0D8";
  return (
    <svg width={tam} height={tam} viewBox="0 0 260 260" style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.45))" }}>
      <rect x={6} y={238} width={248} height={14} rx={7} fill="#2A3A5E" />
      <rect x={166} y={4} width={60} height={40} rx={10} fill="#22345A" stroke="#0E1830" strokeWidth={4} />
      <g transform={`rotate(${-10 + 30 * a} 196 26)`}>
        <path d="M 196 26 Q 204 120 124 168" stroke="#0E1830" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d="M 196 26 Q 204 120 124 168" stroke="#6C7EA6" strokeWidth={16} fill="none" strokeLinecap="round" />
        <g transform="translate(112 176) rotate(-34)">
          <rect x={-66} y={-28} width={132} height={56} rx={14} fill={color} stroke="#0E1830" strokeWidth={6} />
          {Array.from({ length: 5 }, (_, i) => (
            <rect key={i} x={-52 + i * 23} y={-17} width={11} height={34} rx={5} fill="rgba(10,18,32,0.5)" />
          ))}
          <rect x={-58} y={-22} width={116} height={6} rx={3} fill="rgba(255,255,255,0.4)" />
        </g>
      </g>
      <circle cx={196} cy={26} r={11} fill="#AFC0D8" stroke="#0E1830" strokeWidth={4} />
      {/* flechas: el pedal sube (se suelta) */}
      {[0, 1].map((i) => (
        <path key={i} d={`M ${30 + i * 34} ${120 - i * 16} l 14 -18 l 14 18`} stroke={TONO.gaba} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={(1 - a) * 0.9} />
      ))}
    </svg>
  );
};

// ---------- barra de ánimo con carita que sube ----------
export const BarraAnimo: React.FC<{ alto?: number; valor: number; f: number }> = ({ alto = 250, valor, f }) => {
  const v = lim(valor);
  const y = lerp(alto - 44, 44, v) + Math.sin(f / 6) * 3 * v;
  return (
    <svg width={110} height={alto} viewBox={`0 0 110 ${alto}`} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id="animo-g" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={TONO.dopamina} />
          <stop offset="100%" stopColor={TONO.serotonina} />
        </linearGradient>
      </defs>
      <rect x={31} y={10} width={48} height={alto - 20} rx={24} fill="rgba(10,18,32,0.9)" stroke="rgba(175,192,216,0.4)" strokeWidth={4} />
      <rect x={37} y={y} width={36} height={Math.max(0, alto - 16 - y)} rx={18} fill="url(#animo-g)" style={{ filter: `drop-shadow(0 0 10px ${TONO.serotonina})` }} />
      <g transform={`translate(55 ${y})`}>
        <circle r={38} fill="#FFD84A" stroke="#B88A12" strokeWidth={4} />
        <circle cx={-13} cy={-8} r={5} fill="#3A2A08" />
        <circle cx={13} cy={-8} r={5} fill="#3A2A08" />
        <path d={`M -16 ${8} Q 0 ${8 + 20 * v} 16 ${8}`} stroke="#3A2A08" strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={-12} cy={-20} r={7} fill="rgba(255,255,255,0.5)" />
      </g>
    </svg>
  );
};

// ---------- memoria de trabajo: cinco casilleros; con THC dos se «despistan» ----------
const FIGURAS = ["M -22 18 L 0 -22 L 22 18 Z", "M -20 -20 H 20 V 20 H -20 Z", "M 0 -24 L 7 -8 L 24 -8 L 10 4 L 16 22 L 0 11 L -16 22 L -10 4 L -24 -8 L -7 -8 Z", "M -24 0 A 24 24 0 1 0 24 0 A 24 24 0 1 0 -24 0 Z", "M 0 -24 L 22 -8 L 14 20 L -14 20 L -22 -8 Z"];
const COLORES = ["#4DD4EC", "#B6F23E", "#FFC53D", "#9B8AFB", "#2FBF9B"];
export const MemoriaTrabajo: React.FC<{ ancho?: number; perdida: number; f: number; barrido?: number }> = ({ ancho = 800, perdida, f, barrido = -1 }) => {
  const W = 800;
  return (
    <svg width={ancho} height={(ancho * 170) / W} viewBox={`0 0 ${W} 170`} style={{ display: "block", overflow: "visible" }}>
      {FIGURAS.map((d, i) => {
        const cx = 80 + i * 160;
        const pierde = i === 1 || i === 3;
        const p = pierde ? lim(perdida * 1.4 - (i === 3 ? 0.4 : 0)) : 0;
        const cerca = barrido >= 0 ? Math.max(0, 1 - Math.abs(barrido * W - cx) / 110) : 0;
        const parpadea = pierde && p >= 1 ? cerca * (0.25 + 0.2 * Math.sin(f * 1.3)) : 0;
        return (
          <g key={i} transform={`translate(${cx} 85)`}>
            <rect x={-66} y={-66} width={132} height={132} rx={26} fill="rgba(10,18,32,0.9)" stroke={p > 0.5 ? M.coral : "rgba(175,192,216,0.45)"} strokeWidth={5} strokeDasharray={p > 0.5 ? "14 10" : undefined} />
            <g opacity={1 - p + parpadea} transform={`translate(0 ${p * 26}) scale(${1.35 * (1 - 0.3 * p)})`}>
              <path d={d} fill={COLORES[i]} stroke="rgba(0,0,0,0.25)" strokeWidth={2} strokeLinejoin="round" />
            </g>
            {p > 0 ? (
              <text x={0} y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill={M.coral} opacity={p * (1 - parpadea * 1.5)}>?</text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- etiqueta de cartón con hilo ----------
export const EtiquetaCarton: React.FC<{ texto?: string; ancho?: number; rot?: number; brillo?: number }> = ({ texto = "SATIVA", ancho = 300, rot = 0, brillo = 0 }) => (
  <svg width={ancho} height={(ancho * 200) / 300} viewBox="0 0 300 200" style={{ display: "block", overflow: "visible", rotate: `${rot}deg`, transformOrigin: "36px 20px", filter: `drop-shadow(0 10px 14px rgba(0,0,0,0.45)) drop-shadow(0 0 ${22 * brillo}px rgba(182,242,62,${0.9 * brillo}))` }}>
    <path d="M 36 20 C 30 -10 10 -30 -10 -46" stroke="#E8DCC0" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M 62 30 L 268 30 Q 286 30 286 48 L 286 162 Q 286 180 268 180 L 62 180 L 14 122 L 14 88 Z" fill="#D9B77E" stroke="#8C6A38" strokeWidth={5} strokeLinejoin="round" />
    <path d="M 62 30 L 268 30 Q 286 30 286 48 L 286 70 L 30 70 Z" fill="rgba(255,255,255,0.14)" />
    <circle cx={46} cy={105} r={12} fill="#0C1628" stroke="#8C6A38" strokeWidth={4} />
    <text x={176} y={122} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#3A2A12" letterSpacing={2}>{texto}</text>
    <rect x={84} y={140} width={184} height={6} rx={3} fill="rgba(58,42,18,0.4)" />
    <rect x={84} y={154} width={120} height={6} rx={3} fill="rgba(58,42,18,0.28)" />
    <rect x={84} y={50} width={90} height={8} rx={4} fill="rgba(58,42,18,0.3)" />
  </svg>
);

// ---------- decorado del lado «activo»: biblioteca, caja con libros ----------
const LOMOS = ["#4DD4EC", "#FF7A66", "#FFC53D", "#9B8AFB", "#2FBF9B", "#F4F7FB", "#FF5E5B", "#B6F23E"];
const Libro: React.FC<{ x: number; base: number; alto: number; ancho?: number; color: string; rot?: number }> = ({ x, base, alto, ancho = 22, color, rot = 0 }) => (
  <g transform={`translate(${x} ${base}) rotate(${rot})`}>
    <rect x={-ancho / 2} y={-alto} width={ancho} height={alto} rx={3} fill={color} />
    <rect x={-ancho / 2} y={-alto + 14} width={ancho} height={7} fill="rgba(0,0,0,0.25)" />
    <rect x={ancho / 2 - 7} y={-alto} width={7} height={alto} rx={3} fill="rgba(0,0,0,0.18)" />
    <rect x={-ancho / 2 + 3} y={-alto + 4} width={3} height={alto - 8} rx={1.5} fill="rgba(255,255,255,0.3)" />
  </g>
);
// Posición (centro) del casillero n de los estantes que ordena Matute: 8 por estante, dos estantes.
export const BIB = { x: 520, ancho: 230, techo: 470, estantes: [680, 860, 1040, 1220], piso: 1380 };
export const casillero = (n: number): P2 => [BIB.x + 28 + (n % 8) * 24.5, BIB.estantes[Math.floor(n / 8) % 2] - 56];
export const Biblioteca: React.FC<{ libros: number }> = ({ libros }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
    <ellipse cx={BIB.x + BIB.ancho / 2} cy={BIB.piso + 6} rx={BIB.ancho * 0.62} ry={16} fill="rgba(0,0,0,0.35)" />
    <rect x={BIB.x - 12} y={BIB.techo - 14} width={BIB.ancho + 24} height={BIB.piso - BIB.techo + 14} rx={8} fill="#6B4A38" />
    <rect x={BIB.x} y={BIB.techo} width={BIB.ancho} height={BIB.piso - BIB.techo - 16} fill="#3E2A22" />
    <rect x={BIB.x - 12} y={BIB.techo - 14} width={BIB.ancho + 24} height={8} rx={4} fill="rgba(255,255,255,0.18)" />
    {/* estantes ya ordenados (abajo) y adorno arriba */}
    {Array.from({ length: 8 }, (_, i) => (
      <Libro key={`c${i}`} x={BIB.x + 28 + i * 24.5} base={BIB.estantes[2]} alto={96 + ((i * 37) % 30)} color={LOMOS[(i + 3) % 8]} />
    ))}
    {Array.from({ length: 7 }, (_, i) => (
      <Libro key={`d${i}`} x={BIB.x + 28 + i * 24.5} base={BIB.estantes[3]} alto={90 + ((i * 53) % 36)} color={LOMOS[(i + 6) % 8]} rot={i === 6 ? 12 : 0} />
    ))}
    <g transform={`translate(${BIB.x + 60} ${BIB.techo - 14})`}>
      <path d="M -26 0 L 26 0 L 20 -44 L -20 -44 Z" fill="#B5683F" />
      <path d="M 0 -44 C -30 -80 -40 -110 -22 -130 C -10 -110 -4 -90 0 -70 C 6 -100 22 -124 40 -128 C 44 -100 26 -70 0 -44 Z" fill="#2F8F6B" />
    </g>
    {/* los que va acomodando */}
    {Array.from({ length: Math.min(16, Math.max(0, libros)) }, (_, n) => {
      const [cx] = casillero(n);
      return <Libro key={n} x={cx} base={BIB.estantes[Math.floor(n / 8)]} alto={98 + ((n * 41) % 32)} color={LOMOS[(n * 3) % 8]} />;
    })}
    {/* tablas */}
    {BIB.estantes.map((y) => (
      <g key={y}>
        <rect x={BIB.x - 4} y={y} width={BIB.ancho + 8} height={16} rx={4} fill="#7A5440" />
        <rect x={BIB.x - 4} y={y} width={BIB.ancho + 8} height={4} rx={2} fill="rgba(255,255,255,0.2)" />
      </g>
    ))}
  </svg>
);
export const CAJA: P2 = [470, 1010]; // punto de donde saca los libros (arriba de la caja)
export const CajaLibros: React.FC<{ quedan: number }> = ({ quedan }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
    <ellipse cx={470} cy={1392} rx={110} ry={14} fill="rgba(0,0,0,0.35)" />
    {Array.from({ length: Math.min(5, Math.max(1, quedan)) }, (_, i) => (
      <Libro key={i} x={420 + i * 25} base={1110} alto={92 + ((i * 29) % 24)} color={LOMOS[(i * 5 + 1) % 8]} rot={(i - 2) * 5} />
    ))}
    <path d="M 390 1090 L 550 1090 L 560 1388 L 380 1388 Z" fill="#C49A62" stroke="#8C6A38" strokeWidth={5} strokeLinejoin="round" />
    <path d="M 390 1090 L 550 1090 L 552 1128 L 388 1128 Z" fill="#A9814C" />
    <path d="M 470 1128 L 470 1388" stroke="#8C6A38" strokeWidth={4} opacity={0.6} />
    <rect x={420} y={1220} width={100} height={60} rx={6} fill="rgba(255,255,255,0.75)" />
    <text x={470} y={1262} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#3A2A12">LIBROS</text>
  </svg>
);

// ---------- escoba entre dos puntos de pantalla (punta del palo → cabezal en el piso) ----------
export const Escoba: React.FC<{ punta: P2; cabezal: P2 }> = ({ punta, cabezal }) => {
  const ang = (Math.atan2(cabezal[1] - punta[1], cabezal[0] - punta[0]) * 180) / Math.PI - 90;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      <line x1={punta[0]} y1={punta[1]} x2={cabezal[0]} y2={cabezal[1]} stroke="#6B4A2C" strokeWidth={20} strokeLinecap="round" />
      <line x1={punta[0]} y1={punta[1]} x2={cabezal[0]} y2={cabezal[1]} stroke="#C99A5E" strokeWidth={13} strokeLinecap="round" />
      <line x1={punta[0] - 3} y1={punta[1]} x2={cabezal[0] - 3} y2={cabezal[1]} stroke="rgba(255,255,255,0.35)" strokeWidth={3} strokeLinecap="round" />
      <g transform={`translate(${cabezal[0]} ${cabezal[1]}) rotate(${ang * 0.45})`}>
        <path d="M -62 -8 L 62 -8 L 78 74 L -78 74 Z" fill="#E9C46A" stroke="#A8862E" strokeWidth={4} strokeLinejoin="round" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={-50 + i * 12.5} y1={0} x2={-64 + i * 16} y2={70} stroke="#A8862E" strokeWidth={3} strokeLinecap="round" />
        ))}
        <rect x={-66} y={-26} width={132} height={26} rx={8} fill="#FF5E5B" stroke="#B83B38" strokeWidth={4} />
        <rect x={-58} y={-22} width={116} height={5} rx={2.5} fill="rgba(255,255,255,0.35)" />
      </g>
    </svg>
  );
};

// Polvo que levanta la escoba (nubecitas en el piso).
export const PolvoEscoba: React.FC<{ x: number; y: number; f: number; fuerza: number }> = ({ x, y, f, fuerza }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 7 }, (_, i) => {
      const vida = 16;
      const u = (((f + i * 5) % vida) + vida) % vida / vida;
      const dir = random(`pe-${i}`) * 2 - 1;
      return <circle key={i} cx={x + dir * 120 * u} cy={y + 50 - u * 40 - random(`pe-y${i}`) * 26} r={10 + 22 * u} fill="rgba(240,230,210,0.55)" opacity={fuerza * (1 - u) * 0.8} />;
    })}
  </svg>
);

// Rayito (para el «modo activo» y la energía).
export const Rayo: React.FC<{ x: number; y: number; tam?: number; color?: string; o?: number; rot?: number }> = ({ x, y, tam = 60, color = "#FFC53D", o = 1, rot = 0 }) => (
  <svg width={tam} height={tam * 1.5} viewBox="-20 -30 40 60" style={{ position: "absolute", left: x - tam / 2, top: y - tam * 0.75, opacity: o, rotate: `${rot}deg`, overflow: "visible", filter: `drop-shadow(0 0 8px ${color})` }}>
    <path d="M 6 -30 L -14 4 L -1 4 L -7 30 L 15 -6 L 2 -6 Z" fill={color} stroke="#8A5A00" strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);
