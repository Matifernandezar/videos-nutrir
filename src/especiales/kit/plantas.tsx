// Kit de botánica: hoja y cogollo de cannabis, planta en crecimiento, frasco de curado, cono de lúpulo, limón y pino.
// Todo son <g> en unidades propias (para usar dentro de un <svg>) salvo `Icono`, que los ubica en pantalla.
// Uso típico:
//   <Icono x={300} y={700} tam={1.4}><HojaCannabis largo={220} /></Icono>
//   <svg …><PlantaCannabis etapa={0.8} t={f} /></svg>
import React from "react";

type P2 = [number, number];

// Ubica un dibujo de este kit (o cualquier <g>) en la pantalla: (x, y) = origen del dibujo; `tam` = escala.
export const Icono: React.FC<{ x: number; y: number; tam?: number; rot?: number; o?: number; children: React.ReactNode }> = ({ x, y, tam = 1, rot = 0, o = 1, children }) => (
  <svg width={1080} height={1920} viewBox={`${-x} ${-y} 1080 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o, pointerEvents: "none" }}>
    <g transform={`rotate(${rot}) scale(${tam})`}>{children}</g>
  </svg>
);

// ---------- hoja de cannabis (7 folíolos aserrados) ----------
const foliolo = (L: number, W: number, dientes = 12) => {
  const ancho = (s: number) => W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + s * 0.96)), 0.85) * (1 - 0.3 * s);
  const der: P2[] = [];
  for (let i = 0; i < dientes; i++) {
    const s0 = i / dientes;
    const s1 = (i + 0.7) / dientes;
    der.push([ancho(s0) * 0.84, -s0 * L]);
    der.push([ancho(s1) * 1.04 + W * 0.05, -(s1 + 0.12 / dientes) * L]);
  }
  der.push([0, -L]);
  const izq = der.slice(0, -1).reverse().map(([x, y]) => [-x, y] as P2);
  return `M 0 0 ${der.map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")} ${izq.map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")} Z`;
};
const FOLIOLOS: [number, number][] = [[-96, 0.36], [-62, 0.64], [-30, 0.88], [0, 1], [30, 0.88], [62, 0.64], [96, 0.36]];
// (0, 0) = arranque del pecíolo; la hoja crece hacia arriba. `largo` = folíolo central.
export const HojaCannabis: React.FC<{ largo?: number; color?: [string, string]; nervio?: string; brillo?: number; id?: string; peciolo?: number }> = ({ largo = 200, color = ["#58C35F", "#23743A"], nervio = "#A6EE8E", brillo = 0, id = "hc", peciolo = 0.32 }) => {
  const W = largo * 0.13;
  const pec = largo * peciolo;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={color[1]} />
          <stop offset="100%" stopColor={color[0]} />
        </linearGradient>
      </defs>
      <path d={`M 0 0 L 0 ${-pec}`} stroke={color[1]} strokeWidth={largo * 0.035} strokeLinecap="round" />
      <g transform={`translate(0 ${-pec})`}>
        {FOLIOLOS.map(([ang, k], i) => (
          <g key={i} transform={`rotate(${ang})`}>
            <path d={foliolo(largo * k, W * (0.75 + 0.25 * k))} fill={`url(#${id}-g)`} stroke={color[1]} strokeWidth={largo * 0.012} strokeLinejoin="round" />
            <path d={`M 0 0 L 0 ${-largo * k * 0.94}`} stroke={nervio} strokeWidth={largo * 0.014} strokeLinecap="round" opacity={0.75} />
            {brillo > 0 ? <path d={foliolo(largo * k, W * (0.75 + 0.25 * k))} fill="#E8FFD0" opacity={0.25 * brillo} /> : null}
          </g>
        ))}
      </g>
    </g>
  );
};

// ---------- cogollo (flor): cálices apretados, pistilos naranjas y tricomas brillantes ----------
// (0, 0) = base; crece hacia arriba unos 2,2 × tam.
export const Cogollo: React.FC<{ tam?: number; madurez?: number; t?: number; semilla?: number }> = ({ tam = 60, madurez = 1, t = 0, semilla = 1 }) => {
  const caliz: [number, number, number][] = [
    [0, -0.35, 0.62], [-0.42, -0.6, 0.5], [0.42, -0.62, 0.5], [0, -0.9, 0.58], [-0.34, -1.2, 0.46], [0.36, -1.22, 0.46], [0, -1.52, 0.48], [-0.2, -1.84, 0.36], [0.2, -1.86, 0.34], [0, -2.1, 0.3],
  ];
  const verde = madurez > 0.6 ? ["#9ED36A", "#5E9B3A"] : ["#7CC35A", "#3F8A3A"];
  return (
    <g>
      {/* hojitas de azúcar */}
      <path d={`M 0 ${-tam * 0.3} Q ${-tam * 0.95} ${-tam * 0.9} ${-tam * 0.7} ${-tam * 1.7} Q ${-tam * 0.4} ${-tam * 1.1} 0 ${-tam * 0.5} Z`} fill="#3E8E45" />
      <path d={`M 0 ${-tam * 0.3} Q ${tam * 0.95} ${-tam * 0.9} ${tam * 0.72} ${-tam * 1.6} Q ${tam * 0.4} ${-tam * 1.1} 0 ${-tam * 0.5} Z`} fill="#35803E" />
      {caliz.map(([cx, cy, r], i) => (
        <g key={i}>
          <ellipse cx={cx * tam} cy={cy * tam} rx={r * tam} ry={r * tam * 0.82} fill={verde[1]} />
          <ellipse cx={cx * tam - r * tam * 0.15} cy={cy * tam - r * tam * 0.18} rx={r * tam * 0.78} ry={r * tam * 0.6} fill={verde[0]} />
        </g>
      ))}
      {/* pistilos */}
      {Array.from({ length: 9 }, (_, i) => {
        const [cx, cy] = caliz[(i * 3 + semilla) % caliz.length];
        const lado = i % 2 ? 1 : -1;
        const ond = Math.sin(t / 20 + i) * 3;
        return <path key={`p${i}`} d={`M ${cx * tam} ${cy * tam} q ${lado * tam * 0.14} ${-tam * 0.08 + ond * 0.5} ${lado * tam * 0.22} ${-tam * 0.2}`} stroke={madurez > 0.7 ? "#E99A52" : "#F2F2E0"} strokeWidth={tam * 0.03} fill="none" strokeLinecap="round" opacity={0.85} />;
      })}
      {/* tricomas */}
      {Array.from({ length: 16 }, (_, i) => {
        const [cx, cy, r] = caliz[(i * 7 + semilla) % caliz.length];
        const a = i * 2.4 + semilla;
        return <circle key={`t${i}`} cx={(cx + Math.cos(a) * r * 0.6) * tam} cy={(cy + Math.sin(a) * r * 0.5) * tam} r={tam * 0.045} fill="#F4FFF0" opacity={0.35 + 0.55 * madurez * (0.6 + 0.4 * Math.sin(t / 7 + i))} />;
      })}
    </g>
  );
};

// ---------- planta de cannabis en maceta ----------
// `etapa` 0..1: 0 = plantín, 0.4 = vegetativa, 0.7 = floración (cogollos chicos), 1 = final de floración (cogollos grandes).
// (0, 0) = base de la maceta; alto total ≈ 520 con etapa 1.
export const PlantaCannabis: React.FC<{ etapa?: number; t?: number; maceta?: boolean; id?: string }> = ({ etapa = 1, t = 0, maceta = true, id = "pc" }) => {
  const crece = Math.min(1, 0.22 + etapa * 0.95);
  const altoTallo = 430 * crece;
  const vaiven = Math.sin(t / 30) * 2;
  const nodos = Math.max(1, Math.round(1 + etapa * 4));
  const flor = Math.max(0, (etapa - 0.55) / 0.45);
  return (
    <g>
      {maceta ? (
        <g>
          <path d="M -86 -96 L 86 -96 L 66 0 L -66 0 Z" fill="#B5643E" />
          <rect x={-96} y={-118} width={192} height={30} rx={8} fill="#C97A50" />
          <path d="M -60 -88 L -50 -6" stroke="rgba(0,0,0,0.15)" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={0} cy={-116} rx={84} ry={10} fill="#4A3020" />
        </g>
      ) : null}
      <g transform={`translate(0 ${maceta ? -116 : 0}) rotate(${vaiven})`}>
        <path d={`M 0 0 Q 6 ${-altoTallo * 0.5} 0 ${-altoTallo}`} stroke="#3F8A3A" strokeWidth={12} fill="none" strokeLinecap="round" />
        {Array.from({ length: nodos }, (_, i) => {
          const u = (i + 1) / (nodos + 0.6);
          const y = -altoTallo * u;
          const tam = (1 - u * 0.45) * (90 + 70 * crece);
          return (
            <g key={i}>
              <g transform={`translate(0 ${y}) rotate(${-58 + Math.sin(t / 25 + i) * 3})`}>
                <HojaCannabis largo={tam} id={`${id}-i${i}`} peciolo={0.4} />
              </g>
              <g transform={`translate(0 ${y - 10}) rotate(${58 + Math.sin(t / 27 + i) * 3})`}>
                <HojaCannabis largo={tam * 0.94} id={`${id}-d${i}`} peciolo={0.4} />
              </g>
              {flor > 0 && i > 0 ? (
                <g transform={`translate(${i % 2 ? 22 : -22} ${y - 6}) scale(${0.35 + 0.4 * flor})`}>
                  <Cogollo tam={46} madurez={flor} t={t} semilla={i} />
                </g>
              ) : null}
            </g>
          );
        })}
        {/* punta: brote o cogollo principal */}
        <g transform={`translate(0 ${-altoTallo + 6})`}>
          {flor > 0 ? (
            <g transform={`scale(${0.5 + 0.7 * flor})`}>
              <Cogollo tam={52} madurez={flor} t={t} />
            </g>
          ) : (
            <HojaCannabis largo={70 + 40 * crece} id={`${id}-punta`} peciolo={0.2} />
          )}
        </g>
      </g>
    </g>
  );
};

// ---------- frasco de curado (cogollos secos en un frasco de vidrio) ----------
// (0, 0) = base; alto ≈ 300.
export const FrascoCurado: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g>
    <ellipse cx={0} cy={0} rx={110} ry={14} fill="rgba(0,0,0,0.3)" />
    <path d="M -100 -228 Q -112 -228 -112 -210 L -112 -16 Q -112 0 -94 0 L 94 0 Q 112 0 112 -16 L 112 -210 Q 112 -228 100 -228 Z" fill="rgba(200,230,255,0.16)" stroke="rgba(220,240,255,0.7)" strokeWidth={6} />
    {[[-52, -14, 0.9], [40, -12, 0.95], [-6, -84, 0.9], [-60, -110, 0.75], [52, -104, 0.8], [0, -150, 0.7]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${(i % 3) * 25 - 25})`}>
        <Cogollo tam={36} madurez={1} t={t} semilla={i} />
      </g>
    ))}
    <path d="M -84 -214 L -84 -26" stroke="rgba(255,255,255,0.4)" strokeWidth={12} strokeLinecap="round" />
    <rect x={-104} y={-266} width={208} height={40} rx={10} fill="#C9A15C" />
    <rect x={-104} y={-266} width={208} height={12} rx={6} fill="#E6C98A" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <line key={i} x1={-84 + i * 28} x2={-84 + i * 28} y1={-262} y2={-230} stroke="rgba(0,0,0,0.18)" strokeWidth={4} />
    ))}
  </g>
);

// ---------- cono de lúpulo ----------
// Brácteas superpuestas en filas (de arriba hacia abajo); (0, 0) = punta de arriba (tallito). Alto ≈ alto.
export const ConoLupulo: React.FC<{ alto?: number; t?: number; hoja?: boolean; lupulina?: number; id?: string }> = ({ alto = 260, t = 0, hoja = true, lupulina = 0.6, id = "lp" }) => {
  const filas = 7;
  const W = alto * 0.4; // medio ancho máximo
  const anchoEn = (u: number) => W * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.78)));
  const bractea = (bw: number, bh: number) => `M ${-bw} 0 Q ${-bw * 1.1} ${bh * 0.55} 0 ${bh} Q ${bw * 1.1} ${bh * 0.55} ${bw} 0 Q 0 ${-bh * 0.18} ${-bw} 0 Z`;
  return (
    <g transform={`rotate(${Math.sin(t / 32) * 3})`}>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DBA48" />
          <stop offset="65%" stopColor="#B4DE78" />
          <stop offset="100%" stopColor="#DDF3A6" />
        </linearGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5E9A34" />
          <stop offset="100%" stopColor="#9CCB62" />
        </linearGradient>
      </defs>
      {/* tallito y hoja */}
      <path d={`M 0 ${alto * 0.08} Q -8 ${-alto * 0.06} 14 ${-alto * 0.16}`} stroke="#4E7F2C" strokeWidth={alto * 0.035} fill="none" strokeLinecap="round" />
      {hoja ? (
        <g transform={`translate(12 ${-alto * 0.14}) rotate(34) scale(0.8)`}>
          <path d={`M 0 0 C ${alto * 0.12} ${-alto * 0.05} ${alto * 0.3} ${-alto * 0.1} ${alto * 0.36} ${-alto * 0.3} C ${alto * 0.24} ${-alto * 0.28} ${alto * 0.22} ${-alto * 0.38} ${alto * 0.14} ${-alto * 0.44} C ${alto * 0.1} ${-alto * 0.32} ${alto * 0.02} ${-alto * 0.32} ${-alto * 0.08} ${-alto * 0.38} C ${-alto * 0.06} ${-alto * 0.2} ${-alto * 0.06} ${-alto * 0.1} 0 0 Z`} fill="#4E9A3A" stroke="#336B25" strokeWidth={alto * 0.012} />
          <path d={`M 0 0 L ${alto * 0.13} ${-alto * 0.3} M ${alto * 0.06} ${-alto * 0.15} L ${alto * 0.3} ${-alto * 0.26} M ${alto * 0.05} ${-alto * 0.14} L ${-alto * 0.05} ${-alto * 0.32}`} stroke="#8FD06E" strokeWidth={alto * 0.01} strokeLinecap="round" opacity={0.7} />
        </g>
      ) : null}
      {/* escamas en ladrillo: filas alternadas, las de abajo tapan a las de arriba */}
      {Array.from({ length: filas }, (_, r) => {
        const u = r / (filas - 1);
        const y = alto * 0.03 + u * alto * 0.66;
        const w = anchoEn(u);
        const bw = Math.max(alto * 0.07, w * 0.44);
        const bh = alto * 0.22;
        const pos = r % 2 ? [-0.5, 0.5] : [-0.92, 0, 0.92];
        return (
          <g key={r}>
            {pos
              .map((k) => ({ k, lado: Math.abs(k) > 0.8 }))
              .sort((a, b) => Number(b.lado) - Number(a.lado))
              .map(({ k, lado }) => (
                <g key={k} transform={`translate(${k * w * 0.62} ${y + (lado ? 4 : 0)}) rotate(${k * 18}) scale(${lado ? 0.8 : 1} 1)`}>
                  <path d={bractea(bw, bh)} fill={`url(#${id}-${lado ? "s" : "b"})`} stroke="#4F8A2E" strokeWidth={alto * 0.011} />
                  <path d={`M 0 ${bh * 0.12} L 0 ${bh * 0.84}`} stroke="rgba(79,138,46,0.6)" strokeWidth={alto * 0.008} strokeLinecap="round" />
                  <path d={`M ${-bw * 0.6} ${bh * 0.16} Q ${-bw * 0.56} ${bh * 0.5} ${-bw * 0.1} ${bh * 0.82}`} stroke="rgba(255,255,230,0.45)" strokeWidth={alto * 0.01} fill="none" strokeLinecap="round" />
                  {lupulina > 0 && !lado ? <circle cx={bw * 0.35} cy={bh * 0.32} r={alto * 0.012} fill="#FFE45C" opacity={lupulina} /> : null}
                </g>
              ))}
          </g>
        );
      })}
    </g>
  );
};

// ---------- limón y pino (aromas de terpenos) ----------
// (0, 0) = centro del dibujo; ocupan ≈ 2 × tam de ancho.
export const Limon: React.FC<{ tam?: number }> = ({ tam = 100 }) => (
  <g>
    <path d={`M ${-tam} 0 Q ${-tam * 0.9} ${-tam * 0.72} 0 ${-tam * 0.74} Q ${tam * 0.9} ${-tam * 0.72} ${tam} 0 Q ${tam * 0.9} ${tam * 0.72} 0 ${tam * 0.74} Q ${-tam * 0.9} ${tam * 0.72} ${-tam} 0 Z`} fill="#FFD93B" stroke="#C99A06" strokeWidth={tam * 0.05} />
    <path d={`M ${-tam * 1.12} ${tam * 0.02} L ${-tam * 0.96} 0 M ${tam * 1.12} ${-tam * 0.02} L ${tam * 0.96} 0`} stroke="#C99A06" strokeWidth={tam * 0.08} strokeLinecap="round" />
    <ellipse cx={-tam * 0.3} cy={-tam * 0.36} rx={tam * 0.32} ry={tam * 0.13} fill="rgba(255,255,255,0.55)" transform={`rotate(-14 ${-tam * 0.3} ${-tam * 0.36})`} />
    <path d={`M ${tam * 0.2} ${-tam * 0.7} Q ${tam * 0.6} ${-tam * 1.22} ${tam * 1.05} ${-tam * 1.02} Q ${tam * 0.62} ${-tam * 0.62} ${tam * 0.2} ${-tam * 0.7} Z`} fill="#4E9A3A" />
    {/* rodaja */}
    <g transform={`translate(${tam * 0.62} ${tam * 0.62})`}>
      <circle r={tam * 0.5} fill="#F2C21C" />
      <circle r={tam * 0.42} fill="#FFF3B0" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const b = ((i + 1) / 8) * Math.PI * 2;
        const r = tam * 0.36;
        return <path key={i} d={`M ${Math.cos(a + 0.07) * tam * 0.06} ${Math.sin(a + 0.07) * tam * 0.06} L ${Math.cos(a + 0.07) * r} ${Math.sin(a + 0.07) * r} A ${r} ${r} 0 0 1 ${Math.cos(b - 0.07) * r} ${Math.sin(b - 0.07) * r} Z`} fill="#FFD93B" />;
      })}
    </g>
  </g>
);
export const Pino: React.FC<{ tam?: number }> = ({ tam = 100 }) => (
  <g>
    <rect x={-tam * 0.12} y={tam * 0.62} width={tam * 0.24} height={tam * 0.4} rx={tam * 0.05} fill="#7A4E34" />
    {[0, 1, 2].map((i) => {
      const y = -tam * 0.95 + i * tam * 0.55;
      const w = tam * (0.42 + i * 0.28);
      return (
        <g key={i}>
          <path d={`M 0 ${y} L ${w} ${y + tam * 0.78} Q 0 ${y + tam * 0.66} ${-w} ${y + tam * 0.78} Z`} fill={i % 2 ? "#2F7A4B" : "#3C9158"} stroke="#1E5634" strokeWidth={tam * 0.04} strokeLinejoin="round" />
          <path d={`M 0 ${y + tam * 0.1} L ${-w * 0.6} ${y + tam * 0.66}`} stroke="rgba(255,255,255,0.22)" strokeWidth={tam * 0.06} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);
