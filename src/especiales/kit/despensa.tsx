// Despensa natural: frascos de vidrio con semillas, legumbres, granos y frutos secos; semillas sueltas y cuencos.
// Todas las piezas devuelven un <g> para usar DENTRO de un <svg> (coordenadas de pantalla si el svg es 1080 × 1920),
// con (x, y) = centro de la BASE (lo que apoya en la repisa o la mesada).
import React, { useId, useMemo } from "react";
import { random } from "remotion";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";

type Forma = "punto" | "ovalo" | "disco" | "gota" | "copo" | "nuez" | "liquido" | "polvo";
type Conf = { base: string; granos: string[]; forma: Forma; tam: number; alargado?: number; raya?: string };

export const CONTENIDOS = {
  chia: { base: "#3B3530", granos: ["#2A2522", "#5A524B", "#8C8178", "#B5AA9C"], forma: "ovalo", tam: 3.4, alargado: 1.45 },
  lino: { base: "#7A4E2C", granos: ["#8E5A33", "#6A4024", "#A8743F"], forma: "gota", tam: 5, alargado: 1.7 },
  lentejas: { base: "#C9763A", granos: ["#D9874A", "#B8652E", "#E39A5C"], forma: "disco", tam: 7.5 },
  garbanzos: { base: "#D2A86E", granos: ["#E3C08A", "#C99E63", "#EBCB98"], forma: "disco", tam: 12.5 },
  porotos: { base: "#6E2A27", granos: ["#8E3A33", "#6A2622", "#A34A3F"], forma: "ovalo", tam: 11, alargado: 1.55 },
  almendras: { base: "#8E5630", granos: ["#A86A3C", "#8A5230", "#B87A48"], forma: "gota", tam: 15, alargado: 1.55 },
  avena: { base: "#DCC797", granos: ["#EAD9B2", "#D4BD8A", "#F2E4C4"], forma: "copo", tam: 9.5 },
  quinoa: { base: "#E2CDA0", granos: ["#F0E0BA", "#D8C08C", "#C98C6A", "#E9D7AE"], forma: "punto", tam: 3.8 },
  arroz: { base: "#ECE5D3", granos: ["#F7F2E6", "#E2DACA", "#FFFFFF"], forma: "ovalo", tam: 5.5, alargado: 2.3 },
  girasol: { base: "#3E3A36", granos: ["#3E3A36", "#4D4843", "#36322E"], forma: "gota", tam: 9, alargado: 1.9, raya: "#D9D2C4" },
  zapallo: { base: "#5F7A3B", granos: ["#6F8B45", "#7E9A52", "#5A7436"], forma: "gota", tam: 11, alargado: 1.6 },
  nueces: { base: "#8C5E36", granos: ["#A87446", "#8C5E36", "#C08B56"], forma: "nuez", tam: 17 },
  miel: { base: "#D9962E", granos: [], forma: "liquido", tam: 0 },
  harina: { base: "#F3EEE2", granos: ["#FFFFFF", "#E8E1D0"], forma: "polvo", tam: 2.5 },
} satisfies Record<string, Conf>;
export type Contenido = keyof typeof CONTENIDOS;

// Un grano (centrado en 0,0).
const Grano: React.FC<{ forma: Forma; tam: number; color: string; alargado?: number; raya?: string }> = ({ forma, tam, color, alargado = 1.4, raya }) => {
  switch (forma) {
    case "punto":
      return <circle r={tam * 0.55} fill={color} />;
    case "ovalo":
      return (
        <>
          <ellipse rx={(tam * alargado) / 2} ry={tam / 2} fill={color} />
          <ellipse cx={-tam * 0.15} cy={-tam * 0.14} rx={tam * 0.22} ry={tam * 0.12} fill="rgba(255,255,255,0.28)" />
        </>
      );
    case "disco":
      return (
        <>
          <circle r={tam / 2} fill={color} />
          <circle cx={-tam * 0.14} cy={-tam * 0.14} r={tam * 0.16} fill="rgba(255,255,255,0.3)" />
          <circle r={tam / 2} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={Math.max(0.6, tam * 0.06)} />
        </>
      );
    case "gota": {
      const l = (tam * alargado) / 2;
      const a = tam / 2;
      return (
        <>
          <path d={`M ${-l} 0 Q ${-l * 0.2} ${-a * 1.1} ${l} 0 Q ${-l * 0.2} ${a * 1.1} ${-l} 0 Z`} fill={color} />
          {raya ? <path d={`M ${-l * 0.7} 0 L ${l * 0.8} 0`} stroke={raya} strokeWidth={Math.max(0.8, tam * 0.12)} opacity={0.8} /> : null}
          <path d={`M ${-l * 0.5} ${-a * 0.25} Q 0 ${-a * 0.6} ${l * 0.5} ${-a * 0.2}`} stroke="rgba(255,255,255,0.3)" strokeWidth={Math.max(0.8, tam * 0.1)} fill="none" />
        </>
      );
    }
    case "copo":
      return <path d={`M ${-tam * 0.55} ${-tam * 0.1} Q ${-tam * 0.2} ${-tam * 0.5} ${tam * 0.5} ${-tam * 0.25} Q ${tam * 0.62} ${tam * 0.3} ${0} ${tam * 0.4} Q ${-tam * 0.6} ${tam * 0.32} ${-tam * 0.55} ${-tam * 0.1} Z`} fill={color} stroke="rgba(120,90,40,0.18)" strokeWidth={0.8} />;
    case "nuez":
      return (
        <>
          <path d={`M ${-tam * 0.5} 0 C ${-tam * 0.5} ${-tam * 0.45} ${-tam * 0.1} ${-tam * 0.55} 0 ${-tam * 0.3} C ${tam * 0.1} ${-tam * 0.55} ${tam * 0.5} ${-tam * 0.45} ${tam * 0.5} 0 C ${tam * 0.5} ${tam * 0.45} ${tam * 0.1} ${tam * 0.55} 0 ${tam * 0.3} C ${-tam * 0.1} ${tam * 0.55} ${-tam * 0.5} ${tam * 0.45} ${-tam * 0.5} 0 Z`} fill={color} />
          <path d={`M ${-tam * 0.3} ${-tam * 0.12} Q 0 ${tam * 0.05} ${tam * 0.3} ${-tam * 0.12} M ${-tam * 0.28} ${tam * 0.14} Q 0 ${-tam * 0.02} ${tam * 0.28} ${tam * 0.14}`} stroke="rgba(60,35,15,0.4)" strokeWidth={tam * 0.06} fill="none" strokeLinecap="round" />
        </>
      );
    default:
      return <circle r={tam / 2} fill={color} />;
  }
};

// Reparte granos dentro de un rectángulo (determinista).
const repartir = (semilla: string, x0: number, y0: number, ancho: number, alto: number, tam: number, maximo = 700) => {
  if (tam <= 0 || ancho <= 0 || alto <= 0) return [] as { x: number; y: number; rot: number; c: number }[];
  const paso = tam * 0.95;
  const n = Math.min(maximo, Math.round((ancho * alto) / (paso * paso)));
  return Array.from({ length: n }, (_, i) => ({
    x: x0 + random(`${semilla}x${i}`) * ancho,
    y: y0 + random(`${semilla}y${i}`) * alto,
    rot: random(`${semilla}r${i}`) * 360,
    c: random(`${semilla}c${i}`),
  })).sort((a, b) => a.y - b.y);
};

const TAPAS = {
  madera: { cuerpo: "#A87444", sombra: "#7E5330", luz: "#C99566" },
  corcho: { cuerpo: "#C9A27A", sombra: "#A6815B", luz: "#DDBE98" },
  metal: { cuerpo: "#B9B3A7", sombra: "#8E887C", luz: "#E2DDD2" },
  tela: { cuerpo: "#C7944A", sombra: "#9E7336", luz: "#E2BC7E" },
};

// Frasco de vidrio con contenido. `nivel` 0..1 (cuánto está lleno), `tapa` madera/corcho/metal/tela (tela = paño atado),
// `etiqueta` (texto corto en una etiqueta de papel kraft), `brillo` (reflejos del vidrio 0..1).
export const FrascoVidrio: React.FC<{
  x: number;
  y: number;
  ancho?: number;
  alto?: number;
  contenido: Contenido;
  nivel?: number;
  tapa?: keyof typeof TAPAS;
  etiqueta?: string;
  brillo?: number;
  rot?: number;
}> = ({ x, y, ancho = 120, alto = 190, contenido, nivel = 0.82, tapa = "madera", etiqueta, brillo = 1, rot = 0 }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const conf: Conf = CONTENIDOS[contenido];
  const w = ancho;
  const hTapa = alto * 0.1;
  const hCuello = alto * 0.05;
  const hCuerpo = alto - hTapa - hCuello;
  const rb = w * 0.12; // radio de las esquinas
  const anchoCuello = w * 0.8;
  const ins = Math.max(4, w * 0.045); // espesor del vidrio
  const altoLleno = (hCuerpo - ins * 2) * Math.max(0, Math.min(1, nivel));
  const yTope = -ins - altoLleno;
  const granos = useMemo(
    () => repartir(`${id}${contenido}`, -w / 2, yTope - conf.tam, w, altoLleno + conf.tam * 1.5, conf.tam),
    [id, contenido, w, yTope, altoLleno, conf.tam],
  );
  const cuerpo = `M ${-w / 2 + rb} 0 L ${w / 2 - rb} 0 Q ${w / 2} 0 ${w / 2} ${-rb} L ${w / 2} ${-hCuerpo + rb * 1.4} Q ${w / 2} ${-hCuerpo} ${anchoCuello / 2} ${-hCuerpo} L ${-anchoCuello / 2} ${-hCuerpo} Q ${-w / 2} ${-hCuerpo} ${-w / 2} ${-hCuerpo + rb * 1.4} L ${-w / 2} ${-rb} Q ${-w / 2} 0 ${-w / 2 + rb} 0 Z`;
  const t = TAPAS[tapa];
  const yTapa = -hCuerpo - hCuello - hTapa;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <clipPath id={`${id}-in`}>
          <path d={cuerpo} transform={`translate(0 ${-ins * 0.2}) scale(${(w - ins * 2) / w} ${(hCuerpo - ins) / hCuerpo})`} />
        </clipPath>
        <linearGradient id={`${id}-miel`} x1="0" x2="1">
          <stop offset="0%" stopColor="#B87318" />
          <stop offset="45%" stopColor="#E8A93E" />
          <stop offset="100%" stopColor="#A8650F" />
        </linearGradient>
      </defs>
      {/* sombra de contacto */}
      <ellipse cx={0} cy={2} rx={w * 0.55} ry={w * 0.07} fill="rgba(60,40,20,0.28)" />
      {/* contenido */}
      <g clipPath={`url(#${id}-in)`}>
        {conf.forma === "liquido" ? (
          <>
            <rect x={-w / 2} y={yTope} width={w} height={altoLleno + ins} fill={`url(#${id}-miel)`} />
            <ellipse cx={0} cy={yTope} rx={w / 2} ry={w * 0.05} fill="#F2C063" opacity={0.8} />
          </>
        ) : (
          <>
            <rect x={-w / 2} y={yTope + conf.tam * 0.6} width={w} height={altoLleno + ins} fill={conf.base} />
            {conf.forma === "polvo" ? (
              <path d={`M ${-w / 2} ${yTope + 6} Q ${-w / 4} ${yTope - 8} 0 ${yTope + 2} Q ${w / 4} ${yTope + 10} ${w / 2} ${yTope - 2} L ${w / 2} ${yTope + 20} L ${-w / 2} ${yTope + 20} Z`} fill={conf.base} />
            ) : (
              granos.map((g, i) => (
                <g key={i} transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(0)})`}>
                  <Grano forma={conf.forma} tam={conf.tam} color={conf.granos[Math.floor(g.c * conf.granos.length)]} alargado={conf.alargado} raya={conf.raya} />
                </g>
              ))
            )}
          </>
        )}
        {/* el vidrio tiñe apenas lo de adentro */}
        <rect x={-w / 2} y={-hCuerpo} width={w} height={hCuerpo} fill="rgba(210,230,215,0.10)" />
      </g>
      {/* vidrio */}
      <path d={cuerpo} fill="rgba(235,245,238,0.16)" stroke="rgba(95,110,90,0.55)" strokeWidth={Math.max(2, w * 0.022)} />
      <path d={cuerpo} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={Math.max(1, w * 0.01)} transform={`translate(0 ${-ins * 0.3}) scale(${(w - ins * 1.6) / w} ${(hCuerpo - ins * 0.8) / hCuerpo})`} opacity={0.6} />
      {brillo > 0 ? (
        <g opacity={brillo}>
          <rect x={-w / 2 + w * 0.1} y={-hCuerpo + rb * 1.2} width={w * 0.075} height={hCuerpo - rb * 2.4} rx={w * 0.04} fill="rgba(255,255,255,0.55)" />
          <rect x={-w / 2 + w * 0.21} y={-hCuerpo + rb * 1.6} width={w * 0.03} height={hCuerpo * 0.45} rx={w * 0.015} fill="rgba(255,255,255,0.4)" />
          <rect x={w / 2 - w * 0.13} y={-hCuerpo * 0.62} width={w * 0.04} height={hCuerpo * 0.4} rx={w * 0.02} fill="rgba(255,255,255,0.25)" />
        </g>
      ) : null}
      {/* cuello */}
      <rect x={-anchoCuello / 2} y={-hCuerpo - hCuello} width={anchoCuello} height={hCuello + 2} fill="rgba(235,245,238,0.25)" stroke="rgba(95,110,90,0.5)" strokeWidth={Math.max(2, w * 0.02)} />
      {/* tapa */}
      {tapa === "tela" ? (
        <g>
          <path d={`M ${-anchoCuello / 2 - w * 0.08} ${yTapa + hTapa * 1.5} Q ${-anchoCuello / 2} ${yTapa - hTapa * 0.3} 0 ${yTapa - hTapa * 0.2} Q ${anchoCuello / 2} ${yTapa - hTapa * 0.3} ${anchoCuello / 2 + w * 0.08} ${yTapa + hTapa * 1.5} Z`} fill={t.cuerpo} />
          <path d={`M ${-anchoCuello / 2} ${yTapa + hTapa * 1.1} L ${anchoCuello / 2} ${yTapa + hTapa * 1.1}`} stroke="#7E5330" strokeWidth={Math.max(2, w * 0.03)} />
          {[-0.3, 0, 0.3].map((u, i) => <circle key={i} cx={u * anchoCuello} cy={yTapa + hTapa * 0.5} r={w * 0.018} fill={t.luz} />)}
        </g>
      ) : (
        <g>
          <rect x={-anchoCuello / 2 - w * 0.03} y={yTapa} width={anchoCuello + w * 0.06} height={hTapa + 2} rx={w * 0.04} fill={t.cuerpo} />
          <rect x={-anchoCuello / 2 - w * 0.03} y={yTapa} width={anchoCuello + w * 0.06} height={hTapa * 0.32} rx={w * 0.04} fill={t.luz} />
          <rect x={-anchoCuello / 2 - w * 0.03} y={yTapa + hTapa * 0.72} width={anchoCuello + w * 0.06} height={hTapa * 0.3} fill={t.sombra} opacity={0.7} />
          {tapa === "madera" ? <path d={`M ${-anchoCuello * 0.35} ${yTapa + hTapa * 0.5} Q 0 ${yTapa + hTapa * 0.3} ${anchoCuello * 0.35} ${yTapa + hTapa * 0.55}`} stroke={t.sombra} strokeWidth={Math.max(1, w * 0.012)} fill="none" opacity={0.6} /> : null}
          {tapa === "corcho" ? [0.2, 0.45, 0.7].map((u, i) => <circle key={i} cx={-anchoCuello / 2 + u * anchoCuello * 1.1} cy={yTapa + hTapa * (0.45 + 0.2 * (i % 2))} r={w * 0.012} fill={t.sombra} />) : null}
          {tapa === "metal" ? [0.2, 0.4, 0.6, 0.8].map((u, i) => <line key={i} x1={-anchoCuello / 2 + u * anchoCuello} x2={-anchoCuello / 2 + u * anchoCuello} y1={yTapa + 2} y2={yTapa + hTapa} stroke={t.sombra} strokeWidth={Math.max(1, w * 0.01)} opacity={0.5} />) : null}
        </g>
      )}
      {/* etiqueta de papel kraft */}
      {etiqueta ? (
        <g transform={`translate(0 ${-hCuerpo * 0.5})`}>
          <rect x={-w * 0.36} y={-w * 0.14} width={w * 0.72} height={w * 0.28} rx={w * 0.03} fill="#E9D9B8" stroke="rgba(120,90,50,0.45)" strokeWidth={Math.max(1, w * 0.012)} />
          <text x={0} y={w * 0.045} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={Math.min(w * 0.13, (w * 0.66) / Math.max(4, etiqueta.length) * 1.7)} fill={COLOR.primario}>
            {etiqueta}
          </text>
        </g>
      ) : null}
    </g>
  );
};

// Semillas sueltas sobre una superficie: (x, y) = centro, repartidas en una elipse de `ancho` × `alto`.
// `aparece` 0..1 las hace caer de a una (cada una con su retardo) para animar «se vuelcan».
export const Semillas: React.FC<{ x: number; y: number; tipo: Contenido; cantidad?: number; ancho?: number; alto?: number; aparece?: number; escala?: number; semilla?: string }> = ({
  x,
  y,
  tipo,
  cantidad = 24,
  ancho = 160,
  alto = 40,
  aparece = 1,
  escala = 1,
  semilla = "sem",
}) => {
  const conf: Conf = CONTENIDOS[tipo];
  if (conf.forma === "liquido" || conf.forma === "polvo") return null;
  return (
    <g>
      {Array.from({ length: cantidad }, (_, i) => {
        const a = random(`${semilla}a${i}`) * Math.PI * 2;
        const r = Math.sqrt(random(`${semilla}r${i}`));
        const px = x + Math.cos(a) * r * ancho * 0.5;
        const py = y + Math.sin(a) * r * alto * 0.5;
        const retardo = random(`${semilla}d${i}`) * 0.6;
        const u = Math.max(0, Math.min(1, (aparece - retardo) / 0.4));
        if (u <= 0) return null;
        const caida = (1 - u) * (1 - u) * 140;
        return (
          <g key={i} transform={`translate(${px.toFixed(1)} ${(py - caida).toFixed(1)}) rotate(${(random(`${semilla}g${i}`) * 360).toFixed(0)}) scale(${escala})`} opacity={Math.min(1, u * 3)}>
            <ellipse cx={1} cy={conf.tam * 0.35} rx={conf.tam * 0.6} ry={conf.tam * 0.2} fill="rgba(60,40,20,0.2)" />
            <Grano forma={conf.forma} tam={conf.tam} color={conf.granos[Math.floor(random(`${semilla}c${i}`) * conf.granos.length)]} alargado={conf.alargado} raya={conf.raya} />
          </g>
        );
      })}
    </g>
  );
};

// Cuenco de cerámica con un montoncito de contenido. (x, y) = centro de la base.
export const Cuenco: React.FC<{ x: number; y: number; ancho?: number; contenido?: Contenido; color?: string; borde?: string }> = ({ x, y, ancho = 170, contenido = "almendras", color = "#E8DDC8", borde = COLOR.secundario }) => {
  const conf: Conf = CONTENIDOS[contenido];
  const w = ancho;
  const h = w * 0.42;
  const montones = useMemo(() => repartir(`cu${contenido}${w}`, -w * 0.38, -h - conf.tam * 2.2, w * 0.76, conf.tam * 2.6, conf.tam, 160), [contenido, w, h, conf.tam]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={2} rx={w * 0.42} ry={w * 0.06} fill="rgba(60,40,20,0.28)" />
      {conf.forma !== "liquido" && conf.forma !== "polvo"
        ? montones
            .filter((g) => Math.abs(g.x) < w * 0.4 * (1 - Math.max(0, (-h - g.y) / (conf.tam * 2.4)) * 0.5))
            .map((g, i) => (
              <g key={i} transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(0)})`}>
                <Grano forma={conf.forma} tam={conf.tam} color={conf.granos[Math.floor(g.c * conf.granos.length)]} alargado={conf.alargado} raya={conf.raya} />
              </g>
            ))
        : null}
      <path d={`M ${-w / 2} ${-h} Q ${-w / 2} 0 ${-w * 0.2} 0 L ${w * 0.2} 0 Q ${w / 2} 0 ${w / 2} ${-h} Z`} fill={color} />
      <path d={`M ${w * 0.18} ${-h} Q ${w / 2} ${-h} ${w * 0.44} ${-h * 0.4} Q ${w * 0.36} ${-h * 0.05} ${w * 0.2} 0`} fill="rgba(90,70,40,0.12)" />
      <ellipse cx={0} cy={-h} rx={w / 2} ry={w * 0.07} fill="none" stroke={borde} strokeWidth={Math.max(3, w * 0.03)} />
      <path d={`M ${-w * 0.42} ${-h * 0.55} Q 0 ${-h * 0.35} ${w * 0.42} ${-h * 0.55}`} stroke={borde} strokeWidth={Math.max(2, w * 0.018)} fill="none" opacity={0.7} />
    </g>
  );
};
