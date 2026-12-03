// Arte del mundo de Matute (living, cocina, calle, objetos y efectos de la serie original).
// Matute es el protagonista de siempre (personaje "hijo"): adulto, pelo corto, barba de días, campera violeta.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Insignia } from "../../componentes/Insignia";
import { Pared, Polvo, Resplandor } from "../kit";
import { FUENTE_TEXTO } from "../../marca/fuentes";

import { COLOR, MARCA } from "../../marca/tema";
export const M = {
  // Paleta del mundo de Matute = tokens de la marca (src/marca/tema.ts). `tinta` es texto claro sobre oscuro.
  lima: COLOR.lima,
  turquesa: COLOR.turquesa,
  celeste: COLOR.celeste,
  violeta: COLOR.violeta,
  ambar: COLOR.ambar,
  coral: COLOR.coral,
  tinta: COLOR.tintaClara,
  fondo: COLOR.pausa,
  piel: "#D9A07A",
};

// ---------- censura: rectángulo negro "CENSORED" sobre la entrepierna (se mueve con el personaje) ----------
// Se coloca dentro del mismo contenedor que Persona (coordenadas del personaje escaladas por k).
export const Censurado: React.FC<{ k: number; desdeY?: number; hastaY?: number; ancho?: number }> = ({ k, desdeY = 630, hastaY = 800, ancho = 300 }) => (
  <div style={{ position: "absolute", left: -(ancho * k) / 2, top: (desdeY + 40) * k, width: ancho * k, height: (hastaY - desdeY) * k, background: "#000", borderRadius: 6 * k, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44 * k, letterSpacing: 4 * k, color: "#F4F7FB" }}>
    CENSORED
  </div>
);

// ---------- censura pixelada (cubre de pecho a muslos; se mueve con el personaje) ----------
// Se coloca dentro del mismo contenedor que Persona (coordenadas del personaje escaladas por k).
export const Pixelado: React.FC<{ k: number; desdeY?: number; hastaY?: number; ancho?: number }> = ({ k, desdeY = 300, hastaY = 860, ancho = 380 }) => {
  const f = useCurrentFrame();
  const celda = 34 * k;
  const cols = Math.ceil((ancho * k) / celda);
  const filas = Math.ceil(((hastaY - desdeY) * k) / celda);
  const paso = Math.floor(f / 5); // el mosaico "titila" un poco, como una censura real
  const tonos = ["#D9A07A", "#C98F6B", "#E3B08C", "#B97F5C", "#CF9772", "#E8BC9A"];
  return (
    <div style={{ position: "absolute", left: -(ancho * k) / 2, top: (desdeY + 40) * k, width: cols * celda, height: filas * celda, display: "grid", gridTemplateColumns: `repeat(${cols}, ${celda}px)`, borderRadius: 6, overflow: "hidden" }}>
      {Array.from({ length: cols * filas }, (_, i) => (
        <div key={i} style={{ width: celda, height: celda, background: tonos[Math.floor(random(`px-${i}-${paso}`) * tonos.length)] }} />
      ))}
    </div>
  );
};

// ---------- calle de Nueva York (genérica, de noche) ----------
export const CalleNY: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect width={1080} height={1920} fill="#0B1530" />
      {/* edificios del fondo con ventanas */}
      {[
        [0, 260, 220, 1100],
        [200, 140, 260, 1220],
        [440, 320, 200, 1040],
        [620, 80, 240, 1280],
        [860, 220, 230, 1140],
      ].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill={i % 2 ? "#16244A" : "#1C2D57"} />
          {Array.from({ length: Math.floor(w / 46) * Math.floor(h / 70) }, (_, j) => {
            const c = j % Math.floor(w / 46);
            const r = Math.floor(j / Math.floor(w / 46));
            const on = random(`v${i}-${j}`) > 0.55;
            return <rect key={j} x={x + 14 + c * 46} y={y + 20 + r * 70} width={24} height={34} fill={on ? "#FFD27A" : "#24365E"} opacity={on ? 0.75 + 0.25 * Math.sin(f / 20 + j) : 1} />;
          })}
        </g>
      ))}
      {/* vereda y calle */}
      <rect x={0} y={1360} width={1080} height={110} fill="#3A4660" />
      <rect x={0} y={1470} width={1080} height={450} fill="#1B2232" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={60 + i * 280} y={1660} width={150} height={16} fill="#E6EDF7" opacity={0.5} />
      ))}
      {/* farol */}
      <rect x={130} y={760} width={16} height={620} fill="#2A3550" />
      <rect x={100} y={740} width={80} height={34} rx={10} fill="#FFC53D" />
      <circle cx={140} cy={800} r={220} fill="#FFC53D" opacity={0.08} />
    </svg>
  );
};

// Tacho de basura metálico (inmóvil, el "rival").
export const Tacho: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam * 1.25} viewBox="-60 -80 120 150" style={{ overflow: "visible", display: "block" }}>
    <ellipse cx={0} cy={66} rx={52} ry={10} fill="rgba(0,0,0,0.4)" />
    <path d="M -46 -40 L 46 -40 L 40 62 L -40 62 Z" fill="#8E9BB0" stroke="#5E6B80" strokeWidth={4} />
    {[-24, 0, 24].map((x) => (
      <line key={x} x1={x} y1={-34} x2={x * 0.88} y2={58} stroke="#6E7B90" strokeWidth={5} />
    ))}
    <ellipse cx={0} cy={-46} rx={54} ry={14} fill="#A9B4C6" stroke="#5E6B80" strokeWidth={4} />
    <rect x={-10} y={-66} width={20} height={14} rx={5} fill="#5E6B80" />
  </svg>
);

// ---------- departamento: escritorio con computadora, taza y póster con el logo ----------
export const Ventana: React.FC<{ x: number; y: number; amanecer: number }> = ({ x, y, amanecer }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 260, height: 300, borderRadius: 12, border: "14px solid #2A3F66", overflow: "hidden", background: `linear-gradient(180deg, ${amanecer > 0.5 ? "#FF9F6B" : "#0D1B33"} 0%, ${amanecer > 0.5 ? "#FFD27A" : "#1C3058"} 100%)` }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #FF9F6B 0%, #FFE08A 100%)", opacity: amanecer }} />
    <div style={{ position: "absolute", left: 160, top: 40, width: 50, height: 50, borderRadius: "50%", background: "#BFD4FF", opacity: 1 - amanecer }} />
    <div style={{ position: "absolute", left: 70, top: 220 - amanecer * 90, width: 80, height: 80, borderRadius: "50%", background: "#FFF3C4", opacity: amanecer }} />
    <div style={{ position: "absolute", left: 116, top: 0, width: 14, height: 300, background: "#2A3F66" }} />
  </div>
);

export const Poster: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 230, height: 300, borderRadius: 10, background: COLOR.fondo, border: "10px solid #8A6A3E", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, rotate: "-2deg" }}>
    <div style={{ scale: "0.7" }}>
      <Insignia tamano={28} />
    </div>
    <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 22, color: COLOR.tinta, textAlign: "center", lineHeight: 1.2 }}>{MARCA.ciudad}</div>
  </div>
);

// Taza con el logo del canal (para el escritorio y la mano).
export const TazaLogo: React.FC<{ tam: number; vapor?: number; nivel?: number }> = ({ tam, vapor = 1, nivel = 0.7 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: tam, height: tam }}>
      <svg width={tam} height={tam} viewBox="-60 -90 120 150" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {vapor > 0
          ? [-16, 4, 22].map((dx, i) => (
              <path key={i} d={`M ${dx} -66 q 10 -14 0 -28 q -10 -14 0 -28`} stroke="#E6EDF7" strokeWidth={5} fill="none" strokeLinecap="round" opacity={vapor * (0.3 + 0.3 * Math.sin(f / 9 + i * 2))} />
            ))
          : null}
        <path d="M 40 -34 q 26 0 26 24 q 0 24 -26 24" stroke="#F4F7FB" strokeWidth={10} fill="none" />
        <path d="M -44 -56 L 44 -56 L 38 40 Q 36 54 20 54 L -20 54 Q -36 54 -38 40 Z" fill="#F4F7FB" />
        <path d={`M -42 ${-52 + (1 - nivel) * 60} L 42 ${-52 + (1 - nivel) * 60}`} stroke="#6B3A22" strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: "38%", top: "62%", translate: "-50% -50%", scale: String(tam / 260) }}>
        <Insignia tamano={22} />
      </div>
    </div>
  );
};

export const Escritorio: React.FC<{ pantalla?: React.ReactNode; brillo?: number }> = ({ pantalla, brillo = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {/* pared del departamento (sin cuadros detrás de Matute) */}
      <Pared y={1240} colores={["#1E3152", "#13233D"]} />
      <Resplandor x={-60} y={520} radio={620} fuerza={0.3} />
      <Polvo zona={[0, 300, 620, 800]} cantidad={16} opacidad={0.3} semilla="escritorio" />
      {/* escritorio de madera: canto iluminado, vetas y frente en sombra */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, height: 40, background: "linear-gradient(180deg, #96623F 0%, #7A4E34 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, height: 5, background: "rgba(255,255,255,0.22)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, height: 700, background: "linear-gradient(180deg, #5E3D2A 0%, #3E2819 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, height: 18, background: "linear-gradient(180deg, rgba(0,0,0,0.4), rgba(0,0,0,0))" }} />
      <svg width={1080} height={700} style={{ position: "absolute", left: 0, top: 1240, opacity: 0.16 }}>
        {[60, 170, 300, 420, 560].map((y, i) => (
          <path key={i} d={`M 0 ${y} Q 270 ${y + (i % 2 ? 14 : -12)} 540 ${y} T 1080 ${y}`} stroke="#000" strokeWidth={3} fill="none" />
        ))}
      </svg>
      {/* cajones del frente (muy suaves: no compiten con los subtítulos) */}
      <svg width={1080} height={700} style={{ position: "absolute", left: 0, top: 1240 }}>
        {[60, 560].map((x) => (
          <g key={x}>
            <rect x={x} y={70} width={460} height={250} rx={14} fill="rgba(0,0,0,0.1)" stroke="rgba(0,0,0,0.22)" strokeWidth={4} />
            <rect x={x + 180} y={96} width={100} height={14} rx={7} fill="rgba(255,255,255,0.16)" />
            <rect x={x} y={360} width={460} height={250} rx={14} fill="rgba(0,0,0,0.1)" stroke="rgba(0,0,0,0.22)" strokeWidth={4} />
            <rect x={x + 180} y={386} width={100} height={14} rx={7} fill="rgba(255,255,255,0.16)" />
          </g>
        ))}
      </svg>
      {/* lo que se ve en la pantalla de la notebook (ampliado) */}
      <div style={{ position: "absolute", left: 610, top: 612, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: "#4DD4EC" }}>EN SU PANTALLA</div>
      <div style={{ position: "absolute", left: 600, top: 650, width: 420, height: 240, borderRadius: 18, background: "#0E1626", border: "8px solid #4DD4EC", boxShadow: "0 16px 40px rgba(0,0,0,0.5), 0 0 30px rgba(77,212,236,0.25)", overflow: "hidden", opacity: 0.6 + 0.4 * brillo }}>
        {pantalla ?? (
          <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 10 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} style={{ height: 14, width: `${40 + ((i * 37 + Math.floor(f / 6)) % 50)}%`, borderRadius: 7, background: i % 3 ? "#4DD4EC" : "#B6F23E", opacity: 0.75 }} />
            ))}
          </div>
        )}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <path d="M 640 890 L 560 1010" stroke="#4DD4EC" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
      </svg>
    </>
  );
};

// Notebook abierta delante de Matute, vista desde atrás (se dibuja después del personaje: tapa las manos que escriben).
export const NotebookEspaldas: React.FC<{ brillo?: number; x?: number; cierre?: number }> = ({ brillo = 1, x = 380, cierre = 0 }) => (
  <>
    {/* luz de la pantalla sobre la cara */}
    <div style={{ position: "absolute", left: x, top: 820, width: 640, height: 560, borderRadius: "50%", translate: "-50% -50%", background: "radial-gradient(circle, rgba(120,200,255,0.18) 0%, rgba(120,200,255,0) 65%)", opacity: brillo }} />
    {/* base (apenas asoma sobre el escritorio) */}
    <div style={{ position: "absolute", left: x - 230, top: 1188, width: 460, height: 16, borderRadius: 6, background: "#8A97B0" }} />
    {/* tapa */}
    <div style={{ position: "absolute", left: x - 210, top: 1000, width: 420, height: 192, borderRadius: "16px 16px 4px 4px", background: "linear-gradient(170deg, #B9C4D6 0%, #8F9BB3 100%)", boxShadow: "0 -6px 30px rgba(120,200,255," + (0.35 * brillo * (1 - cierre)).toFixed(2) + ")", display: "flex", alignItems: "center", justifyContent: "center", transformOrigin: "50% 100%", scale: `1 ${1 - 0.9 * cierre}`, overflow: "hidden" }}>
      <div style={{ scale: "0.8" }}>
        <Insignia tamano={28} />
      </div>
    </div>
  </>
);

// Vaso de vidrio (con agua). `rotacion` en grados.
export const Vaso: React.FC<{ rotacion?: number; roto?: number }> = ({ rotacion = 0, roto = 0 }) => (
  <svg width={90} height={120} viewBox="-45 -60 90 120" style={{ overflow: "visible", display: "block", rotate: `${rotacion}deg` }}>
    {roto > 0 ? (
      <g>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          const d = 30 + roto * 90;
          return <path key={i} d={`M ${Math.cos(a) * d} ${40 + Math.sin(a) * d * 0.3} l 14 -8 l -6 16 Z`} fill="rgba(200,230,255,0.75)" />;
        })}
        <ellipse cx={0} cy={50} rx={40 + roto * 80} ry={8 + roto * 10} fill="rgba(77,212,236,0.45)" />
      </g>
    ) : (
      <g>
        <path d="M -32 -50 L 32 -50 L 26 50 L -26 50 Z" fill="rgba(200,230,255,0.25)" stroke="#E6EDF7" strokeWidth={4} />
        <path d="M -29 -10 L 29 -10 L 26 48 L -26 48 Z" fill="rgba(77,212,236,0.55)" />
      </g>
    )}
  </svg>
);

// ---------- pausa de explicación: marco de "pausa" sobre la imagen congelada ----------
export const MarcoPausa: React.FC<{ opacidad: number }> = ({ opacidad }) => (
  <div style={{ position: "absolute", inset: 0, opacity: opacidad, pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, background: "rgba(24,38,18,0.35)" }} />
    <div style={{ position: "absolute", right: 60, top: 60, display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: COLOR.panelFuerte, border: `3px solid ${COLOR.acento}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 28, color: COLOR.tinta }}>
      <span style={{ fontSize: 26 }}>❚❚</span> pausa
    </div>
  </div>
);

// Efecto de rebobinado (líneas y corrimiento de color).
export const Rebobinado: React.FC<{ fuerza: number; texto?: string }> = ({ fuerza, texto = "◀◀ DÍA 1" }) => {
  const f = useCurrentFrame();
  if (fuerza <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: fuerza }}>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.07) 3px, transparent 3px, transparent 9px)", translate: `0px ${(f * 14) % 9}px` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: ((f * 40) % 1920), height: 60, background: "rgba(255,255,255,0.12)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 90, color: M.tinta, textShadow: "4px 0 #FF5E5B, -4px 0 #4DD4EC" }}>{texto}</div>
    </div>
  );
};
