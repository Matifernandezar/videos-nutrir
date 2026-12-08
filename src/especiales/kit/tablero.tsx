// Kit de tablero y medidores: tablero de auto con relojes y luz testigo (la «alarma» del cuerpo), cinta aisladora negra
// que se pega encima (tapar la alarma), batería que se carga, barra de nivel por segmentos y engranaje que gira.
// Sirve para metáforas de «señal de alerta», «freno», «energía falsa», «velocidad fija», etc.
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rad = (g: number) => (g * Math.PI) / 180;

// ---------- íconos de luz testigo (centrados en 0,0; tamaño ≈ 100) ----------
export type IconoTestigo = "sueno" | "freno" | "alerta" | "bateria" | "motor";
const IconoTestigoG: React.FC<{ icono: IconoTestigo; color: string }> = ({ icono, color }) => {
  const st = { stroke: color, strokeWidth: 9, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (icono === "sueno")
    return (
      <g>
        <path d="M 10 -40 A 40 40 0 1 0 34 26 A 32 32 0 1 1 10 -40 Z" fill={color} />
        <text x={30} y={-14} fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={34} fill={color}>z</text>
        <text x={46} y={-36} fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={24} fill={color}>z</text>
      </g>
    );
  if (icono === "freno")
    return (
      <g>
        <circle cx={0} cy={0} r={32} {...st} />
        <path d="M -48 -30 A 56 56 0 0 0 -48 30 M 48 -30 A 56 56 0 0 1 48 30" {...st} />
        <path d="M 0 -18 L 0 6" {...st} strokeWidth={10} />
        <circle cx={0} cy={19} r={5.5} fill={color} />
      </g>
    );
  if (icono === "alerta")
    return (
      <g>
        <path d="M 0 -44 L 46 36 L -46 36 Z" {...st} />
        <path d="M 0 -16 L 0 10" {...st} strokeWidth={10} />
        <circle cx={0} cy={23} r={5.5} fill={color} />
      </g>
    );
  if (icono === "bateria")
    return (
      <g>
        <rect x={-40} y={-24} width={80} height={52} rx={6} {...st} />
        <path d="M -24 -24 L -24 -34 M 24 -24 L 24 -34 M -26 2 L -12 2 M 12 2 L 26 2 M 19 -5 L 19 9" {...st} strokeWidth={7} />
      </g>
    );
  return (
    <g>
      <path d="M -40 -14 L -26 -14 L -20 -26 L 10 -26 L 16 -14 L 30 -14 L 30 -4 L 42 -4 L 42 18 L 30 18 L 30 28 L -26 28 L -40 14 Z" {...st} strokeWidth={7} />
    </g>
  );
};

// ---------- cinta aisladora (un tramo) ----------
// <g> en las coordenadas que use quien la dibuja. `avance` 0..1 la va «desenrollando» de `desde` a `hasta`.
export const CintaG: React.FC<{ desde: P2; hasta: P2; ancho?: number; avance?: number; color?: string; semilla?: number }> = ({ desde, hasta, ancho = 60, avance = 1, color = "#121318", semilla = 1 }) => {
  const u = lim(avance);
  if (u <= 0.001) return null;
  const dx = hasta[0] - desde[0];
  const dy = hasta[1] - desde[1];
  const largo = Math.hypot(dx, dy) * u;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const h = ancho / 2;
  const dientes = 6;
  const corteA = Array.from({ length: dientes + 1 }, (_, i) => `${(i % 2 ? 7 : 0) + ((semilla * 3 + i) % 3)} ${-h + (ancho * i) / dientes}`).join(" L ");
  const corteB = Array.from({ length: dientes + 1 }, (_, i) => `${largo - (i % 2 ? 0 : 7) - ((semilla + i) % 3)} ${h - (ancho * i) / dientes}`).join(" L ");
  return (
    <g transform={`translate(${desde[0]} ${desde[1]}) rotate(${ang})`}>
      <path d={`M ${corteA} L ${corteB} Z`} fill={color} stroke="#5A5E6B" strokeWidth={3} style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.5))" }} />
      <rect x={6} y={-h + ancho * 0.14} width={Math.max(0, largo - 12)} height={ancho * 0.16} fill="#FFFFFF" opacity={0.13} />
      <path d={`M 10 ${h * 0.35} Q ${largo * 0.4} ${h * 0.2} ${largo - 10} ${h * 0.4}`} stroke="#FFFFFF" strokeOpacity={0.07} strokeWidth={4} fill="none" />
    </g>
  );
};

// ---------- tablero de auto ----------
// (x, y) = centro; `ancho` px (lienzo 1000×560). Relojes: `velocidad` y `rpm` 0..1. Luz testigo central: `icono`, `alerta` 0..1
// (encendida, titila), `color`; `rotulo` debajo. `cinta` 0..1: dos tiras negras en cruz tapan la luz (0–0,5 la primera,
// 0,5–1 la segunda); con la luz encendida, el resplandor rojo se escapa por los bordes de la cinta («el problema sigue ahí»).
export const TableroAuto: React.FC<{ x: number; y: number; ancho?: number; velocidad?: number; rpm?: number; icono?: IconoTestigo; alerta?: number; color?: string; rotulo?: string; cinta?: number; titila?: boolean; o?: number; id?: string; tiembla?: number }> = ({
  x, y, ancho = 900, velocidad = 0.35, rpm = 0.3, icono = "freno", alerta = 0, color = "#FF3B3B", rotulo, cinta = 0, titila = true, o = 1, id = "ta", tiembla = 0,
}) => {
  const f = useCurrentFrame();
  const k = ancho / 1000;
  const blink = titila ? 0.55 + 0.45 * (Math.sin(f / 3.2) > -0.2 ? 1 : 0.25) : 1;
  const luz = lim(alerta) * blink;
  const tapada = lim(cinta * 2) * 0.5 + lim(cinta * 2 - 1) * 0.5;
  const reloj = (cx: number, valor: number, maximo: number, unidad: string) => {
    const a = 135 + 270 * lim(valor) + tiembla * Math.sin(f * 1.7 + cx) * 3;
    return (
      <g transform={`translate(${cx} 40)`}>
        <circle r={200} fill={`url(#${id}-cara)`} stroke="#3A455C" strokeWidth={8} />
        <path d={`M ${190 * Math.cos(rad(345))} ${190 * Math.sin(rad(345))} A 190 190 0 0 1 ${190 * Math.cos(rad(405))} ${190 * Math.sin(rad(405))}`} stroke="#FF3B3B" strokeWidth={12} fill="none" opacity={0.7} />
        {Array.from({ length: 28 }, (_, i) => {
          const g = 135 + (270 * i) / 27;
          const largo = i % 3 === 0 ? 30 : 14;
          return <line key={i} x1={170 * Math.cos(rad(g))} y1={170 * Math.sin(rad(g))} x2={(170 - largo) * Math.cos(rad(g))} y2={(170 - largo) * Math.sin(rad(g))} stroke="#DCE6F5" strokeWidth={i % 3 === 0 ? 6 : 3} opacity={0.85} />;
        })}
        {Array.from({ length: 10 }, (_, i) => {
          const g = 135 + (270 * i) / 9;
          return (
            <text key={i} x={118 * Math.cos(rad(g))} y={118 * Math.sin(rad(g)) + 9} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={26} fill="#AFC0DA">
              {Math.round((maximo * i) / 9)}
            </text>
          );
        })}
        <text x={0} y={92} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={24} fill="#7F8FAA">{unidad}</text>
        <g transform={`rotate(${a})`}>
          <path d="M -18 0 L 0 -7 L 168 0 L 0 7 Z" fill="#FF7A3D" style={{ filter: "drop-shadow(0 0 8px rgba(255,122,61,0.9))" }} />
        </g>
        <circle r={20} fill="#232B3B" stroke="#566179" strokeWidth={4} />
      </g>
    );
  };
  return (
    <svg viewBox="-500 -280 1000 560" width={1000 * k} height={560 * k} style={{ position: "absolute", left: x - 500 * k, top: y - 280 * k, overflow: "visible", opacity: o, pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`${id}-caja`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#222B3D" />
          <stop offset="100%" stopColor="#0B0F18" />
        </linearGradient>
        <radialGradient id={`${id}-cara`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#1B2436" />
          <stop offset="100%" stopColor="#070A12" />
        </radialGradient>
        <filter id={`${id}-halo`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      {/* visera */}
      <path d="M -490 250 L -490 -60 Q -490 -270 -250 -270 L 250 -270 Q 490 -270 490 -60 L 490 250 Q 0 290 -490 250 Z" fill={`url(#${id}-caja)`} stroke="#3A455C" strokeWidth={8} />
      <path d="M -460 -80 Q -450 -240 -250 -244 L 250 -244 Q 450 -240 460 -80" stroke="#FFFFFF" strokeOpacity={0.08} strokeWidth={10} fill="none" />
      {reloj(-270, velocidad, 180, "km/h")}
      {reloj(270, rpm, 9, "x1000 rpm")}
      {/* luces chicas */}
      {(["bateria", "motor", "alerta"] as IconoTestigo[]).map((ic, i) => (
        <g key={ic} transform={`translate(${(i - 1) * 70} 205) scale(0.42)`}>
          <IconoTestigoG icono={ic} color="#3A4254" />
        </g>
      ))}
      {/* luz testigo central */}
      <g transform="translate(0 -40)">
        {luz > 0.02 ? <circle r={150} fill={color} opacity={0.55 * luz} filter={`url(#${id}-halo)`} /> : null}
        <circle r={96} fill="#0A0D14" stroke="#3A455C" strokeWidth={6} />
        <circle r={86} fill={color} opacity={0.1 + 0.25 * luz} />
        <g transform="scale(1.25)">
          <IconoTestigoG icono={icono} color={luz > 0.05 ? color : "#3A4254"} />
        </g>
        {luz > 0.05 ? (
          <g transform="scale(1.25)" opacity={luz} style={{ filter: `drop-shadow(0 0 12px ${color})` }}>
            <IconoTestigoG icono={icono} color={color} />
          </g>
        ) : null}
        {/* cinta en cruz: la luz se escapa por los costados */}
        {cinta > 0 ? (
          <g>
            {luz > 0.02 && tapada > 0.4 ? <circle r={128} fill="none" stroke={color} strokeWidth={26} opacity={0.4 * luz} filter={`url(#${id}-halo)`} /> : null}
            <CintaG desde={[-150, -120]} hasta={[150, 120]} ancho={92} avance={lim(cinta * 2)} semilla={1} />
            <CintaG desde={[150, -120]} hasta={[-150, 120]} ancho={92} avance={lim(cinta * 2 - 1)} semilla={2} />
          </g>
        ) : null}
      </g>
      {rotulo ? (
        <text x={0} y={128} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={34} fill={luz > 0.05 && cinta < 0.5 ? color : "#8C9AB3"} letterSpacing={1}>
          {rotulo}
        </text>
      ) : null}
    </svg>
  );
};

// ---------- batería que se carga ----------
// (x, y) = centro; `valor` 0..1 (segmentos), `titulo` arriba. Color según la carga (o fijo con `color`). `rayo` dibuja el ⚡.
export const Bateria: React.FC<{ x: number; y: number; ancho?: number; valor: number; titulo?: string; color?: string; rayo?: boolean; o?: number; brillo?: number }> = ({ x, y, ancho = 300, valor, titulo, color, rayo = true, o = 1, brillo = 0 }) => {
  const v = lim(valor);
  const c = color ?? (v < 0.3 ? "#FF5E5B" : v < 0.6 ? "#FFC53D" : "#B6F23E");
  const alto = ancho * 0.42;
  const segs = 5;
  const lleno = v * segs;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", opacity: o, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {titulo ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: ancho * 0.11, color: "#F4F7FB", whiteSpace: "nowrap", textShadow: "0 3px 0 #0A1220" }}>{titulo}</div> : null}
      <svg width={ancho * 1.1} height={alto} viewBox={`0 0 ${ancho * 1.1} ${alto}`} style={{ overflow: "visible", filter: brillo ? `drop-shadow(0 0 ${18 * brillo}px ${c})` : undefined }}>
        <rect x={3} y={3} width={ancho - 6} height={alto - 6} rx={alto * 0.18} fill="rgba(10,18,32,0.92)" stroke="#F4F7FB" strokeWidth={6} />
        <rect x={ancho} y={alto * 0.3} width={ancho * 0.07} height={alto * 0.4} rx={6} fill="#F4F7FB" />
        {Array.from({ length: segs }, (_, i) => {
          const u = lim(lleno - i);
          const w = (ancho - 36 - (segs - 1) * 8) / segs;
          return <rect key={i} x={18 + i * (w + 8)} y={16} width={w * u} height={alto - 32} rx={6} fill={c} />;
        })}
        {rayo ? <path d={`M ${ancho * 0.54} ${alto * 0.12} L ${ancho * 0.4} ${alto * 0.55} L ${ancho * 0.5} ${alto * 0.55} L ${ancho * 0.45} ${alto * 0.9} L ${ancho * 0.62} ${alto * 0.42} L ${ancho * 0.52} ${alto * 0.42} Z`} fill="#FFFFFF" stroke="#0A1220" strokeWidth={4} strokeLinejoin="round" /> : null}
      </svg>
    </div>
  );
};

// ---------- barra de nivel por segmentos ----------
// (x, y) = centro; `valor` 0..1; `colores` [bajo, alto] (los segmentos encendidos toman el color según su altura).
export const BarraNivel: React.FC<{ x: number; y: number; ancho?: number; valor: number; titulo?: string; colores?: [string, string]; segmentos?: number; o?: number; nota?: string }> = ({ x, y, ancho = 520, valor, titulo, colores = ["#FF5E5B", "#B6F23E"], segmentos = 10, o = 1, nota }) => {
  const v = lim(valor);
  const alto = 58;
  const w = (ancho - (segmentos - 1) * 8) / segmentos;
  const mezcla = (u: number) => {
    const a = parseInt(colores[0].slice(1), 16);
    const b = parseInt(colores[1].slice(1), 16);
    const ch = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
    return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
  };
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", opacity: o, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {titulo ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: "#F4F7FB", whiteSpace: "nowrap", textShadow: "0 3px 0 #0A1220" }}>{titulo}</div> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <svg width={ancho} height={alto} style={{ overflow: "visible" }}>
          {Array.from({ length: segmentos }, (_, i) => {
            const on = lim(v * segmentos - i);
            return (
              <g key={i}>
                <rect x={i * (w + 8)} y={0} width={w} height={alto} rx={8} fill="rgba(10,18,32,0.9)" stroke="#5E6A82" strokeWidth={3} />
                <rect x={i * (w + 8) + 4} y={4} width={(w - 8) * on} height={alto - 8} rx={6} fill={mezcla(i / (segmentos - 1))} />
              </g>
            );
          })}
        </svg>
        {nota ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: "#F4F7FB" }}>{nota}</div> : null}
      </div>
    </div>
  );
};

// ---------- engranaje ----------
// <g> centrado en (0, 0): `radio`, `dientes`, `giro` en grados.
export const EngranajeG: React.FC<{ radio?: number; dientes?: number; giro?: number; color?: string; borde?: string }> = ({ radio = 100, dientes = 12, giro = 0, color = "#B7BECB", borde = "#4A5266" }) => {
  const n = dientes * 2;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const diente = Math.floor(i / 2) % 2 === 0;
    const r = diente ? radio : radio * 0.82;
    const a = ((Math.floor(i / 2) + (i % 2) * 0.82) / n) * Math.PI * 2;
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <g transform={`rotate(${giro})`}>
      <polygon points={pts} fill={color} stroke={borde} strokeWidth={radio * 0.04} strokeLinejoin="round" />
      <circle r={radio * 0.55} fill="none" stroke={borde} strokeWidth={radio * 0.05} opacity={0.6} />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx={radio * 0.5 * Math.cos((i / 5) * Math.PI * 2)} cy={radio * 0.5 * Math.sin((i / 5) * Math.PI * 2)} r={radio * 0.1} fill={borde} opacity={0.5} />
      ))}
      <circle r={radio * 0.2} fill="#2B3142" stroke={borde} strokeWidth={radio * 0.04} />
    </g>
  );
};
export const Engranaje: React.FC<{ x: number; y: number; radio?: number; dientes?: number; giro?: number; color?: string; o?: number }> = ({ x, y, radio = 100, o = 1, ...p }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", opacity: o }}>
    <g transform={`translate(${x} ${y})`}>
      <EngranajeG radio={radio} {...p} />
    </g>
  </svg>
);
