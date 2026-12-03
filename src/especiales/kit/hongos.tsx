// Kit de hongos: especies ilustradas (con cara opcional para el humor), hongo pixelado genérico de videojuego,
// canasta de mimbre, bandeja sellada de supermercado y la amatoxina (péptido cíclico con puente).
// Todo en coordenadas de pantalla: (x, y) = punto donde el hongo apoya en el suelo (centro del pie).
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

type P2 = [number, number];
export type EspecieHongo = "champinon" | "psilocybe" | "galerina" | "phalloides" | "muscaria";
export type CaraHongo = "feliz" | "mareado" | "malvado" | "asustado" | "serio";

type Forma = {
  pie: { ancho: number; alto: number; base?: number; color: [string, string]; anillo?: number; volva?: boolean; bulbo?: boolean; ondula?: number };
  sombrero: { ancho: number; alto: number; y: number; color: [string, string, string]; punta?: number; laminas: string; verrugas?: boolean; manchas?: string };
  cara: { y: number; k: number; enSombrero?: boolean };
};
// Lienzo propio: 240 × 300 unidades, base en (0, 0) y hacia arriba negativo.
export const FORMAS_HONGO: Record<EspecieHongo, Forma> = {
  champinon: {
    pie: { ancho: 58, alto: 118, base: 64, color: ["#FBF7F0", "#D8CCBC"], anillo: 92 },
    sombrero: { ancho: 190, alto: 92, y: -112, color: ["#FFFDF8", "#EFE6D8", "#C9B9A4"], laminas: "#A8796A", manchas: "rgba(160,130,100,0.18)" },
    cara: { y: -58, k: 1 },
  },
  psilocybe: {
    pie: { ancho: 20, alto: 196, base: 24, color: ["#F3E6D2", "#C9B293"], ondula: 8 },
    sombrero: { ancho: 120, alto: 82, y: -188, color: ["#E2A866", "#B7793F", "#6E4220"], punta: 14, laminas: "#4A3426" },
    cara: { y: -206, k: 0.62, enSombrero: true },
  },
  galerina: {
    pie: { ancho: 22, alto: 178, base: 28, color: ["#E9C99A", "#7A5230"], anillo: 120, ondula: 5 },
    sombrero: { ancho: 128, alto: 66, y: -172, color: ["#E39A48", "#C27A2E", "#7E451A"], laminas: "#9C6A2E" },
    cara: { y: -194, k: 0.66, enSombrero: true },
  },
  phalloides: {
    pie: { ancho: 36, alto: 172, base: 46, color: ["#F7F6EC", "#D3D6BE"], anillo: 140, volva: true },
    sombrero: { ancho: 184, alto: 80, y: -168, color: ["#D9D98E", "#A8AE5C", "#6E7A36"], laminas: "#F6F3E8" },
    cara: { y: -196, k: 0.86, enSombrero: true },
  },
  muscaria: {
    pie: { ancho: 40, alto: 160, base: 62, color: ["#FFFFFF", "#DAD6CC"], anillo: 124, bulbo: true },
    sombrero: { ancho: 200, alto: 96, y: -156, color: ["#FF6A55", "#E8322B", "#A3141A"], laminas: "#FFF6E8", verrugas: true },
    cara: { y: -76, k: 0.78 },
  },
};
export const NOMBRE_HONGO: Record<EspecieHongo, string> = {
  champinon: "Champiñón",
  psilocybe: "Psilocybe",
  galerina: "Galerina marginata",
  phalloides: "Amanita phalloides",
  muscaria: "Amanita muscaria",
};
const VERRUGAS: [number, number, number][] = [
  [-62, -34, 11], [-20, -64, 13], [30, -52, 10], [66, -26, 12], [-38, -12, 8], [8, -24, 9], [-80, -8, 7], [50, -8, 7], [0, -80, 8], [84, -6, 6],
];

const Cara: React.FC<{ tipo: CaraHongo; y: number; k: number; f: number; tinta?: string }> = ({ tipo, y, k, f, tinta = "#2A1A12" }) => {
  const ojo = (lado: 1 | -1) => {
    const cx = lado * 17;
    if (tipo === "mareado") {
      const g = (f * 9 * lado) % 360;
      return (
        <g key={lado} transform={`translate(${cx} 0) rotate(${g})`}>
          <path d="M 0 0 C 3 -1 4 3 1 5 C -4 7 -8 2 -6 -3 C -3 -9 6 -9 9 -3 C 12 4 6 11 -1 11" fill="none" stroke={tinta} strokeWidth={2.6} strokeLinecap="round" />
        </g>
      );
    }
    const alto = tipo === "malvado" ? 5 : tipo === "asustado" ? 11 : 9;
    return (
      <g key={lado}>
        <ellipse cx={cx} cy={0} rx={tipo === "asustado" ? 8 : 6.5} ry={alto} fill={tinta} />
        <circle cx={cx - 2} cy={-3} r={2.4} fill="#FFFFFF" />
        {tipo === "malvado" ? <path d={`M ${cx + 10 * lado} -15 L ${cx - 9 * lado} -8`} stroke={tinta} strokeWidth={4} strokeLinecap="round" /> : null}
        {tipo === "serio" ? <path d={`M ${cx - 9} -13 L ${cx + 9} -13`} stroke={tinta} strokeWidth={3.5} strokeLinecap="round" /> : null}
      </g>
    );
  };
  const boca =
    tipo === "feliz" ? <path d="M -12 12 Q 0 24 12 12" fill="#8E3B2E" stroke={tinta} strokeWidth={2.5} strokeLinejoin="round" />
    : tipo === "mareado" ? <path d={`M -12 15 Q -6 ${10 + 3 * Math.sin(f / 3)} 0 15 Q 6 ${20 - 3 * Math.sin(f / 3)} 12 14`} fill="none" stroke={tinta} strokeWidth={3} strokeLinecap="round" />
    : tipo === "malvado" ? <path d="M -13 11 Q 2 22 14 8 Q 2 15 -13 11 Z" fill={tinta} />
    : tipo === "asustado" ? <ellipse cx={0} cy={17} rx={5} ry={7} fill={tinta} />
    : <path d="M -9 15 L 9 15" stroke={tinta} strokeWidth={3} strokeLinecap="round" />;
  return (
    <g transform={`translate(0 ${y}) scale(${k})`}>
      {tipo === "feliz" ? (
        <>
          <ellipse cx={-27} cy={10} rx={7} ry={4.5} fill="#FF8C8C" opacity={0.55} />
          <ellipse cx={27} cy={10} rx={7} ry={4.5} fill="#FF8C8C" opacity={0.55} />
        </>
      ) : null}
      {ojo(-1)}
      {ojo(1)}
      {boca}
    </g>
  );
};

// ---------- hongo ilustrado ----------
// `alto` = px en pantalla del lienzo (280 unidades de la base al techo). `cara` agrega ojos y boca;
// `inclina` (grados) lo balancea desde la base; `aplasta` (−0.3..0.3) lo achata o estira (saltitos); `brillo` = halo.
// `corte` 0..1 lo muestra cortado al medio (se ve la carne blanca adentro).
export const Hongo: React.FC<{ especie: EspecieHongo; x: number; y: number; alto?: number; cara?: CaraHongo; inclina?: number; aplasta?: number; brillo?: number; colorBrillo?: string; o?: number; sombra?: boolean; id?: string; espejo?: boolean }> = ({
  especie, x, y, alto = 280, cara, inclina = 0, aplasta = 0, brillo = 0, colorBrillo = "#FFE08A", o = 1, sombra = true, id = "h", espejo = false,
}) => {
  const f = useCurrentFrame();
  const F = FORMAS_HONGO[especie];
  const k = alto / 280;
  const { pie: P, sombrero: S } = F;
  const top = -P.alto;
  const wb = (P.base ?? P.ancho) / 2;
  const w = P.ancho / 2;
  const ond = P.ondula ?? 0;
  const piePath = `M ${-wb} 0 C ${-wb} -20 ${-w - ond} ${top * 0.4} ${-w + ond * 0.6} ${top * 0.7} C ${-w - ond * 0.4} ${top * 0.85} ${-w} ${top} ${-w * 0.9} ${top - 4} L ${w * 0.9} ${top - 4} C ${w} ${top} ${w - ond * 0.4} ${top * 0.85} ${w + ond * 0.6} ${top * 0.7} C ${w + ond} ${top * 0.4} ${wb} -20 ${wb} 0 Q 0 8 ${-wb} 0 Z`;
  const sw = S.ancho / 2;
  const sy = S.y;
  const punta = S.punta ?? 0;
  const capPath = punta
    ? `M ${-sw} ${sy} C ${-sw * 0.9} ${sy - S.alto * 0.5} ${-sw * 0.35} ${sy - S.alto * 0.95} ${-6} ${sy - S.alto + 2} Q 0 ${sy - S.alto - punta} 6 ${sy - S.alto + 2} C ${sw * 0.35} ${sy - S.alto * 0.95} ${sw * 0.9} ${sy - S.alto * 0.5} ${sw} ${sy} Q 0 ${sy + 12} ${-sw} ${sy} Z`
    : `M ${-sw} ${sy} C ${-sw * 1.02} ${sy - S.alto * 0.7} ${-sw * 0.6} ${sy - S.alto * 1.08} 0 ${sy - S.alto} C ${sw * 0.6} ${sy - S.alto * 1.08} ${sw * 1.02} ${sy - S.alto * 0.7} ${sw} ${sy} Q 0 ${sy + 14} ${-sw} ${sy} Z`;
  const vb = "-130 -300 260 320";
  return (
    <div style={{ position: "absolute", left: x - 130 * k, top: y - 300 * k, width: 260 * k, height: 320 * k, opacity: o, transformOrigin: `${130 * k}px ${300 * k}px`, rotate: `${inclina}deg`, scale: `${(espejo ? -1 : 1) * (1 + aplasta * 0.6)} ${1 - aplasta}` }}>
      <svg viewBox={vb} width={260 * k} height={320 * k} style={{ overflow: "visible", display: "block" }}>
        <defs>
          <linearGradient id={`${id}-pie`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={P.color[0]} />
            <stop offset="100%" stopColor={P.color[1]} />
          </linearGradient>
          <radialGradient id={`${id}-cap`} cx="38%" cy="30%" r="80%">
            <stop offset="0%" stopColor={S.color[0]} />
            <stop offset="55%" stopColor={S.color[1]} />
            <stop offset="100%" stopColor={S.color[2]} />
          </radialGradient>
          <filter id={`${id}-halo`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        {brillo > 0.01 ? <ellipse cx={0} cy={sy - S.alto * 0.3} rx={sw * 1.2} ry={(P.alto + S.alto) * 0.6} fill={colorBrillo} opacity={0.6 * brillo} filter={`url(#${id}-halo)`} /> : null}
        {sombra ? <ellipse cx={0} cy={2} rx={Math.max(wb * 2.2, 40)} ry={9} fill="rgba(0,0,0,0.28)" /> : null}
        {/* pie con su volva o bulbo */}
        {P.volva ? <path d={`M ${-wb - 14} 0 Q ${-wb - 18} -34 ${-wb + 2} -44 L ${-wb + 8} -30 Q ${-wb - 2} -14 ${-wb + 4} 0 Z M ${wb + 14} 0 Q ${wb + 18} -34 ${wb - 2} -44 L ${wb - 8} -30 Q ${wb + 2} -14 ${wb - 4} 0 Z`} fill="#EDEBDD" stroke="#BDBBA6" strokeWidth={2} /> : null}
        <path d={piePath} fill={`url(#${id}-pie)`} stroke="rgba(80,60,40,0.35)" strokeWidth={2} />
        {P.bulbo ? (
          <g>
            <ellipse cx={0} cy={-18} rx={wb + 4} ry={24} fill={`url(#${id}-pie)`} stroke="rgba(80,60,40,0.3)" strokeWidth={2} />
            {[-22, 0, 22].map((dx, i) => <ellipse key={i} cx={dx} cy={-30 + Math.abs(dx) * 0.3} rx={9} ry={4} fill="#EDE7DA" opacity={0.9} />)}
          </g>
        ) : null}
        {/* fibras del pie */}
        <path d={`M ${-w * 0.3} -10 Q ${-w * 0.2 - ond * 0.3} ${top * 0.5} ${-w * 0.3} ${top + 6} M ${w * 0.35} -10 Q ${w * 0.3 + ond * 0.3} ${top * 0.5} ${w * 0.3} ${top + 6}`} stroke="rgba(110,80,50,0.18)" strokeWidth={2.5} fill="none" />
        {P.anillo ? (
          <path d={`M ${-w - 6} ${-P.anillo} Q 0 ${-P.anillo - 10} ${w + 6} ${-P.anillo} L ${w + 10} ${-P.anillo + 14} Q 0 ${-P.anillo + 24} ${-w - 10} ${-P.anillo + 14} Z`} fill={especie === "galerina" ? "#9A6B3C" : "#F3F0E6"} stroke="rgba(80,60,40,0.3)" strokeWidth={2} />
        ) : null}
        {/* laminillas bajo el sombrero */}
        <ellipse cx={0} cy={sy + 2} rx={sw * 0.92} ry={10} fill={S.laminas} />
        {Array.from({ length: 13 }, (_, i) => {
          const u = (i + 0.5) / 13 - 0.5;
          return <line key={i} x1={u * sw * 1.7} y1={sy - 3} x2={u * sw * 0.35} y2={sy + 8} stroke="rgba(0,0,0,0.18)" strokeWidth={1.6} />;
        })}
        {/* sombrero */}
        <path d={capPath} fill={`url(#${id}-cap)`} stroke="rgba(50,30,20,0.35)" strokeWidth={2.5} />
        {S.manchas ? [[-40, -40, 10], [26, -60, 7], [52, -30, 8], [-6, -74, 6]].map(([dx, dy, r], i) => <ellipse key={i} cx={dx} cy={sy + dy} rx={r} ry={r * 0.6} fill={S.manchas} />) : null}
        {S.verrugas ? VERRUGAS.map(([dx, dy, r], i) => <ellipse key={i} cx={dx} cy={sy + dy} rx={r} ry={r * 0.78} fill="#FFFDF5" stroke="rgba(120,90,70,0.25)" strokeWidth={1.5} />) : null}
        {/* brillo del sombrero y borde más claro */}
        <path d={`M ${-sw * 0.62} ${sy - S.alto * 0.45} Q ${-sw * 0.35} ${sy - S.alto * 0.92} ${sw * 0.05} ${sy - S.alto * 0.9}`} stroke="#FFFFFF" strokeOpacity={0.38} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d={`M ${-sw + 4} ${sy - 2} Q 0 ${sy + 10} ${sw - 4} ${sy - 2}`} stroke="rgba(255,255,255,0.25)" strokeWidth={4} fill="none" />
        {cara ? <Cara tipo={cara} y={F.cara.y} k={F.cara.k} f={f} tinta={F.cara.enSombrero ? "#2A140A" : "#2A1A12"} /> : null}
      </svg>
    </div>
  );
};

// ---------- hongo pixelado genérico (estilo videojuego retro, sin personajes ni arte de ningún juego real) ----------
// Sombrero rojo con lunares blancos y pie blanco con anillo. (x, y) = base; `tam` = px por lado (16 × 16 celdas).
const PIXELES = [
  "......KKKK......",
  "....KKRRWWKK....",
  "...KRRRRWWWRK...",
  "..KRWWRRRRRRRK..",
  ".KRRWWRRRRRWWRK.",
  ".KRRRRRRRRRWWRK.",
  "KRRRRRWWRRRRRRRK",
  "KRWWRRWWRRRRWWRK",
  "KDRRRRRRRRRRWWDK",
  ".KDDDDDDDDDDDDK.",
  "...KKSSSSSSKK...",
  ".....KSSSSGK....",
  "....KAAAAAAAK...",
  ".....KSSSSGK....",
  "....KSSSSSSGK...",
  "....KKKKKKKKK...",
];
const COLOR_PIXEL: Record<string, string> = { K: "#1A0E10", R: "#E8322B", W: "#FFFFFF", D: "#A3141A", S: "#F4EEE2", G: "#C9BFAE", A: "#FFFFFF" };
export const HongoPixel: React.FC<{ x: number; y: number; tam?: number; o?: number; brillo?: number }> = ({ x, y, tam = 320, o = 1, brillo = 0 }) => {
  return (
    <div style={{ position: "absolute", left: x - tam / 2, top: y - tam, width: tam, height: tam, opacity: o, filter: brillo > 0 ? `drop-shadow(0 0 ${20 * brillo}px rgba(255,230,120,${0.9 * brillo}))` : undefined }}>
      <svg viewBox="0 0 16 16" width={tam} height={tam} shapeRendering="crispEdges" style={{ display: "block" }}>
        {PIXELES.flatMap((fila, j) => fila.split("").map((ch, i) => (COLOR_PIXEL[ch] ? <rect key={`${i}-${j}`} x={i} y={j} width={1.02} height={1.02} fill={COLOR_PIXEL[ch]} /> : null)))}
      </svg>
    </div>
  );
};

// ---------- canasta de mimbre con hongos del bosque ----------
// (x, y) = centro de la base. `ancho` en px. `contenido` = especies que asoman (izq. a der.).
export const Canasta: React.FC<{ x: number; y: number; ancho?: number; rot?: number; contenido?: EspecieHongo[]; id?: string }> = ({ x, y, ancho = 300, rot = 0, contenido = ["galerina", "psilocybe", "phalloides", "galerina"], id = "can" }) => {
  const k = ancho / 300;
  return (
    <div style={{ position: "absolute", left: x - 150 * k, top: y - 300 * k, width: 300 * k, height: 300 * k, rotate: `${rot}deg`, transformOrigin: `${150 * k}px ${300 * k}px` }}>
      {/* asa */}
      <svg viewBox="0 0 300 300" width={300 * k} height={300 * k} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M 46 160 C 50 10 250 10 254 160" fill="none" stroke="#7A4A22" strokeWidth={20} strokeLinecap="round" />
        <path d="M 46 160 C 50 10 250 10 254 160" fill="none" stroke="#B5814A" strokeWidth={9} strokeLinecap="round" strokeDasharray="14 10" />
      </svg>
      {contenido.map((e, i) => (
        <Hongo key={i} especie={e} x={(70 + (i * 160) / Math.max(1, contenido.length - 1)) * k} y={190 * k} alto={(e === "phalloides" ? 150 : 135) * k} inclina={(i - (contenido.length - 1) / 2) * 9} sombra={false} id={`${id}-h${i}`} />
      ))}
      <svg viewBox="0 0 300 300" width={300 * k} height={300 * k} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`${id}-mimbre`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C8925A" />
            <stop offset="100%" stopColor="#7E4F27" />
          </linearGradient>
        </defs>
        <ellipse cx={150} cy={298} rx={120} ry={10} fill="rgba(0,0,0,0.25)" />
        <path d="M 18 160 L 282 160 L 250 294 Q 150 304 50 294 Z" fill={`url(#${id}-mimbre)`} stroke="#5E3818" strokeWidth={4} />
        {Array.from({ length: 5 }, (_, j) => <path key={j} d={`M ${22 + j * 6} ${184 + j * 24} Q 150 ${194 + j * 24} ${278 - j * 6} ${184 + j * 24}`} stroke="#5E3818" strokeWidth={3} fill="none" opacity={0.6} />)}
        {Array.from({ length: 11 }, (_, i) => <line key={i} x1={30 + i * 24} y1={162} x2={52 + i * 19.6} y2={292} stroke="#E0B07A" strokeWidth={3} opacity={0.45} />)}
        <path d="M 12 156 Q 150 176 288 156" stroke="#8E5A2C" strokeWidth={14} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- bandeja sellada de supermercado (champiñones bajo film) ----------
// (x, y) = centro de la bandeja. `etiqueta` genérica (sin marcas). `check` 0..1 agrega el sello verde.
export const BandejaSuper: React.FC<{ x: number; y: number; ancho?: number; rot?: number; etiqueta?: string; id?: string }> = ({ x, y, ancho = 320, rot = 0, etiqueta = "CHAMPIÑONES", id = "bs" }) => {
  const k = ancho / 320;
  const champis: [number, number, number][] = [[70, 118, 86], [128, 104, 92], [190, 112, 88], [250, 120, 84], [100, 150, 80], [164, 152, 84], [226, 154, 80]];
  return (
    <div style={{ position: "absolute", left: x - 160 * k, top: y - 110 * k, width: 320 * k, height: 220 * k, rotate: `${rot}deg` }}>
      <div style={{ position: "absolute", left: 0, top: 60 * k, width: 320 * k, height: 150 * k, borderRadius: 26 * k, background: "linear-gradient(180deg, #3FA2D9, #1D6A9C)", boxShadow: "0 14px 26px rgba(0,0,0,0.35)" }} />
      {champis.map(([cx, cy, a], i) => (
        <Hongo key={i} especie="champinon" x={cx * k} y={cy * k + 34 * k} alto={a * k} sombra={false} id={`${id}-c${i}`} inclina={(i % 3) * 6 - 6} />
      ))}
      {/* film plástico con brillos */}
      <div style={{ position: "absolute", left: 4 * k, top: 40 * k, width: 312 * k, height: 166 * k, borderRadius: 30 * k, background: "linear-gradient(135deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 35%, rgba(255,255,255,0.22) 60%, rgba(255,255,255,0.04) 100%)", border: `${3 * k}px solid rgba(255,255,255,0.55)` }} />
      <div style={{ position: "absolute", left: 30 * k, top: 66 * k, width: 70 * k, height: 12 * k, borderRadius: 6 * k, background: "rgba(255,255,255,0.6)", rotate: "-18deg" }} />
      <div style={{ position: "absolute", left: 60 * k, top: 168 * k, width: 200 * k, padding: `${4 * k}px 0`, borderRadius: 10 * k, background: "#FFFFFF", border: `${3 * k}px solid #1D6A9C`, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 22 * k, color: "#1D3A5C", letterSpacing: 1 }}>{etiqueta}</div>
    </div>
  );
};

// ---------- amatoxina: octapéptido bicíclico (8 cuentas en anillo + puente) ----------
// `escudo` 0..1 dibuja una burbuja protectora (resiste el calor); `rot` gira; `tam` = diámetro aproximado en px.
export const Amatoxina: React.FC<{ x: number; y: number; tam?: number; rot?: number; escudo?: number; o?: number; brillo?: number }> = ({ x, y, tam = 120, rot = 0, escudo = 0, o = 1, brillo = 0 }) => {
  const colores = ["#FF5E5B", "#FF8A5B", "#FFC53D", "#FF5E5B", "#E0457B", "#FF8A5B", "#FFC53D", "#E0457B"];
  const R = 36;
  const pts: P2[] = colores.map((_, i) => [R * Math.cos((i / 8) * Math.PI * 2 - Math.PI / 2), R * Math.sin((i / 8) * Math.PI * 2 - Math.PI / 2)]);
  return (
    <svg viewBox="-70 -70 140 140" width={tam} height={tam} style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2, overflow: "visible", opacity: o, rotate: `${rot}deg` }}>
      {brillo > 0 ? <circle cx={0} cy={0} r={60} fill="#FF5E5B" opacity={0.35 * brillo} /> : null}
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#3B1E2A" strokeWidth={9} strokeLinejoin="round" />
      <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[5][0]} y2={pts[5][1]} stroke="#FFD43B" strokeWidth={8} strokeLinecap="round" />
      <circle cx={(pts[1][0] + pts[5][0]) / 2} cy={(pts[1][1] + pts[5][1]) / 2} r={9} fill="#FFD43B" stroke="#8A6A00" strokeWidth={2} />
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r={14} fill={colores[i]} stroke="#3B1E2A" strokeWidth={3} />
          <circle cx={p[0] - 4} cy={p[1] - 5} r={4.5} fill="#FFFFFF" opacity={0.55} />
        </g>
      ))}
      {escudo > 0 ? (
        <g opacity={escudo}>
          <circle cx={0} cy={0} r={62} fill="rgba(120,220,255,0.14)" stroke="#8FE3FF" strokeWidth={5} />
          <path d="M -40 -40 A 56 56 0 0 1 10 -58" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      ) : null}
    </svg>
  );
};
