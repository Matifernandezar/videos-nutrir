// Kit de bebidas genéricas (SIN marcas ni logos reales): lata de energizante, vaso con hielo, botella de licor,
// chorro que cae de un pico a un vaso y vidrio que se rompe contra el piso (astillas + charco).
// Las versiones «G» son <g> para usar dentro de un <svg> (o como `objetoDer` de Persona: base en y = 0, mano en el medio);
// las otras se ubican en pantalla (x, y = base).
import React from "react";
import { useCurrentFrame } from "remotion";

type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const azar = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- lata genérica de energizante ----------
// Base en (0, 0), crece hacia arriba. `alto` en unidades; ancho = 0,44·alto. `abierta` levanta la anilla y muestra el agujero.
// `colores`: [cuerpo, acento] (por defecto azul noche con rayo dorado-neón). `gotas` = condensación (lata fría).
export const LataG: React.FC<{ alto?: number; colores?: [string, string]; abierta?: number; gotas?: boolean; id: string; t?: number }> = ({ alto = 200, colores = ["#16204A", "#FFD43B"], abierta = 1, gotas = false, id, t = 0 }) => {
  const w = alto * 0.44;
  const r = w / 2;
  const tapa = alto * 0.07; // cuello
  const ry = w * 0.12;
  const yTop = -alto + tapa;
  const k = alto / 200;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-cuerpo`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#05070F" />
          <stop offset="18%" stopColor={colores[0]} />
          <stop offset="38%" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="46%" stopColor={colores[0]} />
          <stop offset="82%" stopColor={colores[0]} />
          <stop offset="100%" stopColor="#05070F" />
        </linearGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6F7787" />
          <stop offset="35%" stopColor="#F2F5FA" />
          <stop offset="60%" stopColor="#B7BECB" />
          <stop offset="100%" stopColor="#5A6170" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <rect x={-r} y={yTop} width={w} height={-yTop - ry * 0.4} />
          <ellipse cx={0} cy={-ry * 0.4} rx={r} ry={ry} />
        </clipPath>
      </defs>
      {/* fondo (aro de metal) */}
      <ellipse cx={0} cy={-ry * 0.3} rx={r * 0.92} ry={ry * 0.95} fill={`url(#${id}-metal)`} />
      {/* cuerpo */}
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={-r} y={yTop} width={w} height={alto} fill={`url(#${id}-cuerpo)`} />
        {/* franja diagonal de acento */}
        <path d={`M ${-r} ${yTop + alto * 0.55} L ${r} ${yTop + alto * 0.25} L ${r} ${yTop + alto * 0.36} L ${-r} ${yTop + alto * 0.66} Z`} fill={colores[1]} opacity={0.85} />
        <path d={`M ${-r} ${yTop + alto * 0.7} L ${r} ${yTop + alto * 0.4} L ${r} ${yTop + alto * 0.43} L ${-r} ${yTop + alto * 0.73} Z`} fill={colores[1]} opacity={0.5} />
        {/* rayo (emblema genérico) */}
        <g transform={`translate(0 ${yTop + alto * 0.33}) scale(${k})`}>
          <path d="M 8 -38 L -18 4 L -2 4 L -10 38 L 18 -6 L 2 -6 Z" fill={colores[1]} stroke="#05070F" strokeWidth={3} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${6 * k}px ${colores[1]})` }} />
        </g>
        {/* brillo vertical y sombra lateral */}
        <rect x={-r * 0.5} y={yTop} width={w * 0.08} height={alto} fill="#FFFFFF" opacity={0.28} />
        {gotas
          ? Array.from({ length: 9 }, (_, i) => {
              const gx = -r * 0.8 + azar(i + 1) * w * 0.8;
              const gy = yTop + 12 * k + ((azar(i + 7) * alto * 0.8 + t * 0.15 * azar(i + 3)) % (alto * 0.8));
              return <ellipse key={i} cx={gx} cy={gy} rx={2.4 * k} ry={3.4 * k} fill="#FFFFFF" opacity={0.55} />;
            })
          : null}
      </g>
      {/* hombro y tapa */}
      <path d={`M ${-r} ${yTop} Q ${-r} ${yTop - tapa * 0.6} ${-r * 0.82} ${yTop - tapa} L ${r * 0.82} ${yTop - tapa} Q ${r} ${yTop - tapa * 0.6} ${r} ${yTop} Z`} fill={`url(#${id}-metal)`} />
      <ellipse cx={0} cy={yTop - tapa} rx={r * 0.82} ry={ry * 0.8} fill="#C9CFDA" stroke="#7A8292" strokeWidth={2 * k} />
      <ellipse cx={0} cy={yTop - tapa} rx={r * 0.66} ry={ry * 0.6} fill="#DDE2EA" />
      {/* agujero y anilla */}
      <ellipse cx={-r * 0.25} cy={yTop - tapa - ry * 0.05} rx={r * 0.2 * abierta} ry={ry * 0.26 * abierta} fill="#11141C" />
      <g transform={`translate(${r * 0.12} ${yTop - tapa}) rotate(${-50 * abierta})`}>
        <rect x={-2 * k} y={-ry * 0.3} width={r * 0.5} height={ry * 0.6} rx={ry * 0.3} fill="none" stroke="#9AA2B1" strokeWidth={3 * k} />
      </g>
    </g>
  );
};
// Lata ubicada en pantalla: (x, y) = base; `rot` gira alrededor del centro de la lata.
export const Lata: React.FC<{ x: number; y: number; alto?: number; rot?: number; colores?: [string, string]; abierta?: number; gotas?: boolean; id: string; o?: number }> = ({ x, y, alto = 220, rot = 0, colores, abierta, gotas, id, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", opacity: o }}>
      <g transform={`translate(${x} ${y}) rotate(${rot} 0 ${-alto / 2})`}>
        <LataG alto={alto} colores={colores} abierta={abierta} gotas={gotas} id={id} t={f} />
      </g>
    </svg>
  );
};
// Pico de la lata en pantalla (para que el chorro salga de ahí) cuando se dibuja con <Lata x y alto rot>.
export const picoLata = (x: number, y: number, alto: number, rot: number): P2 => {
  const a = (rot * Math.PI) / 180;
  const px = -alto * 0.055; // agujero de la tapa, respecto del centro de la lata
  const py = -alto / 2;
  return [x + px * Math.cos(a) - py * Math.sin(a), y - alto / 2 + px * Math.sin(a) + py * Math.cos(a)];
};

// ---------- vaso de trago (tipo «old fashioned») con hielo ----------
// Base en (0, 0); `ancho` de la boca. `nivel` 0..1 de líquido; `liquido` color; `hielo` cantidad de cubitos (0–4).
// `burbujas` (gas) con `t`. `rot` inclina el líquido al revés (queda horizontal aunque el vaso se incline).
export const VasoTragoG: React.FC<{ ancho?: number; nivel?: number; liquido?: string; hielo?: number; burbujas?: boolean; t?: number; id: string; rot?: number }> = ({ ancho = 120, nivel = 0.7, liquido = "#E8C93A", hielo = 3, burbujas = true, t = 0, id, rot = 0 }) => {
  const h = ancho * 1.05;
  const wb = ancho * 0.82; // base algo más angosta
  const fondo = ancho * 0.12; // vidrio grueso del fondo
  const k = ancho / 120;
  const yN = -fondo - (h - fondo - 6 * k) * lim(nivel);
  const anchoEn = (y: number) => wb + (ancho - wb) * ((-y) / h);
  const contorno = `M ${-wb / 2} 0 L ${-ancho / 2} ${-h} L ${ancho / 2} ${-h} L ${wb / 2} 0 Z`;
  const cubos = [
    [-ancho * 0.18, 0, 12],
    [ancho * 0.16, 3, -16],
    [0, 7, 28],
    [ancho * 0.22, 11, 6],
  ].slice(0, hielo);
  const inc = Math.tan((-rot * Math.PI) / 180); // superficie horizontal aunque el vaso esté girado
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-vid`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35} />
          <stop offset="20%" stopColor="#FFFFFF" stopOpacity={0.08} />
          <stop offset="75%" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id={`${id}-liq`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={liquido} stopOpacity={0.95} />
          <stop offset="100%" stopColor={liquido} stopOpacity={0.7} />
        </linearGradient>
        <clipPath id={`${id}-in`}>
          <path d={`M ${-wb / 2 + 5 * k} ${-fondo} L ${-ancho / 2 + 6 * k} ${-h + 2} L ${ancho / 2 - 6 * k} ${-h + 2} L ${wb / 2 - 5 * k} ${-fondo} Z`} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={2 * k} rx={wb * 0.55} ry={6 * k} fill="rgba(0,0,0,0.28)" />
      {/* líquido */}
      {nivel > 0.01 ? (
        <g clipPath={`url(#${id}-in)`}>
          <path d={`M ${-ancho} ${yN - inc * ancho} L ${ancho} ${yN + inc * ancho} L ${ancho} 10 L ${-ancho} 10 Z`} fill={`url(#${id}-liq)`} />
          <path d={`M ${-ancho} ${yN - inc * ancho} L ${ancho} ${yN + inc * ancho}`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={3 * k} />
          {burbujas
            ? Array.from({ length: 8 }, (_, i) => {
                const sube = ((t * (0.9 + azar(i) * 0.8) + azar(i + 4) * 200) % 100) / 100;
                const by = -fondo - sube * (-yN - fondo);
                const bx = (azar(i + 9) - 0.5) * anchoEn(by) * 0.8;
                return <circle key={i} cx={bx} cy={by} r={(1.6 + azar(i + 2) * 2) * k} fill="#FFFFFF" opacity={0.55} />;
              })
            : null}
        </g>
      ) : null}
      {/* hielo: flota en la superficie (o queda en el fondo si casi no hay líquido) */}
      <g clipPath={`url(#${id}-in)`}>
        {cubos.map(([cx, dy, gr], i) => {
          const cy = Math.min(-fondo - 18 * k, yN + (8 + dy) * k + Math.sin(t / 14 + i) * 1.5 * k);
          const s = 30 * k;
          return (
            <g key={i} transform={`translate(${cx} ${cy}) rotate(${gr})`}>
              <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={6 * k} fill="#EAF6FF" fillOpacity={0.72} stroke="#FFFFFF" strokeWidth={2 * k} />
              <rect x={-s / 2 + 4 * k} y={-s / 2 + 4 * k} width={s * 0.35} height={s * 0.2} rx={3 * k} fill="#FFFFFF" opacity={0.85} />
            </g>
          );
        })}
      </g>
      {/* vidrio */}
      <path d={contorno} fill={`url(#${id}-vid)`} stroke="#DDEBFA" strokeOpacity={0.85} strokeWidth={3 * k} strokeLinejoin="round" />
      <rect x={-wb / 2 + 2 * k} y={-fondo} width={wb - 4 * k} height={fondo - 2 * k} rx={4 * k} fill="#FFFFFF" opacity={0.18} />
      <ellipse cx={0} cy={-h} rx={ancho / 2} ry={7 * k} fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={2.5 * k} />
      <path d={`M ${-ancho * 0.36} ${-h + 10 * k} L ${-wb * 0.34} ${-fondo - 6 * k}`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={5 * k} strokeLinecap="round" />
    </g>
  );
};
export const VasoTrago: React.FC<{ x: number; y: number; ancho?: number; nivel?: number; liquido?: string; hielo?: number; burbujas?: boolean; rot?: number; id: string; o?: number }> = ({ x, y, rot = 0, o = 1, ...p }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", opacity: o }}>
      <g transform={`translate(${x} ${y}) rotate(${rot})`}>
        <VasoTragoG {...p} rot={rot} t={f} />
      </g>
    </svg>
  );
};
export const LIQUIDO = { energizante: "#E6D640", trago: "#F2B33D", agua: "#BFE6FF", cola: "#5A2A1A" } as const;

// ---------- botella de licor genérica (vidrio transparente, etiqueta lisa) ----------
// Base en (0, 0). `nivel` 0..1.
export const BotellaLicorG: React.FC<{ alto?: number; nivel?: number; liquido?: string; etiqueta?: string; id: string }> = ({ alto = 300, nivel = 0.7, liquido = "#EAF2FF", etiqueta = "#F4F7FB", id }) => {
  const w = alto * 0.34;
  const k = alto / 300;
  const cuerpo = alto * 0.62;
  const cuello = alto * 0.3;
  const path = `M ${-w / 2} ${-8 * k} Q ${-w / 2} 0 ${-w / 2 + 8 * k} 0 L ${w / 2 - 8 * k} 0 Q ${w / 2} 0 ${w / 2} ${-8 * k} L ${w / 2} ${-cuerpo} Q ${w / 2} ${-cuerpo - 26 * k} ${w * 0.16} ${-cuerpo - 40 * k} L ${w * 0.14} ${-cuerpo - cuello} L ${-w * 0.14} ${-cuerpo - cuello} L ${-w * 0.16} ${-cuerpo - 40 * k} Q ${-w / 2} ${-cuerpo - 26 * k} ${-w / 2} ${-cuerpo} Z`;
  const yN = -cuerpo * lim(nivel);
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={path} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={3 * k} rx={w * 0.6} ry={7 * k} fill="rgba(0,0,0,0.3)" />
      <path d={path} fill="rgba(220,235,255,0.16)" />
      <g clipPath={`url(#${id}-c)`}>
        <rect x={-w} y={yN} width={w * 2} height={-yN + 2} fill={liquido} opacity={0.55} />
      </g>
      <rect x={-w / 2} y={-cuerpo * 0.72} width={w} height={cuerpo * 0.4} fill={etiqueta} />
      <rect x={-w * 0.32} y={-cuerpo * 0.6} width={w * 0.64} height={6 * k} rx={3 * k} fill="#B7BECB" />
      <rect x={-w * 0.22} y={-cuerpo * 0.5} width={w * 0.44} height={5 * k} rx={2.5 * k} fill="#D2D7E0" />
      <path d={path} fill="none" stroke="#E7F1FF" strokeOpacity={0.8} strokeWidth={3 * k} />
      <rect x={-w * 0.17} y={-cuerpo - cuello - 22 * k} width={w * 0.34} height={24 * k} rx={4 * k} fill="#2B3446" />
      <path d={`M ${-w * 0.32} ${-12 * k} L ${-w * 0.32} ${-cuerpo + 6 * k}`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={6 * k} strokeLinecap="round" />
    </g>
  );
};

// ---------- chorro que cae de `desde` a `hasta` (pantalla) ----------
// `avance` 0..1 = la punta del chorro llega al destino; `corte` 0..1 = el chorro se corta desde arriba (deja de servir).
export const Chorro: React.FC<{ desde: P2; hasta: P2; avance: number; corte?: number; color?: string; grosor?: number; t?: number }> = ({ desde, hasta, avance, corte = 0, color = "#E6D640", grosor = 14, t = 0 }) => {
  if (avance <= 0.001 || corte >= 0.999) return null;
  const n = 18;
  const pts: P2[] = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    // caída parabólica: sale con la velocidad horizontal del pico y se acelera hacia abajo
    const x = desde[0] + (hasta[0] - desde[0]) * (1 - (1 - u) * (1 - u));
    const y = desde[1] + (hasta[1] - desde[1]) * u * u * 0.6 + (hasta[1] - desde[1]) * u * 0.4;
    const ond = Math.sin(t / 2.2 + u * 9) * 2 * u;
    return [x + ond, y];
  });
  const a = Math.floor(lim(corte) * n);
  const b = Math.max(a + 1, Math.ceil(lim(avance) * n));
  const tramo = pts.slice(a, b + 1);
  const d = tramo.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const fin = tramo[tramo.length - 1];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={d} stroke={color} strokeWidth={grosor} strokeLinecap="round" fill="none" opacity={0.92} />
      <path d={d} stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={grosor * 0.3} strokeLinecap="round" fill="none" transform={`translate(${-grosor * 0.2} 0)`} />
      {avance >= 0.99
        ? Array.from({ length: 5 }, (_, i) => {
            const u = ((t * 0.18 + i / 5) % 1 + 1) % 1;
            return <circle key={i} cx={fin[0] + (azar(i) - 0.5) * 40 * u} cy={fin[1] - 26 * Math.sin(u * Math.PI)} r={grosor * 0.22 * (1 - u)} fill={color} />;
          })
        : null}
    </svg>
  );
};

// ---------- vidrio que se rompe contra el piso ----------
// (x, y) = punto de impacto en el piso; `desde` = frame del golpe. Astillas que saltan con gravedad + charco que se abre.
export const VidrioRoto: React.FC<{ x: number; y: number; desde: number; liquido?: string; cantidad?: number; semilla?: number; escala?: number }> = ({ x, y, desde, liquido = "#E6D640", cantidad = 16, semilla = 3, escala = 1 }) => {
  const f = useCurrentFrame();
  const t = f - desde;
  if (t < 0) return null;
  const charco = lim(t / 18);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <ellipse cx={x} cy={y + 4} rx={(40 + 150 * Math.sqrt(charco)) * escala} ry={(10 + 30 * Math.sqrt(charco)) * escala} fill={liquido} opacity={0.6} />
      <ellipse cx={x - 20 * escala} cy={y} rx={(20 + 70 * charco) * escala} ry={(4 + 10 * charco) * escala} fill="#FFFFFF" opacity={0.25} />
      {Array.from({ length: cantidad }, (_, i) => {
        const ang = Math.PI * (0.08 + 0.84 * azar(i + semilla));
        const v = (9 + 14 * azar(i * 3 + semilla)) * escala;
        const vx = Math.cos(ang) * v * (azar(i + 21) > 0.5 ? 1 : -1);
        const vy = -Math.sin(ang) * v;
        // rebote: al tocar el piso se frena
        const tt = Math.min(t, 40);
        let px = x + vx * tt;
        let py = y + vy * tt + 0.9 * escala * tt * tt;
        if (py > y + 6 * escala * azar(i + 5)) {
          const tc = (-vy + Math.sqrt(vy * vy + 4 * 0.9 * escala * 6 * escala * azar(i + 5))) / (2 * 0.9 * escala);
          px = x + vx * tc + vx * 0.15 * Math.min(8, Math.max(0, t - tc));
          py = y + 6 * escala * azar(i + 5);
        }
        const s = (6 + 12 * azar(i + 13)) * escala;
        const giro = t * 18 * (azar(i + 2) - 0.5);
        return <path key={i} d={`M 0 ${-s} L ${s * 0.6} ${s * 0.4} L ${-s * 0.5} ${s * 0.6} Z`} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${giro.toFixed(0)})`} fill="#E6F3FF" fillOpacity={0.7} stroke="#FFFFFF" strokeWidth={1.5} />;
      })}
      {t < 8 ? <circle cx={x} cy={y - 10} r={30 + t * 10} fill="none" stroke="#FFFFFF" strokeWidth={6 - t * 0.7} opacity={1 - t / 8} /> : null}
    </svg>
  );
};
