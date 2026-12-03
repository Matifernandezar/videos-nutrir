// Escenario de la marca Nutrir: alacena luminosa en tonos cálidos con repisas de madera, frascos de vidrio
// (semillas, legumbres, granos, frutos secos, miel), el cuadro «Nutrir · Productos Naturales» y la mesada.
// Capas (para que un personaje quede entre la pared y la mesada):
//   <AlacenaNutrir mesada={false} />  →  personaje (de pie detrás de la mesada)  →  <MesadaAlacena />
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { COLOR, NUTRIR } from "../../marca/tema";
import { LogoNutrir } from "../../componentes/LogoNutrir";
import { Cuenco, FrascoVidrio, Semillas, type Contenido } from "../kit/despensa";
import { HazDeLuz, Resplandor } from "../kit/ambiente";
import { Planta } from "../kit/decorado";
import { ruido } from "../kit/animacion";

type P2 = [number, number];

// Coordenadas del escenario (pantalla 1080 × 1920).
export const REPISAS_Y = [760, 1040] as const; // tope de cada repisa (los frascos apoyan acá)
export const MESADA_ALACENA_Y = 1290; // tope de la mesada (los objetos apoyan acá)
export const CUADRO_NUTRIR: P2 = [540, 330]; // centro del cuadro de la marca
export const LUZ_ALACENA: P2 = [-80, 120]; // de dónde entra el sol

const MADERA = { tapa: "#B98352", canto: "#8E5F35", luz: "#D7A574", oscura: "#6E4526" };

type FrascoConf = { x: number; ancho: number; alto: number; contenido: Contenido; etiqueta?: string; tapa?: "madera" | "corcho" | "metal" | "tela"; nivel?: number };
export const FRASCOS_ARRIBA: FrascoConf[] = [
  { x: 150, ancho: 118, alto: 215, contenido: "chia", etiqueta: "Chía", tapa: "madera" },
  { x: 288, ancho: 122, alto: 180, contenido: "lentejas", etiqueta: "Lentejas", tapa: "corcho" },
  { x: 432, ancho: 132, alto: 236, contenido: "avena", etiqueta: "Avena", tapa: "madera", nivel: 0.7 },
  { x: 575, ancho: 110, alto: 160, contenido: "quinoa", etiqueta: "Quinoa", tapa: "tela" },
  { x: 722, ancho: 132, alto: 205, contenido: "garbanzos", etiqueta: "Garbanzos", tapa: "madera" },
  { x: 875, ancho: 120, alto: 172, contenido: "almendras", etiqueta: "Almendras", tapa: "corcho", nivel: 0.75 },
];
export const FRASCOS_ABAJO: FrascoConf[] = [
  { x: 160, ancho: 128, alto: 200, contenido: "porotos", etiqueta: "Porotos", tapa: "madera" },
  { x: 305, ancho: 108, alto: 150, contenido: "lino", etiqueta: "Lino", tapa: "metal" },
  { x: 640, ancho: 116, alto: 196, contenido: "arroz", etiqueta: "Arroz", tapa: "corcho", nivel: 0.68 },
  { x: 785, ancho: 112, alto: 158, contenido: "girasol", etiqueta: "Girasol", tapa: "tela" },
  { x: 918, ancho: 100, alto: 138, contenido: "miel", etiqueta: "Miel", tapa: "madera", nivel: 0.86 },
];

// Repisa de madera con ménsulas de hierro (dentro de un <svg>). y = tope.
const Repisa: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <g>
    <rect x={x0 + 6} y={y + 28} width={x1 - x0 - 12} height={26} fill="rgba(90,60,30,0.16)" rx={6} />
    {[x0 + 110, x1 - 110].map((mx, i) => (
      <path key={i} d={`M ${mx - 9} ${y + 26} L ${mx - 9} ${y + 96} M ${mx - 9} ${y + 30} Q ${mx + 48} ${y + 34} ${mx + 52} ${y + 30} M ${mx - 9} ${y + 92} Q ${mx + 40} ${y + 80} ${mx + 50} ${y + 32}`} stroke="#3A3226" strokeWidth={9} fill="none" strokeLinecap="round" />
    ))}
    <rect x={x0} y={y} width={x1 - x0} height={30} rx={5} fill={MADERA.tapa} />
    <rect x={x0} y={y} width={x1 - x0} height={6} rx={3} fill={MADERA.luz} />
    <rect x={x0} y={y + 20} width={x1 - x0} height={10} rx={3} fill={MADERA.canto} />
    {[0.18, 0.43, 0.71].map((u, i) => (
      <path key={i} d={`M ${x0 + u * (x1 - x0)} ${y + 12} q 60 -4 120 2`} stroke={MADERA.canto} strokeWidth={2} fill="none" opacity={0.45} />
    ))}
  </g>
);

// Cuadro de la marca: marco de madera, paspartú marfil y el logo. (x, y) = centro.
export const CuadroMarca: React.FC<{ x: number; y: number; tam?: number; rot?: number; brillo?: number }> = ({ x, y, tam = 400, rot = 0, brillo = 1 }) => {
  const marco = tam * 0.07;
  return (
    <div style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2, width: tam, height: tam, rotate: `${rot}deg`, borderRadius: tam * 0.025, background: `linear-gradient(135deg, ${MADERA.luz} 0%, ${MADERA.tapa} 40%, ${MADERA.canto} 100%)`, boxShadow: "0 18px 34px rgba(90,60,30,0.28), 0 4px 8px rgba(90,60,30,0.2)" }}>
      <div style={{ position: "absolute", inset: marco, borderRadius: tam * 0.012, background: NUTRIR.marfil, boxShadow: "inset 0 3px 10px rgba(90,60,30,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LogoNutrir diametro={tam - marco * 2 - tam * 0.1} sombra={false} />
      </div>
      {/* reflejo del vidrio */}
      <div style={{ position: "absolute", inset: marco, borderRadius: tam * 0.012, background: "linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.32) 42%, rgba(255,255,255,0) 54%)", opacity: brillo }} />
    </div>
  );
};

// Pared, luz, cuadro, repisas con frascos y (opcional) la mesada.
export const AlacenaNutrir: React.FC<{ luz?: number; mesada?: boolean; cuadro?: boolean; frascosArriba?: FrascoConf[]; frascosAbajo?: FrascoConf[] }> = ({
  luz = 1,
  mesada = true,
  cuadro = true,
  frascosArriba = FRASCOS_ARRIBA,
  frascosAbajo = FRASCOS_ABAJO,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {/* pared de revoque cálido */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #F8F0DF 0%, #F1E4C8 55%, #E8D7B6 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 34 }, (_, i) => (
          <ellipse key={i} cx={random(`pa${i}`) * 1080} cy={random(`pb${i}`) * 1300} rx={40 + random(`pc${i}`) * 90} ry={14 + random(`pd${i}`) * 30} fill="#D9C39A" opacity={0.08 + random(`pe${i}`) * 0.06} />
        ))}
        {/* azulejos de la franja de la mesada */}
        {Array.from({ length: 9 }, (_, i) =>
          Array.from({ length: 2 }, (_, j) => (
            <rect key={`${i}-${j}`} x={-20 + i * 126} y={MESADA_ALACENA_Y - 140 + j * 66} width={122} height={62} rx={6} fill={j % 2 === i % 2 ? "#EFE3C9" : "#E9DABC"} stroke="#D9C59E" strokeWidth={3} />
          )),
        )}
      </svg>
      {/* sol que entra desde la izquierda */}
      <HazDeLuz desde={[[-60, 80], [-60, 520]]} hasta={[[900, 1300], [520, 1500]]} color="255,226,170" fuerza={0.18 * luz} />
      <Resplandor x={160} y={260} radio={620} color="255,214,150" fuerza={0.22 * luz} />
      {cuadro ? <CuadroMarca x={CUADRO_NUTRIR[0]} y={CUADRO_NUTRIR[1]} tam={400} rot={-0.8 + ruido(f, 3, 0.2) * 0.1} /> : null}
      {/* plantas colgadas / apoyadas arriba de la repisa */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Repisa x0={60} x1={1020} y={REPISAS_Y[0]} />
        {frascosArriba.map((c, i) => (
          <FrascoVidrio key={`a${i}`} x={c.x} y={REPISAS_Y[0]} ancho={c.ancho} alto={c.alto} contenido={c.contenido} etiqueta={c.etiqueta} tapa={c.tapa} nivel={c.nivel} />
        ))}
        <Repisa x0={60} x1={1020} y={REPISAS_Y[1]} />
        {frascosAbajo.map((c, i) => (
          <FrascoVidrio key={`b${i}`} x={c.x} y={REPISAS_Y[1]} ancho={c.ancho} alto={c.alto} contenido={c.contenido} etiqueta={c.etiqueta} tapa={c.tapa} nivel={c.nivel} />
        ))}
        <Cuenco x={470} y={REPISAS_Y[1]} ancho={180} contenido="nueces" />
      </svg>
      <Planta x={978} y={REPISAS_Y[0] - 70 * 0.55} escala={0.55} semilla={4} tono={[COLOR.secundario, COLOR.primario]} />
      {mesada ? <MesadaAlacena /> : null}
    </AbsoluteFill>
  );
};

// Mesada de madera con tabla, semillas sueltas, un frasco chico y una maceta de albahaca. Va por delante del personaje.
// `semillas` 0..1 anima las semillas que caen sobre la tabla.
export const MesadaAlacena: React.FC<{ semillas?: number; objetos?: boolean }> = ({ semillas = 1, objetos = true }) => {
  const y = MESADA_ALACENA_Y;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* mueble bajo (puertas pintadas en marfil con tiradores de madera) */}
        <rect x={0} y={y + 44} width={1080} height={1920 - y} fill="#E9DDC2" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={24 + i * 264} y={y + 80} width={240} height={520} rx={12} fill="#F2E8D2" stroke="#D6C49F" strokeWidth={4} />
            <rect x={48 + i * 264} y={y + 104} width={192} height={472} rx={8} fill="none" stroke="#E0D0AE" strokeWidth={3} />
            <rect x={(i % 2 === 0 ? 206 : 46) + i * 264} y={y + 300} width={14} height={70} rx={7} fill={MADERA.canto} />
          </g>
        ))}
        <rect x={0} y={y + 44} width={1080} height={26} fill="rgba(90,60,30,0.18)" />
        {/* tapa de madera */}
        <rect x={-10} y={y} width={1100} height={48} rx={6} fill={MADERA.tapa} />
        <rect x={-10} y={y} width={1100} height={9} fill={MADERA.luz} />
        <rect x={-10} y={y + 34} width={1100} height={14} fill={MADERA.canto} />
        {objetos ? (
          <>
            {/* tabla de picar con semillas */}
            <ellipse cx={420} cy={y + 6} rx={230} ry={14} fill="rgba(90,60,30,0.25)" />
            <rect x={190} y={y - 24} width={460} height={26} rx={13} fill="#C9935F" />
            <rect x={190} y={y - 24} width={460} height={7} rx={4} fill="#DDB07E" />
            <circle cx={620} cy={y - 11} r={7} fill="#8E5F35" />
            <Semillas x={360} y={y - 30} tipo="zapallo" cantidad={14} ancho={170} alto={10} aparece={semillas} semilla="me-z" />
            <Semillas x={480} y={y - 30} tipo="girasol" cantidad={12} ancho={150} alto={10} aparece={semillas} semilla="me-g" />
            <Semillas x={300} y={y - 28} tipo="chia" cantidad={40} ancho={120} alto={8} aparece={semillas} semilla="me-c" />
            <FrascoVidrio x={110} y={y + 2} ancho={96} alto={130} contenido="zapallo" tapa="corcho" etiqueta="Zapallo" />
          </>
        ) : null}
      </svg>
      {objetos ? <Planta x={880} y={y - 70 * 0.62} escala={0.62} semilla={7} tono={[COLOR.secundario, COLOR.primario]} /> : null}
    </AbsoluteFill>
  );
};
