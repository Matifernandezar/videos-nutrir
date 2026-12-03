// Identidad de «Nutrir · Productos Naturales • Salta» (@nutrir.salta).
// Se activa con `"marca": "nutrir"` en video.json: marca de agua, subtítulos y fondo toman esta paleta.
// Piezas reutilizables: NUTRIR (paleta), LogoNutrir (emblema circular), MarcaDeAguaNutrir, CierreNutrir (placa final),
// FondoCienciaNutrir (pausa científica verde noche con partículas doradas).
// El logo es una versión dibujada a partir de la paleta; si el usuario pasa el archivo oficial, reemplazar el <svg> de LogoNutrir.
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FUENTE_MANO, FUENTE_TEXTO, FUENTE_TITULO } from "./fuentes";

export const NUTRIR = {
  marfil: "#FAF5E8", // fondo de escenas cotidianas
  bosque: "#2F4722", // verde bosque (mobiliario, textos fuertes)
  oliva: "#5E7A38", // verde oliva
  ocre: "#C7944A", // ocre dorado (acentos luminosos)
  noche: "#182612", // fondo de pausas científicas
  // derivados (mismo tono, para volumen y sombras)
  marfilOscuro: "#EFE6D0",
  bosqueOscuro: "#1F3116",
  olivaClaro: "#8AA35E",
  ocreClaro: "#E2B672",
  ocreOscuro: "#9C6F31",
  tinta: "#24331A", // texto sobre marfil
  alerta: "#C2412D", // rojo terroso (sellos de alerta, sin salir de la paleta cálida)
} as const;

export const USUARIO_NUTRIR = "@nutrir.salta";

// ---------- emblema circular ----------
// `tam` = diámetro en px. `giro` rota el anillo de texto (grados), `brillo` 0..1 = halo ocre.
export const LogoNutrir: React.FC<{ tam: number; giro?: number; brillo?: number; sombra?: boolean }> = ({ tam, giro = 0, brillo = 0, sombra = true }) => {
  const hoja = (x: number, y: number, rot: number, largo: number, color: string, i: number) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M 0 0 C ${largo * 0.3} ${-largo * 0.34} ${largo * 0.78} ${-largo * 0.3} ${largo} 0 C ${largo * 0.74} ${largo * 0.28} ${largo * 0.28} ${largo * 0.3} 0 0 Z`} fill={color} />
      <path d={`M ${largo * 0.08} 0 L ${largo * 0.86} 0`} stroke={NUTRIR.marfil} strokeOpacity={0.45} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
  return (
    <svg width={tam} height={tam} viewBox="-200 -200 400 400" style={{ display: "block", overflow: "visible", filter: sombra ? `drop-shadow(0 ${tam * 0.03}px ${tam * 0.05}px rgba(20,30,12,0.35))` : undefined }}>
      <defs>
        <path id="nutrir-arco-sup" d="M -146 0 A 146 146 0 1 1 146 0" />
        <path id="nutrir-arco-inf" d="M -168 0 A 168 168 0 0 0 168 0" />
        <radialGradient id="nutrir-disco" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#FFFDF6" />
          <stop offset="100%" stopColor={NUTRIR.marfilOscuro} />
        </radialGradient>
      </defs>
      {brillo > 0 ? <circle r={230} fill={NUTRIR.ocre} opacity={0.22 * brillo} style={{ filter: "blur(18px)" }} /> : null}
      <circle r={196} fill={NUTRIR.bosque} />
      <circle r={186} fill="none" stroke={NUTRIR.ocre} strokeWidth={4} />
      <g transform={`rotate(${giro})`}>
        <text fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={29} letterSpacing={3.2} fill={NUTRIR.marfil}>
          <textPath href="#nutrir-arco-sup" startOffset="50%" textAnchor="middle">PRODUCTOS NATURALES</textPath>
        </text>
        <text fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={29} letterSpacing={6} fill={NUTRIR.ocreClaro}>
          <textPath href="#nutrir-arco-inf" startOffset="50%" textAnchor="middle">• SALTA •</textPath>
        </text>
      </g>
      <circle r={124} fill="url(#nutrir-disco)" />
      <circle r={124} fill="none" stroke={NUTRIR.ocre} strokeWidth={5} />
      {/* ramita: tallo curvo con hojas alternadas y un fruto ocre */}
      <path d="M -6 -12 C -4 -40 6 -64 22 -86" stroke={NUTRIR.bosque} strokeWidth={5} strokeLinecap="round" fill="none" />
      {hoja(-4, -30, -150, 46, NUTRIR.oliva, 0)}
      {hoja(-2, -44, -28, 50, NUTRIR.bosque, 1)}
      {hoja(6, -62, -160, 40, NUTRIR.bosque, 2)}
      {hoja(12, -72, -42, 40, NUTRIR.oliva, 3)}
      <circle cx={24} cy={-92} r={9} fill={NUTRIR.ocre} />
      <circle cx={21} cy={-95} r={3} fill="#FFF3D8" opacity={0.8} />
      <text x={0} y={46} textAnchor="middle" fontFamily={FUENTE_MANO} fontWeight={700} fontSize={98} fill={NUTRIR.bosque}>Nutrir</text>
      <path d="M -56 66 Q 0 78 56 66" stroke={NUTRIR.ocre} strokeWidth={4.5} strokeLinecap="round" fill="none" />
    </svg>
  );
};

// ---------- marca permanente arriba a la izquierda ----------
export const MarcaDeAguaNutrir: React.FC = () => (
  <div style={{ position: "absolute", left: 40, top: 54, display: "flex", alignItems: "center", gap: 12, padding: "7px 20px 7px 8px", borderRadius: 999, background: "rgba(24,38,18,0.62)", border: `2px solid ${NUTRIR.ocre}66`, opacity: 0.92, pointerEvents: "none" }}>
    <LogoNutrir tam={50} sombra={false} />
    <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 27, color: NUTRIR.marfil, textShadow: "0 2px 6px rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>
      Nutrir <span style={{ color: NUTRIR.ocreClaro }}>· {USUARIO_NUTRIR}</span>
    </span>
  </div>
);

// ---------- fondo de pausa científica: verde noche con partículas doradas ----------
export const FondoCienciaNutrir: React.FC<{ centro?: [number, number]; particulas?: number; semilla?: string; opacidad?: number }> = ({ centro = [540, 820], particulas = 46, semilla = "nutrir", opacidad = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: opacidad }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${centro[0]}px ${centro[1]}px, #2A3F1E 0%, ${NUTRIR.noche} 58%, #0E170A 100%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: particulas }, (_, i) => {
          const x0 = random(`${semilla}x${i}`) * 1080;
          const v = 0.25 + random(`${semilla}v${i}`) * 0.6;
          const y = ((random(`${semilla}y${i}`) * 2100 - f * v) % 2100 + 2100) % 2100 - 90;
          const x = x0 + Math.sin(f / (40 + random(`${semilla}f${i}`) * 40) + i) * 18;
          const r = 1.6 + random(`${semilla}r${i}`) * 4.2;
          const o = (0.25 + 0.55 * random(`${semilla}o${i}`)) * (0.6 + 0.4 * Math.sin(f / 9 + i * 1.7));
          return <circle key={i} cx={x} cy={y} r={r} fill={NUTRIR.ocreClaro} opacity={o} style={{ filter: r > 4 ? "blur(1.5px)" : undefined }} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- placa final (4–6 s): logo circular + llamado a seguir / escribir ----------
// `titulo` admite *palabra* destacada en ocre. `lineas` = renglones chicos debajo del usuario.
export const CierreNutrir: React.FC<{ titulo?: string; lineas?: string[]; desde?: number }> = ({ titulo = "Seguinos en *Nutrir Salta*", lineas = ["Visitanos o escribinos por mensaje"], desde = 0 }) => {
  const f = useCurrentFrame() - desde;
  const { fps } = useVideoConfig();
  const e = spring({ frame: f, fps, config: { damping: 12, stiffness: 110, mass: 0.9 } });
  const e2 = spring({ frame: f - 10, fps, config: { damping: 14, stiffness: 120 } });
  const e3 = spring({ frame: f - 18, fps, config: { damping: 14, stiffness: 120 } });
  const giro = interpolate(f, [0, 30, 200], [-40, 0, 8], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const partes = titulo.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #FFFDF6 0%, ${NUTRIR.marfil} 52%, ${NUTRIR.marfilOscuro} 100%)` }}>
      {/* hojas de esquina */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.9 * e }}>
        {[[-20, 330, 30, NUTRIR.oliva], [60, 250, 70, NUTRIR.bosque], [1100, 1560, 210, NUTRIR.oliva], [1010, 1650, 250, NUTRIR.bosque]].map(([x, y, r, c], i) => (
          <path key={i} transform={`translate(${x} ${y}) rotate(${(r as number) + Math.sin((f + i * 20) / 30) * 3})`} d="M 0 0 C 60 -70 170 -70 230 0 C 170 60 60 60 0 0 Z" fill={c as string} opacity={0.5} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 540, top: 640, translate: "-50% -50%", scale: String(0.4 + 0.6 * e), opacity: Math.min(1, e * 1.6) }}>
        <LogoNutrir tam={520} giro={giro} brillo={0.8} />
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 960, textAlign: "center", fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 76, lineHeight: 1.08, color: NUTRIR.bosque, opacity: Math.min(1, e2 * 1.5), translate: `0px ${(1 - e2) * 40}px` }}>
        {partes.map((p, i) => (p.startsWith("*") ? <span key={i} style={{ color: NUTRIR.ocreOscuro }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}
      </div>
      <div style={{ position: "absolute", left: 540, top: 1180, translate: "-50% 0", display: "flex", alignItems: "center", gap: 20, padding: "18px 40px 18px 22px", borderRadius: 999, background: NUTRIR.bosque, boxShadow: "0 14px 30px rgba(31,49,22,0.35)", scale: String(0.6 + 0.4 * e3), opacity: Math.min(1, e3 * 1.5), whiteSpace: "nowrap" }}>
        <IconoInstagram tam={74} />
        <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 60, color: NUTRIR.marfil }}>{USUARIO_NUTRIR}</span>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1318, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 38, color: NUTRIR.tinta, opacity: Math.min(1, e3 * 1.3) }}>
        {lineas.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Ícono genérico de Instagram (cámara redondeada), en los colores de la marca.
export const IconoInstagram: React.FC<{ tam: number; color?: string; fondo?: string }> = ({ tam, color = NUTRIR.bosque, fondo = NUTRIR.ocreClaro }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100">
    <rect x={4} y={4} width={92} height={92} rx={26} fill={fondo} />
    <rect x={20} y={20} width={60} height={60} rx={18} fill="none" stroke={color} strokeWidth={8} />
    <circle cx={50} cy={50} r={14} fill="none" stroke={color} strokeWidth={8} />
    <circle cx={69} cy={31} r={5} fill={color} />
  </svg>
);

// ---------- carteles en la paleta de la marca ----------
// `texto` admite *palabra* destacada. `ancho` = ancho máximo (envuelve en renglones). Entra con resorte (pop) y sale en `hasta`.
export type TonoNutrir = "claro" | "oscuro" | "ocre" | "oliva" | "alerta";
const TONOS: Record<TonoNutrir, { fondo: string; borde: string; texto: string; acento: string }> = {
  claro: { fondo: NUTRIR.marfil, borde: NUTRIR.bosque, texto: NUTRIR.bosque, acento: NUTRIR.ocreOscuro },
  oscuro: { fondo: NUTRIR.bosque, borde: NUTRIR.ocre, texto: NUTRIR.marfil, acento: NUTRIR.ocreClaro },
  ocre: { fondo: NUTRIR.ocre, borde: NUTRIR.ocreClaro, texto: NUTRIR.bosqueOscuro, acento: NUTRIR.marfil },
  oliva: { fondo: NUTRIR.oliva, borde: NUTRIR.olivaClaro, texto: NUTRIR.marfil, acento: NUTRIR.ocreClaro },
  alerta: { fondo: NUTRIR.marfil, borde: NUTRIR.alerta, texto: NUTRIR.alerta, acento: NUTRIR.bosque },
};
export const conDestacadas = (texto: string, acento: string) =>
  texto.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) => (p.startsWith("*") ? <span key={i} style={{ color: acento }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>));

export const EtiquetaNutrir: React.FC<{ texto: string; x: number; y: number; desde: number; hasta?: number; tono?: TonoNutrir; tam?: number; ancho?: number; icono?: React.ReactNode }> = ({ texto, x, y, desde, hasta, tono = "claro", tam = 46, ancho, icono }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < desde) return null;
  const e = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const sale = hasta === undefined ? 1 : interpolate(f, [hasta, hasta + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t = TONOS[tono];
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String((0.4 + 0.6 * e) * (0.85 + 0.15 * sale)), opacity: Math.min(1, e * 1.8) * sale, pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: tam * 0.3, maxWidth: ancho, width: ancho ? "max-content" : undefined, padding: `${tam * 0.2}px ${tam * 0.55}px`, borderRadius: tam * 0.6, background: t.fondo, border: `${Math.max(3, tam * 0.09)}px solid ${t.borde}`, color: t.texto, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tam, lineHeight: 1.12, textAlign: "center", whiteSpace: ancho ? "normal" : "nowrap", boxShadow: "0 10px 26px rgba(20,30,12,0.3)" }}>
        {icono}
        <span>{conDestacadas(texto, t.acento)}</span>
      </div>
    </div>
  );
};

// Sello de goma que cae (rojo terroso sobre marfil). `lineas` = renglones.
export const SelloNutrir: React.FC<{ lineas: string[]; x: number; y: number; desde: number; hasta?: number; tam?: number; rot?: number; color?: string }> = ({ lineas, x, y, desde, hasta, tam = 64, rot = -8, color = NUTRIR.alerta }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const cae = interpolate(f, [desde, desde + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k = 1 - Math.pow(1 - cae, 3);
  const rebote = Math.exp(-Math.max(0, f - desde - 6) / 4) * Math.sin(Math.max(0, f - desde - 6) / 1.6) * 0.06;
  const sale = hasta === undefined ? 1 : interpolate(f, [hasta, hasta + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", pointerEvents: "none" }}>
      <div style={{ scale: String(2.6 - 1.6 * k + rebote), rotate: `${rot + (1 - k) * 10}deg`, opacity: Math.min(1, k * 1.6) * sale, padding: `${tam * 0.16}px ${tam * 0.4}px`, borderRadius: tam * 0.2, border: `${tam * 0.1}px solid ${color}`, outline: `${tam * 0.035}px solid ${color}`, outlineOffset: tam * 0.06, background: "rgba(250,245,232,0.94)", color, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tam, letterSpacing: tam * 0.03, lineHeight: 1.1, textAlign: "center", whiteSpace: "nowrap", boxShadow: `0 ${tam * 0.14}px ${tam * 0.45}px rgba(20,30,12,0.4)` }}>
        {lineas.map((l, i) => <div key={i} style={i > 0 ? { fontSize: tam * 0.62, marginTop: tam * 0.06 } : undefined}>{l}</div>)}
      </div>
    </div>
  );
};
