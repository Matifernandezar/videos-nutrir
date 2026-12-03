// Fermentos y alimentos vivos (piezas SVG reutilizables; cada una es un <g> ubicado con x, y).
// NoduloKefir (nódulo tipo coliflor), Coliflor, FrascoVidrio (frasco con líquido, burbujas y tapa de tela; `children` va adentro),
// Bacilo y Levadura (microbios; `apagado` 0..1 = se mueren y se vuelven grises), VitaminaB (moneda «B12»), Lactosa (glucosa + galactosa;
// `corte` 0..1 las separa), BotellaBebida (botella industrial genérica sin marca), FrascoYogur, VasoG (vaso con líquido), CuboAzucar,
// IntestinoVivo (intestino con microbiota: `diversidad` 0..1 suma microbios de colores, `inflamacion` 0..1 = brillo rojo).
import React, { useId } from "react";
import { random, useCurrentFrame } from "remotion";
import { FUENTE_MANO, FUENTE_TEXTO } from "../../marca/fuentes";

const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
// Mezcla dos colores #RRGGBB (u = 0 → a, 1 → b).
export const mezclarColor = (a: string, b: string, u: number) => {
  const A = hex(a);
  const B = hex(b);
  const k = lim(u);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};
const idSeguro = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "");

// ---------- grupos de bultitos (base del nódulo y de la coliflor) ----------
const Bultos: React.FC<{ tam: number; semilla: string; claro: string; medio: string; oscuro: string; n?: number }> = ({ tam, semilla, claro, medio, oscuro, n = 11 }) => {
  const lobulos = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (random(`${semilla}a${i}`) - 0.5) * 0.5;
    const d = tam * (0.16 + 0.16 * random(`${semilla}d${i}`));
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.82, r: tam * (0.15 + 0.07 * random(`${semilla}r${i}`)) };
  });
  const centro = [{ x: -tam * 0.06, y: -tam * 0.05, r: tam * 0.2 }, { x: tam * 0.08, y: tam * 0.04, r: tam * 0.17 }];
  const todos = [...lobulos, ...centro];
  return (
    <g>
      {todos.map((l, i) => <circle key={`s${i}`} cx={l.x + tam * 0.025} cy={l.y + tam * 0.04} r={l.r} fill={oscuro} />)}
      {todos.map((l, i) => <circle key={`m${i}`} cx={l.x} cy={l.y} r={l.r} fill={i % 3 === 0 ? medio : claro} />)}
      {todos.map((l, i) => (
        <g key={`t${i}`}>
          <circle cx={l.x + l.r * 0.28} cy={l.y + l.r * 0.3} r={l.r * 0.34} fill={medio} opacity={0.55} />
          <circle cx={l.x - l.r * 0.32} cy={l.y - l.r * 0.36} r={l.r * 0.3} fill="#FFFFFF" opacity={0.55} />
        </g>
      ))}
    </g>
  );
};

// ---------- nódulo de kéfir («coliflor» gelatinosa) ----------
export const NoduloKefir: React.FC<{ x: number; y: number; tam?: number; semilla?: string; brillo?: number; rot?: number; o?: number }> = ({ x, y, tam = 100, semilla = "nod", brillo = 0, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    {brillo > 0 ? <circle r={tam * 0.6} fill="#E2B672" opacity={0.5 * brillo} style={{ filter: `blur(${tam * 0.12}px)` }} /> : null}
    <Bultos tam={tam} semilla={semilla} claro="#F6EED6" medio="#E8D9B0" oscuro="#C9B184" />
    {brillo > 0 ? <circle r={tam * 0.42} fill="#F2C67A" opacity={0.22 * brillo} style={{ mixBlendMode: "screen" }} /> : null}
  </g>
);

// ---------- ramito de coliflor ----------
export const Coliflor: React.FC<{ x: number; y: number; tam?: number; semilla?: string; o?: number }> = ({ x, y, tam = 200, semilla = "col", o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <path d={`M ${-tam * 0.1} ${tam * 0.2} L ${-tam * 0.06} ${tam * 0.55} L ${tam * 0.07} ${tam * 0.55} L ${tam * 0.1} ${tam * 0.2} Z`} fill="#EDEBD6" stroke="#C9C6A8" strokeWidth={3} />
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * tam * 0.05} ${tam * 0.5} C ${s * tam * 0.4} ${tam * 0.5} ${s * tam * 0.55} ${tam * 0.2} ${s * tam * 0.48} ${-tam * 0.02} C ${s * tam * 0.36} ${tam * 0.2} ${s * tam * 0.2} ${tam * 0.32} ${s * tam * 0.05} ${tam * 0.5} Z`} fill={s < 0 ? "#5E7A38" : "#4C6A2C"} />
    ))}
    <Bultos tam={tam * 0.95} semilla={semilla} claro="#FFFDF3" medio="#F0EBD5" oscuro="#D6CFAE" n={13} />
  </g>
);

// ---------- frasco de vidrio ----------
// (x, y) = centro de la base. `nivel` 0..1 del líquido; `children` se dibuja dentro del líquido (recortado al vidrio).
export const FrascoVidrio: React.FC<{
  x: number; y: number; ancho?: number; alto?: number; nivel?: number; liquido?: string; liquidoOscuro?: string; burbujas?: number;
  tapa?: "tela" | "metal" | "ninguna"; colorTela?: string; o?: number; children?: React.ReactNode;
}> = ({ x, y, ancho = 300, alto = 400, nivel = 0.78, liquido = "#F7F1E1", liquidoOscuro = "#E9DFC6", burbujas = 10, tapa = "tela", colorTela = "#E8D8B6", o = 1, children }) => {
  const f = useCurrentFrame();
  const id = idSeguro(useId());
  const cuerpo = alto * 0.88;
  const cuello = ancho * 0.8;
  const r = ancho * 0.14;
  const yLiq = -cuerpo * nivel;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <defs>
        <clipPath id={`frasco-${id}`}>
          <rect x={-ancho / 2 + 6} y={-cuerpo + 6} width={ancho - 12} height={cuerpo - 12} rx={r} />
        </clipPath>
        <linearGradient id={`liq-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={liquido} />
          <stop offset="100%" stopColor={liquidoOscuro} />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={6} rx={ancho * 0.56} ry={ancho * 0.07} fill="rgba(40,50,25,0.22)" />
      <rect x={-ancho / 2} y={-cuerpo} width={ancho} height={cuerpo} rx={r} fill="rgba(235,245,240,0.28)" />
      <g clipPath={`url(#frasco-${id})`}>
        <rect x={-ancho / 2} y={yLiq} width={ancho} height={cuerpo} fill={`url(#liq-${id})`} />
        <ellipse cx={0} cy={yLiq} rx={ancho / 2} ry={ancho * 0.05} fill="#FFFFFF" opacity={0.7} />
        {children}
        {Array.from({ length: burbujas }, (_, i) => {
          const fase = (f * (0.008 + 0.006 * random(`fb${i}`)) + random(`fbo${i}`)) % 1;
          const bx = (random(`fbx${i}`) - 0.5) * ancho * 0.8 + Math.sin(f / 9 + i) * 4;
          const by = -12 - fase * (cuerpo * nivel - 20);
          return <circle key={i} cx={bx} cy={by} r={2.5 + 4 * random(`fbr${i}`)} fill="#FFFFFF" opacity={0.75 * (1 - fase)} stroke="rgba(160,140,100,0.35)" strokeWidth={1} />;
        })}
      </g>
      {/* vidrio: borde, reflejos y cuello */}
      <rect x={-ancho / 2} y={-cuerpo} width={ancho} height={cuerpo} rx={r} fill="none" stroke="rgba(150,175,165,0.75)" strokeWidth={6} />
      <rect x={-ancho * 0.4} y={-cuerpo * 0.86} width={ancho * 0.07} height={cuerpo * 0.7} rx={ancho * 0.035} fill="#FFFFFF" opacity={0.5} />
      <rect x={ancho * 0.32} y={-cuerpo * 0.7} width={ancho * 0.03} height={cuerpo * 0.4} rx={ancho * 0.015} fill="#FFFFFF" opacity={0.35} />
      <rect x={-cuello / 2} y={-alto} width={cuello} height={alto - cuerpo + 8} rx={10} fill="rgba(235,245,240,0.35)" stroke="rgba(150,175,165,0.75)" strokeWidth={5} />
      {tapa === "tela" ? (
        <g>
          <path d={`M ${-cuello / 2 - 26} ${-alto + 30} Q ${-cuello / 2 - 10} ${-alto - 34} 0 ${-alto - 38} Q ${cuello / 2 + 10} ${-alto - 34} ${cuello / 2 + 26} ${-alto + 30} L ${cuello / 2 + 34} ${-alto + 62} Q ${cuello / 4} ${-alto + 44} 0 ${-alto + 58} Q ${-cuello / 4} ${-alto + 44} ${-cuello / 2 - 34} ${-alto + 62} Z`} fill={colorTela} stroke="#B89B6A" strokeWidth={3} />
          {[-0.3, 0, 0.3].map((k) => <path key={k} d={`M ${k * cuello} ${-alto - 30} Q ${k * cuello + 6} ${-alto + 10} ${k * cuello * 1.2} ${-alto + 50}`} stroke="#C9AF80" strokeWidth={3} fill="none" opacity={0.7} />)}
          <rect x={-cuello / 2 - 8} y={-alto + 14} width={cuello + 16} height={12} rx={6} fill="#C7944A" />
        </g>
      ) : tapa === "metal" ? (
        <rect x={-cuello / 2 - 8} y={-alto - 22} width={cuello + 16} height={34} rx={8} fill="#B8A27A" stroke="#8E7A54" strokeWidth={3} />
      ) : null}
    </g>
  );
};

// ---------- microbios ----------
// Bacilo (bacteria láctica): cápsula verde con flagelos que ondulan. `apagado` 0..1 = se vuelve gris y deja de moverse.
export const Bacilo: React.FC<{ x: number; y: number; largo?: number; rot?: number; color?: string; apagado?: number; semilla?: number; o?: number }> = ({ x, y, largo = 70, rot = 0, color = "#7FA34A", apagado = 0, semilla = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const vivo = 1 - lim(apagado);
  const c = mezclarColor(color, "#8C8A7E", apagado);
  const grosor = largo * 0.36;
  const mov = Math.sin(f / 5 + semilla) * 6 * vivo;
  return (
    <g transform={`translate(${x} ${y + Math.sin(f / 14 + semilla) * 4 * vivo}) rotate(${rot + Math.sin(f / 18 + semilla) * 6 * vivo + apagado * 30})`} opacity={o}>
      <path d={`M ${largo / 2} 0 q ${largo * 0.15} ${-mov} ${largo * 0.3} 0 q ${largo * 0.15} ${mov} ${largo * 0.3} 0`} stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      <rect x={-largo / 2} y={-grosor / 2} width={largo} height={grosor} rx={grosor / 2} fill={c} stroke={mezclarColor("#3E5A20", "#5E5C52", apagado)} strokeWidth={3} />
      <rect x={-largo * 0.34} y={-grosor * 0.3} width={largo * 0.36} height={grosor * 0.2} rx={grosor * 0.1} fill="#FFFFFF" opacity={0.45 * vivo + 0.1} />
      {apagado > 0.5 ? (
        <g stroke="#4A4840" strokeWidth={3} strokeLinecap="round" opacity={(apagado - 0.5) * 2}>
          <path d={`M ${largo * 0.12} ${-5} l 8 8 M ${largo * 0.12 + 8} ${-5} l -8 8`} />
        </g>
      ) : null}
    </g>
  );
};

// Levadura: célula ovalada dorada con un brote (gemación).
export const Levadura: React.FC<{ x: number; y: number; r?: number; color?: string; brote?: number; apagado?: number; semilla?: number; o?: number }> = ({ x, y, r = 30, color = "#D9A452", brote = 0.6, apagado = 0, semilla = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const vivo = 1 - lim(apagado);
  const c = mezclarColor(color, "#8C8A7E", apagado);
  const borde = mezclarColor("#8E6428", "#5E5C52", apagado);
  const late = 1 + Math.sin(f / 10 + semilla) * 0.03 * vivo;
  return (
    <g transform={`translate(${x} ${y + Math.cos(f / 16 + semilla) * 4 * vivo}) scale(${late})`} opacity={o}>
      {brote > 0 ? <circle cx={r * 0.85} cy={-r * 0.7} r={r * 0.48 * brote} fill={c} stroke={borde} strokeWidth={3} /> : null}
      <ellipse rx={r} ry={r * 0.9} fill={c} stroke={borde} strokeWidth={3} />
      <circle cx={r * 0.1} cy={r * 0.12} r={r * 0.3} fill={borde} opacity={0.25} />
      <ellipse cx={-r * 0.35} cy={-r * 0.38} rx={r * 0.28} ry={r * 0.18} fill="#FFFFFF" opacity={0.5 * vivo + 0.1} />
    </g>
  );
};

// ---------- vitamina B (moneda) ----------
export const VitaminaB: React.FC<{ x: number; y: number; tam?: number; texto?: string; o?: number; rot?: number }> = ({ x, y, tam = 70, texto = "B12", o = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <circle r={tam / 2 + 8} fill="#E2B672" opacity={0.3} style={{ filter: "blur(6px)" }} />
    <circle r={tam / 2} fill="#C7944A" stroke="#F2D59C" strokeWidth={4} />
    <circle r={tam / 2 - 8} fill="none" stroke="#9C6F31" strokeWidth={2} opacity={0.6} />
    <text y={tam * 0.13} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={tam * (texto.length > 2 ? 0.34 : 0.42)} fill="#FAF5E8">{texto}</text>
  </g>
);

// ---------- lactosa: glucosa + galactosa unidas; `corte` 0..1 las separa ----------
export const Lactosa: React.FC<{ x: number; y: number; tam?: number; corte?: number; o?: number; rot?: number }> = ({ x, y, tam = 160, corte = 0, o = 1, rot = 0 }) => {
  const c = lim(corte);
  const sep = tam * 0.34 + c * tam * 0.32;
  const hexa = (cx: number, color: string, giro: number) => {
    const rr = tam * 0.24;
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
    }).join(" ");
    return (
      <g transform={`translate(${cx} ${c * tam * 0.06 * Math.sign(cx)}) rotate(${giro})`}>
        <polygon points={pts} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={rr * 0.5} cy={-rr * 0.6} r={5} fill={color} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <line x1={-sep + tam * 0.24} y1={0} x2={-c * tam * 0.18} y2={0} stroke="#FAF5E8" strokeWidth={5} />
      <line x1={c * tam * 0.18} y1={0} x2={sep - tam * 0.24} y2={0} stroke="#FAF5E8" strokeWidth={5} />
      <circle cx={-c * tam * 0.14} cy={0} r={8} fill="#FAF5E8" opacity={1 - c * 0.6} />
      {hexa(-sep, "#A9C27A", -c * 20)}
      {hexa(sep, "#E2B672", c * 20)}
    </g>
  );
};

// ---------- botella industrial genérica (sin marca) ----------
// (x, y) = centro de la base. `lineas` = texto de la etiqueta.
export const BotellaBebida: React.FC<{ x: number; y: number; alto?: number; cuerpo?: string; etiqueta?: string; tapa?: string; lineas?: string[]; o?: number; rot?: number }> = ({ x, y, alto = 420, cuerpo = "#F7E6EA", etiqueta = "#E2667F", tapa = "#D94F6B", lineas = ["BEBIDA", "LÁCTEA"], o = 1, rot = 0 }) => {
  const a = alto * 0.36;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <ellipse cx={0} cy={4} rx={a * 0.62} ry={a * 0.1} fill="rgba(30,40,50,0.22)" />
      <path d={`M ${-a / 2} 0 L ${-a / 2} ${-alto * 0.55} Q ${-a / 2} ${-alto * 0.72} ${-a * 0.2} ${-alto * 0.8} L ${-a * 0.2} ${-alto * 0.9} L ${a * 0.2} ${-alto * 0.9} L ${a * 0.2} ${-alto * 0.8} Q ${a / 2} ${-alto * 0.72} ${a / 2} ${-alto * 0.55} L ${a / 2} 0 Z`} fill={cuerpo} stroke="rgba(120,90,100,0.5)" strokeWidth={4} />
      <rect x={-a * 0.25} y={-alto} width={a * 0.5} height={alto * 0.11} rx={6} fill={tapa} />
      {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={-a * 0.25 + a * 0.5 * k} x2={-a * 0.25 + a * 0.5 * k} y1={-alto + 4} y2={-alto * 0.9 - 4} stroke="rgba(0,0,0,0.2)" strokeWidth={2} />)}
      <rect x={-a / 2} y={-alto * 0.5} width={a} height={alto * 0.32} fill={etiqueta} />
      {lineas.map((l, i) => (
        <text key={i} x={0} y={-alto * 0.5 + alto * 0.32 * ((i + 1) / (lineas.length + 1)) + alto * 0.025} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={alto * 0.058} fill="#FFFFFF">{l}</text>
      ))}
      <rect x={-a * 0.36} y={-alto * 0.68} width={a * 0.1} height={alto * 0.58} rx={a * 0.05} fill="#FFFFFF" opacity={0.45} />
    </g>
  );
};

// ---------- frasco de yogur natural artesanal ----------
export const FrascoYogur: React.FC<{ x: number; y: number; ancho?: number; texto?: string; o?: number }> = ({ x, y, ancho = 220, texto = "Yogur natural", o = 1 }) => {
  const alto = ancho * 0.95;
  return (
    <g opacity={o}>
      <FrascoVidrio x={x} y={y} ancho={ancho} alto={alto} nivel={0.86} liquido="#FFFFFF" liquidoOscuro="#F1ECE0" burbujas={0} tapa="tela" colorTela="#F2E7CF" />
      <g transform={`translate(${x} ${y - alto * 0.38})`}>
        <rect x={-ancho * 0.36} y={-ancho * 0.13} width={ancho * 0.72} height={ancho * 0.26} rx={10} fill="#D9BD8C" stroke="#A9864E" strokeWidth={3} />
        <text y={ancho * 0.06} textAnchor="middle" fontFamily={FUENTE_MANO} fontWeight={700} fontSize={ancho * 0.15} fill="#2F4722">{texto}</text>
      </g>
    </g>
  );
};

// ---------- vaso con líquido ----------
export const VasoG: React.FC<{ x: number; y: number; alto?: number; liquido?: string; nivel?: number; burbujas?: boolean; o?: number }> = ({ x, y, alto = 300, liquido = "#FFFFFF", nivel = 0.8, burbujas = false, o = 1 }) => {
  const f = useCurrentFrame();
  const id = idSeguro(useId());
  const ab = alto * 0.32;
  const ar = alto * 0.42;
  const forma = `M ${-ar} ${-alto} L ${ar} ${-alto} L ${ab} 0 L ${-ab} 0 Z`;
  const yl = -alto * nivel;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <defs>
        <clipPath id={`vaso-${id}`}><path d={forma} /></clipPath>
      </defs>
      <ellipse cx={0} cy={5} rx={ab * 1.3} ry={ab * 0.18} fill="rgba(40,50,25,0.22)" />
      <path d={forma} fill="rgba(235,245,240,0.3)" />
      <g clipPath={`url(#vaso-${id})`}>
        <rect x={-ar} y={yl} width={ar * 2} height={alto} fill={liquido} />
        <ellipse cx={0} cy={yl} rx={ar} ry={alto * 0.03} fill="#FFFFFF" opacity={0.75} />
        {burbujas
          ? Array.from({ length: 8 }, (_, i) => {
              const fase = (f * 0.012 + random(`vb${i}`)) % 1;
              return <circle key={i} cx={(random(`vbx${i}`) - 0.5) * ab * 1.6} cy={-8 - fase * (alto * nivel - 14)} r={3} fill="#FFFFFF" opacity={0.8 * (1 - fase)} />;
            })
          : null}
      </g>
      <path d={forma} fill="none" stroke="rgba(150,175,165,0.8)" strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${-ar * 0.72} ${-alto * 0.9} L ${-ab * 0.66} ${-alto * 0.12}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.5} />
    </g>
  );
};

// ---------- cubo de azúcar ----------
export const CuboAzucar: React.FC<{ x: number; y: number; tam?: number; rot?: number; o?: number }> = ({ x, y, tam = 60, rot = 0, o = 1 }) => {
  const s = tam / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <path d={`M ${-s} ${-s * 0.4} L 0 ${-s} L ${s} ${-s * 0.4} L 0 ${s * 0.2} Z`} fill="#FFFFFF" stroke="#C9C3B4" strokeWidth={2.5} />
      <path d={`M ${-s} ${-s * 0.4} L 0 ${s * 0.2} L 0 ${s * 1.1} L ${-s} ${s * 0.5} Z`} fill="#EEEAE0" stroke="#C9C3B4" strokeWidth={2.5} />
      <path d={`M ${s} ${-s * 0.4} L 0 ${s * 0.2} L 0 ${s * 1.1} L ${s} ${s * 0.5} Z`} fill="#DDD8CB" stroke="#C9C3B4" strokeWidth={2.5} />
      {[[-s * 0.5, -s * 0.4], [s * 0.3, -s * 0.5], [-s * 0.4, s * 0.4], [s * 0.5, s * 0.3]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={2.2} fill="#C9C3B4" />)}
    </g>
  );
};

// ---------- intestino con microbiota ----------
// (x, y) = centro; `tam` = ancho aproximado. `diversidad` 0..1 suma microbios de colores; `inflamacion` 0..1 = brillo rojo que late.
const COLORES_MICROBIOTA = ["#7FA34A", "#D9A452", "#A9C27A", "#5E7A38", "#E8C27E", "#9DBB6A", "#C98A3A", "#B8D08A"];
export const IntestinoVivo: React.FC<{ x: number; y: number; tam?: number; diversidad?: number; inflamacion?: number; o?: number }> = ({ x, y, tam = 420, diversidad = 0.3, inflamacion = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const k = tam / 400;
  const grueso = "M -130 170 L -130 -90 Q -130 -150 -70 -150 L 70 -150 Q 130 -150 130 -90 L 130 120 Q 130 160 90 168 L 20 176";
  const delgado = "M -70 -88 Q 0 -122 70 -88 Q 96 -56 44 -46 Q -24 -36 -66 -46 Q -100 -12 -54 4 Q 10 16 66 6 Q 100 38 52 56 Q -12 68 -66 60 Q -100 92 -44 112 L 24 122";
  const total = 10 + 44 * lim(diversidad);
  const late = 0.6 + 0.4 * Math.sin(f / 6);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
      {inflamacion > 0 ? <ellipse rx={190} ry={200} fill="#D6452F" opacity={0.42 * inflamacion * late} style={{ filter: "blur(26px)" }} /> : null}
      <path d={grueso} stroke="#B9705E" strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={grueso} stroke="#E3A08C" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={grueso} stroke="#C98674" strokeWidth={46} strokeDasharray="4 30" fill="none" opacity={0.7} />
      <path d={delgado} stroke="#C27E6C" strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={delgado} stroke="#F0B6A2" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={delgado} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={7} strokeLinecap="round" fill="none" strokeDasharray="14 60" strokeDashoffset={-f * 1.5} />
      {Array.from({ length: 54 }, (_, i) => {
        const aparece = lim(total - i);
        if (aparece <= 0) return null;
        const a = random(`im-a${i}`) * Math.PI * 2;
        const d = Math.sqrt(random(`im-d${i}`));
        const mx = Math.cos(a) * d * 110 + Math.sin(f / 15 + i) * 3;
        const my = Math.sin(a) * d * 130 - 4 + Math.cos(f / 17 + i) * 3;
        const color = COLORES_MICROBIOTA[Math.floor(random(`im-c${i}`) * (2 + 6 * lim(diversidad)))] ?? COLORES_MICROBIOTA[0];
        const forma = random(`im-f${i}`);
        return forma < 0.5 ? (
          <rect key={i} x={mx - 9} y={my - 4} width={18} height={8} rx={4} fill={color} stroke="#2F4722" strokeWidth={1.5} transform={`rotate(${random(`im-r${i}`) * 180} ${mx} ${my})`} opacity={aparece} />
        ) : (
          <circle key={i} cx={mx} cy={my} r={4 + 3 * random(`im-s${i}`)} fill={color} stroke="#2F4722" strokeWidth={1.5} opacity={aparece} />
        );
      })}
    </g>
  );
};
