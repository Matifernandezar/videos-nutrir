// Arte del video «Todos los hongos son comestibles… algunos, una sola vez» (y reutilizable):
// cocina luminosa con ventana de guillotina e isla (`CocinaClara`, `MESADA_Y`), `Pizza` cruda con rodajas de champiñón,
// `Cuchillo`, `TablaPicar`, `Bosque` (suelo de bosque con luz), `PantallaRetro` (mundo pixelado genérico),
// `HigadoIcono` (con interruptor que se apaga) y `FabricaHigado` (célula hepática: ADN → ARN pol II → ARNm → proteínas;
// `bloqueo` la frena; `bocaPolimerasa` dice dónde se traba la toxina).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Resplandor } from "../kit";

type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// =====================================================================================
// Cocina luminosa: pared crema, azulejos, ventana de guillotina (izq.), estante, lámpara y una isla abajo.
// =====================================================================================
export const MESADA_Y = 1130; // borde delantero de la mesada (los objetos apoyan en ≈ MESADA_Y − 16)
export const VENTANA = { x: 70, y: 190, ancho: 360, alto: 470 };
export const CocinaClara: React.FC<{ abierta?: number; luz?: number; mesada?: boolean }> = ({ abierta = 0, luz = 1, mesada = true }) => {
  const f = useCurrentFrame();
  const V = VENTANA;
  const hoja = V.alto / 2 - 14;
  const sube = abierta * (hoja - 20);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #FCE7C4 0%, #F4D3A2 60%, #E9C08A 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="cc-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7CC7FF" />
            <stop offset="100%" stopColor="#D8F1FF" />
          </linearGradient>
          <linearGradient id="cc-madera" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0A46A" />
            <stop offset="100%" stopColor="#B87843" />
          </linearGradient>
          <linearGradient id="cc-mueble" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2F6E86" />
            <stop offset="100%" stopColor="#1D4C60" />
          </linearGradient>
          <clipPath id="cc-vent">
            <rect x={V.x + 18} y={V.y + 18} width={V.ancho - 36} height={V.alto - 36} />
          </clipPath>
        </defs>
        {/* azulejos subte */}
        <rect x={0} y={690} width={1080} height={420} fill="#EAF4F0" />
        {Array.from({ length: 10 }, (_, j) => (
          <g key={j}>
            <line x1={0} y1={690 + j * 42} x2={1080} y2={690 + j * 42} stroke="#C6DDD6" strokeWidth={4} />
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 100 + (j % 2) * 50} y1={690 + j * 42} x2={i * 100 + (j % 2) * 50} y2={732 + j * 42} stroke="#C6DDD6" strokeWidth={4} />)}
          </g>
        ))}
        {/* ventana: exterior */}
        <g clipPath="url(#cc-vent)">
          <rect x={V.x} y={V.y} width={V.ancho} height={V.alto} fill="url(#cc-cielo)" />
          <circle cx={V.x + 270} cy={V.y + 110} r={46} fill="#FFE27A" />
          <circle cx={V.x + 270} cy={V.y + 110} r={70} fill="#FFE27A" opacity={0.3} />
          <ellipse cx={V.x + 90 + ((f * 0.3) % 80)} cy={V.y + 90} rx={60} ry={22} fill="#FFFFFF" opacity={0.9} />
          <path d={`M ${V.x} ${V.y + 360} Q ${V.x + 80} ${V.y + 290} ${V.x + 170} ${V.y + 340} Q ${V.x + 260} ${V.y + 280} ${V.x + 360} ${V.y + 330} L ${V.x + 360} ${V.y + 470} L ${V.x} ${V.y + 470} Z`} fill="#6FBF73" />
          <path d={`M ${V.x} ${V.y + 400} Q ${V.x + 120} ${V.y + 360} ${V.x + 360} ${V.y + 410} L ${V.x + 360} ${V.y + 470} L ${V.x} ${V.y + 470} Z`} fill="#4E9F57" />
          {[60, 140, 300].map((tx, i) => (
            <g key={i}>
              <rect x={V.x + tx - 6} y={V.y + 300 - i * 6} width={12} height={60} fill="#6B4A2B" />
              <circle cx={V.x + tx} cy={V.y + 290 - i * 6} r={34 - i * 3} fill="#3E8E4A" />
            </g>
          ))}
        </g>
        {/* hoja de abajo (sube al abrir) y hoja de arriba fija */}
        <rect x={V.x + 18} y={V.y + 18} width={V.ancho - 36} height={hoja} fill="rgba(255,255,255,0.16)" stroke="#FFFFFF" strokeWidth={10} />
        <g transform={`translate(0 ${-sube})`}>
          <rect x={V.x + 18} y={V.y + V.alto / 2} width={V.ancho - 36} height={hoja} fill="rgba(255,255,255,0.16)" stroke="#FFFFFF" strokeWidth={10} />
          <path d={`M ${V.x + 60} ${V.y + V.alto / 2 + 40} L ${V.x + 120} ${V.y + V.alto / 2 + 20}`} stroke="#FFFFFF" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
          <rect x={V.x + V.ancho / 2 - 30} y={V.y + V.alto / 2 + 6} width={60} height={12} rx={6} fill="#B8C4D4" />
        </g>
        <rect x={V.x} y={V.y} width={V.ancho} height={V.alto} fill="none" stroke="#FFFFFF" strokeWidth={22} rx={6} />
        <rect x={V.x - 20} y={V.y + V.alto - 4} width={V.ancho + 40} height={26} rx={8} fill="#FFFFFF" />
        <rect x={V.x - 20} y={V.y + V.alto + 18} width={V.ancho + 40} height={8} fill="rgba(0,0,0,0.12)" />
        {/* maceta con albahaca en el alféizar */}
        <path d={`M ${V.x + 260} ${V.y + V.alto - 4} L ${V.x + 268} ${V.y + V.alto - 60} L ${V.x + 332} ${V.y + V.alto - 60} L ${V.x + 340} ${V.y + V.alto - 4} Z`} fill="#D9774A" />
        {[[-24, -86], [0, -104], [24, -88], [-10, -74], [14, -72]].map(([dx, dy], i) => <ellipse key={i} cx={V.x + 300 + dx} cy={V.y + V.alto + dy} rx={16} ry={10} fill={i % 2 ? "#4CAF50" : "#66C46B"} transform={`rotate(${dx} ${V.x + 300 + dx} ${V.y + V.alto + dy})`} />)}
        {/* lámpara colgante */}
        <line x1={760} y1={0} x2={760} y2={150} stroke="#3A3F4A" strokeWidth={5} />
        <path d="M 690 210 Q 690 150 760 146 Q 830 150 830 210 Z" fill="#FF7A59" />
        <ellipse cx={760} cy={210} rx={70} ry={12} fill="#FFE7A8" />
        {/* estante con frascos */}
        <rect x={600} y={420} width={440} height={18} rx={4} fill="url(#cc-madera)" />
        <rect x={600} y={438} width={440} height={8} fill="rgba(0,0,0,0.15)" />
        {[[640, 70, "#F6C64A"], [710, 90, "#E8553D"], [790, 64, "#7DBF5A"], [860, 84, "#F2E6D0"], [940, 74, "#C98A4A"]].map(([cx, h, c], i) => (
          <g key={i}>
            <rect x={(cx as number) - 26} y={420 - (h as number)} width={52} height={h as number} rx={10} fill="rgba(255,255,255,0.55)" stroke="#FFFFFF" strokeWidth={3} />
            <rect x={(cx as number) - 22} y={420 - (h as number) * 0.7} width={44} height={(h as number) * 0.7 - 4} rx={8} fill={c as string} />
            <rect x={(cx as number) - 22} y={420 - (h as number) - 12} width={44} height={14} rx={4} fill="#8A5A3C" />
          </g>
        ))}
        {/* barral con utensilios */}
        <rect x={640} y={560} width={380} height={10} rx={5} fill="#9AA6B8" />
        {[690, 770, 850, 930].map((ux, i) => (
          <g key={i} transform={`rotate(${Math.sin(f / 30 + i) * 1.5} ${ux} 566)`}>
            <line x1={ux} y1={566} x2={ux} y2={640} stroke="#5E6676" strokeWidth={6} />
            {i === 0 ? <ellipse cx={ux} cy={660} rx={20} ry={26} fill="#5E6676" /> : null}
            {i === 1 ? <rect x={ux - 18} y={636} width={36} height={50} rx={6} fill="#E8553D" /> : null}
            {i === 2 ? <path d={`M ${ux - 16} 640 Q ${ux} 720 ${ux + 16} 640 M ${ux - 8} 640 Q ${ux} 710 ${ux + 8} 640`} stroke="#9AA6B8" strokeWidth={4} fill="none" /> : null}
            {i === 3 ? <circle cx={ux} cy={656} r={18} fill="none" stroke="#5E6676" strokeWidth={6} /> : null}
          </g>
        ))}
      </svg>
      <Resplandor x={760} y={240} radio={420} fuerza={0.22 * luz} color="255,226,160" />
      <Resplandor x={250} y={420} radio={520} fuerza={0.16 * luz} color="255,250,220" />
      {mesada ? <MesadaIsla /> : null}
    </AbsoluteFill>
  );
};

// Isla de la cocina (mesada de madera + alacenas). Va por delante de los personajes que están detrás de la mesada.
export const MesadaIsla: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <linearGradient id="mi-madera" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E0A46A" />
        <stop offset="100%" stopColor="#B87843" />
      </linearGradient>
      <linearGradient id="mi-mueble" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2F6E86" />
        <stop offset="100%" stopColor="#1D4C60" />
      </linearGradient>
    </defs>
        {/* isla: mesada de madera y frente de alacenas */}
    <rect x={0} y={MESADA_Y - 44} width={1080} height={44} fill="url(#mi-madera)" />
    <rect x={0} y={MESADA_Y - 44} width={1080} height={6} fill="rgba(255,255,255,0.35)" />
    <rect x={0} y={MESADA_Y} width={1080} height={22} fill="#A7683A" />
    <rect x={0} y={MESADA_Y + 22} width={1080} height={1920 - MESADA_Y - 22} fill="url(#mi-mueble)" />
    <rect x={0} y={MESADA_Y + 22} width={1080} height={20} fill="rgba(0,0,0,0.25)" />
    {[30, 380, 730].map((px, i) => (
      <g key={i}>
        <rect x={px} y={MESADA_Y + 70} width={320} height={700} rx={14} fill="#256078" stroke="#3E89A6" strokeWidth={4} />
        <rect x={px + 130} y={MESADA_Y + 100} width={60} height={12} rx={6} fill="#D7DEE8" />
      </g>
    ))}
  </svg>
);

// ---------- pizza cruda (masa, salsa, queso y albahaca) con rodajas de champiñón ----------
// (x, y) = centro; `ancho` px. `rodajas` = cuántas rodajas se ven (0..8, fraccional = la última entra con pop). `pala` = tabla debajo.
const RODAJAS: P2[] = [[-0.22, -0.1], [0.12, -0.18], [0.28, 0.06], [-0.05, 0.12], [-0.3, 0.14], [0.06, -0.02], [0.2, 0.22], [-0.16, -0.24]];
export const Pizza: React.FC<{ x: number; y: number; ancho?: number; rodajas?: number; pala?: boolean; id?: string }> = ({ x, y, ancho = 360, rodajas = 0, pala = true, id = "pz" }) => {
  const r = ancho / 2;
  const ry = r * 0.36;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      {pala ? (
        <g>
          <ellipse cx={x} cy={y + 8} rx={r * 1.12} ry={ry * 1.18} fill="#C68A55" stroke="#8E5A2C" strokeWidth={4} />
          <rect x={x + r * 1.05} y={y - 8} width={r * 0.7} height={30} rx={12} fill="#C68A55" stroke="#8E5A2C" strokeWidth={4} />
        </g>
      ) : null}
      <ellipse cx={x} cy={y + 6} rx={r} ry={ry} fill="#D9A05E" />
      <ellipse cx={x} cy={y} rx={r} ry={ry} fill="#F2D39B" />
      <ellipse cx={x} cy={y} rx={r * 0.86} ry={ry * 0.82} fill="#D9412B" />
      <ellipse cx={x - r * 0.2} cy={y - ry * 0.25} rx={r * 0.35} ry={ry * 0.2} fill="#F05A3C" opacity={0.6} />
      {[[-0.4, -0.05], [0.3, -0.3], [0.45, 0.2], [-0.1, 0.35], [0.05, -0.15], [-0.45, 0.3], [0.2, 0.05]].map(([dx, dy], i) => (
        <ellipse key={i} cx={x + dx * r} cy={y + dy * ry * 1.6} rx={r * 0.17} ry={ry * 0.2} fill="#FFF3C9" opacity={0.95} />
      ))}
      {[[-0.15, 0.05], [0.38, -0.08], [-0.35, -0.3]].map(([dx, dy], i) => (
        <path key={i} d={`M ${x + dx * r - 12} ${y + dy * ry * 1.6} Q ${x + dx * r} ${y + dy * ry * 1.6 - 12} ${x + dx * r + 12} ${y + dy * ry * 1.6} Q ${x + dx * r} ${y + dy * ry * 1.6 + 8} ${x + dx * r - 12} ${y + dy * ry * 1.6} Z`} fill="#3E9A4A" />
      ))}
      {RODAJAS.map(([dx, dy], i) => {
        const e = lim(rodajas - i);
        if (e <= 0) return null;
        const cx = x + dx * r * 1.6;
        const cy = y + dy * ry * 2.2;
        const s = 0.6 + 0.4 * e + 0.15 * Math.sin(e * Math.PI);
        return (
          <g key={`${id}-${i}`} transform={`translate(${cx} ${cy}) scale(${s}) rotate(${i * 37 - 40})`} opacity={lim(e * 2)}>
            <path d="M -26 6 Q -26 -22 0 -24 Q 26 -22 26 6 Z" fill="#F7F1E6" stroke="#B9A38A" strokeWidth={2} />
            <rect x={-7} y={4} width={14} height={18} rx={4} fill="#EFE6D8" stroke="#B9A38A" strokeWidth={2} />
            <path d="M -20 4 Q 0 0 20 4" stroke="#A8796A" strokeWidth={3} fill="none" />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- cuchillo de cocina ----------
// Dibujado con el mango en (0, 0) y la hoja hacia abajo-izquierda; se ubica con un `<g>` (objeto en la mano).
export const CuchilloG: React.FC<{ largo?: number; rot?: number }> = ({ largo = 190, rot = 0 }) => {
  const k = largo / 190;
  return (
    <g transform={`rotate(${rot}) scale(${k})`}>
      <rect x={-14} y={-46} width={28} height={70} rx={10} fill="#2A2F3A" />
      <circle cx={0} cy={-28} r={4} fill="#C9D3E2" />
      <circle cx={0} cy={2} r={4} fill="#C9D3E2" />
      <rect x={-17} y={22} width={34} height={10} rx={3} fill="#9AA6B8" />
      <path d="M -15 32 L 15 32 L 12 170 Q 6 188 -2 160 Q -12 110 -15 32 Z" fill="#E3E9F2" stroke="#9AA6B8" strokeWidth={2} />
      <path d="M 6 40 L 9 160" stroke="#FFFFFF" strokeWidth={3} opacity={0.8} />
    </g>
  );
};

// ---------- tabla de picar ----------
export const TablaPicar: React.FC<{ x: number; y: number; ancho?: number }> = ({ x, y, ancho = 420 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
    <ellipse cx={x} cy={y + 14} rx={ancho / 2 + 10} ry={16} fill="rgba(0,0,0,0.25)" />
    <rect x={x - ancho / 2} y={y - 18} width={ancho} height={30} rx={14} fill="#D9A46A" stroke="#9A6436" strokeWidth={4} />
    <rect x={x - ancho / 2 + 10} y={y - 14} width={ancho - 20} height={6} rx={3} fill="rgba(255,255,255,0.35)" />
    <circle cx={x + ancho / 2 - 26} cy={y - 3} r={8} fill="#9A6436" />
  </svg>
);

// =====================================================================================
// Bosque: luz entre los árboles, troncos, helechos, hojas y musgo. Suelo en `suelo`.
// =====================================================================================
export const Bosque: React.FC<{ suelo?: number; oscuro?: number }> = ({ suelo = 1300, oscuro = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #2E5A3A 0%, #1B3A26 55%, #10241A 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[[90, 120, "#22402B"], [330, 90, "#1D3A26"], [610, 140, "#22402B"], [900, 110, "#1A3322"], [1010, 70, "#1D3A26"]].map(([tx, w, c], i) => (
          <g key={i}>
            <rect x={(tx as number) - (w as number) / 2} y={0} width={w as number} height={suelo} fill={c as string} />
            <rect x={(tx as number) - (w as number) / 2 + 12} y={0} width={10} height={suelo} fill="rgba(255,255,255,0.05)" />
          </g>
        ))}
        {[[200, 0, 420], [520, 0, 360], [800, 0, 300]].map(([lx, , w], i) => (
          <path key={`l${i}`} d={`M ${lx} 0 L ${lx + w * 0.4} 0 L ${lx + w * 0.9} ${suelo} L ${lx + w * 0.3} ${suelo} Z`} fill="#F6FFD8" opacity={0.07 + 0.03 * Math.sin(f / 40 + i)} />
        ))}
        <path d={`M 0 ${suelo - 30} Q 270 ${suelo - 70} 540 ${suelo - 30} Q 810 ${suelo + 10} 1080 ${suelo - 40} L 1080 1920 L 0 1920 Z`} fill="#3B2A1C" />
        <path d={`M 0 ${suelo - 30} Q 270 ${suelo - 70} 540 ${suelo - 30} Q 810 ${suelo + 10} 1080 ${suelo - 40} L 1080 ${suelo + 30} L 0 ${suelo + 40} Z`} fill="#4F7A3A" />
        {Array.from({ length: 22 }, (_, i) => {
          const lx = (i * 97) % 1080;
          const ly = suelo + 40 + ((i * 53) % 400);
          return <ellipse key={`h${i}`} cx={lx} cy={ly} rx={22} ry={10} fill={["#B5652A", "#D98A3A", "#8E4A1E"][i % 3]} transform={`rotate(${i * 41} ${lx} ${ly})`} opacity={0.85} />;
        })}
        {[[60, -1], [1020, 1], [470, 1]].map(([hx, s], i) => (
          <g key={`f${i}`} transform={`translate(${hx} ${suelo}) scale(${s} 1)`}>
            {Array.from({ length: 5 }, (_, j) => <path key={j} d={`M 0 0 Q ${30 + j * 14} ${-120 - j * 20} ${90 + j * 24} ${-70 - j * 30}`} stroke="#3F8F4A" strokeWidth={10} fill="none" strokeLinecap="round" />)}
          </g>
        ))}
      </svg>
      {oscuro > 0 ? <AbsoluteFill style={{ background: "#04100A", opacity: oscuro }} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pantalla retro: mundo pixelado genérico (cielo, nubes, lomas y suelo de bloques), sin elementos de juegos reales.
// =====================================================================================
export const PIXEL = 40;
export const SUELO_RETRO = 1240;
export const PantallaRetro: React.FC<{ desplaza?: number }> = ({ desplaza = 0 }) => {
  const nubes: P2[] = [[160, 360], [620, 260], [900, 470]];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #4F8CFF 0%, #8FC2FF 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} shapeRendering="crispEdges">
        {nubes.map(([nx, ny], i) => (
          <g key={i} transform={`translate(${((nx - desplaza * 0.3) % 1240 + 1240) % 1240 - 80} ${ny})`} fill="#FFFFFF">
            <rect x={0} y={PIXEL} width={PIXEL * 5} height={PIXEL} />
            <rect x={PIXEL} y={0} width={PIXEL * 3} height={PIXEL} />
            <rect x={PIXEL * 2} y={-PIXEL} width={PIXEL} height={PIXEL} />
            <rect x={0} y={PIXEL * 2} width={PIXEL * 5} height={6} fill="#C9DEFF" />
          </g>
        ))}
        {[[120, 4], [760, 6]].map(([hx, n], i) => (
          <g key={`l${i}`} fill={i ? "#2FAF55" : "#3FCB66"}>
            {Array.from({ length: n }, (_, j) => <rect key={j} x={hx + j * PIXEL * 0.5} y={SUELO_RETRO - (n - j) * PIXEL} width={(2 * (n - j)) * PIXEL - j * PIXEL} height={(n - j) * PIXEL} />)}
          </g>
        ))}
        {Array.from({ length: Math.ceil(1080 / PIXEL) + 1 }, (_, i) =>
          Array.from({ length: 4 }, (_, j) => (
            <g key={`${i}-${j}`}>
              <rect x={i * PIXEL} y={SUELO_RETRO + j * PIXEL} width={PIXEL} height={PIXEL} fill={j === 0 ? "#C8743A" : "#9C5226"} />
              <rect x={i * PIXEL} y={SUELO_RETRO + j * PIXEL} width={PIXEL} height={4} fill="rgba(255,220,180,0.4)" />
              <rect x={i * PIXEL} y={SUELO_RETRO + j * PIXEL} width={4} height={PIXEL} fill="rgba(0,0,0,0.25)" />
            </g>
          )),
        )}
        <rect x={0} y={SUELO_RETRO + 4 * PIXEL} width={1080} height={1920} fill="#7A3E1C" />
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================================
// Hígado (ícono) con interruptor: `apagado` 0..1 lo oscurece y baja la palanca a OFF.
// =====================================================================================
export const HigadoIcono: React.FC<{ x: number; y: number; ancho?: number; apagado?: number; id?: string }> = ({ x, y, ancho = 240, apagado = 0, id = "hi" }) => {
  const k = ancho / 240;
  return (
    <svg viewBox="-120 -90 240 210" width={240 * k} height={210 * k} style={{ position: "absolute", left: x - 120 * k, top: y - 90 * k, overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}-g`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#E8786A" />
          <stop offset="60%" stopColor="#B4433A" />
          <stop offset="100%" stopColor="#7A2522" />
        </radialGradient>
      </defs>
      <path d="M -110 -20 Q -112 -70 -40 -72 Q 40 -76 104 -54 Q 122 -44 100 -20 Q 60 30 -10 52 Q -70 66 -98 30 Q -112 10 -110 -20 Z" fill={`url(#${id}-g)`} stroke="#5A1A18" strokeWidth={4} />
      <path d="M -10 -70 Q 0 -10 -16 50" stroke="#7A2522" strokeWidth={4} fill="none" opacity={0.6} />
      <ellipse cx={-50} cy={-42} rx={30} ry={12} fill="#FFFFFF" opacity={0.25} />
      <path d="M -110 -20 Q -112 -70 -40 -72 Q 40 -76 104 -54 Q 122 -44 100 -20 Q 60 30 -10 52 Q -70 66 -98 30 Q -112 10 -110 -20 Z" fill="#0A0E16" opacity={0.65 * apagado} />
      {/* interruptor */}
      <rect x={-34} y={70} width={68} height={46} rx={10} fill="#F4F7FB" stroke="#5E6676" strokeWidth={3} />
      <rect x={-12} y={76 + 14 * apagado} width={24} height={20} rx={5} fill={apagado > 0.5 ? "#FF5E5B" : "#2FBF9B"} />
      <text x={56} y={102} fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={24} fill={apagado > 0.5 ? "#FF5E5B" : "#2FBF9B"} stroke="#0A1220" strokeWidth={5} paintOrder="stroke">
        {apagado > 0.5 ? "OFF" : "ON"}
      </text>
    </svg>
  );
};

// =====================================================================================
// Fábrica de proteínas de una célula del hígado (hepatocito hexagonal).
// (x, y) = centro; `ancho` px. Adentro: núcleo con ADN; la ARN polimerasa II (máquina violeta) avanza y saca ARNm
// (cinta naranja) que sale del núcleo a los ribosomas, que arman cadenas de proteínas (cuentas) que se apilan.
// `t` = frame; `bloqueo` 0..1 la frena (la cinta deja de salir, la célula se apaga, cruz roja).
// =====================================================================================
export const bocaPolimerasa = (x: number, y: number, ancho = 860): P2 => [x + (-140 + 30) * (ancho / 860), y + (-40) * (ancho / 860)];
export const FabricaHigado: React.FC<{ x: number; y: number; ancho?: number; t: number; bloqueo?: number; id?: string }> = ({ x, y, ancho = 860, t, bloqueo = 0, id = "fh" }) => {
  const k = ancho / 860;
  const marcha = 1 - lim(bloqueo * 1.4);
  const tp = t; // el que llama congela `t` al bloquear
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return `${410 * Math.cos(a)},${330 * Math.sin(a)}`;
  }).join(" ");
  const proteinas = Math.min(6, Math.floor(tp / 20));
  return (
    <svg viewBox="-430 -350 860 700" width={860 * k} height={700 * k} style={{ position: "absolute", left: x - 430 * k, top: y - 350 * k, overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}-cel`} cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#F59AA0" />
          <stop offset="100%" stopColor="#B6505E" />
        </radialGradient>
        <radialGradient id={`${id}-nuc`} cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#B9A8FF" />
          <stop offset="100%" stopColor="#5A4AB8" />
        </radialGradient>
      </defs>
      <polygon points={hex} fill={`url(#${id}-cel)`} stroke="#7A2A38" strokeWidth={8} />
      {/* núcleo con ADN */}
      <ellipse cx={-120} cy={-20} rx={210} ry={170} fill={`url(#${id}-nuc)`} stroke="#3A2A88" strokeWidth={6} />
      {Array.from({ length: 2 }, (_, s) => (
        <path key={s} d={Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"} ${-300 + i * 9} ${-40 + Math.sin(i / 3 + s * Math.PI) * 18}`).join(" ")} stroke={s ? "#4DD4EC" : "#B6F23E"} strokeWidth={6} fill="none" />
      ))}
      {Array.from({ length: 20 }, (_, i) => <line key={i} x1={-300 + i * 18} y1={-40 + Math.sin(i * 2 / 3) * 18} x2={-300 + i * 18} y2={-40 - Math.sin(i * 2 / 3) * 18} stroke="#F4F7FB" strokeWidth={3} opacity={0.6} />)}
      {/* ARNm que sale de la máquina hacia los ribosomas */}
      <path d={`M -110 -40 C -40 40 40 60 ${80 + 0 * marcha} 120 C 140 160 200 150 250 120`} stroke="#FF9F43" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="22 12" strokeDashoffset={-tp * 3} opacity={0.35 + 0.65 * marcha} />
      {/* ribosomas */}
      {[[120, 140], [200, 145]].map(([rx, ry], i) => (
        <g key={i}>
          <ellipse cx={rx} cy={ry - 14} rx={30} ry={18} fill="#4D8BEC" stroke="#22488C" strokeWidth={3} />
          <ellipse cx={rx} cy={ry + 12} rx={38} ry={22} fill="#3E78D6" stroke="#22488C" strokeWidth={3} />
        </g>
      ))}
      {/* proteínas apiladas (cadenas de cuentas) */}
      {Array.from({ length: proteinas }, (_, i) => (
        <g key={i} transform={`translate(${250 + (i % 3) * 40} ${-170 + Math.floor(i / 3) * 70})`}>
          {Array.from({ length: 6 }, (_, j) => <circle key={j} cx={Math.cos(j * 1.1) * 14 + j * 4} cy={Math.sin(j * 1.3) * 12 + j * 4} r={9} fill={["#2FBF9B", "#B6F23E", "#FFC53D"][j % 3]} stroke="#0A1220" strokeWidth={2} />)}
        </g>
      ))}
      <text x={290} y={-210} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={30} fill="#FFFFFF" stroke="#7A2A38" strokeWidth={6} paintOrder="stroke">Proteínas</text>
      {/* ARN polimerasa II (máquina que lee el ADN) */}
      <g transform={`translate(${-140 + Math.sin(tp / 6) * 6 * marcha} -40)`}>
        <path d="M -60 -50 Q -70 0 -60 50 Q 0 70 50 34 L 20 0 L 50 -34 Q 0 -70 -60 -50 Z" fill="#9B8AFB" stroke="#2A1A5C" strokeWidth={5} />
        <circle cx={-30} cy={-22} r={8} fill="#FFFFFF" />
        <circle cx={-28} cy={-22} r={4} fill="#2A1A5C" />
        <text x={-10} y={-62} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={24} fill="#FFFFFF" stroke="#2A1A5C" strokeWidth={5} paintOrder="stroke">ARN pol II</text>
      </g>
      {bloqueo > 0 ? <polygon points={hex} fill="#140A10" opacity={0.45 * bloqueo} /> : null}
    </svg>
  );
};
