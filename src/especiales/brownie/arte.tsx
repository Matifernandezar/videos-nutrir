// Arte de «La trampa del brownie: por qué pega distinto» (Plato Lógico).
// Brownie y plato, reloj de pared, mapa del cuerpo con las dos rutas, curvas de efecto, hígado-laboratorio, barrera y camión.
import React from "react";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { CerebroDetallado } from "../kit";
import { M } from "../matute/arte";
import { Molecula } from "../indica/arte";

export type P2 = [number, number];
export const ORO = "#FFC53D";
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lim = (x: number) => Math.min(1, Math.max(0, x));

// ---------- brownie (bloque de chocolate con la tapa craquelada) ----------
export const Brownie: React.FC<{ tam?: number; mordido?: number; id?: string; brillo?: number }> = ({ tam = 90, mordido = 0, id = "bw", brillo = 0 }) => (
  <svg width={tam} height={tam * 0.8} viewBox="-50 -40 100 80" style={{ overflow: "visible", display: "block", filter: brillo > 0 ? `drop-shadow(0 0 ${10 * brillo}px ${ORO})` : undefined }}>
    <defs>
      <mask id={`${id}-m`}>
        <rect x={-60} y={-50} width={120} height={100} fill="#fff" />
        {mordido > 0 ? (
          <g fill="#000">
            <circle cx={40} cy={-22} r={20 * mordido + 6} />
            <circle cx={22} cy={-30} r={14 * mordido + 4} />
            <circle cx={46} cy={0} r={13 * mordido + 4} />
          </g>
        ) : null}
      </mask>
    </defs>
    <g mask={`url(#${id}-m)`}>
      <path d="M -44 -6 L -30 -30 L 44 -30 L 36 -6 Z" fill="#7A4A2C" />
      <path d="M -44 -6 L 36 -6 L 36 30 L -44 30 Z" fill="#4A2A18" />
      <path d="M 36 -6 L 44 -30 L 44 8 L 36 30 Z" fill="#3A2012" />
      <path d="M -44 -6 L 36 -6" stroke="#9A6440" strokeWidth={3} strokeLinecap="round" />
      <path d="M -22 -22 L -10 -16 L 4 -24 M 14 -14 L 26 -20" stroke="#5A3420" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      {[[-28, 8], [-6, 18], [16, 6], [-16, 0], [24, 20]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={5} ry={3.6} fill="#2A160C" />
      ))}
    </g>
  </svg>
);

// Brownie como grupo SVG (para la mano del personaje): `resto` 1 = entero, 0.5 = medio pedazo.
export const BrownieG: React.FC<{ escala?: number; resto?: number }> = ({ escala = 1, resto = 1 }) => {
  const x1 = -44 + 80 * resto;
  return (
    <g transform={`scale(${escala})`}>
      <path d={`M -44 -6 L -30 -30 L ${x1 + 8} -30 L ${x1} -6 Z`} fill="#7A4A2C" />
      <path d={`M -44 -6 L ${x1} -6 L ${x1} 30 L -44 30 Z`} fill="#4A2A18" />
      <path d={`M ${x1} -6 L ${x1 + 8} -30 L ${x1 + 8} 8 L ${x1} 30 Z`} fill="#3A2012" />
      <path d={`M -44 -6 L ${x1} -6`} stroke="#9A6440" strokeWidth={3} strokeLinecap="round" />
      {[[-28, 8], [-6, 18], [-16, 0]]
        .filter(([x]) => x < x1 - 5)
        .map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={5} ry={3.6} fill="#2A160C" />
        ))}
    </g>
  );
};

// Plato sobre la falda: `porciones` enteras + migas de las que ya se comió.
export const Plato: React.FC<{ ancho?: number; porciones: number; migas?: number }> = ({ ancho = 210, porciones, migas = 0 }) => (
  <div style={{ position: "relative", width: ancho, height: ancho * 0.5 }}>
    <svg width={ancho} height={ancho * 0.5} viewBox="-105 -40 210 105" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <ellipse cx={0} cy={36} rx={100} ry={18} fill="rgba(0,0,0,0.3)" />
      <ellipse cx={0} cy={26} rx={102} ry={24} fill="#C9D3E2" />
      <ellipse cx={0} cy={22} rx={102} ry={24} fill="#F4F7FB" />
      <ellipse cx={0} cy={22} rx={74} ry={15} fill="#E3E9F2" />
      {migas > 0
        ? [[-52, 20], [-38, 26], [-60, 26], [-44, 15], [-30, 19]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.2 - (i % 2)} fill="#4A2A18" opacity={lim(migas)} />)
        : null}
      {migas > 1
        ? [[44, 20], [30, 26], [56, 25], [38, 15]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3 - (i % 2)} fill="#4A2A18" opacity={lim(migas - 1)} />)
        : null}
    </svg>
    {/* las porciones APOYADAS en el plato: la base del brownie cae sobre el centro del plato, con su sombra de contacto */}
    {porciones >= 1 ? <div style={{ position: "absolute", left: ancho * (porciones >= 2 ? 0.14 : 0.52), top: ancho * 0.255, width: ancho * (porciones >= 2 ? 0.72 : 0.36), height: ancho * 0.07, borderRadius: "50%", background: "rgba(40,20,10,0.45)", filter: `blur(${(ancho * 0.012).toFixed(1)}px)` }} /> : null}
    {porciones >= 2 ? (
      <div style={{ position: "absolute", left: ancho * 0.1, top: ancho * 0.005 }}>
        <Brownie tam={ancho * 0.4} id="pl-a" />
      </div>
    ) : null}
    {porciones >= 1 ? (
      <div style={{ position: "absolute", left: ancho * 0.5, top: ancho * 0.005 }}>
        <Brownie tam={ancho * 0.4} id="pl-b" />
      </div>
    ) : null}
  </div>
);

// ---------- reloj de pared (las agujas giran con `horas`; `giro` = estela de movimiento) ----------
export const RelojPared: React.FC<{ x: number; y: number; r?: number; horas: number; giro?: number }> = ({ x, y, r = 80, horas, giro = 0 }) => (
  <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{ position: "absolute", left: x - r * 1.3, top: y - r * 1.3, overflow: "visible" }}>
    <circle r={r + 8} cx={3} cy={8} fill="rgba(0,0,0,0.3)" />
    <circle r={r + 6} fill="#22314F" />
    <circle r={r - 4} fill="#F4F7FB" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={Math.sin(a) * (r - 16)} y1={-Math.cos(a) * (r - 16)} x2={Math.sin(a) * (r - (i % 3 === 0 ? 30 : 24))} y2={-Math.cos(a) * (r - (i % 3 === 0 ? 30 : 24))} stroke="#22314F" strokeWidth={i % 3 === 0 ? 6 : 3} strokeLinecap="round" />;
    })}
    {giro > 0.02 ? <circle r={r - 34} fill="none" stroke="#9B8AFB" strokeWidth={r * 0.5} opacity={0.28 * giro} strokeDasharray={`${r * 0.9} ${r * 0.5}`} transform={`rotate(${(horas * 360) % 360})`} /> : null}
    <line x1={0} y1={0} x2={0} y2={-(r - 44)} stroke="#22314F" strokeWidth={9} strokeLinecap="round" transform={`rotate(${horas * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-(r - 22)} stroke="#FF5E5B" strokeWidth={6} strokeLinecap="round" transform={`rotate(${horas * 360})`} />
    <circle r={8} fill="#22314F" />
  </svg>
);

// ---------- mapa del cuerpo (coordenadas locales 600 × 1080) ----------
export type Organo = "pulmones" | "estomago" | "intestino" | "higado";
export const MAPA = { x: 150, y: 318, k: 0.96 };
export const enMapa = (p: P2): P2 => [MAPA.x + p[0] * MAPA.k, MAPA.y + p[1] * MAPA.k];
export const PUNTO = {
  boca: [300, 262] as P2,
  cerebro: [300, 160] as P2,
  estomago: [378, 708] as P2,
  intestino: [300, 930] as P2,
  higado: [205, 700] as P2,
};
export const RUTA_PULMON_I: P2[] = [[205, 500], [300, 430], [300, 290], [300, 170]];
export const RUTA_PULMON_D: P2[] = [[395, 500], [300, 430], [300, 290], [300, 170]];
export const RUTA_ESOFAGO: P2[] = [[300, 262], [300, 600], [326, 652], [378, 708]];
export const RUTA_INTESTINO: P2[] = [[378, 708], [410, 786], [436, 825], [380, 860], [220, 860], [162, 895], [220, 930], [380, 930], [438, 965], [380, 1000], [240, 1000]];
export const RUTA_PORTA: P2[] = [[240, 1000], [150, 960], [128, 860], [160, 780], [205, 700]];
export const RUTA_SUBIDA: P2[] = [[205, 700], [222, 600], [300, 500], [300, 290], [300, 170]];
// Punto a la fracción u (0..1) de una ruta, medido por longitud.
export const enRuta = (pts: P2[], u: number): P2 => {
  const largos = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let resto = lim(u) * largos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < largos.length; i++) {
    if (resto <= largos[i]) return [lerp(pts[i][0], pts[i + 1][0], resto / largos[i]), lerp(pts[i][1], pts[i + 1][1], resto / largos[i])];
    resto -= largos[i];
  }
  return pts[pts.length - 1];
};
const camino = (pts: P2[]) => pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");

const ORG = {
  pulmones: { base: "#24486B", luz: "#4DD4EC" },
  estomago: { base: "#5A3B3A", luz: "#FF9F6B" },
  intestino: { base: "#57403A", luz: "#FFB36B" },
  higado: { base: "#5A2A26", luz: "#FF6B5B" },
};
const mezclaColor = (a: string, b: string, u: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(h(a, i), h(b, i), lim(u)))).join(",")})`;
};

export const CuerpoMapa: React.FC<{ luz?: Partial<Record<Organo, number>>; cerebro?: number; f: number; rutas?: { rapida?: number; lenta?: number } }> = ({ luz = {}, cerebro = 0, f, rutas = {} }) => {
  const { x, y, k } = MAPA;
  const o = (n: Organo) => luz[n] ?? 0;
  const relleno = (n: Organo) => mezclaColor(ORG[n].base, ORG[n].luz, o(n) * (0.82 + 0.18 * Math.sin(f / 5)));
  const halo = (n: Organo) => (o(n) > 0.05 ? `drop-shadow(0 0 ${14 * o(n)}px ${ORG[n].luz})` : undefined);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 600 * k, height: 1080 * k }}>
      <svg width={600 * k} height={1080 * k} viewBox="0 0 600 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="cm-piel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(77,212,236,0.16)" />
            <stop offset="100%" stopColor="rgba(77,212,236,0.05)" />
          </linearGradient>
        </defs>
        {/* silueta */}
        <g fill="url(#cm-piel)" stroke="rgba(120,200,235,0.55)" strokeWidth={4} strokeLinejoin="round">
          <path d="M 262 300 L 262 332 C 180 342 92 362 80 470 L 80 1000 Q 80 1070 150 1070 L 450 1070 Q 520 1070 520 1000 L 520 470 C 508 362 420 342 338 332 L 338 300 Z" />
          <circle cx={300} cy={160} r={142} />
        </g>
        {/* rutas dibujadas (punteadas) */}
        {rutas.rapida ? (
          <g fill="none" stroke={M.celeste} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 16" opacity={0.8 * rutas.rapida}>
            <path d={camino(RUTA_PULMON_I)} strokeDashoffset={-f * 2.4} />
            <path d={camino(RUTA_PULMON_D)} strokeDashoffset={-f * 2.4} />
          </g>
        ) : null}
        {/* esófago */}
        <path d="M 300 262 L 300 600 Q 304 650 352 672" fill="none" stroke="#7A5A58" strokeWidth={16} strokeLinecap="round" opacity={0.75} />
        {/* pulmones */}
        <g fill={relleno("pulmones")} stroke="rgba(160,225,245,0.6)" strokeWidth={3} style={{ filter: halo("pulmones") }}>
          <path d="M 272 392 C 226 372 152 430 146 566 C 144 618 204 628 272 596 Z" />
          <path d="M 328 392 C 374 372 448 430 454 566 C 456 618 396 628 328 596 Z" />
        </g>
        <g fill="none" stroke="rgba(10,18,32,0.35)" strokeWidth={4} strokeLinecap="round">
          <path d="M 262 440 C 230 450 200 480 190 540 M 262 500 C 240 510 222 530 214 570" />
          <path d="M 338 440 C 370 450 400 480 410 540 M 338 500 C 360 510 378 530 386 570" />
        </g>
        {/* intestino */}
        <path d="M 400 786 C 452 800 452 852 380 860 L 220 860 C 146 866 146 924 220 930 L 380 930 C 454 936 454 994 380 1000 L 236 1000" fill="none" stroke="rgba(10,18,32,0.5)" strokeWidth={46} strokeLinecap="round" />
        <path d="M 400 786 C 452 800 452 852 380 860 L 220 860 C 146 866 146 924 220 930 L 380 930 C 454 936 454 994 380 1000 L 236 1000" fill="none" stroke={relleno("intestino")} strokeWidth={36} strokeLinecap="round" style={{ filter: halo("intestino") }} />
        {/* vena porta (del intestino al hígado) */}
        <path d={camino(RUTA_PORTA)} fill="none" stroke="#B5564E" strokeWidth={7} strokeLinecap="round" strokeDasharray="2 13" opacity={0.4 + 0.6 * o("higado")} strokeDashoffset={-f * 1.2} />
        {/* estómago */}
        <path d="M 330 646 C 400 610 458 652 446 724 C 436 786 352 794 320 752 C 298 722 298 664 330 646 Z" fill={relleno("estomago")} stroke="rgba(255,200,170,0.6)" strokeWidth={3} style={{ filter: halo("estomago") }} />
        {/* hígado */}
        <path d="M 122 668 C 170 622 280 626 306 660 C 306 724 232 776 138 764 C 104 744 104 694 122 668 Z" fill={relleno("higado")} stroke="rgba(255,170,160,0.6)" strokeWidth={3} style={{ filter: halo("higado") }} />
        <path d="M 150 676 C 190 654 240 654 272 668" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={6} strokeLinecap="round" />
        {rutas.lenta ? <path d={camino(RUTA_SUBIDA)} fill="none" stroke={ORO} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 16" opacity={0.8 * rutas.lenta} strokeDashoffset={-f * 1.2} /> : null}
      </svg>
      <div style={{ position: "absolute", left: (300 - 119) * k, top: (160 - 84) * k, filter: cerebro < 0.2 ? "saturate(0.55) brightness(0.8)" : undefined }}>
        <CerebroDetallado ancho={230 * k} actividad={cerebro} id="cm-cer" />
      </div>
    </div>
  );
};

// ---------- cronómetro ----------
export const Cronometro: React.FC<{ r?: number; u: number; color?: string }> = ({ r = 100, u, color = M.celeste }) => (
  <svg width={r * 2.4} height={r * 2.7} viewBox={`${-r * 1.2} ${-r * 1.5} ${r * 2.4} ${r * 2.7}`} style={{ overflow: "visible", display: "block" }}>
    <rect x={-14} y={-r - 34} width={28} height={30} rx={6} fill="#AFC0D8" />
    <rect x={-30} y={-r - 46} width={60} height={18} rx={9} fill="#F4F7FB" />
    <circle r={r} fill="rgba(10,18,32,0.92)" stroke={color} strokeWidth={8} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
    <path d={`M 0 0 L 0 ${-(r - 16)} A ${r - 16} ${r - 16} 0 ${u % 1 > 0.5 ? 1 : 0} 1 ${Math.sin(2 * Math.PI * u) * (r - 16)} ${-Math.cos(2 * Math.PI * u) * (r - 16)} Z`} fill={color} opacity={0.28} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return <line key={i} x1={Math.sin(a) * (r - 12)} y1={-Math.cos(a) * (r - 12)} x2={Math.sin(a) * (r - 24)} y2={-Math.cos(a) * (r - 24)} stroke="#AFC0D8" strokeWidth={4} strokeLinecap="round" />;
    })}
    <line x1={0} y1={0} x2={0} y2={-(r - 26)} stroke="#F4F7FB" strokeWidth={7} strokeLinecap="round" transform={`rotate(${u * 360})`} />
    <circle r={9} fill="#F4F7FB" />
  </svg>
);

// ---------- curvas de efecto en el tiempo (cualitativas; eje ≈ 6 h) ----------
// Inhalado: efecto en minutos, máximo a los 20–30 min, baja en 2–3 h. Comido: arranca a los 30–90 min, máximo a las 2–4 h [Barrus 2016].
export const curvaRapida = (t: number) => (t <= 0 ? 0 : 0.56 * (t / 0.07) * Math.exp(1 - t / 0.07));
export const curvaLenta = (t: number) => {
  const s = (t - 0.11) / 0.34;
  return s <= 0 ? 0 : 0.96 * Math.pow(s * Math.exp(1 - s), 2.3);
};
export const CurvaEfecto: React.FC<{ x: number; y: number; ancho: number; alto: number; o?: number; rapida?: number; lenta?: number; fantasma?: boolean; marcas?: boolean; titulo?: string }> = ({ x, y, ancho, alto, o = 1, rapida = 0, lenta = 0, fantasma = false, marcas = true, titulo = "Efecto" }) => {
  const N = 90;
  const pt = (fn: (t: number) => number, i: number): P2 => [(i / N) * ancho, alto - fn(i / N) * alto];
  const linea = (fn: (t: number) => number, u: number) => Array.from({ length: Math.max(2, Math.round(lim(u) * N) + 1) }, (_, i) => pt(fn, i)).map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const punta = (fn: (t: number) => number, u: number) => pt(fn, Math.round(lim(u) * N));
  return (
    <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: o }}>
      <rect x={-18} y={-44} width={ancho + 36} height={alto + 96} rx={22} fill="rgba(10,18,32,0.78)" stroke="rgba(175,192,216,0.25)" strokeWidth={3} />
      <text x={0} y={-12} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={24} fill="#AFC0D8">{titulo}</text>
      <path d={`M 0 0 L 0 ${alto} L ${ancho} ${alto}`} fill="none" stroke="#AFC0D8" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {marcas
        ? [2, 4, 6].map((h) => (
            <g key={h}>
              <line x1={(h / 6) * ancho} y1={alto} x2={(h / 6) * ancho} y2={alto + 10} stroke="#AFC0D8" strokeWidth={3} />
              <text x={(h / 6) * ancho} y={alto + 36} textAnchor={h === 6 ? "end" : "middle"} fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={22} fill="#AFC0D8">{h} h</text>
            </g>
          ))
        : null}
      {fantasma ? <path d={linea(curvaRapida, 1)} fill="none" stroke={M.celeste} strokeWidth={5} strokeDasharray="6 10" strokeLinecap="round" opacity={0.55} /> : null}
      {rapida > 0 ? (
        <>
          <path d={`${linea(curvaRapida, rapida)} L ${punta(curvaRapida, rapida)[0]} ${alto} L 0 ${alto} Z`} fill={M.celeste} opacity={0.16} />
          <path d={linea(curvaRapida, rapida)} fill="none" stroke={M.celeste} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${M.celeste})` }} />
          <circle cx={punta(curvaRapida, rapida)[0]} cy={punta(curvaRapida, rapida)[1]} r={9} fill="#F4F7FB" />
        </>
      ) : null}
      {lenta > 0 ? (
        <>
          <path d={`${linea(curvaLenta, lenta)} L ${punta(curvaLenta, lenta)[0]} ${alto} L 0 ${alto} Z`} fill={ORO} opacity={0.16} />
          <path d={linea(curvaLenta, lenta)} fill="none" stroke={ORO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${ORO})` }} />
          <circle cx={punta(curvaLenta, lenta)[0]} cy={punta(curvaLenta, lenta)[1]} r={10} fill="#F4F7FB" />
        </>
      ) : null}
    </svg>
  );
};

// ---------- moléculas con etiqueta: THC (lima, como en el canal) y 11-hidroxi-THC (dorada, con el OH nuevo) ----------
export const Mol: React.FC<{ tipo: "thc" | "oh"; tam?: number; brillo?: number; rot?: number }> = ({ tipo, tam = 130, brillo = 1, rot = 0 }) => (
  <div style={{ position: "relative", width: tam, rotate: `${rot}deg` }}>
    <div style={{ filter: tipo === "oh" ? "hue-rotate(-46deg) saturate(1.7) brightness(1.1)" : undefined }}>
      <Molecula tipo="thc" tam={tam} brillo={brillo} />
    </div>
    {tipo === "oh" ? (
      <div style={{ position: "absolute", left: tam * 0.84, top: -tam * 0.16, width: tam * 0.3, height: tam * 0.3, borderRadius: "50%", background: ORO, border: "3px solid #FFF3C4", boxShadow: `0 0 ${14 * brillo}px ${ORO}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tam * 0.14, color: "#3A2500" }}>OH</div>
    ) : null}
  </div>
);

export const FichaMol: React.FC<{ tipo: "thc" | "oh"; nombre: string; nota?: string; ancho?: number }> = ({ tipo, nombre, nota, ancho = 320 }) => {
  const color = tipo === "oh" ? ORO : M.celeste;
  return (
    <div style={{ width: ancho, padding: "30px 12px 14px", borderRadius: 26, background: "rgba(10,18,32,0.92)", border: `5px solid ${color}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, boxShadow: `0 10px 30px rgba(0,0,0,0.45), 0 0 28px ${color}55` }}>
      <div style={{ height: 96, display: "flex", alignItems: "center", paddingRight: tipo === "oh" ? 26 : 0 }}>
        <Mol tipo={tipo} tam={170} />
      </div>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 36, color: M.tinta, whiteSpace: "nowrap" }}>{nombre}</div>
      {nota ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color, whiteSpace: "nowrap", marginTop: -8 }}>{nota}</div> : null}
    </div>
  );
};

// ---------- hígado grande (laboratorio) con cinta transportadora ----------
export const HigadoLab: React.FC<{ f: number; luz?: number }> = ({ f, luz = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <radialGradient id="hl-cuerpo" cx="38%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#C55A48" />
        <stop offset="55%" stopColor="#8E3B2E" />
        <stop offset="100%" stopColor="#5A2019" />
      </radialGradient>
      <clipPath id="hl-clip">
        <path d="M 96 610 C 190 430 620 400 960 500 C 1020 540 1010 640 960 720 C 840 900 520 1060 250 1040 C 110 1010 50 760 96 610 Z" />
      </clipPath>
    </defs>
    <path d="M 96 610 C 190 430 620 400 960 500 C 1020 540 1010 640 960 720 C 840 900 520 1060 250 1040 C 110 1010 50 760 96 610 Z" fill="url(#hl-cuerpo)" stroke="#FFB0A4" strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${18 + 26 * luz}px rgba(255,107,91,${0.35 + 0.4 * luz}))` }} />
    <g clipPath="url(#hl-clip)">
      <path d="M 170 560 C 330 470 640 450 900 520" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={16} strokeLinecap="round" />
      <path d="M 560 420 C 520 560 560 760 470 1060" fill="none" stroke="rgba(60,16,12,0.35)" strokeWidth={10} strokeLinecap="round" />
      {/* cinta transportadora */}
      <rect x={40} y={798} width={1000} height={44} fill="#2A1A22" />
      <rect x={40} y={798} width={1000} height={8} fill="rgba(255,255,255,0.18)" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={40 + ((i * 50 + f * 3) % 1050) - 20} y={812} width={24} height={18} rx={4} fill="#4A3440" />
      ))}
    </g>
  </svg>
);

// Enzima: dos «mordazas» que se cierran sobre la molécula (cierre 0..1).
export const Enzima: React.FC<{ x: number; y: number; cierre: number; activa?: number }> = ({ x, y, cierre, activa = 0 }) => {
  const sep = lerp(118, 62, lim(cierre));
  const color = mezclaColor("#7C6CF0", "#C9BEFF", activa);
  return (
    <svg width={300} height={420} viewBox="-150 -210 300 420" style={{ position: "absolute", left: x - 150, top: y - 210, overflow: "visible", filter: `drop-shadow(0 0 ${8 + 22 * activa}px #9B8AFB)` }}>
      {[-1, 1].map((l) => (
        <g key={l} transform={`translate(0 ${l * sep})`}>
          <path d={`M -112 ${l * 62} C -122 ${l * 8} -70 ${-l * 30} -34 ${-l * 4} C -16 ${l * 10} 16 ${l * 10} 34 ${-l * 4} C 70 ${-l * 30} 122 ${l * 8} 112 ${l * 62} C 60 ${l * 96} -60 ${l * 96} -112 ${l * 62} Z`} fill={color} stroke="#E4DEFF" strokeWidth={4} strokeLinejoin="round" />
          <ellipse cx={-52} cy={l * 46} rx={26} ry={10} fill="rgba(255,255,255,0.25)" />
        </g>
      ))}
    </svg>
  );
};

// ---------- barrera hematoencefálica: fila de células con compuertas ----------
export const COMPUERTAS = [350, 540, 730];
export const MuroBarrera: React.FC<{ y: number; alto?: number; f: number; abre?: number }> = ({ y, alto = 74, f, abre = 0 }) => {
  const bordes = [30, ...COMPUERTAS.flatMap((c) => [c - 52, c + 52]), 1050];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <rect x={0} y={y + alto} width={1080} height={236} fill="rgba(255,94,91,0.13)" />
      <rect x={0} y={y + alto + 232} width={1080} height={5} fill="rgba(255,94,91,0.4)" />
      {Array.from({ length: 9 }, (_, i) => {
        const gx = ((i * 137 + f * 2.2) % 1180) - 50;
        return <ellipse key={i} cx={gx} cy={y + alto + 40 + ((i * 53) % 170)} rx={20} ry={11} fill="rgba(255,94,91,0.28)" stroke="rgba(255,140,130,0.4)" strokeWidth={3} />;
      })}
      {[0, 1, 2, 3].map((i) => {
        const x0 = bordes[i * 2];
        const x1 = bordes[i * 2 + 1];
        return (
          <g key={i}>
            <rect x={x0} y={y} width={x1 - x0} height={alto} rx={26} fill="#5E50C8" stroke="#C9BEFF" strokeWidth={4} />
            <rect x={x0 + 14} y={y + 8} width={x1 - x0 - 28} height={10} rx={5} fill="rgba(255,255,255,0.25)" />
            <ellipse cx={(x0 + x1) / 2} cy={y + alto / 2 + 6} rx={Math.min(40, (x1 - x0) / 5)} ry={15} fill="#3E3396" />
          </g>
        );
      })}
      {COMPUERTAS.map((c, i) => (
        <g key={i}>
          <rect x={c - 46} y={y + 24} width={46 - 40 * abre} height={alto - 48} rx={8} fill={ORO} opacity={0.85} />
          <rect x={c + 40 * abre} y={y + 24} width={46 - 40 * abre} height={alto - 48} rx={8} fill={ORO} opacity={0.85} />
        </g>
      ))}
      <text x={40} y={y + alto + 222} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={26} fill="rgba(255,170,160,0.9)">sangre</text>
    </svg>
  );
};

// ---------- camión de reparto (va hacia la izquierda) ----------
export const Camion: React.FC<{ tam?: number; f: number; texto?: string }> = ({ tam = 230, f, texto = "#2" }) => (
  <svg width={tam} height={tam * 0.56} viewBox="-115 -70 230 130" style={{ overflow: "visible", display: "block", translate: `0 ${Math.sin(f / 1.6) * 1.5}px` }}>
    <rect x={-40} y={-66} width={150} height={96} rx={10} fill={ORO} stroke="#7A4E00" strokeWidth={4} />
    <rect x={-34} y={-60} width={138} height={14} rx={7} fill="rgba(255,255,255,0.35)" />
    <text x={35} y={6} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={54} fill="#3A2500">{texto}</text>
    <path d="M -40 -40 L -84 -40 Q -98 -40 -104 -24 L -112 2 L -112 30 L -40 30 Z" fill="#FF5E5B" stroke="#8A2220" strokeWidth={4} strokeLinejoin="round" />
    <path d="M -50 -30 L -82 -30 Q -90 -30 -94 -20 L -100 -4 L -50 -4 Z" fill="#BFE9F7" />
    <rect x={-116} y={18} width={14} height={10} rx={3} fill="#FFF3A8" />
    <rect x={-112} y={30} width={224} height={10} rx={5} fill="#22314F" />
    {[-74, 66].map((cx) => (
      <g key={cx} transform={`translate(${cx} 40) rotate(${-f * 14})`}>
        <circle r={20} fill="#1B2740" stroke="#0A1220" strokeWidth={3} />
        <circle r={8} fill="#AFC0D8" />
        <line x1={-14} y1={0} x2={14} y2={0} stroke="#AFC0D8" strokeWidth={3} />
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <line key={i} x1={124 + i * 16} y1={-40 + i * 26} x2={150 + i * 16 + ((f * 5 + i * 9) % 22)} y2={-40 + i * 26} stroke="rgba(244,247,251,0.6)" strokeWidth={5} strokeLinecap="round" />
    ))}
  </svg>
);
