// Kit de suspenso: piezas para historias nocturnas contadas en primera persona (serie «3:33» y las que vengan).
// Luz que titila, tono de noche, tele con estática, relojes digitales, celular, microondas, mirilla, parpadeo,
// mano en primera persona, nota escrita a mano, tarjetas de decisión A/B y barrido de cámara.
// Todo es determinista (depende solo del frame).
import React from "react";
import { AbsoluteFill, Easing, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FUENTE_MANO, FUENTE_TEXTO, FUENTE_TITULO } from "../../marca/fuentes";
import { limitar, ruido } from "./animacion";

type P2 = [number, number];

// ---------- luces ----------
// Tubo fluorescente o lámpara que falla: 1 = prendida; de vez en cuando se corta 1–4 frames. `fallas` 0..1.
export const titilar = (f: number, semilla = 1, fallas = 0.5): number => {
  const bloque = Math.floor(f / 7);
  if (random(`tit${semilla}-${bloque}`) < fallas * 0.4) {
    const corte = 1 + Math.floor(random(`tc${semilla}-${bloque}`) * 4);
    const pos = f % 7;
    if (pos < corte) return pos % 2 === 0 ? 0.06 : 0.4;
  }
  return 0.9 + 0.1 * random(`tn${semilla}-${f}`);
};
// Luz de una pantalla de tele: vibra rápido entre 0.65 y 1.
export const luzTele = (f: number, semilla = 1) => limitar(0.8 + 0.12 * ruido(f, semilla, 2.2) + 0.08 * (random(`lt${semilla}-${f}`) - 0.5), 0, 1);

// Tono de noche para toda la escena: tiñe de azul, oscurece y cierra los bordes. Va ARRIBA de la escena.
// `luz` 0..1 (0 = casi negro); las fuentes de luz se agregan después con <Brillo>.
export const Noche: React.FC<{ fuerza?: number; tinte?: string; luz?: number; centro?: P2; vineta?: number }> = ({ fuerza = 1, tinte = "40,52,110", luz = 1, centro = [540, 900], vineta = 0.9 }) => (
  <>
    <AbsoluteFill style={{ background: `rgb(${tinte})`, mixBlendMode: "multiply", opacity: 0.5 * fuerza, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "#02040A", opacity: limitar(1 - luz) * 0.85, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 62% at ${centro[0]}px ${centro[1]}px, rgba(0,0,0,0) 38%, rgba(2,4,12,${(vineta * fuerza).toFixed(2)}) 100%)`, pointerEvents: "none" }} />
  </>
);

// Resplandor que SUMA luz (modo «screen»): para pantallas, tubos y rendijas sobre el tono de noche.
export const Brillo: React.FC<{ x: number; y: number; radio: number; color?: string; fuerza?: number; achatado?: number }> = ({ x, y, radio, color = "170,200,255", fuerza = 0.5, achatado = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x - radio,
      top: y - radio * achatado,
      width: radio * 2,
      height: radio * 2 * achatado,
      borderRadius: "50%",
      background: `radial-gradient(closest-side, rgba(${color},${limitar(fuerza).toFixed(3)}) 0%, rgba(${color},${(limitar(fuerza) * 0.35).toFixed(3)}) 45%, rgba(${color},0) 100%)`,
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);

// ---------- tele con estática ----------
// `encendida` 0..1; `imagen` reemplaza la estática si se pasa. Incluye el mueble bajo (opcional).
export const TeleEstatica: React.FC<{ x: number; y: number; ancho?: number; encendida?: number; semilla?: number; imagen?: React.ReactNode; mueble?: boolean; colgada?: boolean; id?: string }> = ({ x, y, ancho = 420, encendida = 1, semilla = 1, imagen, mueble = true, colgada = false, id = "tele" }) => {
  const f = useCurrentFrame();
  const alto = ancho * 0.6;
  const luz = luzTele(f, semilla) * encendida;
  const barra = ((f * 7) % (alto * 1.6)) - alto * 0.3; // franja que baja
  return (
    <div style={{ position: "absolute", left: x - ancho / 2, top: y - alto / 2, width: ancho, height: alto }}>
      {/* resplandor alrededor */}
      <div style={{ position: "absolute", inset: -ancho * 0.5, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(170,200,255,${(0.32 * luz).toFixed(3)}), rgba(170,200,255,0) 100%)`, mixBlendMode: "screen" }} />
      <svg width={ancho} height={alto + (mueble ? ancho * 0.42 : ancho * 0.08)} viewBox={`0 0 ${ancho} ${alto + (mueble ? ancho * 0.42 : ancho * 0.08)}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <filter id={`${id}-ruido`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={0.75} numOctaves={2} seed={(f * 3 + semilla) % 97} />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="linear" slope={1.9} intercept={-0.45} />
              <feFuncG type="linear" slope={1.9} intercept={-0.42} />
              <feFuncB type="linear" slope={1.9} intercept={-0.35} />
            </feComponentTransfer>
          </filter>
          <clipPath id={`${id}-pant`}>
            <rect x={ancho * 0.04} y={alto * 0.06} width={ancho * 0.92} height={alto * 0.86} rx={ancho * 0.02} />
          </clipPath>
          <linearGradient id={`${id}-barra`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={0.22} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
        {mueble ? (
          <g>
            <rect x={-ancho * 0.12} y={alto + ancho * 0.08} width={ancho * 1.24} height={ancho * 0.3} rx={8} fill="#1A1A26" />
            <rect x={-ancho * 0.12} y={alto + ancho * 0.08} width={ancho * 1.24} height={10} rx={5} fill="#2C2C3E" />
            <rect x={-ancho * 0.06} y={alto + ancho * 0.16} width={ancho * 0.5} height={ancho * 0.17} rx={6} fill="#14141E" stroke="#262636" strokeWidth={3} />
            <rect x={ancho * 0.56} y={alto + ancho * 0.16} width={ancho * 0.5} height={ancho * 0.17} rx={6} fill="#14141E" stroke="#262636" strokeWidth={3} />
            <circle cx={ancho * 0.4} cy={alto + ancho * 0.245} r={5} fill="#3A3A50" />
            <circle cx={ancho * 0.6} cy={alto + ancho * 0.245} r={5} fill="#3A3A50" />
          </g>
        ) : null}
        {/* pie (si está en un mueble) o soporte de pared con su sombra (si está colgada) */}
        {colgada ? (
          <>
            <rect x={ancho * 0.03} y={alto * 0.06} width={ancho} height={alto} rx={ancho * 0.035} fill="rgba(0,0,0,0.45)" style={{ filter: `blur(${(ancho * 0.03).toFixed(1)}px)` }} />
            <rect x={ancho * 0.4} y={alto * 0.3} width={ancho * 0.2} height={alto * 0.4} fill="#0E0E16" />
          </>
        ) : (
          <path d={`M ${ancho * 0.42} ${alto} L ${ancho * 0.58} ${alto} L ${ancho * 0.62} ${alto + ancho * 0.08} L ${ancho * 0.38} ${alto + ancho * 0.08} Z`} fill="#0E0E16" />
        )}
        {/* marco */}
        <rect x={0} y={0} width={ancho} height={alto} rx={ancho * 0.035} fill="#0B0C12" stroke="#1E2030" strokeWidth={4} />
        <g clipPath={`url(#${id}-pant)`}>
          <rect x={0} y={0} width={ancho} height={alto} fill="#0A0E18" />
          {imagen ? (
            <foreignObject x={0} y={0} width={ancho} height={alto}>
              {imagen}
            </foreignObject>
          ) : (
            <>
              <rect x={0} y={0} width={ancho} height={alto} filter={`url(#${id}-ruido)`} opacity={0.95 * encendida} />
              <rect x={0} y={barra} width={ancho} height={alto * 0.3} fill={`url(#${id}-barra)`} opacity={encendida} />
              <rect x={0} y={0} width={ancho} height={alto} fill="#9FC0FF" opacity={0.16 * encendida} style={{ mixBlendMode: "multiply" }} />
            </>
          )}
          {/* líneas de barrido */}
          {Array.from({ length: Math.floor(alto / 6) }, (_, i) => (
            <rect key={i} x={0} y={i * 6} width={ancho} height={2} fill="#000" opacity={0.16} />
          ))}
          {/* reflejo del vidrio */}
          <path d={`M ${ancho * 0.06} ${alto * 0.1} L ${ancho * 0.4} ${alto * 0.1} L ${ancho * 0.22} ${alto * 0.6} L ${ancho * 0.06} ${alto * 0.6} Z`} fill="#fff" opacity={0.05} />
          <rect x={0} y={0} width={ancho} height={alto} fill="#000" opacity={(1 - luz) * 0.5} />
        </g>
        <circle cx={ancho * 0.95} cy={alto * 0.965} r={3} fill={encendida > 0.1 ? "#FF5E5B" : "#331"} />
      </svg>
    </div>
  );
};

// ---------- reloj digital de 7 segmentos ----------
const SEGMENTOS: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abfgcd", "-": "g", " ": "" };
const hex = (x1: number, y1: number, x2: number, y2: number, t: number) => {
  if (y1 === y2) return `${x1},${y1} ${x1 + t / 2},${y1 - t / 2} ${x2 - t / 2},${y1 - t / 2} ${x2},${y1} ${x2 - t / 2},${y1 + t / 2} ${x1 + t / 2},${y1 + t / 2}`;
  return `${x1},${y1} ${x1 + t / 2},${y1 + t / 2} ${x1 + t / 2},${y2 - t / 2} ${x1},${y2} ${x1 - t / 2},${y2 - t / 2} ${x1 - t / 2},${y1 + t / 2}`;
};
const Digito: React.FC<{ d: string; x: number; w: number; h: number; t: number; color: string; apagado: string }> = ({ d, x, w, h, t, color, apagado }) => {
  const g = t * 0.18;
  const segs: Record<string, string> = {
    a: hex(t / 2 + g, t / 2, w - t / 2 - g, t / 2, t),
    g: hex(t / 2 + g, h / 2, w - t / 2 - g, h / 2, t),
    d: hex(t / 2 + g, h - t / 2, w - t / 2 - g, h - t / 2, t),
    f: hex(t / 2, t / 2 + g, t / 2, h / 2 - g, t),
    b: hex(w - t / 2, t / 2 + g, w - t / 2, h / 2 - g, t),
    e: hex(t / 2, h / 2 + g, t / 2, h - t / 2 - g, t),
    c: hex(w - t / 2, h / 2 + g, w - t / 2, h - t / 2 - g, t),
  };
  const on = SEGMENTOS[d] ?? "";
  return (
    <g transform={`translate(${x} 0)`}>
      {Object.entries(segs).map(([k, pts]) => (
        <polygon key={k} points={pts} fill={on.includes(k) ? color : apagado} />
      ))}
    </g>
  );
};
// `texto` como "03:33"; `dosPuntos` 0..1 (para que titilen); `brillo` 0..1 = halo.
export const RelojDigital: React.FC<{ texto: string; alto?: number; color?: string; brillo?: number; dosPuntos?: number; apagados?: boolean }> = ({ texto, alto = 120, color = "#FF3B3B", brillo = 1, dosPuntos = 1, apagados = true }) => {
  const h = alto;
  const w = h * 0.52;
  const t = h * 0.12;
  const sep = h * 0.16;
  let x = 0;
  const piezas: React.ReactNode[] = [];
  [...texto].forEach((ch, i) => {
    if (ch === ":") {
      piezas.push(
        <g key={i} opacity={dosPuntos}>
          <circle cx={x + t * 0.6} cy={h * 0.3} r={t * 0.55} fill={color} />
          <circle cx={x + t * 0.6} cy={h * 0.7} r={t * 0.55} fill={color} />
        </g>,
      );
      x += t * 1.2 + sep;
    } else {
      piezas.push(<Digito key={i} d={ch} x={x} w={w} h={h} t={t} color={color} apagado={apagados ? "rgba(255,255,255,0.045)" : "transparent"} />);
      x += w + sep;
    }
  });
  const ancho = x - sep;
  return (
    <svg width={ancho + h * 0.2} height={h} viewBox={`${-h * 0.1} 0 ${ancho + h * 0.2} ${h}`} style={{ display: "block", overflow: "visible", filter: brillo > 0 ? `drop-shadow(0 0 ${(h * 0.08 * brillo).toFixed(1)}px ${color}) drop-shadow(0 0 ${(h * 0.25 * brillo).toFixed(1)}px ${color}88)` : undefined }}>
      <g transform="skewX(-7)">{piezas}</g>
    </svg>
  );
};

// ---------- celular (pantalla de bloqueo) ----------
export const Celular: React.FC<{ x: number; y: number; ancho?: number; encendida?: number; hora?: string; fecha?: string; rot?: number; aviso?: string }> = ({ x, y, ancho = 300, encendida = 1, hora = "03:33", fecha = "sábado", rot = 0, aviso }) => {
  const alto = ancho * 2.06;
  const e = limitar(encendida);
  return (
    <div style={{ position: "absolute", left: x - ancho / 2, top: y - alto / 2, width: ancho, height: alto, rotate: `${rot}deg` }}>
      <div style={{ position: "absolute", inset: -ancho * 0.45, borderRadius: "40%", background: `radial-gradient(closest-side, rgba(160,140,255,${(0.35 * e).toFixed(3)}), rgba(160,140,255,0))`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: ancho * 0.16, background: "linear-gradient(135deg, #2A2D3A, #0D0F16)", boxShadow: "0 18px 40px rgba(0,0,0,0.6), inset 0 0 0 3px #3A3E50" }} />
      <div style={{ position: "absolute", left: ancho * 0.045, top: ancho * 0.045, right: ancho * 0.045, bottom: ancho * 0.045, borderRadius: ancho * 0.13, overflow: "hidden", background: "#05060A" }}>
        <div style={{ position: "absolute", inset: 0, opacity: e, background: "radial-gradient(circle at 30% 20%, #6A4BD6 0%, #2B1F6A 40%, #0E0B24 80%)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: alto * 0.12, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: ancho * 0.075, color: "rgba(244,247,251,0.85)" }}>{fecha}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: alto * 0.15, textAlign: "center", fontFamily: FUENTE_TITULO, fontWeight: 800, fontSize: ancho * 0.3, letterSpacing: -ancho * 0.01, color: "#F4F7FB", textShadow: "0 0 18px rgba(200,190,255,0.6)" }}>{hora}</div>
          {aviso ? (
            <div style={{ position: "absolute", left: ancho * 0.07, right: ancho * 0.07, top: alto * 0.42, padding: `${ancho * 0.04}px ${ancho * 0.05}px`, borderRadius: ancho * 0.06, background: "rgba(255,255,255,0.16)", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: ancho * 0.06, color: "#F4F7FB" }}>{aviso}</div>
          ) : null}
          {/* candado */}
          <svg width={ancho * 0.08} height={ancho * 0.1} viewBox="0 0 16 20" style={{ position: "absolute", left: ancho * 0.41 + ancho * 0.045 - ancho * 0.045, top: alto * 0.06 }}>
            <path d="M4 9 V6 a4 4 0 0 1 8 0 V9" stroke="#F4F7FB" strokeWidth={2} fill="none" />
            <rect x={2} y={9} width={12} height={10} rx={2} fill="#F4F7FB" />
          </svg>
          {/* linterna y cámara */}
          <div style={{ position: "absolute", left: ancho * 0.1, bottom: alto * 0.07, width: ancho * 0.16, height: ancho * 0.16, borderRadius: "50%", background: "rgba(0,0,0,0.35)" }} />
          <div style={{ position: "absolute", right: ancho * 0.1, bottom: alto * 0.07, width: ancho * 0.16, height: ancho * 0.16, borderRadius: "50%", background: "rgba(0,0,0,0.35)" }} />
          <div style={{ position: "absolute", left: "33%", right: "33%", bottom: alto * 0.02, height: ancho * 0.015, borderRadius: 9, background: "rgba(244,247,251,0.8)" }} />
        </div>
        <div style={{ position: "absolute", left: "38%", right: "38%", top: ancho * 0.03, height: ancho * 0.07, borderRadius: 99, background: "#000" }} />
      </div>
    </div>
  );
};

// ---------- microondas (display con la hora) ----------
export const Microondas: React.FC<{ x: number; y: number; ancho?: number; hora?: string; brillo?: number; luzInterior?: number }> = ({ x, y, ancho = 620, hora = "3:33", brillo = 1, luzInterior = 0 }) => {
  const alto = ancho * 0.58;
  return (
    <div style={{ position: "absolute", left: x - ancho / 2, top: y - alto / 2, width: ancho, height: alto }}>
      <svg width={ancho} height={alto * 1.08} viewBox={`0 0 ${ancho} ${alto * 1.08}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="mo-cuerpo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B4252" />
            <stop offset="1" stopColor="#232833" />
          </linearGradient>
          <linearGradient id="mo-vidrio" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#141A24" />
            <stop offset="1" stopColor="#07090E" />
          </linearGradient>
        </defs>
        <ellipse cx={ancho / 2} cy={alto * 1.02} rx={ancho * 0.52} ry={alto * 0.05} fill="rgba(0,0,0,0.5)" />
        <rect x={0} y={0} width={ancho} height={alto} rx={ancho * 0.03} fill="url(#mo-cuerpo)" />
        <rect x={0} y={0} width={ancho} height={6} rx={3} fill="#58607A" opacity={0.6} />
        {/* puerta con vidrio */}
        <rect x={ancho * 0.04} y={alto * 0.08} width={ancho * 0.66} height={alto * 0.84} rx={ancho * 0.02} fill="#2B303C" />
        <rect x={ancho * 0.09} y={alto * 0.16} width={ancho * 0.56} height={alto * 0.68} rx={ancho * 0.015} fill="url(#mo-vidrio)" />
        <rect x={ancho * 0.09} y={alto * 0.16} width={ancho * 0.56} height={alto * 0.68} rx={ancho * 0.015} fill="#FFD27A" opacity={0.35 * luzInterior} />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={ancho * 0.09} y1={alto * (0.2 + i * 0.075)} x2={ancho * 0.65} y2={alto * (0.2 + i * 0.075)} stroke="#000" strokeWidth={2} opacity={0.25} />
        ))}
        <path d={`M ${ancho * 0.12} ${alto * 0.2} L ${ancho * 0.3} ${alto * 0.2} L ${ancho * 0.18} ${alto * 0.6} L ${ancho * 0.12} ${alto * 0.6} Z`} fill="#fff" opacity={0.06} />
        <rect x={ancho * 0.66} y={alto * 0.3} width={ancho * 0.025} height={alto * 0.4} rx={4} fill="#4A5266" />
        {/* panel */}
        <rect x={ancho * 0.74} y={alto * 0.08} width={ancho * 0.22} height={alto * 0.84} rx={ancho * 0.015} fill="#1C2029" />
        <rect x={ancho * 0.76} y={alto * 0.12} width={ancho * 0.18} height={alto * 0.17} rx={6} fill="#05070A" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={ancho * (0.765 + (i % 3) * 0.06)} y={alto * (0.38 + Math.floor(i / 3) * 0.12)} width={ancho * 0.045} height={alto * 0.08} rx={4} fill="#2E3442" />
        ))}
        <rect x={ancho * 0.765} y={alto * 0.76} width={ancho * 0.165} height={alto * 0.1} rx={6} fill="#3A4256" />
      </svg>
      <div style={{ position: "absolute", left: ancho * 0.765, top: alto * 0.135, width: ancho * 0.17, height: alto * 0.14, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <RelojDigital texto={hora} alto={alto * 0.095} color="#5CFF9D" brillo={brillo} />
      </div>
    </div>
  );
};

// ---------- mirilla (vista por el ojo de pez de la puerta) ----------
// `abre` 0..1 agranda el círculo; `children` es lo que se ve del otro lado (se dibuja en 1080×1920 y se recorta).
export const Mirilla: React.FC<{ abre?: number; centro?: P2; radio?: number; children: React.ReactNode; lente?: number }> = ({ abre = 1, centro = [540, 900], radio = 470, children, lente = 1.12 }) => {
  const r = Math.max(0.5, radio * limitar(abre));
  return (
    <AbsoluteFill style={{ background: "#020305" }}>
      <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}px at ${centro[0]}px ${centro[1]}px)` }}>
        <AbsoluteFill style={{ transformOrigin: `${centro[0]}px ${centro[1]}px`, scale: String(lente) }}>{children}</AbsoluteFill>
        {/* lente: bordes oscuros, un poco de color en el borde y reflejo curvo */}
        <AbsoluteFill style={{ background: `radial-gradient(circle ${r.toFixed(0)}px at ${centro[0]}px ${centro[1]}px, rgba(0,0,0,0) 52%, rgba(10,20,40,0.55) 82%, rgba(0,0,0,0.95) 100%)` }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${centro[0] - r * 0.7} ${centro[1] - r * 0.45} A ${r * 0.85} ${r * 0.85} 0 0 1 ${centro[0] + r * 0.2} ${centro[1] - r * 0.82}`} stroke="#fff" strokeWidth={r * 0.05} strokeLinecap="round" fill="none" opacity={0.08} />
        </svg>
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="mirilla-aro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8A7A5A" />
            <stop offset="0.5" stopColor="#3A3224" />
            <stop offset="1" stopColor="#1A160F" />
          </linearGradient>
        </defs>
        <circle cx={centro[0]} cy={centro[1]} r={r + 6} fill="none" stroke="url(#mirilla-aro)" strokeWidth={14} opacity={limitar(abre * 3)} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- parpadeo en primera persona (párpados que se abren y cierran) ----------
// `abierto` 0 = ojos cerrados, 1 = abiertos del todo.
export const Parpadeo: React.FC<{ abierto: number; color?: string }> = ({ abierto, color = "#020306" }) => {
  const a = limitar(abierto);
  if (a >= 0.999) return null;
  const borde = 1000 * (1 - a); // cuánto baja el párpado superior desde arriba (y sube el inferior)
  const curva = 220 * (0.3 + 0.7 * a);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <filter id="parp-blur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={18} />
        </filter>
      </defs>
      <g filter="url(#parp-blur)" fill={color}>
        <path d={`M -60 -60 H 1140 V ${borde - 40} Q 540 ${borde - 40 + curva} -60 ${borde - 40} Z`} />
        <path d={`M -60 1980 H 1140 V ${1920 - borde + 40} Q 540 ${1920 - borde + 40 - curva} -60 ${1920 - borde + 40} Z`} />
      </g>
    </svg>
  );
};

// ---------- mano en primera persona ----------
// Antebrazo con manga que entra desde el borde (`base`) hasta la mano (`mano`, centro de la palma). La mano sostiene el
// `objeto` desde abajo, como una galletita o un sándwich: el objeto se APOYA en la palma ahuecada, el pulgar lo
// sujeta por el costado cercano y los cuatro dedos por el otro costado (se dibujan por delante del objeto).
// `objeto` va en coordenadas locales con (0, 0) = donde se apoya (su base); `tam` escala todo; `lado` -1 = mano izquierda.
export const ManoPOV: React.FC<{ mano: P2; base: P2; tam?: number; manga?: string; piel?: string; sombra?: string; objeto?: React.ReactNode; anchoObjeto?: number; altoObjeto?: number; lado?: 1 | -1 }> = ({ mano, base, tam = 1, manga = "#2E3B5E", piel = "#D9A07A", sombra = "#A8714F", objeto, anchoObjeto = 260, altoObjeto = 140, lado = 1 }) => {
  const dx = mano[0] - base[0];
  const dy = mano[1] - base[1];
  const L = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90; // 0 = brazo vertical hacia arriba
  const media = (anchoObjeto / 2) * 0.92; // dedos y pulgar abrazan los costados del objeto
  const id = `mp${Math.round(mano[0])}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`${id}-piel`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={sombra} />
          <stop offset="0.35" stopColor={piel} />
          <stop offset="1" stopColor={sombra} />
        </linearGradient>
        <linearGradient id={`${id}-manga`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#141B30" />
          <stop offset="0.4" stopColor={manga} />
          <stop offset="1" stopColor="#141B30" />
        </linearGradient>
      </defs>
      {/* antebrazo y manga (de la muñeca hacia el borde) */}
      <g transform={`translate(${mano[0]} ${mano[1]}) rotate(${ang}) scale(${tam})`}>
        <path d={`M -52 40 C -58 120 -66 200 -72 ${L / tam} L 72 ${L / tam} C 66 200 58 120 52 40 Z`} fill={`url(#${id}-piel)`} />
        <path d={`M -80 150 C -96 ${150 + L / tam * 0.3} -130 ${L / tam * 0.8} -150 ${L / tam + 60} L 150 ${L / tam + 60} C 130 ${L / tam * 0.8} 96 ${150 + L / tam * 0.3} 80 150 Q 0 132 -80 150 Z`} fill={`url(#${id}-manga)`} />
        <path d="M -82 150 Q 0 132 82 150 L 84 176 Q 0 158 -84 176 Z" fill="#0E1426" opacity={0.6} />
        <path d="M -40 230 Q -20 300 -54 380 M 30 260 Q 50 330 26 420" stroke="#0E1426" strokeWidth={6} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
      {/* palma (detrás del objeto: se ve solo la parte de abajo) */}
      <g transform={`translate(${mano[0]} ${mano[1]}) rotate(${ang}) scale(${tam * lado} ${tam})`}>
        <ellipse cx={media * 0.12} cy={30} rx={media * 0.86} ry={56} fill={piel} />
        <path d={`M ${-media * 0.6} 46 Q 0 86 ${media * 0.7} 44`} stroke={sombra} strokeWidth={5} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
      {objeto ? <g transform={`translate(${mano[0]} ${mano[1] - 2 * tam}) scale(${tam})`}>{objeto}</g> : null}
      {/* por delante del objeto: el dorso que sube por el costado derecho, cuatro dedos que lo envuelven y el pulgar a la izquierda */}
      <g transform={`translate(${mano[0]} ${mano[1]}) rotate(${ang}) scale(${tam * lado} ${tam})`} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${media * 0.35} 70 C ${media + 20} 64 ${media + 58} 20 ${media + 56} ${-altoObjeto * 0.82} L ${media + 18} ${-altoObjeto * 0.86} C ${media + 16} -30 ${media - 10} 20 ${media * 0.2} 40 Z`} fill={piel} stroke={sombra} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => {
          const y = -altoObjeto * 0.8 + (i * altoObjeto * 0.6) / 3;
          const punta = media - 30 + (i === 3 ? 18 : i === 0 ? 8 : 0);
          return (
            <g key={i}>
              <path d={`M ${media + 40} ${y} Q ${media + 6} ${y - 8} ${punta} ${y + 4}`} stroke={sombra} strokeWidth={i === 3 ? 34 : 40} fill="none" />
              <path d={`M ${media + 40} ${y} Q ${media + 6} ${y - 8} ${punta} ${y + 4}`} stroke={piel} strokeWidth={i === 3 ? 28 : 34} fill="none" />
              <ellipse cx={punta + 6} cy={y + 1} rx={9} ry={7} fill="#F2CDB4" opacity={0.9} />
            </g>
          );
        })}
        <path d={`M ${-media * 0.3} 62 Q ${-media - 34} 34 ${-media + 18} ${-altoObjeto * 0.42}`} stroke={sombra} strokeWidth={52} fill="none" />
        <path d={`M ${-media * 0.3} 62 Q ${-media - 34} 34 ${-media + 18} ${-altoObjeto * 0.42}`} stroke={piel} strokeWidth={45} fill="none" />
        <ellipse cx={-media + 20} cy={-altoObjeto * 0.42 + 4} rx={13} ry={10} fill="#F2CDB4" opacity={0.9} transform={`rotate(-30 ${-media + 20} ${-altoObjeto * 0.42 + 4})`} />
      </g>
    </svg>
  );
};

// ---------- reloj de pared detallado (primeros planos) ----------
// `horas` decimal (3.55 = 3:33); `segundos` 0..60 para la aguja roja; `luz` 0..1 aclara la esfera.
export const RelojAgujas: React.FC<{ x: number; y: number; r?: number; horas: number; segundos?: number; luz?: number; id?: string }> = ({ x, y, r = 300, horas, segundos = 12, luz = 1, id = "ra" }) => {
  const h = (horas % 12) * 30;
  const m = (horas * 60 % 60) * 6;
  const sAng = segundos * 6;
  const aguja = (ang: number, largo: number, ancho: number, color: string, cola = 0.12) => (
    <path transform={`rotate(${ang})`} d={`M ${-ancho * 0.5} ${r * cola} L ${-ancho * 0.32} ${-largo * 0.9} L 0 ${-largo} L ${ancho * 0.32} ${-largo * 0.9} L ${ancho * 0.5} ${r * cola} Z`} fill={color} />
  );
  return (
    <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{ position: "absolute", left: x - r * 1.3, top: y - r * 1.3, overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}-esfera`} cx="0.42" cy="0.38" r="0.75">
          <stop offset="0" stopColor="#F6F1E4" />
          <stop offset="1" stopColor="#C9C0AA" />
        </radialGradient>
        <linearGradient id={`${id}-aro`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6B4A2E" />
          <stop offset="0.5" stopColor="#3E2A18" />
          <stop offset="1" stopColor="#24170C" />
        </linearGradient>
      </defs>
      <circle cx={r * 0.06} cy={r * 0.1} r={r * 1.1} fill="rgba(0,0,0,0.45)" style={{ filter: `blur(${r * 0.05}px)` }} />
      <circle r={r * 1.1} fill={`url(#${id}-aro)`} />
      <circle r={r * 1.1} fill="none" stroke="#8A6A48" strokeWidth={r * 0.015} opacity={0.6} />
      <circle r={r} fill={`url(#${id}-esfera)`} />
      <circle r={r} fill="#0A1020" opacity={0.35 * (1 - luz)} />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * Math.PI) / 30;
        const grande = i % 5 === 0;
        const r1 = r * 0.92;
        const r2 = r * (grande ? 0.8 : 0.87);
        return <line key={i} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * r2} y2={-Math.cos(a) * r2} stroke="#2A2218" strokeWidth={grande ? r * 0.025 : r * 0.008} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * Math.PI) / 6;
        return (
          <text key={i} x={Math.sin(a) * r * 0.66} y={-Math.cos(a) * r * 0.66 + r * 0.07} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={800} fontSize={r * 0.2} fill="#2A2218">
            {i + 1}
          </text>
        );
      })}
      {aguja(h, r * 0.5, r * 0.07, "#1E1810")}
      {aguja(m, r * 0.78, r * 0.05, "#1E1810")}
      <g transform={`rotate(${sAng})`}>
        <line x1={0} y1={r * 0.2} x2={0} y2={-r * 0.86} stroke="#D2302C" strokeWidth={r * 0.014} />
        <circle cy={r * 0.16} r={r * 0.04} fill="#D2302C" />
      </g>
      <circle r={r * 0.05} fill="#1E1810" />
      <circle r={r * 0.022} fill="#D2302C" />
      {/* reflejo del vidrio */}
      <path d={`M ${-r * 0.78} ${-r * 0.3} A ${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.1} ${-r * 0.84}`} stroke="#fff" strokeWidth={r * 0.06} strokeLinecap="round" fill="none" opacity={0.22} />
      <path d={`M ${r * 0.6} ${r * 0.55} A ${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.2} ${r * 0.8}`} stroke="#fff" strokeWidth={r * 0.025} strokeLinecap="round" fill="none" opacity={0.12} />
    </svg>
  );
};

// ---------- aberración cromática (imagen «pasada»: los canales rojo y cian se separan) ----------
// `px` = cuánto se separan; envuelve cualquier escena.
export const Aberracion: React.FC<{ px: number; id?: string; children: React.ReactNode }> = ({ px, id = "aberr", children }) => {
  if (px < 0.3) return <>{children}</>;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={px} dy={px * 0.3} result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
          <feOffset in="gb" dx={-px} dy={-px * 0.3} result="gb2" />
          <feBlend in="r2" in2="gb2" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- nota escrita a mano ----------
// `avance` 0..1 escribe el texto letra por letra (como si apareciera la letra). Papel con dobleces y borde rasgado arriba.
export const NotaPapel: React.FC<{ texto: string; avance?: number; ancho?: number; rot?: number; tamano?: number; tinta?: string; papel?: string }> = ({ texto, avance = 1, ancho = 640, rot = -3, tamano, tinta = "#1B2240", papel = "#EDE6D3" }) => {
  const alto = ancho * 0.62;
  const n = Math.floor(texto.length * limitar(avance));
  const tam = tamano ?? ancho * 0.115;
  const dientes = Array.from({ length: 24 }, (_, i) => `${((i + 0.5) / 24) * 100}% ${i % 2 === 0 ? 3 : 0}%`).join(", ");
  return (
    <div style={{ position: "relative", width: ancho, height: alto, rotate: `${rot}deg`, filter: "drop-shadow(0 22px 26px rgba(0,0,0,0.55))" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(90deg, rgba(0,0,0,0) 48%, rgba(0,0,0,0.08) 50%, rgba(255,255,255,0.18) 51%, rgba(0,0,0,0) 54%), linear-gradient(180deg, ${papel}, #D9CFB6)`,
          clipPath: `polygon(0% 3%, ${dientes}, 100% 3%, 100% 100%, 0% 100%)`,
        }}
      />
      {/* renglones */}
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: ancho * 0.06, right: ancho * 0.06, top: alto * (0.3 + i * 0.18), height: 2, background: "rgba(60,90,160,0.18)" }} />
      ))}
      <div style={{ position: "absolute", left: ancho * 0.08, right: ancho * 0.08, top: alto * 0.14, bottom: alto * 0.08, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: FUENTE_MANO, fontWeight: 700, fontSize: tam, lineHeight: 1.08, color: tinta, rotate: "-2deg" }}>
        <span>
          {texto.slice(0, n)}
          <span style={{ opacity: 0 }}>{texto.slice(n)}</span>
        </span>
      </div>
    </div>
  );
};

// ---------- tarjetas de decisión A / B ----------
// Dos tarjetas apiladas con letra, texto e ilustración (children de 1080×700 que se escalan adentro).
// `desdeA`/`desdeB`: frame en que entra cada una (con rebote). `elegida` resalta una y apaga la otra.
export type OpcionAB = { texto: string; ilustracion?: React.ReactNode; color?: string };
export const OpcionesAB: React.FC<{ a: OpcionAB; b: OpcionAB; desdeA: number; desdeB: number; elegida?: "A" | "B" | null; y?: number; ancho?: number; alto?: number; separacion?: number }> = ({ a, b, desdeA, desdeB, elegida = null, y = 560, ancho = 900, alto = 470, separacion = 50 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tarjeta = (op: OpcionAB, letra: "A" | "B", desde: number, i: number) => {
    const s = spring({ frame: f - desde, fps, config: { damping: 13, stiffness: 140, mass: 0.8 } });
    if (f < desde) return null;
    const color = op.color ?? (letra === "A" ? "#FFC53D" : "#4DD4EC");
    const apagada = elegida && elegida !== letra ? 0.35 : 1;
    const resalta = elegida === letra ? 1.04 : 1;
    return (
      <div
        key={letra}
        style={{
          position: "absolute",
          left: (1080 - ancho) / 2,
          top: y + i * (alto + separacion),
          width: ancho,
          height: alto,
          borderRadius: 34,
          overflow: "hidden",
          background: "#0A1220",
          border: `5px solid ${color}`,
          boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 40px ${color}55`,
          opacity: Math.min(1, s * 1.6) * apagada,
          scale: String((0.7 + 0.3 * s) * resalta),
          translate: `${(1 - s) * (letra === "A" ? -160 : 160)}px 0px`,
        }}
      >
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700, transformOrigin: "0 0", scale: String(ancho / 1080) }}>{op.ilustracion}</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, padding: "22px 26px 40px", display: "flex", alignItems: "center", gap: 20, background: "linear-gradient(180deg, rgba(5,8,16,0.92) 55%, rgba(5,8,16,0))" }}>
          <div style={{ width: 78, height: 78, flexShrink: 0, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 52, color: "#0A1220" }}>{letra}</div>
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 44, lineHeight: 1.1, color: "#F4F7FB" }}>{op.texto}</div>
        </div>
      </div>
    );
  };
  return (
    <>
      {tarjeta(a, "A", desdeA, 0)}
      {tarjeta(b, "B", desdeB, 1)}
    </>
  );
};

// ---------- barrido de cámara (giro brusco con desenfoque de movimiento) ----------
// `u` 0..1 recorre el giro: la escena sale de cuadro hacia `dir` con desenfoque horizontal.
export const Barrido: React.FC<{ u: number; dir?: 1 | -1; children: React.ReactNode }> = ({ u, dir = 1, children }) => {
  const k = Easing.inOut(Easing.cubic)(limitar(u));
  const vel = Math.sin(Math.PI * limitar(u));
  return <AbsoluteFill style={{ translate: `${(-dir * 1300 * k).toFixed(1)}px 0px`, filter: vel > 0.02 ? `blur(${(vel * 26).toFixed(1)}px)` : undefined }}>{children}</AbsoluteFill>;
};

// ---------- encuadre de cámara en primera persona ----------
// Centra el punto `centro` (coordenadas del mundo) con `zoom`, sin saltos aunque centro y zoom cambien a la vez.
// `pulso` = vaivén de cámara en mano (px); `paso` 0..1 = balanceo al caminar; `rot` en grados.
export const Encuadre: React.FC<{ centro: P2; zoom?: number; pulso?: number; paso?: number; rot?: number; semilla?: number; children: React.ReactNode }> = ({ centro, zoom = 1, pulso = 4, paso = 0, rot = 0, semilla = 3, children }) => {
  const f = useCurrentFrame();
  const dx = ruido(f, semilla, 0.5) * pulso + Math.sin(f / 5) * 10 * paso;
  const dy = ruido(f, semilla + 7, 0.4) * pulso * 0.7 + Math.abs(Math.sin(f / 5)) * 16 * paso;
  const tx = 540 - centro[0] * zoom + dx;
  const ty = 960 - centro[1] * zoom + dy;
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${zoom.toFixed(4)}) rotate(${rot.toFixed(2)}deg)` }}>{children}</AbsoluteFill>
  );
};

// Migas que caen (gravedad) desde `x, y` a partir del frame `desde`.
export const Migas: React.FC<{ x: number; y: number; desde: number; cantidad?: number; color?: string; semilla?: string; tam?: number }> = ({ x, y, desde, cantidad = 9, color = "#3A2012", semilla = "mg", tam = 1 }) => {
  const f = useCurrentFrame();
  const t = f - desde;
  if (t < 0 || t > 50) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: cantidad }, (_, i) => {
        const vx = (random(`${semilla}x${i}`) - 0.5) * 14;
        const vy = -4 - random(`${semilla}y${i}`) * 8;
        const px = x + vx * t;
        const py = y + vy * t + 0.9 * t * t;
        const r = (3 + random(`${semilla}r${i}`) * 6) * tam;
        return <rect key={i} x={px - r} y={py - r} width={r * 2} height={r * 1.6} rx={r * 0.4} fill={color} transform={`rotate(${t * 9 * (i % 2 ? 1 : -1)} ${px} ${py})`} opacity={1 - t / 50} />;
      })}
    </svg>
  );
};

// ---------- mordiscos en primera persona (tiempos) ----------
// Reparte `cantidad` mordiscos entre `desde` y `hasta` (frames). Devuelve: `golpes` (frame de cada mordisco),
// `acerca` 0..1 (la mano va hacia la boca y vuelve, ciclo corto), `mordidas` (cuántos ya se dieron) y
// `salida` 0..1 (la mano baja y sale de cuadro después del último). Usar con <ManoPOV> + <Migas> + sfx «mordida».
export const useMordiscos = (desde: number, hasta: number, cantidad = 3) => {
  const f = useCurrentFrame();
  const t = (a: number, b: number, curva: (x: number) => number = Easing.inOut(Easing.cubic)) => curva(limitar((f - a) / Math.max(1, b - a)));
  const paso = Math.max(10, (hasta - desde) / cantidad);
  const golpes = Array.from({ length: cantidad }, (_, i) => desde + i * paso);
  const acerca = golpes.reduce((a, m) => Math.max(a, t(m, m + 5) * (1 - t(m + 7, m + 14))), 0);
  const mordidas = golpes.filter((m) => f >= m + 5).length;
  const ultimo = golpes[golpes.length - 1];
  const salida = t(ultimo + 5, ultimo + 14, Easing.in(Easing.quad));
  return { golpes, acerca, mordidas, salida };
};

// ---------- recuadro: una escena de 1080×1920 vista por una ventana (paneles, pantallas divididas) ----------
// Centra `centro` (coordenadas de la escena) con `zoom` dentro de un rectángulo redondeado.
export const Recuadro: React.FC<{ x?: number; y: number; ancho?: number; alto?: number; centro: P2; zoom: number; radio?: number; borde?: string; children: React.ReactNode }> = ({ x = 40, y, ancho = 1000, alto = 280, centro, zoom, radio = 28, borde = "rgba(255,255,255,0.12)", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto, borderRadius: radio, overflow: "hidden", border: `3px solid ${borde}`, boxShadow: "0 16px 40px rgba(0,0,0,0.6)", background: "#05070F" }}>
    <div style={{ position: "absolute", left: ancho / 2 - centro[0] * zoom, top: alto / 2 - centro[1] * zoom, width: 1080, height: 1920, transformOrigin: "0 0", scale: String(zoom) }}>{children}</div>
  </div>
);

// ---------- votos A/B que suben por los costados (cierre de los capítulos con decisión) ----------
export const VOTOS_AB: ("A" | "B")[] = ["A", "B", "B", "A", "A", "B", "A", "B", "A", "B", "B", "A"];
export const momentoVoto = (desde: number, i: number) => desde + 2 + i * 5; // frame en que entra el voto i (para su sonido)
export const VotosAB: React.FC<{ desde: number; votos?: ("A" | "B")[]; xA?: number; xB?: number; yBase?: number; colorA?: string; colorB?: string }> = ({ desde, votos = VOTOS_AB, xA = 80, xB = 1000, yBase = 1380, colorA = "#FFC53D", colorB = "#4DD4EC" }) => {
  const f = useCurrentFrame();
  return (
    <>
      {votos.map((l, i) => {
        const t = f - momentoVoto(desde, i);
        if (t < 0 || t > 70) return null;
        const color = l === "A" ? colorA : colorB;
        const x = (l === "A" ? xA : xB) + Math.sin((t + i * 9) / 9) * 18;
        const o = Math.min(1, t / 6) * (1 - limitar((t - 50) / 20));
        return (
          <div key={i} style={{ position: "absolute", left: x, top: yBase - t * 14, translate: "-50% -50%", opacity: o, scale: String(0.7 + 0.3 * Math.min(1, t / 6)), width: 84, height: 84, borderRadius: "50%", background: color, boxShadow: `0 0 24px ${color}99`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 54, color: "#0A1220" }}>
            {l}
          </div>
        );
      })}
    </>
  );
};

// ---------- aparición subliminal (un fantasma de pocos cuadros que titila) ----------
// Muestra `children` (por ejemplo un personaje en la misma posición) entre `desde` y `desde + duracion`, gris y casi transparente.
export const FantasmaSubliminal: React.FC<{ desde: number; duracion?: number; opacidad?: number; children: React.ReactNode }> = ({ desde, duracion = 8, opacidad = 0.16, children }) => {
  const f = useCurrentFrame();
  if (f < desde || f >= desde + duracion) return null;
  return <AbsoluteFill style={{ opacity: opacidad * (f % 3 === 0 ? 1 : 0.4), filter: "grayscale(1) brightness(1.8) blur(1px)" }}>{children}</AbsoluteFill>;
};
