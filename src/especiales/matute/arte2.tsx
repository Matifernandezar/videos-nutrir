// Arte del episodio 2 de Matute: living con sillón y perchero, cocina con las llaves, tablet y el video de receta.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { M, Poster, TazaLogo } from "./arte";
import { Alfombra, HazDeLuz, LamparaDePie, Pared, Piso, Planta, Polvo, PrimerPlano, Resplandor, SombraPiso, VentanaKit, luzDelDia } from "../kit";

// ---------- living (encuadre fijo de la serie para el sillón) ----------
// Pared igual a la del escritorio del episodio 1; ventana arriba del sillón, póster con el logo, perchero a la derecha.
export const LivingFondo: React.FC<{ dia?: number; atardecer?: number; lampara?: number; perchero?: false | { abrigo?: boolean; sombrero?: boolean } }> = ({ dia = 0, atardecer = 0, lampara = 1, perchero = {} }) => {
  const luz = luzDelDia(dia);
  return (
    <>
      <Pared y={1380} colores={luz.pared} zocalo={dia > 0.5 ? "#566C92" : "#2B4066"} />
      <Resplandor x={36} y={800} radio={560} fuerza={0.34 * (1 - 0.75 * dia) * lampara} />
      <VentanaKit x={340} y={190} ancho={220} alto={280} dia={dia} />
      <Poster x={50} y={380} />
      <Piso y={1380} tipo="madera" colores={dia > 0.5 ? ["#6A4A52", "#3A2A36"] : ["#4A3140", "#2A1E2C"]} />
      <Alfombra x={440} y={1456} ancho={960} alto={170} />
      <LamparaDePie x={34} y={1392} alto={650} encendida={(1 - dia) * lampara + (dia > 0.5 ? 0 : 0)} />
      <SombraPiso x={950} y={1392} ancho={280} />
      {perchero ? <Perchero x={950} {...perchero} /> : null}
      {/* luz que entra por la ventana y polvo flotando en ella */}
      <HazDeLuz desde={[[352, 470], [548, 470]]} hasta={[[400, 1560], [960, 1560]]} color={dia > 0.5 ? "255,232,180" : "190,215,255"} fuerza={dia > 0.5 ? 0.2 : 0.13} />
      <Polvo zona={[300, 480, 640, 900]} cantidad={22} opacidad={0.35} semilla="living" />
      <AbsoluteFill style={{ background: luz.velo, pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "rgba(255,150,90,0.14)", opacity: atardecer, pointerEvents: "none" }} />
    </>
  );
};

// Primer plano del living (va DESPUÉS de los personajes): una planta fuera de foco en la esquina. Da profundidad.
export const LivingFrente: React.FC = () => (
  <PrimerPlano desenfoque={6} oscurecer={0.5}>
    <Planta x={70} y={2010} escala={1.9} semilla={4} />
  </PrimerPlano>
);

// Perchero de pie con un abrigo y un sombrero colgados (en la parte 3 le va a parecer una persona; acá queda quieto).
export const Perchero: React.FC<{ x: number; abrigo?: boolean; sombrero?: boolean }> = ({ x, abrigo = true, sombrero = true }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <g transform={`translate(${x} 0)`}>
      <ellipse cx={0} cy={1388} rx={90} ry={16} fill="rgba(0,0,0,0.35)" />
      <path d="M -80 1388 L 0 1330 L 80 1388" stroke="#5A3E30" strokeWidth={14} fill="none" strokeLinecap="round" />
      <rect x={-9} y={830} width={18} height={510} rx={8} fill="#6B4A38" />
      <circle cx={0} cy={826} r={14} fill="#6B4A38" />
      <path d="M -10 880 L -54 852 M 10 880 L 54 852" stroke="#6B4A38" strokeWidth={10} strokeLinecap="round" />
      {sombrero ? (
        <>
          <ellipse cx={0} cy={848} rx={70} ry={14} fill="#22283A" />
          <path d="M -42 848 Q -40 790 0 788 Q 40 790 42 848 Z" fill="#2A3148" />
          <rect x={-42} y={830} width={84} height={10} fill="#4A5578" />
        </>
      ) : null}
      {abrigo ? (
        <>
      {/* abrigo largo colgado */}
      <path d="M -58 880 Q -96 900 -100 980 L -110 1210 Q -60 1226 0 1222 Q 60 1226 110 1210 L 100 980 Q 96 900 58 880 Q 30 900 0 902 Q -30 900 -58 880 Z" fill="#5C4A3A" />
      <path d="M 40 892 Q 96 900 100 980 L 110 1210 Q 80 1220 50 1223 Z" fill="rgba(0,0,0,0.22)" />
      <path d="M -92 990 L -100 1200" stroke="rgba(255,255,255,0.1)" strokeWidth={10} strokeLinecap="round" />
      <path d="M 0 902 L 0 1222" stroke="#45362A" strokeWidth={5} />
      <path d="M -30 892 L 0 960 L 30 892" stroke="#45362A" strokeWidth={6} fill="none" />
      <circle cx={-12} cy={1010} r={6} fill="#3A2C22" />
      <circle cx={-12} cy={1070} r={6} fill="#3A2C22" />
      {/* bufanda */}
      <path d="M -40 884 Q 0 920 40 884 L 34 1000 L 18 1000 L 20 920 Q 0 930 -20 920 Z" fill="#B65C4A" />
        </>
      ) : null}
    </g>
  </svg>
);

// Sillón: respaldo (detrás de Matute) y frente/apoyabrazos (delante).
const SILLON = { x0: 110, x1: 770 };
export const SillonAtras: React.FC = () => (
  <>
    <SombraPiso x={(SILLON.x0 + SILLON.x1) / 2} y={1388} ancho={SILLON.x1 - SILLON.x0 + 140} alto={70} fuerza={0.5} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="sillon-resp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3A7386" />
          <stop offset="100%" stopColor="#285260" />
        </linearGradient>
        <linearGradient id="sillon-alm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#428296" />
          <stop offset="100%" stopColor="#2F6373" />
        </linearGradient>
      </defs>
      <rect x={SILLON.x0} y={960} width={SILLON.x1 - SILLON.x0} height={300} rx={46} fill="url(#sillon-resp)" />
      <rect x={SILLON.x0 + 8} y={964} width={SILLON.x1 - SILLON.x0 - 16} height={10} rx={5} fill="rgba(255,255,255,0.14)" />
      <rect x={SILLON.x0 + 30} y={990} width={(SILLON.x1 - SILLON.x0) / 2 - 40} height={220} rx={34} fill="url(#sillon-alm)" />
      <rect x={(SILLON.x0 + SILLON.x1) / 2 + 10} y={990} width={(SILLON.x1 - SILLON.x0) / 2 - 40} height={220} rx={34} fill="url(#sillon-alm)" />
      <circle cx={SILLON.x0 + 30 + ((SILLON.x1 - SILLON.x0) / 2 - 40) / 2} cy={1090} r={7} fill="#245260" />
      <circle cx={(SILLON.x0 + SILLON.x1) / 2 + 10 + ((SILLON.x1 - SILLON.x0) / 2 - 40) / 2} cy={1090} r={7} fill="#245260" />
    </svg>
  </>
);
export const SillonFrente: React.FC<{ taza?: boolean }> = ({ taza = true }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="sillon-asiento" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4A8EA2" />
          <stop offset="100%" stopColor="#2F6373" />
        </linearGradient>
        <linearGradient id="sillon-brazo" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2F6170" />
          <stop offset="100%" stopColor="#214652" />
        </linearGradient>
      </defs>
      <rect x={SILLON.x0 + 30} y={1236} width={SILLON.x1 - SILLON.x0 - 60} height={110} rx={26} fill="url(#sillon-asiento)" />
      <rect x={SILLON.x0 + 50} y={1242} width={SILLON.x1 - SILLON.x0 - 100} height={8} rx={4} fill="rgba(255,255,255,0.16)" />
      <rect x={SILLON.x0 + 30} y={1322} width={SILLON.x1 - SILLON.x0 - 60} height={24} rx={12} fill="rgba(0,0,0,0.18)" />
      <rect x={SILLON.x0 - 30} y={1080} width={120} height={270} rx={40} fill="url(#sillon-brazo)" />
      <rect x={SILLON.x0 - 14} y={1088} width={88} height={12} rx={6} fill="rgba(255,255,255,0.14)" />
      <rect x={SILLON.x1 - 90} y={1080} width={120} height={270} rx={40} fill="url(#sillon-brazo)" />
      <rect x={SILLON.x1 - 74} y={1088} width={88} height={12} rx={6} fill="rgba(255,255,255,0.14)" />
      <rect x={SILLON.x0 + 10} y={1346} width={22} height={40} rx={4} fill="#1B2A33" />
      <rect x={SILLON.x1 - 32} y={1346} width={22} height={40} rx={4} fill="#1B2A33" />
    </svg>
    {taza ? (
      <div style={{ position: "absolute", left: SILLON.x0 - 22, top: 1000 }}>
        <TazaLogo tam={110} vapor={0} nivel={0.3} />
      </div>
    ) : null}
  </>
);

// Piernas de Matute sentado, de frente: muslos en escorzo sobre el asiento, rodillas al borde,
// pantorrillas colgando por delante del sillón y zapatillas apoyadas en el piso. Va después de <SillonFrente />.
// `sube` (0..1) = se está parando: las rodillas suben un poco y se estiran.
export const PiernasSentado: React.FC<{ x?: number; sube?: number }> = ({ x = 440, sube = 0 }) => {
  const rodY = 1262 - 26 * sube;
  const pisoY = 1404;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <linearGradient id="ps-muslo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22314F" />
          <stop offset="100%" stopColor="#33487A" />
        </linearGradient>
        <linearGradient id="ps-pant" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2C3E66" />
          <stop offset="100%" stopColor="#22314F" />
        </linearGradient>
      </defs>
      <ellipse cx={x} cy={pisoY + 22} rx={170} ry={16} fill="rgba(0,0,0,0.35)" />
      {[-1, 1].map((l) => {
        const cx = x + 66 * l;
        const rx = x + 78 * l; // la rodilla abre apenas hacia afuera
        return (
          <g key={l}>
            {/* sombra del muslo sobre el almohadón */}
            <ellipse cx={rx} cy={rodY + 2} rx={58} ry={20} fill="rgba(0,0,0,0.22)" />
            {/* muslo en escorzo (viene hacia cámara) */}
            <path d={`M ${cx - 44} ${rodY - 86 + 20 * sube} L ${cx + 44} ${rodY - 86 + 20 * sube} L ${rx + 46} ${rodY - 8} L ${rx - 46} ${rodY - 8} Z`} fill="url(#ps-muslo)" />
            {/* pantorrilla */}
            <rect x={rx - 40} y={rodY - 10} width={80} height={pisoY - rodY - 4} rx={30} fill="url(#ps-pant)" />
            {/* rodilla */}
            <ellipse cx={rx} cy={rodY - 6} rx={46} ry={32} fill="#33487A" />
            <ellipse cx={rx - 10 * l} cy={rodY - 16} rx={22} ry={10} fill="rgba(255,255,255,0.10)" />
            {/* botamanga y zapatilla de frente */}
            <rect x={rx - 42} y={pisoY - 34} width={84} height={18} rx={9} fill="#1B2740" />
            <path d={`M ${rx - 48} ${pisoY + 14} Q ${rx - 48} ${pisoY - 24} ${rx} ${pisoY - 26} Q ${rx + 48} ${pisoY - 24} ${rx + 48} ${pisoY + 14} Z`} fill="#F4F7FB" />
            <path d={`M ${rx - 20} ${pisoY - 8} L ${rx + 20} ${pisoY - 8} M ${rx - 16} ${pisoY + 1} L ${rx + 16} ${pisoY + 1}`} stroke="#AFC0D8" strokeWidth={4} strokeLinecap="round" />
            <rect x={rx - 54} y={pisoY + 8} width={108} height={18} rx={9} fill="#C9D3E2" />
          </g>
        );
      })}
    </svg>
  );
};

// Tablet vista desde atrás (Matute mira la pantalla, nosotros vemos el dorso).
export const TabletDorso: React.FC<{ x: number; y: number; ancho?: number; rot?: number; brillo?: number }> = ({ x, y, ancho = 300, rot = 0, brillo = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: ancho, height: ancho * 0.68, translate: "-50% -50%", rotate: `${rot}deg`, borderRadius: 22, background: "linear-gradient(170deg, #B9C4D6 0%, #8F9BB3 100%)", boxShadow: `0 -6px 30px rgba(120,200,255,${(0.35 * brillo).toFixed(2)})` }}>
    <div style={{ position: "absolute", left: 22, top: 18, width: 16, height: 16, borderRadius: 8, background: "#3A4766" }} />
  </div>
);

// Recuadro "EN SU PANTALLA" con línea punteada hasta la tablet.
export const Pantalla: React.FC<{ hasta: [number, number]; children: React.ReactNode; x?: number; y?: number; ancho?: number; alto?: number; opacidad?: number }> = ({ hasta, children, x = 600, y = 560, ancho = 430, alto = 250, opacidad = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: opacidad, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: x + 10, top: y - 38, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: M.celeste }}>EN SU PANTALLA</div>
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto, borderRadius: 18, background: "#0E1626", border: `8px solid ${M.celeste}`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)", overflow: "hidden" }}>{children}</div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M ${x + 50} ${y + alto + 4} L ${hasta[0]} ${hasta[1]}`} stroke={M.celeste} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
    </svg>
  </div>
);

// ---------- el video que mira: una receta de torta (original, genérica) ----------
// `momento` 0..1 recorre el video: mezclar → horno → decorar → ¡lista!
export const PASOS = [
  { desde: 0, hasta: 0.34, titulo: "1 · Mezclá" },
  { desde: 0.34, hasta: 0.58, titulo: "2 · Al horno" },
  { desde: 0.58, hasta: 0.8, titulo: "3 · Decorá" },
  { desde: 0.8, hasta: 1.01, titulo: "4 · ¡Lista!" },
];
const DURACION_VIDEO_SEG = 180;
export const tiempoVideo = (m: number) => {
  const s = Math.round(m * DURACION_VIDEO_SEG);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export const IlustracionPaso: React.FC<{ paso: number; f: number; tam?: number }> = ({ paso, f, tam = 1 }) => (
  <svg width={260 * tam} height={150 * tam} viewBox="-130 -80 260 150" style={{ display: "block", overflow: "visible" }}>
    {paso === 0 ? (
      <g>
        <path d="M -80 -10 Q -80 60 0 60 Q 80 60 80 -10 Z" fill="#E6EDF7" />
        <ellipse cx={0} cy={-10} rx={80} ry={16} fill="#F2D3A0" />
        <g transform={`rotate(${Math.sin(f / 3) * 25} 0 -10)`}>
          <path d="M 0 -10 L 30 -80" stroke="#AFC0D8" strokeWidth={6} />
          <ellipse cx={0} cy={-14} rx={14} ry={22} stroke="#AFC0D8" strokeWidth={4} fill="none" />
        </g>
      </g>
    ) : paso === 1 ? (
      <g>
        <rect x={-90} y={-70} width={180} height={130} rx={14} fill="#3A4766" />
        <rect x={-70} y={-48} width={140} height={86} rx={10} fill={`rgba(255,${150 + 40 * Math.sin(f / 5)},60,0.85)`} />
        <rect x={-40} y={0} width={80} height={30} rx={6} fill="#F2D3A0" />
        <text x={0} y={-56} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={16} fill="#F4F7FB">180°</text>
      </g>
    ) : paso === 2 ? (
      <g>
        <rect x={-70} y={0} width={140} height={50} rx={8} fill="#C98F6B" />
        <path d={`M -70 0 ${Array.from({ length: 8 }, (_, i) => `Q ${-62 + i * 18} ${-14} ${-52 + i * 18} 0`).join(" ")} L 70 0 Z`} fill="#FFE3D6" />
        <g transform={`translate(${-40 + ((f * 3) % 80)} -40)`}>
          <path d="M 0 0 L 30 -40 L 50 -26 Z" fill="#FF7A9A" />
        </g>
      </g>
    ) : (
      <g>
        <rect x={-70} y={-10} width={140} height={60} rx={8} fill="#C98F6B" />
        <rect x={-70} y={-20} width={140} height={20} rx={8} fill="#FFE3D6" />
        <rect x={-4} y={-56} width={8} height={36} fill="#9B8AFB" />
        <path d={`M 0 -74 Q ${6 + Math.sin(f / 3) * 3} -64 0 -58 Q -6 -64 0 -74 Z`} fill="#FFC53D" />
        {[-50, -25, 25, 50].map((cx) => (
          <circle key={cx} cx={cx} cy={-22} r={6} fill="#FF5E5B" />
        ))}
      </g>
    )}
  </svg>
);

export const VideoReceta: React.FC<{ momento: number; tap?: number }> = ({ momento, tap = 0 }) => {
  const f = useCurrentFrame();
  const paso = PASOS.findIndex((p) => momento >= p.desde && momento < p.hasta);
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: FUENTE_TEXTO, color: M.tinta }}>
      <div style={{ position: "absolute", left: 18, top: 12, fontSize: 26, fontWeight: 900 }}>{PASOS[Math.max(0, paso)].titulo}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 46, display: "flex", justifyContent: "center" }}>
        <IlustracionPaso paso={Math.max(0, paso)} f={f} tam={0.8} />
      </div>
      {/* barra de reproducción */}
      <div style={{ position: "absolute", left: 18, right: 90, bottom: 18, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.18)" }}>
        <div style={{ width: `${momento * 100}%`, height: "100%", borderRadius: 5, background: M.coral }} />
        <div style={{ position: "absolute", left: `${momento * 100}%`, top: -6, width: 22, height: 22, borderRadius: 11, translate: "-50% 0", background: M.coral }} />
      </div>
      <div style={{ position: "absolute", right: 14, bottom: 8, fontSize: 22, fontWeight: 800, opacity: 0.85 }}>{tiempoVideo(momento)}</div>
      {/* toque en la pantalla */}
      {tap > 0 ? <div style={{ position: "absolute", left: "50%", top: "45%", width: 40 + 120 * tap, height: 40 + 120 * tap, translate: "-50% -50%", borderRadius: "50%", border: `6px solid rgba(244,247,251,${(1 - tap).toFixed(2)})` }} /> : null}
    </div>
  );
};

// ---------- cocina: alacena, heladera, mesada con la cafetera y las llaves ----------
export const Cocina: React.FC<{ dia?: number }> = ({ dia = 1 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #223B5C 0%, #16283F 100%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="coc-heladera" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E3E8F0" />
          <stop offset="70%" stopColor="#C6CFDC" />
          <stop offset="100%" stopColor="#A9B4C6" />
        </linearGradient>
        <linearGradient id="coc-mueble" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3C5278" />
          <stop offset="100%" stopColor="#2A3F5E" />
        </linearGradient>
        <linearGradient id="coc-bajo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6A4430" />
          <stop offset="100%" stopColor="#4A2E20" />
        </linearGradient>
      </defs>
      {/* azulejos con junta y brillo */}
      <rect x={0} y={760} width={1080} height={420} fill="#1C3352" />
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={i * 90} y1={760} x2={i * 90} y2={1180} stroke="#2A4A76" strokeWidth={4} />)}
      {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1={0} y1={760 + i * 90} x2={1080} y2={760 + i * 90} stroke="#2A4A76" strokeWidth={4} />)}
      {Array.from({ length: 12 }, (_, i) => <rect key={`b${i}`} x={i * 90 + 10} y={770 + ((i * 3) % 4) * 90} width={26} height={8} rx={4} fill="rgba(255,255,255,0.07)" />)}
      {/* alacena con sombra debajo */}
      <rect x={340} y={300} width={700} height={300} rx={14} fill="url(#coc-mueble)" />
      <rect x={360} y={320} width={320} height={260} rx={10} fill="#3A5176" />
      <rect x={700} y={320} width={320} height={260} rx={10} fill="#3A5176" />
      <rect x={372} y={332} width={296} height={236} rx={6} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={4} />
      <rect x={712} y={332} width={296} height={236} rx={6} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={4} />
      <rect x={650} y={430} width={14} height={50} rx={7} fill="#C9D3E2" />
      <rect x={716} y={430} width={14} height={50} rx={7} fill="#C9D3E2" />
      <rect x={340} y={600} width={700} height={40} fill="rgba(0,0,0,0.25)" />
      {/* heladera */}
      <rect x={30} y={560} width={280} height={830} rx={22} fill="url(#coc-heladera)" />
      <rect x={30} y={860} width={280} height={8} fill="#8F9BB3" />
      <rect x={44} y={574} width={14} height={800} rx={7} fill="rgba(255,255,255,0.35)" />
      <rect x={260} y={640} width={14} height={160} rx={7} fill="#7E8AA2" />
      <rect x={260} y={920} width={14} height={200} rx={7} fill="#7E8AA2" />
      {/* imán y nota */}
      <rect x={110} y={650} width={84} height={76} rx={4} fill="#FFE06E" transform="rotate(-4 152 688)" />
      <path d="M 124 676 L 180 672 M 124 694 L 170 691" stroke="rgba(40,30,10,0.45)" strokeWidth={5} strokeLinecap="round" />
      <circle cx={152} cy={652} r={9} fill="#FF5E5B" />
      {/* mesada (con canto iluminado) y bajo mesada */}
      <rect x={320} y={1180} width={760} height={40} fill="#8A5A3C" />
      <rect x={320} y={1180} width={760} height={6} fill="rgba(255,255,255,0.25)" />
      <rect x={320} y={1220} width={760} height={170} fill="url(#coc-bajo)" />
      <rect x={320} y={1220} width={760} height={14} fill="rgba(0,0,0,0.3)" />
      <rect x={360} y={1250} width={330} height={120} rx={10} fill="#7A4E36" />
      <rect x={710} y={1250} width={330} height={120} rx={10} fill="#7A4E36" />
      <rect x={500} y={1262} width={50} height={10} rx={5} fill="#C9D3E2" />
      <rect x={850} y={1262} width={50} height={10} rx={5} fill="#C9D3E2" />
      {/* cafetera del episodio 1 */}
      <ellipse cx={466} cy={1182} rx={90} ry={8} fill="rgba(0,0,0,0.3)" />
      <rect x={390} y={1010} width={150} height={44} rx={12} fill="#2A3550" />
      <rect x={398} y={1050} width={26} height={130} fill="#2A3550" />
      <rect x={394} y={1014} width={142} height={6} rx={3} fill="rgba(255,255,255,0.18)" />
      <circle cx={520} cy={1032} r={7} fill="#B6F23E" />
    </svg>
    {/* luz cálida bajo la alacena */}
    <Resplandor x={690} y={640} radio={520} fuerza={0.2} color="255,214,150" />
    <Piso y={1390} tipo="baldosa" colores={["#2A3649", "#18202E"]} />
    <SombraPiso x={170} y={1396} ancho={340} alto={50} />
    <Planta x={1020} y={1184} escala={0.5} semilla={8} />
    <AbsoluteFill style={{ background: "rgba(255,226,170,0.12)", opacity: dia, pointerEvents: "none" }} />
  </>
);

// Llaves sobre la mesada (llavero con el logo del canal).
export const LLAVES: [number, number] = [880, 1168];
export const Llaves: React.FC<{ resaltar?: number }> = ({ resaltar = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: LLAVES[0], top: LLAVES[1], translate: "-50% -50%" }}>
      {resaltar > 0 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 170, height: 170, translate: "-50% -50%", borderRadius: "50%", border: `6px solid ${M.ambar}`, opacity: resaltar * (0.6 + 0.4 * Math.sin(f / 4)) }} /> : null}
      <svg width={130} height={60} viewBox="-65 -30 130 60" style={{ display: "block", overflow: "visible" }}>
        <ellipse cx={0} cy={22} rx={62} ry={8} fill="rgba(0,0,0,0.35)" />
        <circle cx={-30} cy={0} r={16} stroke="#C9D3E2" strokeWidth={5} fill="none" />
        <path d="M -16 -4 L 40 -10 L 40 -2 L 48 -2 L 48 6 L 40 6 L 40 10 L -14 6 Z" fill="#E8C35A" />
        <path d="M -20 10 L 20 22 L 22 16 L 30 18 L 28 26 L -22 16 Z" fill="#C9D3E2" />
        <rect x={-60} y={-14} width={24} height={30} rx={6} fill="#2FBF9B" />
      </svg>
    </div>
  );
};
