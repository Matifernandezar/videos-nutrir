// Arte del Short "Parálisis del sueño". Dormitorio visto desde arriba (cama) y desde los ojos del
// personaje (punto de vista), silueta ambigua por capas, freno muscular, nube de sueño y respiración.
// Todo es esquemático: la silueta representa lo que el personaje percibe, no una criatura real.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

export const Q = {
  lima: "#B6F23E",
  turquesa: "#2FBF9B",
  celeste: "#4DD4EC",
  violeta: "#9B8AFB",
  ambar: "#FFC53D",
  coral: "#FF5E5B",
  tinta: "#F4F7FB",
  noche: "#0B1428",
  luna: "#BFD4FF",
};

// ---------- cama vista desde arriba ----------
export const CamaArriba: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {/* piso con luz de luna */}
    <rect x={0} y={0} width={1080} height={1920} fill="#0E1A30" />
    <polygon points="760,0 1080,0 1080,700 520,1200" fill={Q.luna} opacity={0.07} />
    {/* mesita de luz con celular */}
    <rect x={x + w + 20} y={y + 60} width={150} height={150} rx={16} fill="#3A2A22" />
    <rect x={x + w + 60} y={y + 100} width={50} height={86} rx={10} fill="#1B2638" />
    {/* cama */}
    <rect x={x} y={y} width={w} height={h} rx={40} fill="#4A3426" />
    <rect x={x + 22} y={y + 22} width={w - 44} height={h - 44} rx={30} fill="#D9DFEA" />
    {/* almohada */}
    <rect x={x + w * 0.2} y={y + 50} width={w * 0.6} height={230} rx={70} fill="#F4F7FB" />
  </svg>
);

// Frazada (por delante del cuerpo, desde la cintura).
export const Frazada: React.FC<{ x: number; y: number; w: number; desde: number; hasta: number; patada?: number }> = ({ x, y, w, desde, hasta, patada = 0 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <path d={`M ${x + 22} ${desde + 30} Q ${x + w / 2} ${desde - 20} ${x + w - 22} ${desde + 30} L ${x + w - 22} ${hasta - 30} Q ${x + w / 2} ${hasta} ${x + 22} ${hasta - 30} Z`} fill="#3E5C9A" />
    <path d={`M ${x + 22} ${desde + 30} Q ${x + w / 2} ${desde - 20} ${x + w - 22} ${desde + 30}`} stroke="#6E8CC8" strokeWidth={26} fill="none" strokeLinecap="round" />
    {/* bultos de las piernas */}
    {[-1, 1].map((l) => (
      <ellipse key={l} cx={x + w / 2 + l * 70} cy={(desde + hasta) / 2 + 80 - patada * 30 * (l > 0 ? 1 : 0)} rx={70} ry={(hasta - desde) * 0.32} fill="#4C6AA8" opacity={0.7} />
    ))}
    {[0.3, 0.55, 0.8].map((u, i) => (
      <path key={i} d={`M ${x + 60} ${desde + (hasta - desde) * u} q ${w / 2 - 60} 30 ${w - 120} 0`} stroke="#34508A" strokeWidth={6} fill="none" opacity={0.6} />
    ))}
    {y ? null : null}
  </svg>
);

// ---------- freno muscular (regulación normal, temporal) ----------
export const Freno: React.FC<{ x: number; y: number; tam?: number; activo: number }> = ({ x, y, tam = 70, activo }) => {
  const f = useCurrentFrame();
  if (activo <= 0.01) return null;
  const pulso = 0.85 + 0.15 * Math.sin(f / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(activo * pulso), opacity: Math.min(1, activo * 1.5) }}>
      <svg width={tam} height={tam} viewBox="-50 -50 100 100" style={{ display: "block", overflow: "visible" }}>
        <circle r={46} fill="rgba(255,94,91,0.18)" />
        {/* disco */}
        <circle r={30} fill="#C9D3E2" stroke="#8E9BB0" strokeWidth={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={Math.cos((i * Math.PI) / 3) * 18} cy={Math.sin((i * Math.PI) / 3) * 18} r={4} fill="#8E9BB0" />
        ))}
        {/* mordaza */}
        <path d="M 14 -34 Q 44 -30 44 0 Q 44 30 14 34 L 14 22 Q 30 18 30 0 Q 30 -18 14 -22 Z" fill={Q.coral} />
      </svg>
    </div>
  );
};

// ---------- habitación desde los ojos del personaje (acostado, mirando hacia los pies) ----------
export const CuartoVista: React.FC<{ claridad: number; capasSueno?: number; silueta?: number; desarma?: number; pasos?: number; presencia?: number; alto?: number }> = ({
  claridad,
  capasSueno = 0,
  silueta = 0,
  desarma = 0,
  pasos = 0,
  presencia = 0,
  alto = 1920,
}) => {
  const f = useCurrentFrame();
  const sx = 790;
  const sy = alto * 0.5;
  return (
    <svg width={1080} height={alto} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="pv-blur">
          <feGaussianBlur stdDeviation={(1 - claridad) * 10} />
        </filter>
        <filter id="pv-humo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={12} />
        </filter>
        <radialGradient id="pv-vin" cx="50%" cy="50%" r="70%">
          <stop offset="55%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.85)" />
        </radialGradient>
      </defs>
      <g filter="url(#pv-blur)">
        <rect x={0} y={0} width={1080} height={alto} fill="#121E36" />
        {/* techo y pared */}
        <polygon points={`0,0 1080,0 1080,${alto * 0.18} 0,${alto * 0.18}`} fill="#0F192E" />
        {/* ventana con luna */}
        <rect x={140} y={alto * 0.22} width={300} height={alto * 0.22} rx={10} fill="#1C3058" stroke="#2A3F66" strokeWidth={14} />
        <circle cx={340} cy={alto * 0.27} r={34} fill={Q.luna} opacity={0.9} />
        <rect x={110} y={alto * 0.2} width={70} height={alto * 0.3} fill="#2A2238" />
        <rect x={400} y={alto * 0.2} width={70} height={alto * 0.3} fill="#2A2238" />
        {/* puerta y placard */}
        <rect x={560} y={alto * 0.24} width={150} height={alto * 0.42} fill="#3A2A22" />
        <circle cx={690} cy={alto * 0.46} r={8} fill="#C99520" />
        <rect x={860} y={alto * 0.2} width={220} height={alto * 0.48} fill="#2E2430" />
        {/* piso y pie de la cama (frazada en primer plano) */}
        <rect x={0} y={alto * 0.66} width={1080} height={alto * 0.34} fill="#0C1426" />
        <path d={`M -40 ${alto} L -40 ${alto * 0.8} Q 300 ${alto * 0.72} 540 ${alto * 0.78} Q 800 ${alto * 0.72} 1120 ${alto * 0.8} L 1120 ${alto} Z`} fill="#3E5C9A" />
        <ellipse cx={380} cy={alto * 0.78} rx={90} ry={40} fill="#4C6AA8" />
        <ellipse cx={700} cy={alto * 0.78} rx={90} ry={40} fill="#4C6AA8" />
      </g>
      {/* capas del sueño superpuestas (semitransparentes) */}
      {capasSueno > 0
        ? Array.from({ length: 7 }, (_, i) => {
            const x = random(`cs-${i}`) * 1080 + Math.sin(f / 30 + i) * 40;
            const y = alto * (0.15 + random(`cy-${i}`) * 0.55) + Math.cos(f / 26 + i) * 30;
            const r = 80 + random(`cr-${i}`) * 140;
            return <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? Q.violeta : Q.celeste} opacity={0.12 * capasSueno} filter="url(#pv-humo)" />;
          })
        : null}
      {/* presencia: halo junto a la cama */}
      {presencia > 0 ? <ellipse cx={sx} cy={sy} rx={260} ry={420} fill={Q.violeta} opacity={0.12 * presencia * (0.7 + 0.3 * Math.sin(f / 8))} filter="url(#pv-humo)" /> : null}
      {/* contraluz para que la silueta se distinga del fondo oscuro */}
      {silueta > 0 ? <ellipse cx={sx} cy={sy - 40} rx={300} ry={460} fill="#6E7FC8" opacity={0.28 * silueta * (1 - desarma)} filter="url(#pv-humo)" /> : null}
      {/* silueta ambigua por capas: se forma y se desarma */}
      {silueta > 0
        ? [0, 1, 2, 3, 4].map((i) => {
            const off = desarma * (i - 2) * 60;
            const sube = desarma * i * -40;
            const o = silueta * (0.3 - i * 0.03) * (1 - desarma * (0.3 + i * 0.15));
            return (
              <g key={i} transform={`translate(${off} ${sube})`} opacity={Math.max(0, o * 3)} filter="url(#pv-humo)">
                <ellipse cx={sx} cy={sy - 260} rx={70 + i * 6} ry={86 + i * 6} fill="#05070D" />
                <path d={`M ${sx - 150 - i * 8} ${sy + 300} Q ${sx - 120} ${sy - 170} ${sx} ${sy - 180} Q ${sx + 120} ${sy - 170} ${sx + 150 + i * 8} ${sy + 300} Z`} fill="#05070D" />
              </g>
            );
          })
        : null}
      {silueta > 0 ? (
        <g opacity={silueta * (1 - desarma) * 0.55} fill="none" stroke={Q.violeta} strokeWidth={7} style={{ filter: "blur(3px)" }}>
          <ellipse cx={sx} cy={sy - 260} rx={74} ry={90} opacity={0.6} />
          <path d={`M ${sx - 150} ${sy + 300} Q ${sx - 120} ${sy - 170} ${sx} ${sy - 180} Q ${sx + 120} ${sy - 170} ${sx + 150} ${sy + 300}`} opacity={0.6} />
        </g>
      ) : null}
      {/* pasos suaves en el piso */}
      {pasos > 0
        ? [0, 1, 2, 3].map((i) => {
            const vis = Math.min(1, Math.max(0, pasos * 4 - i));
            const x = 520 + i * 70;
            const y = alto * 0.7 + (i % 2) * 34;
            return (
              <g key={i} opacity={vis * 0.75}>
                <ellipse cx={x} cy={y} rx={22} ry={12} fill={Q.luna} />
                <path d={`M ${x - 40} ${y - 30} q -20 30 0 60`} stroke={Q.luna} strokeWidth={4} fill="none" opacity={vis * (1 - ((f / 15 + i / 4) % 1))} />
              </g>
            );
          })
        : null}
      <rect x={0} y={0} width={1080} height={alto} fill="url(#pv-vin)" />
    </svg>
  );
};

// ---------- burbuja "chat" del cuerpo que te deja en visto ----------
export const MensajeVisto: React.FC<{ escala: number }> = ({ escala }) => (
  <div style={{ scale: String(escala), transformOrigin: "50% 100%", position: "relative", padding: "26px 40px 22px", borderRadius: "36px 36px 36px 8px", background: "#F4F7FB", boxShadow: "0 18px 50px rgba(0,0,0,0.55)", display: "flex", alignItems: "flex-end", gap: 22 }}>
    <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 92, color: "#0A1220", lineHeight: 1 }}>¡MOVETE!</span>
    <svg width={74} height={44} viewBox="0 0 74 44" style={{ marginBottom: 6 }}>
      <path d="M 4 24 L 16 36 L 40 8" stroke="#2D9BF0" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 28 34 L 32 36 L 56 8" stroke="#2D9BF0" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

// ---------- nube de sueño ----------
export const NubeSueno: React.FC<{ w: number; h: number; children?: React.ReactNode; opacidad: number }> = ({ w, h, children, opacidad }) => (
  <div style={{ position: "relative", width: w, height: h, opacity: opacidad }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[
        [0.25, 0.35, 0.28],
        [0.5, 0.25, 0.33],
        [0.75, 0.35, 0.28],
        [0.3, 0.68, 0.3],
        [0.7, 0.68, 0.3],
        [0.5, 0.6, 0.38],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={w * cx} cy={h * cy} r={Math.min(w, h) * r} fill="#2A2E5A" stroke={Q.violeta} strokeWidth={6} />
      ))}
      {[
        [0.25, 0.35, 0.28],
        [0.5, 0.25, 0.33],
        [0.75, 0.35, 0.28],
        [0.3, 0.68, 0.3],
        [0.7, 0.68, 0.3],
        [0.5, 0.6, 0.38],
      ].map(([cx, cy, r], i) => (
        <circle key={`f${i}`} cx={w * cx} cy={h * cy} r={Math.min(w, h) * r - 4} fill="#2A2E5A" />
      ))}
    </svg>
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "40%" }}>{children}</div>
  </div>
);

// ---------- tórax con pulmones y diafragma (vista de frente) ----------
export const Torax: React.FC<{ presion: number }> = ({ presion }) => {
  const f = useCurrentFrame();
  const ciclo = Math.sin(f / 22); // respiración tranquila y continua
  const infla = 0.5 + 0.5 * ciclo;
  const dia = 940 + 40 * infla; // el diafragma baja al inspirar
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d="M 540 330 m -120 0 a 120 135 0 1 0 240 0 a 120 135 0 1 0 -240 0" fill="#16263F" stroke={Q.turquesa} strokeWidth={6} />
      <path d="M 495 460 L 495 540 L 300 590 Q 230 610 226 690 L 236 1300 L 844 1300 L 854 690 Q 850 610 780 590 L 585 540 L 585 460" fill="#16263F" stroke={Q.turquesa} strokeWidth={6} />
      {/* tráquea */}
      <path d="M 540 470 L 540 680 M 540 680 Q 500 700 470 720 M 540 680 Q 580 700 610 720" stroke="#9FB5D1" strokeWidth={18} fill="none" strokeLinecap="round" />
      {/* pulmones */}
      {[
        [420, 820],
        [660, 820],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${0.92 + 0.1 * infla})`}>
          <ellipse rx={115} ry={170} fill="#F28C9A" />
          <ellipse cx={i ? 18 : -18} cy={-30} rx={60} ry={100} fill="#FFB3BE" opacity={0.6} />
        </g>
      ))}
      {/* diafragma */}
      <path d={`M 280 ${dia + 40} Q 540 ${dia - 120} 800 ${dia + 40}`} stroke="#E07A93" strokeWidth={20} fill="none" strokeLinecap="round" />
      {/* aire que entra y sale */}
      {[0, 1, 2].map((i) => {
        const u = ((f / 44 + i / 3) % 1 + 1) % 1;
        const entra = ciclo > 0;
        const y = entra ? 420 + u * 260 : 680 - u * 260;
        return (
          <path key={i} d={entra ? `M 520 ${y} L 540 ${y + 22} L 560 ${y}` : `M 520 ${y} L 540 ${y - 22} L 560 ${y}`} stroke={Q.celeste} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
        );
      })}
      {/* sensación de presión: efecto gráfico sobre el pecho (no impide que entre aire) */}
      {presion > 0 ? (
        <g opacity={presion}>
          <rect x={290} y={640} width={500} height={360} rx={60} fill="none" stroke={Q.coral} strokeWidth={8} strokeDasharray="22 16" opacity={0.6 + 0.4 * Math.sin(f / 5)} />
          {[360, 540, 720].map((x) => (
            <path key={x} d={`M ${x} ${560 + 10 * Math.sin(f / 5)} L ${x} ${620 + 10 * Math.sin(f / 5)} M ${x - 18} ${600 + 10 * Math.sin(f / 5)} L ${x} ${622 + 10 * Math.sin(f / 5)} L ${x + 18} ${600 + 10 * Math.sin(f / 5)}`} stroke={Q.coral} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </g>
      ) : null}
    </svg>
  );
};
