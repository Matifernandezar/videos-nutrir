// Arte del Short "¿Podés quedar fumado sin fumar?". Amigos de la juntada, pulmones caricaturescos,
// cámara del estudio (recreación), tarea de símbolos y muestras de orina con umbral.
// Todo es esquemático: es la recreación de un experimento concreto, no de cualquier reunión.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

export const H = {
  lima: "#B6F23E",
  turquesa: "#2FBF9B",
  celeste: "#4DD4EC",
  violeta: "#9B8AFB",
  ambar: "#FFC53D",
  coral: "#FF5E5B",
  tinta: "#F4F7FB",
  humo: "#AEB8C6",
  fondo: "#0A1220",
};

// Persona simple y sentada (amigos de la juntada / participantes del estudio).
export const Sentado: React.FC<{ tam: number; color: string; piel?: string; fuma?: boolean; cansado?: number; espejo?: boolean }> = ({ tam, color, piel = "#C98B64", fuma = false, cansado = 0, espejo = false }) => {
  const f = useCurrentFrame();
  const cabeceo = cansado * Math.sin(f / 18) * 6;
  return (
    <svg width={tam} height={tam * 1.2} viewBox="-60 -80 120 144" style={{ overflow: "visible", display: "block", transform: espejo ? "scaleX(-1)" : undefined }}>
      <rect x={-46} y={30} width={92} height={22} rx={8} fill="#3A4A6A" />
      <path d="M -36 40 Q -40 -10 0 -12 Q 40 -10 36 40 Z" fill={color} />
      <g transform={`rotate(${cabeceo} 0 -20)`}>
        <circle cx={0} cy={-38} r={24} fill={piel} />
        <path d="M -24 -44 Q -20 -66 0 -64 Q 22 -66 24 -44 Q 10 -54 0 -52 Q -12 -54 -24 -44 Z" fill="#2B1D16" />
        {/* ojos: se cierran a medias con el cansancio */}
        {[-9, 9].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={-38} rx={4} ry={4 * (1 - 0.7 * cansado)} fill="#1B1B22" />
          </g>
        ))}
        <path d={`M -7 -26 Q 0 ${-26 + 4 - 6 * cansado} 7 -26`} stroke="#5A1F22" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      </g>
      {fuma ? (
        <g>
          <rect x={30} y={4} width={20} height={4} rx={2} fill="#F4F7FB" />
          <circle cx={51} cy={6} r={2.6} fill="#FF7A3D" opacity={0.6 + 0.4 * Math.sin(f / 4)} />
          <path d="M 18 14 Q 34 22 40 8" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
};

// Pulmones caricaturescos de fiesta (remate del gancho).
export const PulmonesFiesta: React.FC<{ tam: number }> = ({ tam }) => {
  const f = useCurrentFrame();
  const saludo = Math.sin(f / 4) * 20;
  return (
    <svg width={tam} height={tam} viewBox="-100 -120 200 220" style={{ overflow: "visible", display: "block" }}>
      {/* gorrito */}
      <g transform="translate(0 -70) rotate(-12)">
        <path d="M -24 20 L 0 -40 L 24 20 Z" fill={H.violeta} />
        <circle cx={0} cy={-42} r={8} fill={H.ambar} />
        <path d="M -14 0 L 14 6 M -8 -16 L 8 -12" stroke={H.lima} strokeWidth={5} />
      </g>
      <path d="M 0 -60 L 0 -10 M 0 -10 Q -14 -2 -24 6 M 0 -10 Q 14 -2 24 6" stroke="#9FB5D1" strokeWidth={10} fill="none" strokeLinecap="round" />
      {[-1, 1].map((l) => (
        <ellipse key={l} cx={l * 44} cy={34} rx={40} ry={58} fill="#F28C9A" stroke="#C2617A" strokeWidth={5} />
      ))}
      {/* caras */}
      {[-1, 1].map((l) => (
        <g key={`c${l}`}>
          <circle cx={l * 44 - 10} cy={24} r={5} fill="#1B1B22" />
          <circle cx={l * 44 + 10} cy={24} r={5} fill="#1B1B22" />
          <path d={`M ${l * 44 - 12} 42 Q ${l * 44} 54 ${l * 44 + 12} 42`} stroke="#5A1F22" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* bracito que saluda */}
      <path d={`M 80 30 L ${100 + saludo * 0.3} ${-10 - Math.abs(saludo) * 0.3}`} stroke="#F28C9A" strokeWidth={10} strokeLinecap="round" />
      {/* confeti */}
      {Array.from({ length: 8 }, (_, i) => {
        const x = (random(`cf${i}`) - 0.5) * 220;
        const y = -100 + (((f * 2 + random(`cy${i}`) * 200) % 200));
        return <rect key={i} x={x} y={y} width={8} height={4} fill={[H.lima, H.ambar, H.celeste, H.coral][i % 4]} transform={`rotate(${f * 6 + i * 40} ${x} ${y})`} />;
      })}
    </svg>
  );
};

// Nube de humo semitransparente (partículas difusas). `densidad` 0..1, `deriva` px horizontales.
export const Humo: React.FC<{ ancho: number; alto: number; densidad: number; semilla: string; deriva?: number; thc?: number; salida?: number }> = ({ ancho, alto, densidad, semilla, deriva = 0, thc = 0, salida = 0 }) => {
  const f = useCurrentFrame();
  const n = 26;
  return (
    <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id={`${semilla}-d`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={12} />
        </filter>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const visible = i < Math.round(n * densidad);
        if (!visible) return null;
        const r0 = random(`${semilla}-${i}`);
        // con ventilación (salida > 0) el humo se va por un lado
        const x = (random(`${semilla}-x-${i}`) * ancho + Math.sin(f / 30 + i) * 30 + deriva + salida * ((f * 6 + i * 40) % (ancho * 1.2))) % (ancho * 1.1);
        const y = random(`${semilla}-y-${i}`) * alto + Math.cos(f / 26 + i) * 24;
        const r = 30 + r0 * 50;
        return <circle key={i} cx={x} cy={y} r={r} fill={H.humo} opacity={0.12 + 0.18 * r0} filter={`url(#${semilla}-d)`} />;
      })}
      {thc > 0
        ? Array.from({ length: 6 }, (_, i) => {
            if (i >= Math.round(6 * thc * densidad + 0.4)) return null;
            const x = (random(`${semilla}-tx-${i}`) * ancho + Math.sin(f / 20 + i) * 30 + salida * ((f * 6 + i * 70) % (ancho * 1.2))) % (ancho * 1.05);
            const y = random(`${semilla}-ty-${i}`) * alto + Math.cos(f / 18 + i) * 20;
            const pts = Array.from({ length: 6 }, (_, k) => `${(x + Math.cos((k * Math.PI) / 3) * 12).toFixed(1)},${(y + Math.sin((k * Math.PI) / 3) * 12).toFixed(1)}`).join(" ");
            return <polygon key={`t${i}`} points={pts} fill="rgba(182,242,62,0.3)" stroke={H.lima} strokeWidth={3} />;
          })
        : null}
    </svg>
  );
};

// Cámara del estudio vista de frente en corte (recreación): sala cerrada con o sin extracción.
export const Camara: React.FC<{ ancho: number; alto: number; ventila: boolean; humo: number; thc?: number; semilla: string; extraccion?: number }> = ({ ancho, alto, ventila, humo, thc = 1, semilla, extraccion = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: ancho, height: alto, borderRadius: 26, overflow: "hidden", background: "#16233A", border: `6px solid ${ventila ? H.celeste : H.coral}` }}>
      {/* piso y asientos */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: alto * 0.2, background: "#0F1A2D" }} />
      <Humo ancho={ancho} alto={alto * 0.8} densidad={humo} semilla={semilla} thc={thc} salida={ventila ? 0.25 * extraccion : 0} />
      {ventila ? (
        <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: extraccion }}>
          {/* extractor en la pared: el aire sale al exterior */}
          <rect x={ancho - 34} y={alto * 0.18} width={34} height={90} fill="#2A3F66" />
          <g transform={`translate(${ancho - 17} ${alto * 0.18 + 45}) rotate(${f * 24})`}>
            <path d="M 0 0 L 0 -26 Q 12 -14 0 0 Z M 0 0 L 22 13 Q 6 18 0 0 Z M 0 0 L -22 13 Q -18 -2 0 0 Z" fill={H.celeste} />
          </g>
          {[0, 1, 2].map((i) => {
            const u = ((f / 20 + i / 3) % 1 + 1) % 1;
            const x = ancho * 0.35 + u * ancho * 0.7;
            return <path key={i} d={`M ${x} ${alto * 0.18 + 45} l 24 0 m -10 -12 l 10 12 l -10 12`} stroke={H.celeste} strokeWidth={6} fill="none" strokeLinecap="round" opacity={1 - u * 0.3} />;
          })}
          {/* aire nuevo que entra por abajo */}
          {[0, 1].map((i) => {
            const u = ((f / 26 + i / 2) % 1 + 1) % 1;
            return <path key={`n${i}`} d={`M ${8 + u * 90} ${alto * 0.72} l 24 0 m -10 -12 l 10 12 l -10 12`} stroke={H.lima} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8 - u * 0.5} />;
          })}
        </svg>
      ) : null}
    </div>
  );
};

// Tarea de símbolos: tablero con pares símbolo–número; marca aciertos y errores.
export const TareaSimbolos: React.FC<{ errores: number; aparece: number }> = ({ errores, aparece }) => {
  const f = useCurrentFrame();
  const simbolos = ["▲", "●", "■", "◆", "★", "✚"];
  return (
    <div style={{ width: 760, padding: 26, borderRadius: 28, background: "rgba(10,18,32,0.94)", border: "4px solid rgba(255,255,255,0.15)", opacity: aparece }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14 }}>
        {simbolos.map((s, i) => {
          const malo = i >= 6 - Math.round(errores * 3);
          const vis = f % 90 > i * 6 || aparece >= 1;
          return (
            <div key={i} style={{ height: 120, borderRadius: 16, background: "#16233A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: FUENTE_TEXTO, fontWeight: 900, opacity: vis ? 1 : 0.4 }}>
              <span style={{ fontSize: 44, color: H.tinta }}>{s}</span>
              <span style={{ fontSize: 34, color: malo ? H.coral : H.lima }}>{malo ? "✗" : "✓"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Vaso de muestra de orina con resultado del análisis.
export const Muestra: React.FC<{ resultado: "positivo" | "negativo" | "pendiente"; destacada?: boolean }> = ({ resultado, destacada = false }) => {
  const f = useCurrentFrame();
  const color = resultado === "positivo" ? H.coral : resultado === "negativo" ? H.turquesa : "#8E9BB0";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, scale: destacada ? String(1.12 + 0.03 * Math.sin(f / 5)) : "1" }}>
      <svg width={90} height={120} viewBox="0 0 90 120">
        <rect x={14} y={6} width={62} height={14} rx={4} fill="#C9D3E2" />
        <path d="M 16 22 L 74 22 L 68 112 Q 45 118 22 112 Z" fill="rgba(244,247,251,0.25)" stroke="#E6EDF7" strokeWidth={4} />
        <path d="M 19 58 L 71 58 L 68 110 Q 45 116 22 110 Z" fill="#F2D86B" opacity={0.85} />
      </svg>
      <div style={{ padding: "4px 12px", borderRadius: 999, background: color, color: "#0A1220", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 22, boxShadow: destacada ? `0 0 24px ${color}` : undefined }}>
        {resultado === "positivo" ? "POSITIVO" : resultado === "negativo" ? "negativo" : "…"}
      </div>
    </div>
  );
};
