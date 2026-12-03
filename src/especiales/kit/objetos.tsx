// Objetos mecánicos del kit: PrensaHidraulica (marco, cilindro, placa que baja y molde) y BalanzaPlatos
// (balanza de dos platos con lo que se pese encima). Van directo en la escena (coordenadas de pantalla).
import React from "react";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { SombraPiso } from "./ambiente";

import { COLOR } from "../../marca/tema";
type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---------- prensa hidráulica ----------
// (x, y) = centro de la base (donde apoya el molde); `alto` = de la base al techo del marco.
// `bajada` 0..1: la placa baja desde arriba hasta `hasta` (y de la cara inferior de la placa al final).
// `contenido` se dibuja dentro del molde, entre la pared de atrás y el frente (lo que se aplasta).
// `presion` 0..1 mueve la aguja del manómetro; `vibra` (px) sacude la placa al apretar.
export const placaPrensa = (y: number, alto: number, bajada: number, hasta: number) => {
  const arriba = y - alto + 190;
  return arriba + (hasta - arriba) * lim(bajada);
};
export const PrensaHidraulica: React.FC<{ x: number; y: number; ancho?: number; alto?: number; bajada: number; hasta?: number; presion?: number; vibra?: number; altoMolde?: number; contenido?: React.ReactNode; o?: number; t?: number }> = ({ x, y, ancho = 600, alto = 860, bajada, hasta, presion = 0, vibra = 0, altoMolde = 200, contenido, o = 1, t = 0 }) => {
  const W = ancho;
  const tope = y - alto;
  const fin = hasta ?? y - 70;
  const placa = placaPrensa(y, alto, bajada, fin) + Math.sin(t * 2.7) * vibra;
  const anchoMolde = W * 0.62;
  const anchoPlaca = anchoMolde - 24;
  const col = W / 2 - 36;
  const aguja = -130 + 260 * lim(presion);
  const man: P2 = [x + W / 2 + 70, tope + 250];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <SombraPiso x={x} y={y + 64} ancho={W * 1.1} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="pr-acero" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2B3445" />
            <stop offset="45%" stopColor="#8994A8" />
            <stop offset="60%" stopColor="#B8C2D2" />
            <stop offset="100%" stopColor="#323C4F" />
          </linearGradient>
          <linearGradient id="pr-rojo" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7A1C1E" />
            <stop offset="50%" stopColor="#E5484D" />
            <stop offset="100%" stopColor="#7A1C1E" />
          </linearGradient>
          <linearGradient id="pr-placa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C7D0DE" />
            <stop offset="100%" stopColor="#4F5B70" />
          </linearGradient>
        </defs>
        {/* columnas */}
        {[-1, 1].map((s) => (
          <rect key={s} x={x + s * col - 22} y={tope + 40} width={44} height={alto - 40} fill="url(#pr-acero)" stroke="#1B2333" strokeWidth={3} />
        ))}
        {/* manguera y bomba con manómetro */}
        <path d={`M ${x + 40} ${tope - 90} C ${x + 160} ${tope - 150} ${man[0] + 10} ${tope - 60} ${man[0]} ${man[1] - 60}`} stroke="#1B2333" strokeWidth={16} fill="none" strokeLinecap="round" />
        <rect x={man[0] - 54} y={man[1] - 66} width={108} height={300} rx={14} fill="url(#pr-rojo)" stroke="#4A1012" strokeWidth={3} />
        <circle cx={man[0]} cy={man[1]} r={46} fill="#F4F7FB" stroke="#323C4F" strokeWidth={6} />
        {Array.from({ length: 7 }, (_, i) => {
          const a = ((-130 + i * (260 / 6) - 90) * Math.PI) / 180;
          return <line key={i} x1={man[0] + Math.cos(a) * 30} y1={man[1] + Math.sin(a) * 30} x2={man[0] + Math.cos(a) * 38} y2={man[1] + Math.sin(a) * 38} stroke={i > 4 ? "#E5484D" : "#323C4F"} strokeWidth={4} />;
        })}
        <line x1={man[0]} y1={man[1]} x2={man[0] + Math.sin((aguja * Math.PI) / 180) * 34} y2={man[1] - Math.cos((aguja * Math.PI) / 180) * 34} stroke="#E5484D" strokeWidth={5} strokeLinecap="round" />
        <circle cx={man[0]} cy={man[1]} r={6} fill="#323C4F" />
        <rect x={man[0] - 12} y={man[1] + 90} width={24} height={90} rx={8} fill="#1B2333" />
        {/* cilindro hidráulico arriba */}
        <rect x={x - W * 0.17} y={tope - 150} width={W * 0.34} height={170} rx={16} fill="url(#pr-rojo)" stroke="#4A1012" strokeWidth={3} />
        {[0.25, 0.75].map((u) => (
          <rect key={u} x={x - W * 0.18} y={tope - 150 + 170 * u - 8} width={W * 0.36} height={16} rx={6} fill="#2B3445" />
        ))}
        {/* viga superior */}
        <rect x={x - W / 2} y={tope} width={W} height={90} rx={12} fill="url(#pr-acero)" stroke="#1B2333" strokeWidth={3} />
        {[-1, 1].map((s) => (
          <circle key={s} cx={x + s * col} cy={tope + 45} r={14} fill="#1B2333" />
        ))}
        {/* vástago y placa */}
        <rect x={x - 30} y={tope + 80} width={60} height={Math.max(0, placa - 50 - (tope + 80))} fill="url(#pr-acero)" stroke="#1B2333" strokeWidth={2} />
        <rect x={x - anchoPlaca / 2} y={placa - 50} width={anchoPlaca} height={50} rx={8} fill="url(#pr-placa)" stroke="#1B2333" strokeWidth={3} />
        <rect x={x - anchoPlaca / 2 + 10} y={placa - 44} width={anchoPlaca - 20} height={8} rx={4} fill="#FFFFFF" opacity={0.35} />
        {/* molde: pared de atrás */}
        <rect x={x - anchoMolde / 2} y={y - altoMolde} width={anchoMolde} height={altoMolde} fill="#1C2433" stroke="#0E141F" strokeWidth={3} />
        <rect x={x - anchoMolde / 2 + 14} y={y - altoMolde + 10} width={anchoMolde - 28} height={altoMolde - 10} fill="#121926" />
      </svg>
      {/* contenido del molde */}
      <div style={{ position: "absolute", inset: 0 }}>{contenido}</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* frente del molde: marco con barrotes (deja ver el contenido) */}
        <rect x={x - anchoMolde / 2 - 12} y={y - altoMolde} width={24} height={altoMolde} fill="url(#pr-acero)" stroke="#1B2333" strokeWidth={3} />
        <rect x={x + anchoMolde / 2 - 12} y={y - altoMolde} width={24} height={altoMolde} fill="url(#pr-acero)" stroke="#1B2333" strokeWidth={3} />
        <rect x={x - anchoMolde / 2 - 12} y={y - 26} width={anchoMolde + 24} height={26} fill="url(#pr-acero)" stroke="#1B2333" strokeWidth={3} />
        {/* base */}
        <rect x={x - W / 2 - 20} y={y} width={W + 40} height={64} rx={10} fill="url(#pr-acero)" stroke="#1B2333" strokeWidth={3} />
        <rect x={x - W / 2 - 4} y={y + 8} width={W + 8} height={8} rx={4} fill="#FFFFFF" opacity={0.25} />
      </svg>
    </div>
  );
};

// ---------- balanza de dos platos ----------
// (x, y) = pivote del brazo. `inclinacion` −1..1 (positivo: baja el plato derecho). `izquierda`/`derecha` se apoyan
// sobre cada plato (su base en el borde de arriba del plato, centrados). `etiquetas` debajo de cada plato.
export const BalanzaPlatos: React.FC<{ x: number; y: number; ancho?: number; altoPie?: number; inclinacion: number; izquierda?: React.ReactNode; derecha?: React.ReactNode; etiquetas?: [string, string]; colores?: [string, string]; o?: number }> = ({ x, y, ancho = 720, altoPie = 520, inclinacion, izquierda, derecha, etiquetas, colores = [COLOR.lima, COLOR.coral], o = 1 }) => {
  const th = (lim(inclinacion, -1, 1) * 17 * Math.PI) / 180;
  const L = ancho / 2;
  const cad = 210;
  const extremos: P2[] = [[x - Math.cos(th) * L, y - Math.sin(th) * L], [x + Math.cos(th) * L, y + Math.sin(th) * L]];
  const platos: P2[] = extremos.map(([ex, ey]) => [ex, ey + cad]);
  const rPlato = 150;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <SombraPiso x={x} y={y + altoPie} ancho={300} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="bz-oro" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8A5A12" />
            <stop offset="50%" stopColor="#F2C14E" />
            <stop offset="100%" stopColor="#8A5A12" />
          </linearGradient>
        </defs>
        <rect x={x - 16} y={y} width={32} height={altoPie - 30} fill="url(#bz-oro)" />
        <path d={`M ${x - 120} ${y + altoPie} L ${x + 120} ${y + altoPie} L ${x + 70} ${y + altoPie - 40} L ${x - 70} ${y + altoPie - 40} Z`} fill="url(#bz-oro)" stroke="#6A4410" strokeWidth={3} />
        <path d={`M ${x} ${y - 70} L ${x - 16} ${y - 6} L ${x + 16} ${y - 6} Z`} fill="#F2C14E" stroke="#6A4410" strokeWidth={3} />
        <line x1={extremos[0][0]} y1={extremos[0][1]} x2={extremos[1][0]} y2={extremos[1][1]} stroke="#6A4410" strokeWidth={22} strokeLinecap="round" />
        <line x1={extremos[0][0]} y1={extremos[0][1]} x2={extremos[1][0]} y2={extremos[1][1]} stroke="url(#bz-oro)" strokeWidth={14} strokeLinecap="round" />
        <circle cx={x} cy={y} r={20} fill="#F2C14E" stroke="#6A4410" strokeWidth={4} />
        {platos.map(([px, py], i) => (
          <g key={i}>
            {[-1, 1].map((s) => (
              <line key={s} x1={extremos[i][0]} y1={extremos[i][1]} x2={px + s * rPlato * 0.92} y2={py} stroke="#C9A24A" strokeWidth={4} strokeDasharray="10 6" />
            ))}
            <circle cx={extremos[i][0]} cy={extremos[i][1]} r={10} fill="#6A4410" />
            <path d={`M ${px - rPlato} ${py} Q ${px} ${py + 70} ${px + rPlato} ${py} Z`} fill="url(#bz-oro)" stroke="#6A4410" strokeWidth={4} />
            <ellipse cx={px} cy={py} rx={rPlato} ry={16} fill="#F7D982" stroke="#6A4410" strokeWidth={3} />
          </g>
        ))}
      </svg>
      {[izquierda, derecha].map((hijo, i) => (
        <div key={i} style={{ position: "absolute", left: platos[i][0], top: platos[i][1] + 4, width: 0, height: 0 }}>
          <div style={{ position: "absolute", left: 0, bottom: 0, translate: "-50% 0" }}>{hijo}</div>
        </div>
      ))}
      {etiquetas
        ? etiquetas.map((txt, i) => (
            <div key={i} style={{ position: "absolute", left: platos[i][0], top: platos[i][1] + 64, translate: "-50% 0", padding: "8px 22px", borderRadius: 999, background: COLOR.panelFuerte, border: `4px solid ${colores[i]}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 36, color: colores[i], whiteSpace: "nowrap" }}>
              {txt}
            </div>
          ))
        : null}
    </div>
  );
};

// ---------- sartén al fuego ----------
// (x, y) = centro del borde de la sartén; `ancho` px del diámetro. `fuego` 0..1 llamas de la hornalla debajo;
// `hervor` 0..1 burbujas y vapor (con agua); `contenido` se dibuja adentro (coordenadas de pantalla).
export const Sarten: React.FC<{ x: number; y: number; ancho?: number; fuego?: number; hervor?: number; t?: number; contenido?: React.ReactNode; agua?: boolean; mango?: 1 | -1 }> = ({ x, y, ancho = 520, fuego = 1, hervor = 0, t = 0, contenido, agua = false, mango = 1 }) => {
  const r = ancho / 2;
  const ry = r * 0.3;
  const llamas = 11;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="sarten-llama" cx="50%" cy="85%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#7FD8FF" />
            <stop offset="70%" stopColor="#3D7BFF" />
            <stop offset="100%" stopColor="#3D7BFF" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="sarten-cuerpo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A5160" />
            <stop offset="100%" stopColor="#1C2029" />
          </linearGradient>
        </defs>
        {/* hornalla y llamas */}
        <ellipse cx={x} cy={y + ry + 150} rx={r * 0.75} ry={ry * 0.55} fill="#2A2F3A" stroke="#11141B" strokeWidth={6} />
        {fuego > 0
          ? Array.from({ length: llamas }, (_, i) => {
              const u = (i + 0.5) / llamas - 0.5;
              const h = (70 + 30 * Math.sin(t / 2.3 + i * 1.7)) * fuego;
              const cx = x + u * r * 1.3;
              const base = y + ry + 148 - Math.cos(u * Math.PI) * 10;
              return <path key={i} d={`M ${cx - 16} ${base} Q ${cx - 12} ${base - h * 0.6} ${cx + 3 * Math.sin(t / 3 + i)} ${base - h} Q ${cx + 12} ${base - h * 0.6} ${cx + 16} ${base} Z`} fill="url(#sarten-llama)" opacity={0.9} />;
            })
          : null}
        {fuego > 0 ? <ellipse cx={x} cy={y + ry + 90} rx={r * 0.8} ry={70} fill="#FF9F43" opacity={0.18 * fuego} /> : null}
        {/* mango */}
        <path d={`M ${x + mango * (r - 10)} ${y + 10} L ${x + mango * (r + 260)} ${y - 40}`} stroke="#1C2029" strokeWidth={34} strokeLinecap="round" />
        <path d={`M ${x + mango * (r + 120)} ${y - 13} L ${x + mango * (r + 250)} ${y - 38}`} stroke="#6B3E22" strokeWidth={26} strokeLinecap="round" />
        {/* cuerpo */}
        <path d={`M ${x - r} ${y} L ${x - r * 0.86} ${y + ry + 70} Q ${x} ${y + ry * 2 + 70} ${x + r * 0.86} ${y + ry + 70} L ${x + r} ${y} Z`} fill="url(#sarten-cuerpo)" />
        <ellipse cx={x} cy={y} rx={r} ry={ry} fill="#2B303B" stroke="#5E6676" strokeWidth={8} />
        <ellipse cx={x} cy={y + 8} rx={r * 0.9} ry={ry * 0.82} fill={agua ? "#7FB8E0" : "#1A1D24"} />
        {agua ? <ellipse cx={x - r * 0.3} cy={y} rx={r * 0.35} ry={ry * 0.25} fill="#FFFFFF" opacity={0.25} /> : null}
      </svg>
      {contenido}
      {hervor > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {Array.from({ length: 14 }, (_, i) => {
            const u = ((t * 0.05 + i * 0.137) % 1 + 1) % 1;
            const bx = x + Math.sin(i * 2.9) * r * 0.75;
            const by = y + 8 + Math.cos(i * 1.7) * ry * 0.6;
            return <circle key={i} cx={bx} cy={by - u * 14} r={6 + 10 * u} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={hervor * (1 - u)} />;
          })}
          {Array.from({ length: 5 }, (_, i) => {
            const u = ((t * 0.018 + i * 0.2) % 1 + 1) % 1;
            const vx = x + (i - 2) * r * 0.32 + Math.sin(t / 10 + i) * 20;
            return <path key={`v${i}`} d={`M ${vx} ${y - 20 - u * 260} q 30 -40 0 -80 q -30 -40 0 -80`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.25 * hervor * Math.sin(u * Math.PI)} />;
          })}
        </svg>
      ) : null}
    </div>
  );
};
