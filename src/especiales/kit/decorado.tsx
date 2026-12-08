// Kit de decorado: piezas de escenografía con volumen, sombra y luz, para armar ambientes rápido.
// Todas las piezas se ubican en coordenadas de pantalla (1080×1920) salvo que se indique.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ruido } from "./animacion";

// Pared con degradado, textura sutil y zócalo. `y` es la línea donde empieza el piso.
export const Pared: React.FC<{ y: number; colores?: [string, string]; zocalo?: string; textura?: boolean }> = ({ y, colores = ["#1E3152", "#13233D"], zocalo = "#2B4066", textura = true }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: y, background: `linear-gradient(180deg, ${colores[0]} 0%, ${colores[1]} 100%)` }} />
    {textura ? (
      <svg width={1080} height={y} style={{ position: "absolute", left: 0, top: 0, opacity: 0.05 }}>
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={i * 135 + 40} y1={0} x2={i * 135 + 40} y2={y} stroke="#FFFFFF" strokeWidth={2} />
        ))}
      </svg>
    ) : null}
    {/* zócalo con brillo arriba y sombra abajo */}
    <div style={{ position: "absolute", left: 0, right: 0, top: y - 34, height: 34, background: zocalo }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: y - 34, height: 4, background: "rgba(255,255,255,0.14)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 26, background: "linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0))" }} />
  </>
);

// Piso en perspectiva. tipo "madera": tablas que fugan al centro; "baldosa": damero suave.
export const Piso: React.FC<{ y: number; tipo?: "madera" | "baldosa"; colores?: [string, string]; fuga?: number }> = ({ y, tipo = "madera", colores, fuga = 540 }) => {
  const [c1, c2] = colores ?? (tipo === "madera" ? ["#4A3140", "#2A1E2C"] : ["#33415A", "#1E2838"]);
  const alto = 1920 - y;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: y, bottom: 0, background: `linear-gradient(180deg, ${c1} 0%, ${c2} 100%)` }} />
      <svg width={1080} height={alto} style={{ position: "absolute", left: 0, top: y }}>
        {/* líneas que fugan */}
        {Array.from({ length: 11 }, (_, i) => {
          const xb = -600 + i * 228;
          return <line key={i} x1={fuga + (xb - fuga) * 0.32} y1={0} x2={xb} y2={alto} stroke="rgba(0,0,0,0.28)" strokeWidth={3} />;
        })}
        {tipo === "madera"
          ? // tablas: juntas cortas y alternadas entre líneas de fuga (no forman una grilla)
            Array.from({ length: 10 }, (_, i) =>
              [0.08, 0.2, 0.36, 0.58, 0.84].map((u, j) => {
                if ((i + j) % 2) return null;
                const y = alto * (u + (i % 3) * 0.03);
                const xa = fuga + (-600 + i * 228 - fuga) * (0.32 + 0.68 * (y / alto));
                const xb = fuga + (-600 + (i + 1) * 228 - fuga) * (0.32 + 0.68 * (y / alto));
                return <line key={`j${i}-${j}`} x1={xa} y1={y} x2={xb} y2={y} stroke="rgba(0,0,0,0.22)" strokeWidth={2.5} />;
              }),
            )
          : [0.07, 0.17, 0.3, 0.47, 0.7].map((u, i) => <line key={`h${i}`} x1={0} y1={alto * u} x2={1080} y2={alto * u} stroke="rgba(0,0,0,0.2)" strokeWidth={3} />)}
        {/* brillo suave del piso cerca de la pared */}
        <rect x={0} y={0} width={1080} height={alto * 0.35} fill="url(#piso-brillo)" />
        <defs>
          <linearGradient id="piso-brillo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
      </svg>
    </>
  );
};

// Alfombra ovalada (apoya a los personajes en el piso y llena el tercio inferior).
export const Alfombra: React.FC<{ x: number; y: number; ancho: number; alto?: number; color?: string; borde?: string }> = ({ x, y, ancho, alto, color = "#7A3E52", borde = "#B6677A" }) => {
  const h = alto ?? ancho * 0.26;
  return (
    <svg width={ancho + 40} height={h + 40} viewBox={`${-ancho / 2 - 20} ${-h / 2 - 20} ${ancho + 40} ${h + 40}`} style={{ position: "absolute", left: x - ancho / 2 - 20, top: y - h / 2 - 20, overflow: "visible" }}>
      <ellipse cx={0} cy={8} rx={ancho / 2 + 6} ry={h / 2 + 4} fill="rgba(0,0,0,0.3)" />
      <ellipse cx={0} cy={0} rx={ancho / 2} ry={h / 2} fill={borde} />
      <ellipse cx={0} cy={0} rx={ancho / 2 - 16} ry={h / 2 - 9} fill={color} />
      <ellipse cx={0} cy={0} rx={ancho / 2 - 60} ry={h / 2 - 30} fill="none" stroke={borde} strokeWidth={5} opacity={0.6} strokeDasharray="18 14" />
    </svg>
  );
};

// Planta en maceta: las hojas se mecen apenas. (x, y) = base de la maceta.
export const Planta: React.FC<{ x: number; y: number; escala?: number; semilla?: number; tono?: [string, string] }> = ({ x, y, escala = 1, semilla = 1, tono = ["#2F8F6B", "#1F6B50"] }) => {
  const f = useCurrentFrame();
  const hojas: [number, number, number][] = [
    [-70, 150, 0],
    [-36, 210, 1],
    [0, 240, 0],
    [38, 205, 1],
    [72, 150, 0],
    [-20, 160, 1],
    [22, 165, 0],
  ];
  return (
    <svg width={320} height={420} viewBox="-160 -340 320 420" style={{ position: "absolute", left: x - 160 * escala, top: y - 340 * escala, width: 320 * escala, height: 420 * escala, overflow: "visible" }}>
      <ellipse cx={0} cy={66} rx={92} ry={14} fill="rgba(0,0,0,0.4)" />
      {hojas.map(([ang, largo, t], i) => {
        const a = ang + ruido(f, semilla * 10 + i, 0.6) * 3.5;
        return (
          <g key={i} transform={`rotate(${a})`}>
            <path d={`M 0 0 Q ${-26} ${-largo * 0.5} 0 ${-largo} Q ${26} ${-largo * 0.5} 0 0 Z`} fill={tono[t]} />
            <path d={`M 0 -6 L 0 ${-largo + 14}`} stroke="rgba(255,255,255,0.18)" strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      })}
      <path d="M -62 -6 L 62 -6 L 48 64 Q 0 76 -48 64 Z" fill="#B5683F" />
      <path d="M 14 -6 L 62 -6 L 48 64 Q 34 68 20 70 Z" fill="#8F4E2E" opacity={0.7} />
      <rect x={-68} y={-18} width={136} height={20} rx={8} fill="#C97B4E" />
    </svg>
  );
};

// Estante de pared con libros y un adorno (x, y = esquina superior izquierda).
export const Estante: React.FC<{ x: number; y: number; ancho?: number; madera?: string }> = ({ x, y, ancho = 300, madera = "#7A4E34" }) => {
  const libros: [number, number, string][] = [
    [0, 92, "#4DD4EC"],
    [30, 110, "#FF7A66"],
    [56, 84, "#FFC53D"],
    [88, 104, "#9B8AFB"],
    [116, 96, "#2FBF9B"],
  ];
  return (
    <svg width={ancho} height={170} viewBox={`0 0 ${ancho} 170`} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <rect x={6} y={138} width={ancho - 12} height={30} fill="rgba(0,0,0,0.3)" rx={6} />
      {libros.map(([bx, h, c], i) => (
        <g key={i} transform={`translate(${26 + bx} ${130 - h}) rotate(${i === 4 ? 9 : 0} 12 ${h})`}>
          <rect x={0} y={0} width={24} height={h} rx={4} fill={c} />
          <rect x={0} y={12} width={24} height={6} fill="rgba(0,0,0,0.25)" />
          <rect x={16} y={0} width={8} height={h} rx={4} fill="rgba(0,0,0,0.18)" />
        </g>
      ))}
      {/* adorno: esfera */}
      <circle cx={ancho - 60} cy={100} r={30} fill="#E6EDF7" />
      <path d={`M ${ancho - 86} 100 A 30 30 0 0 0 ${ancho - 34} 112`} stroke="rgba(0,0,0,0.15)" strokeWidth={10} fill="none" />
      <rect x={0} y={130} width={ancho} height={18} rx={6} fill={madera} />
      <rect x={0} y={130} width={ancho} height={4} rx={2} fill="rgba(255,255,255,0.2)" />
    </svg>
  );
};

// Ventana con marco, cielo (noche → día con `dia`), luna o sol, cortinas y alféizar.
export const VentanaKit: React.FC<{ x: number; y: number; ancho?: number; alto?: number; dia?: number; cortinas?: boolean }> = ({ x, y, ancho = 300, alto = 360, dia = 0, cortinas = true }) => {
  const f = useCurrentFrame();
  const mueve = ruido(f, 21, 0.5) * 5;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, overflow: "hidden", border: "14px solid #33496F", boxShadow: "0 14px 30px rgba(0,0,0,0.4), inset 0 0 40px rgba(0,0,0,0.35)", background: "linear-gradient(180deg, #081226 0%, #1C3058 100%)" }}>
        {/* estrellas y luna */}
        <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0, opacity: 1 - dia }}>
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={(i * 73) % ancho} cy={(i * 47) % (alto * 0.7)} r={2} fill="#F4F7FB" opacity={0.35 + 0.5 * Math.abs(Math.sin(f / 16 + i))} />
          ))}
          <circle cx={ancho * 0.66} cy={alto * 0.24} r={30} fill="#DDE8FF" />
          <circle cx={ancho * 0.66 + 12} cy={alto * 0.24 - 8} r={26} fill="#0D1B38" opacity={0.55} />
          <circle cx={ancho * 0.66} cy={alto * 0.24} r={58} fill="#BFD4FF" opacity={0.12} />
        </svg>
        {/* día */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #FFB37A 0%, #FFE39A 100%)", opacity: dia }} />
        <div style={{ position: "absolute", left: ancho * 0.52, top: alto * 0.36, width: 76, height: 76, borderRadius: "50%", background: "#FFF6D8", boxShadow: "0 0 60px 20px rgba(255,246,216,0.7)", opacity: dia }} />
        {/* cruz del marco */}
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 12, translate: "-50% 0", background: "#33496F" }} />
        <div style={{ position: "absolute", top: "48%", left: 0, right: 0, height: 10, background: "#33496F" }} />
        {/* reflejo del vidrio */}
        <div style={{ position: "absolute", left: -40, top: -20, width: 90, height: alto * 1.4, rotate: "24deg", background: "rgba(255,255,255,0.06)" }} />
      </div>
      {cortinas ? (
        <svg width={ancho + 120} height={alto + 70} viewBox={`-60 -30 ${ancho + 120} ${alto + 70}`} style={{ position: "absolute", left: -60, top: -30, overflow: "visible" }}>
          <rect x={-56} y={-26} width={ancho + 112} height={14} rx={7} fill="#5A3E30" />
          <path d={`M -50 -16 L 26 -16 Q ${14 + mueve} ${alto * 0.5} ${-6 + mueve * 1.4} ${alto + 30} L -50 ${alto + 30} Z`} fill="#7A6ACF" />
          <path d={`M -30 -16 Q ${-36 + mueve} ${alto * 0.5} -32 ${alto + 30} M -6 -16 Q ${-12 + mueve} ${alto * 0.5} ${-14 + mueve} ${alto + 30}`} stroke="rgba(0,0,0,0.22)" strokeWidth={6} fill="none" />
          <path d={`M ${ancho + 50} -16 L ${ancho - 26} -16 Q ${ancho - 14 - mueve} ${alto * 0.5} ${ancho + 6 - mueve * 1.4} ${alto + 30} L ${ancho + 50} ${alto + 30} Z`} fill="#7A6ACF" />
          <path d={`M ${ancho + 30} -16 Q ${ancho + 36 - mueve} ${alto * 0.5} ${ancho + 32} ${alto + 30} M ${ancho + 6} -16 Q ${ancho + 12 - mueve} ${alto * 0.5} ${ancho + 14 - mueve} ${alto + 30}`} stroke="rgba(0,0,0,0.22)" strokeWidth={6} fill="none" />
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: -20, right: -20, bottom: -22, height: 18, borderRadius: 6, background: "#3E5680", boxShadow: "0 8px 14px rgba(0,0,0,0.35)" }} />
    </div>
  );
};

// Lámpara de pie con pantalla (x, y = base). `encendida` 0..1.
export const LamparaDePie: React.FC<{ x: number; y: number; alto?: number; encendida?: number }> = ({ x, y, alto = 760, encendida = 1 }) => (
  <svg width={300} height={alto + 40} viewBox={`-150 ${-alto} 300 ${alto + 40}`} style={{ position: "absolute", left: x - 150, top: y - alto, overflow: "visible" }}>
    <ellipse cx={0} cy={14} rx={84} ry={13} fill="rgba(0,0,0,0.4)" />
    <ellipse cx={0} cy={4} rx={66} ry={14} fill="#2A3550" />
    <rect x={-6} y={-alto + 120} width={12} height={alto - 118} rx={6} fill="#3A4766" />
    <rect x={-2} y={-alto + 120} width={4} height={alto - 118} fill="rgba(255,255,255,0.15)" />
    <path d={`M -44 ${-alto} L 44 ${-alto} L 78 ${-alto + 124} L -78 ${-alto + 124} Z`} fill={encendida > 0.5 ? "#FFD27A" : "#6A6E80"} />
    <path d={`M 10 ${-alto} L 44 ${-alto} L 78 ${-alto + 124} L 30 ${-alto + 124} Z`} fill="rgba(0,0,0,0.14)" />
    <ellipse cx={0} cy={-alto + 124} rx={78} ry={10} fill={encendida > 0.5 ? "#FFF1C4" : "#55596A"} />
  </svg>
);

// Cuadro enmarcado con un paisaje abstracto (x, y = esquina superior izquierda).
export const CuadroPared: React.FC<{ x: number; y: number; ancho?: number; alto?: number; rot?: number }> = ({ x, y, ancho = 220, alto = 170, rot = -1.5 }) => (
  <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: "absolute", left: x, top: y, rotate: `${rot}deg`, overflow: "visible" }}>
    <rect x={6} y={10} width={ancho} height={alto} rx={8} fill="rgba(0,0,0,0.35)" />
    <rect x={0} y={0} width={ancho} height={alto} rx={8} fill="#5A3E30" />
    <rect x={12} y={12} width={ancho - 24} height={alto - 24} rx={3} fill="#1C2D50" />
    <circle cx={ancho * 0.7} cy={alto * 0.36} r={18} fill="#FFC53D" />
    <path d={`M 12 ${alto - 12} L ${ancho * 0.34} ${alto * 0.42} L ${ancho * 0.52} ${alto * 0.66} L ${ancho * 0.68} ${alto * 0.5} L ${ancho - 12} ${alto - 12} Z`} fill="#2FBF9B" />
    <path d={`M 12 ${alto - 12} L ${ancho * 0.34} ${alto * 0.42} L ${ancho * 0.42} ${alto - 12} Z`} fill="rgba(0,0,0,0.2)" />
  </svg>
);

// Velo de noche / penumbra sobre un decorado (para apagar la luz sin redibujar).
export const Penumbra: React.FC<{ fuerza: number; foco?: [number, number] }> = ({ fuerza, foco = [540, 500] }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at ${foco[0]}px ${foco[1]}px, rgba(6,10,22,${(0.55 * fuerza).toFixed(3)}) 0%, rgba(3,6,12,${(0.9 * fuerza).toFixed(3)}) 45%)`, pointerEvents: "none" }} />
);

// Ventana grande con día de sol: cielo, sol con rayos que giran, nubes que pasan, edificios lejanos, cortinas de voile
// y marco claro. (x, y) = esquina superior izquierda del marco. `sol` = posición del sol (0..1 del ancho y alto).
export const VentanaSol: React.FC<{ x: number; y: number; ancho?: number; alto?: number; sol?: [number, number]; fuerza?: number }> = ({ x, y, ancho = 460, alto = 600, sol = [0.7, 0.24], fuerza = 1 }) => {
  const f = useCurrentFrame();
  const sx = sol[0] * ancho;
  const sy = sol[1] * alto;
  const mueve = ruido(f, 33, 0.5) * 6;
  const edificios = (semilla: number, base: number, alto0: number, color: string, ventanas: string) =>
    Array.from({ length: 7 }, (_, i) => {
      const w = 54 + ((i * 37 + semilla * 13) % 40);
      const h = alto0 * (0.5 + ((i * 53 + semilla * 29) % 50) / 100);
      const bx = (i * ancho) / 6.2 - 20 + ((semilla * 17) % 30);
      return (
        <g key={`${semilla}-${i}`}>
          <rect x={bx} y={base - h} width={w} height={h + 40} fill={color} />
          {Array.from({ length: Math.floor(h / 34) }, (_, j) => (
            <rect key={j} x={bx + 10} y={base - h + 14 + j * 34} width={w - 20} height={8} fill={ventanas} opacity={0.5} />
          ))}
        </g>
      );
    });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto }}>
      <div style={{ position: "absolute", left: -ancho * 0.35, top: -alto * 0.25, width: ancho * 1.7, height: alto * 1.5, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,226,160,${0.32 * fuerza}) 0%, rgba(255,226,160,0) 65%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 12, overflow: "hidden", background: "linear-gradient(180deg, #5FB4EE 0%, #A9DBF7 55%, #FFE9B8 100%)" }}>
        <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="vs-sol">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#FFF4C4" />
              <stop offset="60%" stopColor="rgba(255,226,140,0.5)" />
              <stop offset="100%" stopColor="rgba(255,226,140,0)" />
            </radialGradient>
          </defs>
          <g transform={`translate(${sx} ${sy}) rotate(${f * 0.25})`} opacity={0.5 * fuerza}>
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M 0 0 L ${-14} ${-ancho * 0.75} L ${14} ${-ancho * 0.75} Z`} fill="rgba(255,248,214,0.35)" transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <circle cx={sx} cy={sy} r={ancho * 0.3} fill="url(#vs-sol)" />
          <circle cx={sx} cy={sy} r={ancho * 0.085} fill="#FFFDF2" />
          {[0, 1].map((i) => {
            const cx = ((f * (0.35 + i * 0.2) + i * 260) % (ancho + 300)) - 150;
            const cy = alto * (0.14 + i * 0.2);
            return (
              <g key={i} opacity={0.85}>
                <ellipse cx={cx} cy={cy} rx={70} ry={22} fill="#FFFFFF" />
                <ellipse cx={cx - 34} cy={cy - 10} rx={40} ry={22} fill="#FFFFFF" />
                <ellipse cx={cx + 26} cy={cy - 16} rx={44} ry={26} fill="#FFFFFF" />
              </g>
            );
          })}
          {edificios(1, alto * 0.86, alto * 0.42, "#A7BFDC", "#E8F2FF")}
          {edificios(2, alto * 1.0, alto * 0.38, "#7F9CC3", "#FFE9A8")}
          <ellipse cx={ancho * 0.12} cy={alto * 0.98} rx={ancho * 0.24} ry={alto * 0.14} fill="#4E9A5A" />
          <ellipse cx={ancho * 0.3} cy={alto * 1.02} rx={ancho * 0.2} ry={alto * 0.12} fill="#3E8A4E" />
        </svg>
        {/* reflejos del vidrio */}
        <div style={{ position: "absolute", left: ancho * 0.08, top: -40, width: 60, height: alto * 1.4, rotate: "24deg", background: "rgba(255,255,255,0.16)" }} />
        <div style={{ position: "absolute", left: ancho * 0.24, top: -40, width: 22, height: alto * 1.4, rotate: "24deg", background: "rgba(255,255,255,0.12)" }} />
      </div>
      {/* marco y travesaños */}
      <div style={{ position: "absolute", inset: -18, borderRadius: 18, border: "22px solid #EEF2F7", boxShadow: "0 18px 34px rgba(0,0,0,0.35), inset 0 0 0 3px rgba(0,0,0,0.12)" }} />
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 16, translate: "-50% 0", background: "#E2E8F0", boxShadow: "2px 0 4px rgba(0,0,0,0.15)" }} />
      <div style={{ position: "absolute", top: "46%", left: 0, right: 0, height: 14, background: "#E2E8F0", boxShadow: "0 2px 4px rgba(0,0,0,0.15)" }} />
      {/* cortinas de voile */}
      <svg width={ancho + 160} height={alto + 90} viewBox={`-80 -40 ${ancho + 160} ${alto + 90}`} style={{ position: "absolute", left: -80, top: -40, overflow: "visible" }}>
        <rect x={-80} y={-36} width={ancho + 160} height={14} rx={7} fill="#C9B08E" />
        <path d={`M -70 -24 L 40 -24 Q ${28 + mueve} ${alto * 0.5} ${8 + mueve * 1.6} ${alto + 46} L -70 ${alto + 46} Z`} fill="rgba(255,255,255,0.62)" />
        <path d={`M -36 -24 Q ${-30 + mueve} ${alto * 0.5} ${-40 + mueve} ${alto + 46} M 6 -24 Q ${4 + mueve} ${alto * 0.5} ${-6 + mueve * 1.3} ${alto + 46}`} stroke="rgba(170,190,215,0.5)" strokeWidth={6} fill="none" />
        <path d={`M ${ancho + 70} -24 L ${ancho - 40} -24 Q ${ancho - 28 - mueve} ${alto * 0.5} ${ancho - 8 - mueve * 1.6} ${alto + 46} L ${ancho + 70} ${alto + 46} Z`} fill="rgba(255,255,255,0.62)" />
        <path d={`M ${ancho + 36} -24 Q ${ancho + 30 - mueve} ${alto * 0.5} ${ancho + 40 - mueve} ${alto + 46} M ${ancho - 6} -24 Q ${ancho - 4 - mueve} ${alto * 0.5} ${ancho + 6 - mueve * 1.3} ${alto + 46}`} stroke="rgba(170,190,215,0.5)" strokeWidth={6} fill="none" />
      </svg>
      <div style={{ position: "absolute", left: -40, right: -40, bottom: -40, height: 24, borderRadius: 8, background: "#F4F6FA", boxShadow: "0 10px 16px rgba(0,0,0,0.3)" }} />
    </div>
  );
};

// Mesa redonda de bar (una pata central). (x, y) = centro de la tapa; `piso` = y donde apoya la base.
export const MesaBistro: React.FC<{ x: number; y: number; ancho?: number; piso?: number; tapa?: [string, string]; pata?: string }> = ({ x, y, ancho = 420, piso = 1440, tapa = ["#D9A46E", "#9A6438"], pata = "#2C3446" }) => {
  const ry = ancho * 0.16;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <ellipse cx={x} cy={piso + 6} rx={ancho * 0.42} ry={ancho * 0.07} fill="rgba(0,0,0,0.35)" />
      <ellipse cx={x} cy={piso - 4} rx={ancho * 0.24} ry={ancho * 0.05} fill={pata} />
      <rect x={x - 16} y={y + 20} width={32} height={piso - y - 24} fill={pata} />
      <rect x={x - 16} y={y + 20} width={10} height={piso - y - 24} fill="rgba(255,255,255,0.14)" />
      <ellipse cx={x} cy={y + 24} rx={ancho * 0.5} ry={ry} fill={tapa[1]} />
      <ellipse cx={x} cy={y} rx={ancho * 0.5} ry={ry} fill={tapa[0]} />
      <ellipse cx={x - ancho * 0.12} cy={y - ry * 0.25} rx={ancho * 0.28} ry={ry * 0.42} fill="rgba(255,255,255,0.16)" />
    </svg>
  );
};

// Guirnalda de lamparitas colgada de `desde` a `hasta` (pantalla) con `comba` (cuánto cuelga). Titilan suave.
export const Guirnalda: React.FC<{ desde: [number, number]; hasta: [number, number]; comba?: number; cantidad?: number; colores?: string[]; brillo?: number }> = ({ desde, hasta, comba = 90, cantidad = 12, colores = ["#FFD27A", "#FF8FB1", "#8FE3FF", "#B6F23E"], brillo = 1 }) => {
  const f = useCurrentFrame();
  const punto = (u: number): [number, number] => [desde[0] + (hasta[0] - desde[0]) * u, desde[1] + (hasta[1] - desde[1]) * u + comba * 4 * u * (1 - u)];
  const d = Array.from({ length: 31 }, (_, i) => punto(i / 30)).map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={d} stroke="#1A1410" strokeWidth={4} fill="none" />
      {Array.from({ length: cantidad }, (_, i) => {
        const [x, y] = punto((i + 0.5) / cantidad);
        const c = colores[i % colores.length];
        const luz = brillo * (0.7 + 0.3 * Math.sin(f / 9 + i * 1.9));
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle cx={0} cy={22} r={34} fill={c} opacity={0.22 * luz} />
            <rect x={-6} y={0} width={12} height={10} rx={2} fill="#3A3A40" />
            <ellipse cx={0} cy={22} rx={10} ry={14} fill={c} opacity={0.55 + 0.45 * luz} />
            <ellipse cx={-3} cy={17} rx={3} ry={5} fill="#FFFFFF" opacity={0.7} />
          </g>
        );
      })}
    </svg>
  );
};
