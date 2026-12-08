// Arte del video «La trampa de mezclar alcohol con energizante»: la juntada nocturna (living con guirnalda, luces de
// colores y parlante), el bol de snacks y la «ficha» de cada sustancia. Latas, vasos y botellas: kit/bebidas (sin marcas).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Guirnalda, LamparaDePie, Pared, Piso, Planta, VentanaKit, ruido } from "../kit";

export const PISO_JUNTADA = 1230; // línea pared/piso
export const PIE_JUNTADA = 1470; // donde apoyan los pies y las patas

// Living de noche con juntada: luces de colores que barren la pared, guirnalda, ventana con luna, parlante que late.
export const JuntadaNoche: React.FC<{ fiesta?: number }> = ({ fiesta = 1 }) => {
  const f = useCurrentFrame();
  const barrido = (fase: number) => 540 + 420 * Math.sin(f / 50 + fase);
  const bajo = Math.max(0, Math.sin((f / 15) * Math.PI)) ** 6; // golpe de bajo
  return (
    <>
      <Pared y={PISO_JUNTADA} colores={["#2A1F4A", "#1A1433"]} zocalo="#3A2D5E" />
      {/* luces de colores en la pared */}
      <div style={{ position: "absolute", left: barrido(0) - 300, top: 260, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(155,138,251,0.35) 0%, rgba(155,138,251,0) 70%)", opacity: fiesta }} />
      <div style={{ position: "absolute", left: barrido(2.4) - 260, top: 620, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(47,191,155,0.3) 0%, rgba(47,191,155,0) 70%)", opacity: fiesta }} />
      <div style={{ position: "absolute", left: barrido(4.1) - 240, top: 160, width: 480, height: 480, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,94,91,0.22) 0%, rgba(255,94,91,0) 70%)", opacity: fiesta }} />
      <Piso y={PISO_JUNTADA} colores={["#3A2B3A", "#21182A"]} />
      <VentanaKit x={70} y={420} ancho={280} alto={380} dia={0} />
      <Guirnalda desde={[-20, 250]} hasta={[1100, 290]} comba={110} cantidad={13} />
      <LamparaDePie x={1000} y={PIE_JUNTADA - 40} alto={700} encendida={1} />
      <div style={{ position: "absolute", left: 1000 - 260, top: PIE_JUNTADA - 780, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,210,122,0.22) 0%, rgba(255,210,122,0) 70%)" }} />
      <Planta x={70} y={PIE_JUNTADA - 30} escala={1.1} semilla={4} />
      {/* parlante */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(905 ${PIE_JUNTADA - 30})`}>
          <ellipse cx={0} cy={8} rx={80} ry={12} fill="rgba(0,0,0,0.4)" />
          <rect x={-62} y={-250} width={124} height={250} rx={14} fill="#191B24" stroke="#2D3140" strokeWidth={4} />
          <circle cx={0} cy={-180} r={26 + 2 * bajo} fill="#2B2F3D" stroke="#454B5E" strokeWidth={4} />
          <circle cx={0} cy={-80} r={44 + 4 * bajo} fill="#2B2F3D" stroke="#454B5E" strokeWidth={5} />
          <circle cx={0} cy={-80} r={14} fill="#11131A" />
          <circle cx={0} cy={-80} r={60 + 30 * bajo} fill="none" stroke="#9B8AFB" strokeWidth={4} opacity={0.5 * bajo * fiesta} />
          <circle cx={36} cy={-232} r={4} fill="#B6F23E" opacity={0.6 + 0.4 * ruido(f, 3, 0.5)} />
        </g>
      </svg>
      {/* velo cálido general */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 55% 45%, rgba(255,190,120,0.06) 0%, rgba(10,8,25,0.35) 85%)" }} />
    </>
  );
};

// Bol de snacks (papas fritas) — <g> con la base en (0, 0).
export const BolSnacksG: React.FC<{ ancho?: number }> = ({ ancho = 150 }) => {
  const k = ancho / 150;
  return (
    <g transform={`scale(${k})`}>
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse key={i} cx={-52 + i * 13} cy={-38 - 10 * Math.sin(i * 1.3)} rx={18} ry={9} transform={`rotate(${(i * 37) % 60 - 30} ${-52 + i * 13} ${-38 - 10 * Math.sin(i * 1.3)})`} fill={i % 2 ? "#F2C14E" : "#E8A93A"} stroke="#B97E1E" strokeWidth={2} />
      ))}
      <path d="M -75 -36 Q -70 0 0 4 Q 70 0 75 -36 Z" fill="#D9534F" />
      <path d="M -75 -36 Q -70 0 0 4 Q 70 0 75 -36" fill="none" stroke="#9E2F2C" strokeWidth={3} />
      <ellipse cx={0} cy={-36} rx={75} ry={10} fill="none" stroke="#F08A86" strokeWidth={4} />
      <path d="M -58 -26 Q -50 -8 -24 -4" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};
