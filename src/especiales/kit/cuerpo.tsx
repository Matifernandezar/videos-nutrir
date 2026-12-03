// Gráficos del cuerpo reutilizables: corazón que late, electrocardiograma, tanque de reserva y corredor.
// (Salieron del video de estimulantes; sirven para ejercicio, sueño, estrés, cafeína, hidratación, etc.)
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

import { COLOR } from "../../marca/tema";
const CORAL = COLOR.coral;
const CELESTE = COLOR.celeste;

// Corazón que late. `periodo` = cuadros entre latidos (30 = 60 por minuto; 8 = muy acelerado).
export const CorazonLatido: React.FC<{ x: number; y: number; o?: number; tam?: number; periodo?: number; color?: string; halo?: boolean }> = ({ x, y, o = 1, tam = 70, periodo = 8, color = CORAL, halo = true }) => {
  const f = useCurrentFrame();
  const k = Math.pow(Math.max(0, Math.sin((f / periodo) * Math.PI)), 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", opacity: o, pointerEvents: "none" }}>
      {halo ? <div style={{ position: "absolute", left: 0, top: 0, width: tam * 3, height: tam * 3, translate: "-50% -50%", borderRadius: "50%", background: `radial-gradient(circle, ${color}8C 0%, ${color}00 65%)`, opacity: 0.4 + 0.6 * k }} /> : null}
      <svg width={tam} height={tam} viewBox="-50 -46 100 92" style={{ position: "absolute", left: -tam / 2, top: -tam / 2, scale: String(1 + 0.22 * k), overflow: "visible" }}>
        <path d="M 0 40 C -60 0 -50 -44 -22 -44 C -8 -44 0 -32 0 -24 C 0 -32 8 -44 22 -44 C 50 -44 60 0 0 40 Z" fill={color} stroke="#FFD2CF" strokeWidth={5} />
        <path d="M -30 -24 Q -34 -8 -22 4" stroke="rgba(255,255,255,0.5)" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// Tira de electrocardiograma que corre. `velocidad` alta = ritmo acelerado.
export const Electro: React.FC<{ x: number; y: number; o?: number; ancho?: number; velocidad?: number; color?: string }> = ({ x, y, o = 1, ancho = 300, velocidad = 3, color = CORAL }) => {
  const f = useCurrentFrame();
  const n = Math.round(ancho / 5);
  const pts = Array.from({ length: n }, (_, i) => {
    const fase = ((i * 3 + f * velocidad) % 24) / 24;
    const v = fase < 0.08 ? -46 : fase < 0.14 ? 30 : fase < 0.2 ? -8 : 0;
    return `${i * 5},${v}`;
  }).join(" ");
  return (
    <svg width={ancho} height={110} viewBox={`0 -55 ${ancho} 110`} style={{ position: "absolute", left: x, top: y, opacity: o }}>
      <rect x={0} y={-55} width={ancho} height={110} rx={18} fill="rgba(24,38,18,0.9)" stroke={color} strokeWidth={4} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
};

// Tanque de reserva (energía, grasa, agua, glucógeno…). `nivel` 0..1; `fibras` dibuja músculo en vez de burbujas.
export const Tanque: React.FC<{ x: number; y?: number; alto?: number; nivel: number; color: string; titulo: string; estado?: string; colorEstado?: string; oEstado?: number; fibras?: boolean }> = ({ x, y = 620, alto = 560, nivel, color, titulo, estado, colorEstado = CORAL, oEstado = 1, fibras }) => {
  const f = useCurrentFrame();
  const h = alto * Math.max(0, nivel);
  const ola = Math.sin(f / 6) * 6 * (nivel > 0.02 ? 1 : 0);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y - 70, translate: "-50% 0", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 34, color: COLOR.tintaClara, whiteSpace: "nowrap" }}>{titulo}</div>
      <div style={{ position: "absolute", left: x - 140, top: y, width: 280, height: alto, borderRadius: 40, border: "8px solid rgba(250,245,232,0.75)", overflow: "hidden", background: "rgba(24,38,18,0.55)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: Math.max(0, h + ola), overflow: "hidden", background: `linear-gradient(180deg, ${color} 0%, ${color}CC 100%)` }}>
          {fibras
            ? Array.from({ length: Math.ceil(alto / 56) }, (_, i) => <div key={i} style={{ position: "absolute", left: 16, right: 16, bottom: 14 + i * 56, height: 22, borderRadius: 11, background: "rgba(120,30,50,0.45)", opacity: i * 56 + 30 < h ? 1 : 0 }} />)
            : Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", left: 30 + ((i * 67) % 200), bottom: 20 + ((i * 91 + f * 1.5) % Math.max(60, h - 40)), width: 40, height: 40, borderRadius: 20, background: "rgba(255,255,255,0.25)" }} />)}
        </div>
      </div>
      {estado ? <div style={{ position: "absolute", left: x, top: y + alto + 40, translate: "-50% 0", padding: "10px 22px", borderRadius: 999, background: COLOR.panelFuerte, border: `4px solid ${colorEstado}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, color: COLOR.tinta, whiteSpace: "nowrap", opacity: oEstado }}>{estado}</div> : null}
    </>
  );
};

// Corredor esquemático (ícono que corre en el lugar): esfuerzo físico, gasto de energía.
export const Corredor: React.FC<{ x: number; y: number; o?: number; color?: string; escala?: number }> = ({ x, y, o = 1, color = CELESTE, escala = 1 }) => {
  const f = useCurrentFrame();
  const s = Math.sin(f / 3);
  const linea = { stroke: color, strokeWidth: 16, strokeLinecap: "round" as const, fill: "none" };
  return (
    <svg width={260} height={330} viewBox="-130 -160 260 330" style={{ position: "absolute", left: x - 130, top: y - 160, opacity: o, scale: String(escala) }}>
      <circle cx={10} cy={-118 - Math.abs(s) * 6} r={26} fill={color} />
      <path d={`M 4 ${-86 - Math.abs(s) * 6} L -6 10`} {...linea} />
      <path d={`M -2 -60 L ${-50 * s} ${-20 + 10 * Math.abs(s)} M -2 -60 L ${50 * s} ${-20 + 10 * Math.abs(s)}`} {...linea} />
      <path d={`M -6 10 L ${40 * s} 80 L ${40 * s - 10} 140 M -6 10 L ${-40 * s} 80 L ${-40 * s - 20} 136`} {...linea} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={-120} y1={-60 + i * 50} x2={-70} y2={-60 + i * 50} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={0.3 + 0.3 * Math.max(0, Math.sin(f / 4 + i))} />
      ))}
    </svg>
  );
};
