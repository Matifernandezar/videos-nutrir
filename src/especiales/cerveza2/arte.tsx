// Arte de «¿Por qué algunas cervezas huelen igual que la marihuana?» (Plato Lógico), versión 2.
// Reutilizable: botellas de cerveza (verde, transparente, marrón) con etiquetas genéricas SIN marcas, chapa que salta,
// destapador, mesa bistró, living soleado con puerta-balcón, sol, heladera, y las moléculas del lúpulo y del preniltiol.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { HazDeLuz, Planta, Polvo, Resplandor, CuadroPared, Pared, Piso, SombraPiso, luzDelDia, ruido, type Atomo, type Enlace } from "../kit";

export type P2 = [number, number];

// ---------- botella long neck ----------
// Lienzo propio 100 × 300 (la base apoya en y = 300). (x, y) = centro de la BASE en pantalla; `alto` en px.
export type TipoBotella = "verde" | "clara" | "marron";
const VIDRIO: Record<TipoBotella, { borde: string; centro: string; alfa: number; liquido: string; espuma: string; chapa: string }> = {
  verde: { borde: "#0B4D24", centro: "#2FA35A", alfa: 0.62, liquido: "#E9B43A", espuma: "#F4F1E4", chapa: "#1F7A3A" },
  clara: { borde: "#9FB8C2", centro: "#F1F7FA", alfa: 0.16, liquido: "#F6B72C", espuma: "#FFF8E6", chapa: "#D9B04A" },
  marron: { borde: "#2A1406", centro: "#7A4218", alfa: 0.9, liquido: "#C98A2A", espuma: "#F1E6D2", chapa: "#B9C3D3" },
};
const SILUETA = "M 16 290 Q 14 300 26 300 L 74 300 Q 86 300 84 290 L 84 160 Q 84 128 66 104 Q 61 96 61 80 L 61 30 L 39 30 L 39 80 Q 39 96 34 104 Q 16 128 16 160 Z";
export const bocaBotella = (x: number, y: number, alto: number): P2 => [x, y - (alto * 286) / 300];

// Estrellita de 5 puntas (decoración de etiqueta).
const estrella = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"} ${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`;
  }).join(" ") + " Z";

const Etiqueta: React.FC<{ tipo: TipoBotella }> = ({ tipo }) => {
  if (tipo === "verde")
    return (
      <g>
        {/* óvalo blanco plateado con aro verde y estrella roja arriba */}
        <ellipse cx={50} cy={212} rx={31} ry={40} fill="#EEF2EF" stroke="#B9C6C0" strokeWidth={2} />
        <ellipse cx={50} cy={212} rx={25} ry={33} fill="none" stroke="#1F7A3A" strokeWidth={2.4} />
        <path d={estrella(50, 188, 6.5)} fill="#E0262E" />
        <rect x={31} y={205} width={38} height={9} rx={3} fill="#1F7A3A" />
        <rect x={36} y={220} width={28} height={4} rx={2} fill="#9AA8A2" />
        <rect x={40} y={229} width={20} height={3.5} rx={1.7} fill="#9AA8A2" />
        {/* etiqueta del cuello */}
        <path d="M 38 66 L 62 66 L 62 92 Q 50 96 38 92 Z" fill="#DCE3E0" stroke="#AAB8B2" strokeWidth={1.4} />
        <path d={estrella(50, 78, 4.5)} fill="#E0262E" />
      </g>
    );
  if (tipo === "clara")
    return (
      <g>
        {/* etiqueta pintada azul y dorada, con un sol (sin corona ni texto) */}
        <path d="M 22 182 L 78 182 L 78 244 Q 50 252 22 244 Z" fill="#1C2E6E" stroke="#E6B84A" strokeWidth={2.4} />
        <path d="M 26 188 L 74 188 M 26 238 L 74 238" stroke="#E6B84A" strokeWidth={1.4} />
        <circle cx={50} cy={204} r={7} fill="#F2C55A" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <line key={i} x1={50 + Math.cos(a) * 9.5} y1={204 + Math.sin(a) * 9.5} x2={50 + Math.cos(a) * 13} y2={204 + Math.sin(a) * 13} stroke="#F2C55A" strokeWidth={2} strokeLinecap="round" />;
        })}
        <rect x={33} y={220} width={34} height={6} rx={3} fill="#E6B84A" />
        <rect x={38} y={230} width={24} height={3.5} rx={1.7} fill="#E6B84A" opacity={0.8} />
        <path d="M 39 62 L 61 62 L 61 80 L 39 80 Z" fill="#1C2E6E" stroke="#E6B84A" strokeWidth={1.6} />
      </g>
    );
  return (
    <g>
      <rect x={18} y={188} width={64} height={62} rx={4} fill="#E9D8B4" stroke="#B89A66" strokeWidth={2} />
      <rect x={18} y={204} width={64} height={18} fill="#6B3A16" />
      <rect x={30} y={210} width={40} height={6} rx={3} fill="#E9D8B4" />
      <rect x={34} y={232} width={32} height={4} rx={2} fill="#9A7A4A" />
    </g>
  );
};

export const Botella: React.FC<{ tipo: TipoBotella; x: number; y: number; alto?: number; tapa?: boolean; lima?: boolean; nivel?: number; brillo?: number; rot?: number; id: string; o?: number; burbujas?: boolean }> = ({ tipo, x, y, alto = 320, tapa = true, lima = false, nivel = 1, brillo = 0, rot = 0, id, o = 1, burbujas = true }) => {
  const f = useCurrentFrame();
  const v = VIDRIO[tipo];
  const ancho = alto / 3;
  const yLiq = 300 - nivel * (300 - 72);
  return (
    <svg viewBox="0 -24 100 324" width={ancho} height={(alto * 324) / 300} style={{ position: "absolute", left: x - ancho / 2, top: y - (alto * 324) / 300, overflow: "visible", opacity: o, rotate: `${rot}deg`, transformOrigin: "50% 100%" }}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={SILUETA} />
        </clipPath>
        <linearGradient id={`${id}-vidrio`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={v.borde} stopOpacity={Math.min(1, v.alfa + 0.25)} />
          <stop offset="45%" stopColor={v.centro} stopOpacity={v.alfa} />
          <stop offset="100%" stopColor={v.borde} stopOpacity={Math.min(1, v.alfa + 0.3)} />
        </linearGradient>
        <radialGradient id={`${id}-luz`} cx="50%" cy="60%" r="60%">
          <stop offset="0%" stopColor="#FFFBE0" stopOpacity={0.95} />
          <stop offset="100%" stopColor={tipo === "verde" ? "#7CFF9A" : "#FFE07A"} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={50} cy={301} rx={40} ry={5} fill="rgba(0,0,0,0.35)" />
      <g clipPath={`url(#${id}-clip)`}>
        {/* cerveza adentro */}
        <rect x={0} y={yLiq} width={100} height={320} fill={v.liquido} />
        <rect x={0} y={yLiq - 4} width={100} height={8} fill={v.espuma} opacity={0.9} />
        {burbujas && tipo !== "marron"
          ? Array.from({ length: 9 }, (_, i) => {
              const u = ((f * (0.6 + random(`bb${i}`) * 0.6)) / 120 + random(`bo${i}`)) % 1;
              const by = 296 - u * (296 - yLiq);
              return by > yLiq + 4 ? <circle key={i} cx={24 + random(`bx${i}`) * 52 + Math.sin(f / 6 + i) * 2} cy={by} r={1.4 + random(`br${i}`) * 1.4} fill="#FFFFFF" opacity={0.55} /> : null;
            })
          : null}
        {/* vidrio teñido encima */}
        <rect x={0} y={0} width={100} height={300} fill={`url(#${id}-vidrio)`} />
        {brillo > 0.01 ? <ellipse cx={50} cy={200} rx={48} ry={110} fill={`url(#${id}-luz)`} opacity={brillo} style={{ mixBlendMode: "screen" }} /> : null}
      </g>
      <path d={SILUETA} fill="none" stroke={v.borde} strokeWidth={2.4} opacity={0.85} />
      {/* reflejos */}
      <path d="M 25 158 Q 22 220 25 284" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.45} />
      <path d="M 44 36 L 44 88" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.4} />
      <path d="M 76 170 Q 78 220 76 270" stroke="#FFFFFF" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.2} />
      <Etiqueta tipo={tipo} />
      {/* pico */}
      <rect x={36} y={20} width={28} height={12} rx={4} fill={v.borde} opacity={0.9} />
      {tapa ? <Chapa x={50} y={14} tam={34} color={v.chapa} enSvg /> : null}
      {lima && !tapa ? (
        <g transform="translate(50 18) rotate(-18)">
          <path d="M -24 0 A 24 24 0 0 0 24 0 Z" fill="#3E9A2E" />
          <path d="M -20 0 A 20 20 0 0 0 20 0 Z" fill="#C9EC8A" />
          <path d="M 0 0 L -12 14 M 0 0 L 0 18 M 0 0 L 12 14" stroke="#9FD65A" strokeWidth={2} />
        </g>
      ) : null}
    </svg>
  );
};

// ---------- chapa (tapa corona genérica) ----------
// En pantalla: (x, y) = centro. Con `enSvg` se dibuja dentro de otro svg (coordenadas de ese lienzo).
export const Chapa: React.FC<{ x: number; y: number; tam?: number; color?: string; rot?: number; enSvg?: boolean }> = ({ x, y, tam = 40, color = "#D9B04A", rot = 0, enSvg = false }) => {
  const k = tam / 34;
  const g = (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <path d={`M -16 6 ${Array.from({ length: 9 }, (_, i) => `L ${-16 + i * 4} ${i % 2 ? 10 : 6}`).join(" ")} L 16 6 L 16 -4 Q 16 -8 12 -8 L -12 -8 Q -16 -8 -16 -4 Z`} fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth={1.2} />
      <rect x={-12} y={-6} width={24} height={4} rx={2} fill="#FFFFFF" opacity={0.35} />
    </g>
  );
  if (enSvg) return g;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      {g}
    </svg>
  );
};

// ---------- destapador (en pantalla, (x, y) = punta que engancha la chapa) ----------
export const Destapador: React.FC<{ x: number; y: number; rot?: number; tam?: number }> = ({ x, y, rot = 0, tam = 120 }) => (
  <svg viewBox="-20 -20 140 50" width={tam} height={(tam * 50) / 140} style={{ position: "absolute", left: x - (tam * 20) / 140, top: y - (tam * 20) / 140, overflow: "visible", rotate: `${rot}deg`, transformOrigin: `${(tam * 20) / 140}px ${(tam * 20) / 140}px` }}>
    <path d="M -14 -12 Q -18 0 -14 12 L 20 10 Q 26 0 20 -10 Z" fill="#AEB9CC" stroke="#5A6578" strokeWidth={2} />
    <circle cx={2} cy={0} r={6} fill="#2A3346" />
    <rect x={20} y={-8} width={96} height={16} rx={8} fill="#B84A2E" stroke="#7A2E1C" strokeWidth={2} />
  </svg>
);

// ---------- mesa bistró redonda (pantalla: (x, y) = centro de la tapa; `piso` = y del pie) ----------
export const MesaBistro: React.FC<{ x: number; y: number; ancho?: number; piso?: number; luz?: number }> = ({ x, y, ancho = 500, piso = 1530, luz = 1 }) => (
  <>
    <SombraPiso x={x} y={piso} ancho={ancho * 0.7} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      <defs>
        <linearGradient id="mesa-pie" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1C2333" />
          <stop offset="50%" stopColor="#4A556B" />
          <stop offset="100%" stopColor="#1C2333" />
        </linearGradient>
        <linearGradient id="mesa-tapa" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B07A4A" />
          <stop offset="55%" stopColor={luz > 0.5 ? "#E8B07A" : "#C98F5A"} />
          <stop offset="100%" stopColor="#9A6A3E" />
        </linearGradient>
      </defs>
      <rect x={x - 16} y={y + 20} width={32} height={piso - y - 40} fill="url(#mesa-pie)" />
      <ellipse cx={x} cy={piso - 12} rx={ancho * 0.26} ry={18} fill="#2A3346" />
      <ellipse cx={x} cy={piso - 18} rx={ancho * 0.24} ry={12} fill="#4A556B" />
      <ellipse cx={x} cy={y + 14} rx={ancho / 2} ry={ancho * 0.075} fill="#7A4E2E" />
      <ellipse cx={x} cy={y} rx={ancho / 2} ry={ancho * 0.075} fill="url(#mesa-tapa)" />
      <ellipse cx={x - ancho * 0.12} cy={y - 4} rx={ancho * 0.22} ry={ancho * 0.022} fill="#FFFFFF" opacity={0.18} />
    </svg>
  </>
);

// ---------- sol (disco con rayos que giran lento y halo) ----------
export const Sol: React.FC<{ x: number; y: number; radio?: number; o?: number; fuerza?: number }> = ({ x, y, radio = 70, o = 1, fuerza = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x - radio * 3, top: y - radio * 3, width: radio * 6, height: radio * 6, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,236,150,${0.55 * fuerza}) 0%, rgba(255,214,90,${0.2 * fuerza}) 35%, rgba(255,214,90,0) 70%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${x} ${y}) rotate(${f * 0.6})`}>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={`M ${radio * 1.2} -9 L ${radio * (1.75 + 0.12 * Math.sin(f / 8 + i))} 0 L ${radio * 1.2} 9 Z`} transform={`rotate(${i * 30})`} fill="#FFD43B" />
          ))}
        </g>
        <circle cx={x} cy={y} r={radio} fill="#FFE27A" />
        <circle cx={x} cy={y} r={radio * 0.82} fill="#FFF2B0" />
        <circle cx={x - radio * 0.3} cy={y - radio * 0.3} r={radio * 0.25} fill="#FFFFFF" opacity={0.5} />
      </svg>
    </div>
  );
};

// ---------- heladera exhibidora con tubo de luz (la otra fuente de luz que «skunkea» la cerveza) ----------
export const Heladera: React.FC<{ x: number; y: number; alto?: number; luz?: number; o?: number }> = ({ x, y, alto = 260, luz = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const k = alto / 260;
  const tit = luz * (0.85 + 0.15 * Math.sin(f / 2.3));
  return (
    <svg viewBox="-80 -10 160 280" width={160 * k} height={280 * k} style={{ position: "absolute", left: x - 80 * k, top: y - 10 * k, overflow: "visible", opacity: o }}>
      <rect x={-74} y={0} width={148} height={262} rx={14} fill="#DDE3EC" stroke="#8A97AD" strokeWidth={4} />
      <rect x={-62} y={14} width={124} height={236} rx={8} fill="#BFE8FF" opacity={0.35 + 0.4 * tit} />
      <rect x={-56} y={20} width={112} height={10} rx={5} fill="#FFFFFF" opacity={tit} />
      <rect x={-60} y={10} width={120} height={60} fill="#FFFFFF" opacity={0.25 * tit} />
      {[90, 160].map((sy) => (
        <rect key={sy} x={-62} y={sy} width={124} height={5} fill="#8A97AD" />
      ))}
      {[-38, -8, 22, 46].map((bx, i) => (
        <rect key={i} x={bx} y={100 - (i % 2) * 6} width={12} height={58 + (i % 2) * 6} rx={5} fill={i % 2 ? "#2FA35A" : "#E9C46A"} opacity={0.9} />
      ))}
      <rect x={58} y={110} width={6} height={60} rx={3} fill="#8A97AD" />
    </svg>
  );
};

// ---------- living soleado con puerta-balcón a la izquierda ----------
// El sol se ve por el vidrio en SOL_BALCON; el haz de luz cae en diagonal hacia la mesa. `sol` 0..1 intensifica la luz.
export const SOL_BALCON: P2 = [168, 360];
export const Balcon: React.FC<{ sol?: number }> = ({ sol = 1 }) => {
  const f = useCurrentFrame();
  const luz = luzDelDia(1);
  const nube = (cx: number, cy: number, s: number) => (
    <g transform={`translate(${cx + ((f * 0.25) % 80)} ${cy}) scale(${s})`} opacity={0.9}>
      <ellipse cx={0} cy={0} rx={60} ry={22} fill="#FFFFFF" />
      <ellipse cx={-26} cy={-14} rx={30} ry={22} fill="#FFFFFF" />
      <ellipse cx={18} cy={-20} rx={34} ry={26} fill="#FFFFFF" />
    </g>
  );
  return (
    <>
      <Pared y={1380} colores={["#F0DCC0", "#D9BE9C"]} zocalo="#B89A78" />
      <CuadroPared x={720} y={330} ancho={250} alto={190} rot={1.5} />
      <Piso y={1380} tipo="madera" colores={["#B07A50", "#7A4E30"]} />
      {/* puerta-balcón */}
      <div style={{ position: "absolute", left: 30, top: 190, width: 460, height: 1200, borderRadius: 10, overflow: "hidden", border: "18px solid #F6F1E8", boxShadow: "0 18px 40px rgba(0,0,0,0.25), inset 0 0 40px rgba(0,0,0,0.12)" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #5FB4EE 0%, #9FD3F6 55%, #DDF1FF 100%)" }} />
        <svg width={460} height={1200} style={{ position: "absolute", inset: 0 }}>
          {nube(250, 250, 1)}
          {nube(-40, 470, 0.8)}
          {/* edificios lejanos */}
          {[[0, 640, 90], [80, 560, 70], [150, 700, 110], [270, 600, 80], [340, 520, 120]].map(([bx, by, bw], i) => (
            <g key={i}>
              <rect x={bx} y={by} width={bw} height={1200 - by} fill={i % 2 ? "#A9C3DA" : "#B9D0E4"} />
              {Array.from({ length: 6 }, (_, j) => (
                <rect key={j} x={bx + 12 + (j % 2) * (bw / 2 - 6)} y={by + 24 + Math.floor(j / 2) * 46} width={bw / 2 - 24} height={22} fill="#DDEBF6" opacity={0.7} />
              ))}
            </g>
          ))}
          {/* baranda del balcón y macetas */}
          <rect x={0} y={880} width={460} height={20} fill="#3A4458" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={10 + i * 40} y={900} width={8} height={300} fill="#3A4458" />
          ))}
          <rect x={0} y={1120} width={460} height={80} fill="#C9B79C" />
        </svg>
        {/* cruz del marco */}
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 16, translate: "-50% 0", background: "#F6F1E8" }} />
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, height: 14, background: "#F6F1E8" }} />
        <div style={{ position: "absolute", left: -60, top: -40, width: 110, height: 1400, rotate: "18deg", background: "rgba(255,255,255,0.12)" }} />
        <div style={{ position: "absolute", left: 360, top: 600, width: 14, height: 70, borderRadius: 7, background: "#B9C3D3" }} />
      </div>
      <Planta x={150} y={1392} escala={0.9} semilla={7} />
      {/* cortina liviana a la derecha de la puerta */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <rect x={10} y={160} width={520} height={16} rx={8} fill="#8A6A4E" />
        <path d={`M 470 170 L 560 170 Q ${548 + ruido(f, 3, 0.5) * 6} 800 ${570 + ruido(f, 4, 0.5) * 8} 1390 L 470 1390 Q 480 800 470 170 Z`} fill="#FFFFFF" opacity={0.55} />
        <path d="M 500 180 Q 494 800 506 1380 M 530 180 Q 524 800 540 1380" stroke="rgba(160,140,120,0.25)" strokeWidth={5} fill="none" />
      </svg>
      <Resplandor x={SOL_BALCON[0]} y={SOL_BALCON[1]} radio={300} color="255,236,170" fuerza={0.55 * sol} />
      {/* sol visto por el vidrio */}
      <div style={{ position: "absolute", left: SOL_BALCON[0] - 46, top: SOL_BALCON[1] - 46, width: 92, height: 92, borderRadius: "50%", background: "#FFF8DC", boxShadow: `0 0 ${60 + 40 * sol}px ${24 + 18 * sol}px rgba(255,240,190,0.85)` }} />
      {/* haz de sol que entra y cae sobre la mesa y el piso */}
      <HazDeLuz desde={[[60, 300], [470, 260]]} hasta={[[520, 1560], [1080, 1180]]} color="255,236,180" fuerza={0.22 + 0.16 * sol} />
      <Polvo zona={[220, 520, 640, 760]} cantidad={26} opacidad={0.45} semilla="balcon" />
      <Planta x={1000} y={1392} escala={1.2} semilla={2} />
      <div style={{ position: "absolute", inset: 0, background: luz.velo, pointerEvents: "none" }} />
    </>
  );
};

// ---------- moléculas ----------
// Preniltiol (3-metil-2-buteno-1-tiol, 3-MBT): (CH3)2C=CH–CH2–SH. Cadena de 5 carbonos + azufre (S) + H.
export const PRENILTIOL_ATOMOS: Atomo[] = [
  { id: "c1", el: "C", p: [-150, -62] },
  { id: "c2", el: "C", p: [-150, 62] },
  { id: "c3", el: "C", p: [-92, 0] },
  { id: "c4", el: "C", p: [-14, -26] },
  { id: "c5", el: "C", p: [56, 14] },
  { id: "s", el: "S", p: [136, -14] },
  { id: "hs", el: "H", p: [192, 20] },
];
export const PRENILTIOL_ENLACES: Enlace[] = [["c1", "c3"], ["c2", "c3"], ["c3", "c4", 2], ["c4", "c5"], ["c5", "s"], ["s", "hs"]];
// Compuesto amargo del lúpulo (isohumulona, simplificada): anillo de 5 con oxígenos y la cadena lateral
// –C(=O)–CH2–CH=C(CH3)2. La luz corta el enlace c5–c6: la cadena (prenilo) queda libre y se une al azufre.
export const CADENA_PRENILO = ["c1", "c2", "c3", "c4", "c5"];
export const ANILLO_LUPULO = ["c6", "o6", "r1", "r2", "r3", "r4", "r5", "o2", "o3", "o5", "r6", "r7"];
const anillo = (i: number): P2 => {
  const a = ((210 + 72 * i) * Math.PI) / 180;
  return [288 + 62 * Math.cos(a), 46 + 62 * Math.sin(a)];
};
export const LUPULO_ATOMOS: Atomo[] = [
  ...PRENILTIOL_ATOMOS.slice(0, 5),
  { id: "c6", el: "C", p: [136, -14] },
  { id: "o6", el: "O", p: [150, -88] },
  { id: "r1", el: "C", p: anillo(0) },
  { id: "r2", el: "C", p: anillo(1) },
  { id: "r3", el: "C", p: anillo(2) },
  { id: "r4", el: "C", p: anillo(3) },
  { id: "r5", el: "C", p: anillo(4) },
  { id: "o2", el: "O", p: [318, -86] },
  { id: "o3", el: "O", p: [424, 24] },
  { id: "o5", el: "O", p: [196, 142] },
  { id: "r6", el: "C", p: [338, 176] },
  { id: "r7", el: "C", p: [410, 204] },
];
export const LUPULO_ENLACES: Enlace[] = [
  ["c1", "c3"], ["c2", "c3"], ["c3", "c4", 2], ["c4", "c5"], ["c5", "c6"], ["c6", "o6", 2], ["c6", "r1"],
  ["r1", "r2"], ["r2", "r3"], ["r3", "r4"], ["r4", "r5"], ["r5", "r1"], ["r2", "o2", 2], ["r3", "o3"], ["r5", "o5"], ["r4", "r6"], ["r6", "r7"],
];
