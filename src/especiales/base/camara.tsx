// Piezas comunes de escena: `Ubicar` (posiciona un personaje), `Zoom` (cámara hacia un punto), `Titulo` (cartel con *destacada*),
// `lerp`/`ease` (interpolación por frames), `Casa` (living/puerta de entrada), `SimboloTHC`.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { tramo } from "../comun";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- piezas comunes ----------

export const Ubicar: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}>{children}</div>
);

export const Zoom: React.FC<{ origen: [number, number]; escala: number; children: React.ReactNode; opacidad?: number }> = ({ origen, escala, children, opacidad = 1 }) => (
  <div style={{ position: "absolute", inset: 0, transformOrigin: `${origen[0]}px ${origen[1]}px`, scale: String(escala), opacity: opacidad }}>{children}</div>
);

export const Titulo: React.FC<{ texto: string; desde?: number; hasta?: number; acento?: "lima" | "coral" | "ambar" | "celeste" | "turquesa" | "violeta"; tamano?: number; top?: number; portada?: boolean }> = ({
  texto,
  desde = 0,
  hasta = 99999,
  acento = "lima",
  tamano = 84,
  top = 150,
  portada = false,
}) => {
  const frame = useCurrentFrame();
  if (frame < desde) return null;
  const sale = 1 - tramo(frame, hasta, hasta + 8);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: top + tamano * 3.2, opacity: sale, background: "linear-gradient(180deg, rgba(250,245,232,0.94) 0%, rgba(250,245,232,0.62) 70%, rgba(250,245,232,0) 100%)" }}>
      <div style={{ position: "absolute", left: 80, right: 80, top, display: "flex", justifyContent: "center" }}>
        <TextoDestacado texto={texto} tamano={tamano} desde={desde} acento={acento} anchoMax={920} visibleDesdeInicio={portada} />
      </div>
    </div>
  );
};

// Casa de noche: pared, zócalo, piso, cuadro, lámpara y (opcional) puerta que se abre.
export const Casa: React.FC<{ puerta?: number; cocina?: boolean }> = ({ puerta, cocina = false }) => {
  const frame = useCurrentFrame();
  const ang = (puerta ?? 0) * 78; // grados de apertura
  const ancho = Math.cos((ang * Math.PI) / 180);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: cocina ? "linear-gradient(180deg, #16304A 0%, #12233C 100%)" : "linear-gradient(180deg, #1A2B4A 0%, #12233C 70%)" }} />
      {cocina ? (
        // azulejos de la cocina
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={`v${i}`} x1={i * 90} y1={420} x2={i * 90} y2={1100} stroke="#1E3A5A" strokeWidth={4} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={420 + i * 90} x2={1080} y2={420 + i * 90} stroke="#1E3A5A" strokeWidth={4} />
          ))}
          <rect x={0} y={1100} width={1080} height={60} fill="#2A3F5E" />
          <rect x={60} y={140} width={420} height={260} rx={18} fill="#22385A" />
          <rect x={560} y={140} width={420} height={260} rx={18} fill="#22385A" />
          <circle cx={460} cy={270} r={10} fill="#C9D3E2" />
          <circle cx={580} cy={270} r={10} fill="#C9D3E2" />
        </svg>
      ) : (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* luz cálida de la lámpara */}
          <defs>
            <radialGradient id="casa-luz" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,197,61,0.35)" />
              <stop offset="100%" stopColor="rgba(255,197,61,0)" />
            </radialGradient>
          </defs>
          <circle cx={180} cy={520} r={380} fill="url(#casa-luz)" />
          <rect x={120} y={430} width={120} height={70} rx={14} fill="#FFC53D" opacity={0.9} />
          <rect x={174} y={500} width={12} height={900} fill="#2A3F5E" />
          {/* cuadro */}
          <rect x={300} y={560} width={220} height={160} rx={10} fill="#2A3F5E" stroke="#4A6286" strokeWidth={8} />
          <path d="M 316 700 L 380 620 L 430 670 L 470 630 L 504 700 Z" fill="#2FBF9B" opacity={0.7} />
          <rect x={0} y={1430} width={1080} height={490} fill="#0E1A2E" />
          <rect x={0} y={1420} width={1080} height={24} fill="#22385A" />
          {/* puerta */}
          {puerta !== undefined ? (
            <g>
              <rect x={620} y={680} width={320} height={750} fill="#0A1220" />
              {/* afuera: noche con estrellas */}
              <rect x={632} y={692} width={296} height={738} fill="#0D1B33" />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle key={i} cx={660 + i * 56} cy={740 + (i % 2) * 60} r={3} fill="#F4F7FB" opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 10 + i))} />
              ))}
              <g transform={`translate(932 692) scale(${ancho} 1) skewY(${-ang * 0.12})`}>
                <rect x={-296} y={0} width={296} height={738} fill="#7A4E34" />
                <rect x={-266} y={40} width={236} height={300} rx={10} fill="#8C5C40" />
                <rect x={-266} y={390} width={236} height={300} rx={10} fill="#8C5C40" />
                <circle cx={-252} cy={380} r={14} fill="#FFC53D" />
              </g>
              <rect x={606} y={666} width={348} height={20} fill="#4A6286" />
              <rect x={606} y={666} width={20} height={770} fill="#4A6286" />
              <rect x={934} y={666} width={20} height={770} fill="#4A6286" />
            </g>
          ) : null}
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const ease = Easing.inOut(Easing.cubic);

export const lerp = (f: number, a: number, b: number, va: number, vb: number, e = ease) => interpolate(f, [a, Math.max(a + 1, b)], [va, vb], { ...CLAMP, easing: e });

// Símbolo de THC (esquema: hexágono lima). No es una representación molecular exacta.
export const SimboloTHC: React.FC<{ x: number; y: number; tam: number; opacidad?: number; rotulo?: boolean }> = ({ x, y, tam, opacidad = 1, rotulo = false }) => {
  const pts = Array.from({ length: 6 }, (_, k) => `${(Math.cos((k * Math.PI) / 3) * tam).toFixed(1)},${(Math.sin((k * Math.PI) / 3) * tam).toFixed(1)}`).join(" ");
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacidad}>
      <circle r={tam * 1.5} fill="rgba(182,242,62,0.18)" />
      <polygon points={pts} fill="rgba(182,242,62,0.35)" stroke="#B6F23E" strokeWidth={Math.max(2.5, tam * 0.22)} strokeLinejoin="round" />
      {rotulo ? (
        <text y={-tam * 1.9} fontSize={tam * 1.25} fontWeight={800} fill="#F4F7FB" textAnchor="middle" fontFamily={FUENTE_TEXTO} stroke="#0A1220" strokeWidth={tam * 0.3} paintOrder="stroke">
          THC
        </text>
      ) : null}
    </g>
  );
};
