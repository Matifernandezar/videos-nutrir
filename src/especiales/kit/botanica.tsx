// Kit de botánica «suelta» (cada pieza se ubica sola en pantalla con x, y, tam): lúpulo, hoja y flor de cannabis,
// rodaja de cítrico y ramita de pino. (Las de `plantas.tsx` se dibujan dentro de un <Icono>.)
// Botánica dibujada (no íconos): sirven para árboles de familia, aromas, fichas de ingredientes y escenas de cannabis.
// Todas se centran en (x, y) y se escalan con `tam` (alto aproximado en px).
import React from "react";
import { random, useCurrentFrame } from "remotion";

type P2 = [number, number];
const caja = (x: number, y: number, tam: number, rot = 0, o = 1): React.CSSProperties => ({
  position: "absolute",
  left: x - tam / 2,
  top: y - tam / 2,
  width: tam,
  height: tam,
  rotate: `${rot}deg`,
  opacity: o,
  overflow: "visible",
});

// ---------- cono de lúpulo (Humulus lupulus): brácteas superpuestas en filas, tallo y hojita ----------
export const Lupulo: React.FC<{ x: number; y: number; tam?: number; rot?: number; o?: number; tono?: [string, string, string] }> = ({ x, y, tam = 200, rot = 0, o = 1, tono = ["#B5E06A", "#7DB93F", "#4E8A2A"] }) => {
  // filas de abajo hacia arriba: [y, cantidad, ancho de la fila]
  const filas: [number, number, number][] = [[70, 2, 34], [52, 3, 52], [32, 3, 62], [12, 4, 66], [-8, 4, 64], [-28, 3, 56], [-46, 3, 42]];
  const id = `lup-${Math.round(tam)}`;
  return (
    <svg viewBox="-100 -100 200 200" style={caja(x, y, tam, rot, o)}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={tono[0]} />
          <stop offset="60%" stopColor={tono[1]} />
          <stop offset="100%" stopColor={tono[2]} />
        </radialGradient>
      </defs>
      <path d="M 0 -62 Q 4 -80 16 -92" stroke="#5E7A2E" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 12 -84 Q 46 -100 64 -74 Q 40 -60 12 -84 Z" fill={tono[2]} />
      <path d="M 14 -84 Q 40 -84 60 -76" stroke={tono[0]} strokeWidth={2} fill="none" opacity={0.6} />
      <ellipse cx={0} cy={6} rx={56} ry={78} fill={tono[2]} />
      {filas.map(([fy, n, w], i) =>
        Array.from({ length: n }, (_, j) => {
          const bx = n === 1 ? 0 : -w / 2 + (w * j) / (n - 1);
          return (
            <g key={`${i}-${j}`} transform={`translate(${bx} ${fy}) rotate(${bx * 0.5})`}>
              <path d="M -20 -6 Q -22 18 0 26 Q 22 18 20 -6 Q 0 -16 -20 -6 Z" fill={`url(#${id})`} stroke={tono[2]} strokeWidth={2.5} />
              <path d="M 0 -4 L 0 18" stroke={tono[2]} strokeWidth={1.6} opacity={0.5} />
            </g>
          );
        }),
      )}
      <path d="M -26 -46 Q -34 10 -18 60" stroke="#F4F7FB" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.22} />
    </svg>
  );
};

// ---------- hoja de cannabis: 7 folíolos aserrados que salen del pecíolo ----------
const foliolo = (largo: number, ancho: number, dientes: number) => {
  const izq: string[] = [];
  const der: string[] = [];
  for (let i = 0; i <= dientes * 2; i++) {
    const t = i / (dientes * 2);
    const w = ancho * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.85) * (i % 2 ? 1.12 : 0.9);
    izq.push(`${(-w).toFixed(1)} ${(-t * largo).toFixed(1)}`);
    der.unshift(`${w.toFixed(1)} ${(-t * largo).toFixed(1)}`);
  }
  return `M 0 0 L ${izq.join(" L ")} L 0 ${-largo} L ${der.join(" L ")} Z`;
};
export const HojaCannabisSuelta: React.FC<{ x: number; y: number; tam?: number; rot?: number; o?: number; color?: [string, string] }> = ({ x, y, tam = 220, rot = 0, o = 1, color = ["#4CB050", "#2B7A35"] }) => {
  const angulos = [-78, -50, -24, 0, 24, 50, 78];
  const largos = [0.42, 0.68, 0.88, 1, 0.88, 0.68, 0.42];
  return (
    <svg viewBox="-100 -100 200 200" style={caja(x, y, tam, rot, o)}>
      <path d="M 0 40 L 0 96" stroke={color[1]} strokeWidth={6} strokeLinecap="round" />
      {angulos.map((a, i) => (
        <g key={a} transform={`translate(0 40) rotate(${a})`}>
          <path d={foliolo(128 * largos[i], 14 * (0.7 + 0.3 * largos[i]), 9)} fill={color[0]} stroke={color[1]} strokeWidth={2.2} strokeLinejoin="round" />
          <path d={`M 0 0 L 0 ${-122 * largos[i]}`} stroke={color[1]} strokeWidth={2} opacity={0.8} />
        </g>
      ))}
    </svg>
  );
};

// ---------- flor (cogollo) de cannabis: cono de cálices en gota, hojitas aserradas, pistilos naranjas y tricomas ----------
// `brillo` 0..1 hace titilar los tricomas (resina).
const anchoCogollo = (y: number) => {
  const t = (y + 96) / 168; // 0 punta, 1 base
  return 62 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)), 0.75) * (0.5 + 0.5 * t);
};
const gota = (r: number) => `M 0 ${-r * 1.5} Q ${r} ${-r * 0.35} ${r * 0.8} ${r * 0.4} Q 0 ${r * 1.15} ${-r * 0.8} ${r * 0.4} Q ${-r} ${-r * 0.35} 0 ${-r * 1.5} Z`;
export const FlorCannabis: React.FC<{ x: number; y: number; tam?: number; rot?: number; o?: number; brillo?: number }> = ({ x, y, tam = 260, rot = 0, o = 1, brillo = 0.6 }) => {
  const f = useCurrentFrame();
  const calices: [number, number, number, number][] = [];
  for (let i = 0; i < 70 && calices.length < 46; i++) {
    const cy = -88 + random(`fc-y${i}`) * 152;
    const w = anchoCogollo(cy);
    const cx = (random(`fc-x${i}`) * 2 - 1) * w * 0.82;
    calices.push([cx, cy, 9 + random(`fc-r${i}`) * 6 + 4 * ((cy + 96) / 168), (random(`fc-a${i}`) - 0.5) * 50 + cx * 0.5]);
  }
  calices.sort((a, b) => a[1] - b[1]);
  const silueta = Array.from({ length: 25 }, (_, i) => {
    const yy = -96 + (i / 24) * 168;
    return `${(-anchoCogollo(yy) - 6).toFixed(1)} ${yy.toFixed(1)}`;
  });
  const der = [...silueta].reverse().map((p) => {
    const [a, b] = p.split(" ").map(Number);
    return `${(-a).toFixed(1)} ${b}`;
  });
  return (
    <svg viewBox="-100 -100 200 200" style={caja(x, y, tam, rot, o)}>
      <defs>
        <radialGradient id="fc-caliz" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#B8E68A" />
          <stop offset="60%" stopColor="#6CB64C" />
          <stop offset="100%" stopColor="#367A34" />
        </radialGradient>
        <radialGradient id="fc-escarcha" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d="M 0 66 L 0 98" stroke="#4E7A2E" strokeWidth={9} strokeLinecap="round" />
      {/* hojitas de azúcar aserradas que asoman */}
      {[[-46, 52, -62, 52], [46, 46, 64, 48], [-40, 10, -76, 40], [42, 0, 78, 40], [-26, -40, -40, 32], [30, -50, 42, 30]].map(([hx, hy, a, l], i) => (
        <g key={i} transform={`translate(${hx} ${hy}) rotate(${a})`}>
          <path d={foliolo(l, 8, 7)} fill="#3E9443" stroke="#2B6E31" strokeWidth={1.4} />
          <path d={`M 0 0 L 0 ${-l}`} stroke="#2B6E31" strokeWidth={1.2} />
        </g>
      ))}
      <path d={`M ${silueta.join(" L ")} L ${der.join(" L ")} Z`} fill="#2F7432" />
      {calices.map(([cx, cy, r, a], i) => (
        <path key={i} d={gota(r)} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${a.toFixed(1)})`} fill="url(#fc-caliz)" stroke="#2F7432" strokeWidth={1.3} />
      ))}
      {/* pistilos */}
      {Array.from({ length: 22 }, (_, i) => {
        const py = -86 + random(`fp-y${i}`) * 140;
        const px = (random(`fp-x${i}`) * 2 - 1) * anchoCogollo(py) * 0.85;
        const d = random(`fp-d${i}`) > 0.5 ? 1 : -1;
        return <path key={i} d={`M ${px.toFixed(1)} ${py.toFixed(1)} q ${7 * d} -8 ${2 * d} -16 q ${-5 * d} -7 ${4 * d} -13`} stroke={i % 3 ? "#E8833A" : "#F4B06A"} strokeWidth={2.2} fill="none" strokeLinecap="round" />;
      })}
      <path d={`M ${silueta.join(" L ")} L ${der.join(" L ")} Z`} fill="url(#fc-escarcha)" />
      {/* tricomas */}
      {Array.from({ length: 70 }, (_, i) => {
        const ty = -90 + random(`ft-y${i}`) * 150;
        const tx = (random(`ft-x${i}`) * 2 - 1) * anchoCogollo(ty) * 0.9;
        const titila = 0.4 + 0.6 * brillo * (0.5 + 0.5 * Math.sin(f / 6 + i * 1.7));
        return <circle key={i} cx={tx.toFixed(1)} cy={ty.toFixed(1)} r={1.2 + random(`ft-r${i}`) * 1.4} fill="#F4F7FB" opacity={titila} />;
      })}
    </svg>
  );
};

// ---------- rodaja de cítrico (limón amarillo o lima verde) ----------
export const RodajaCitrico: React.FC<{ x: number; y: number; tam?: number; rot?: number; o?: number; tipo?: "limon" | "lima"; media?: boolean }> = ({ x, y, tam = 120, rot = 0, o = 1, tipo = "limon", media = false }) => {
  const [cascara, pulpa, gajo] = tipo === "lima" ? ["#3E9A2E", "#C9EC8A", "#9FD65A"] : ["#F2C230", "#FFF2A6", "#FFE066"];
  const gajos = 8;
  const corte = media ? "M -90 0 A 90 90 0 0 1 90 0 Z" : undefined;
  return (
    <svg viewBox="-100 -100 200 200" style={caja(x, y, tam, rot, o)}>
      <defs>{corte ? <clipPath id={`rc-${tipo}`}><path d={corte} /></clipPath> : null}</defs>
      <g clipPath={corte ? `url(#rc-${tipo})` : undefined}>
        <circle r={90} fill={cascara} />
        <circle r={80} fill="#FBFBEF" />
        <circle r={72} fill={pulpa} />
        {Array.from({ length: gajos }, (_, i) => {
          const a = (i / gajos) * Math.PI * 2;
          const b = ((i + 1) / gajos) * Math.PI * 2;
          const p = (r: number, ang: number): P2 => [Math.cos(ang) * r, Math.sin(ang) * r];
          const [x1, y1] = p(66, a + 0.06);
          const [x2, y2] = p(66, b - 0.06);
          return <path key={i} d={`M ${p(8, (a + b) / 2).join(" ")} L ${x1} ${y1} A 66 66 0 0 1 ${x2} ${y2} Z`} fill={gajo} opacity={0.85} />;
        })}
        <circle r={7} fill="#FBFBEF" />
      </g>
    </svg>
  );
};

// ---------- ramita de pino ----------
export const RamaPino: React.FC<{ x: number; y: number; tam?: number; rot?: number; o?: number }> = ({ x, y, tam = 140, rot = 0, o = 1 }) => (
  <svg viewBox="-100 -100 200 200" style={caja(x, y, tam, rot, o)}>
    <path d="M -80 70 Q 0 10 80 -70" stroke="#6B4A2E" strokeWidth={8} fill="none" strokeLinecap="round" />
    {Array.from({ length: 16 }, (_, i) => {
      const t = 0.08 + (i / 15) * 0.86;
      const px = -80 + 160 * t;
      const py = 70 - 140 * t + Math.sin(Math.PI * t) * -20;
      return (
        <g key={i} transform={`translate(${px} ${py})`}>
          <path d="M 0 0 l -34 -14 M 0 0 l -26 -30 M 0 0 l 14 34 M 0 0 l 30 24" stroke={i % 2 ? "#2F8F5A" : "#3BA868"} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    })}
  </svg>
);
