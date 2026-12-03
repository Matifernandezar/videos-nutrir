// Arte de la serie de ficción «3:33»: título, living de noche con la tele, puerta del departamento vista desde adentro,
// pasillo del edificio (lo que se ve por la mirilla) y el plato con la nota. Sirve para todos los capítulos.
import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO, FUENTE_TITULO } from "../../marca/fuentes";
import { Brillo, Celular, Microondas, Noche, RelojAgujas, RelojDigital, TeleEstatica, limitar, luzTele, titilar } from "../kit";
import { IconoRed } from "../cafe/arte";
import { LivingFondo, SillonAtras, SillonFrente } from "../matute/arte2";
import { Plato, RelojPared } from "../brownie/arte";

import canal from "../../../config/canal.json";
type P2 = [number, number];
export const ROJO = "#FF3B3B";
export const RELOJ_LIVING: P2 = [830, 600];
export const TELE: P2 = [880, 850]; // colgada en la pared, por encima del respaldo del sillón (que llega a y = 960)
export const SILLON: P2 = [440, 1040];

// ---------- título de la serie: «3:33» en display rojo que se enciende titilando ----------
export const TituloSerie: React.FC<{ capitulo: number; o: number; desde: number; y?: number; subtitulo?: string }> = ({ capitulo, o, desde, y = 330, subtitulo }) => {
  const f = useCurrentFrame();
  const enciende = f - desde < 14 ? titilar(f, 9, 1) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: o }}>
      <div style={{ opacity: enciende }}>
        <RelojDigital texto="3:33" alto={230} color={ROJO} brillo={1.2} />
      </div>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 40, letterSpacing: 14, color: "#F4F7FB", textShadow: "0 0 20px rgba(255,59,59,0.6)" }}>CAPÍTULO {capitulo}</div>
      {subtitulo ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 32, letterSpacing: 4, color: "rgba(244,247,251,0.7)" }}>{subtitulo}</div> : null}
    </div>
  );
};

// ---------- living de noche (mismo encuadre que el living de Matute) ----------
// `lampara` 0..1; `tele` 0..1 (prendida con estática); `horas` del reloj de pared. Va DEBAJO del sillón y los personajes.
// `programa` = la tele muestra una película tranquila (a las 23 h) en vez de estática.
export const LivingNoche: React.FC<{ lampara?: number; tele?: number; horas?: number; programa?: boolean }> = ({ lampara = 0, tele = 1, horas = 3.55, programa = false }) => (
  <>
    <LivingFondo dia={0} lampara={lampara} perchero={false} />
    <RelojPared x={RELOJ_LIVING[0]} y={RELOJ_LIVING[1]} horas={horas} />
    <TeleEstatica x={TELE[0]} y={TELE[1]} ancho={280} encendida={tele} id="tele-living" mueble={false} colgada imagen={programa ? <ProgramaTele /> : undefined} />
  </>
);

// Imagen tranquila en la tele: cielo nocturno con luna, mar y una lucecita que se mueve (película de fondo).
export const ProgramaTele: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", background: "linear-gradient(180deg, #2B4C8C 0%, #6B6FB0 55%, #1C2B55 56%, #0E1838 100%)" }}>
      <div style={{ position: "absolute", left: "68%", top: "16%", width: "14%", aspectRatio: "1", borderRadius: "50%", background: "#F4EED8", boxShadow: "0 0 24px #F4EED8" }} />
      <div style={{ position: "absolute", left: `${(20 + ((f * 0.15) % 60)).toFixed(1)}%`, top: "70%", width: "18%", height: "5%", borderRadius: 6, background: "#0A0F22" }} />
      <div style={{ position: "absolute", left: "60%", top: "58%", width: "30%", height: "3%", background: "rgba(244,238,216,0.5)", filter: "blur(2px)" }} />
    </div>
  );
};

// Luz de la tele sobre el living (va ARRIBA del tono de noche).
export const LuzTeleLiving: React.FC<{ tele?: number; fuerza?: number }> = ({ tele = 1, fuerza = 1 }) => {
  const f = useCurrentFrame();
  const l = luzTele(f, 2) * tele * fuerza;
  return (
    <>
      <Brillo x={TELE[0]} y={TELE[1]} radio={260} fuerza={0.55 * l} color="180,205,255" />
      <Brillo x={TELE[0] - 260} y={TELE[1] - 40} radio={720} fuerza={0.2 * l} color="150,180,255" achatado={0.8} />
    </>
  );
};

// Sillón sin nadie (con un almohadón hundido y migas en el plato del costado).
// Sillón sin nadie: almohadón hundido donde estaba Matute y el plato con migas APOYADO en el asiento.
export const SillonVacio: React.FC<{ plato?: boolean }> = ({ plato = true }) => (
  <>
    <SillonAtras />
    <SillonFrente taza={false} />
    <div style={{ position: "absolute", left: SILLON[0] - 230, top: 1236, width: 300, height: 34, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,0,0,0.32), rgba(0,0,0,0) 70%)" }} />
    {plato ? (
      <div style={{ position: "absolute", left: 600 - 100, top: 1250 - 86 }}>
        <Plato porciones={0} migas={2} ancho={200} />
      </div>
    ) : null}
  </>
);

// ---------- puerta del departamento vista desde adentro (pasillo corto en perspectiva) ----------
// Geometría con punto de fuga a la altura de los ojos (V): pared del fondo con la puerta, paredes laterales con
// zócalo de madera y moldura, piso de tablas con una alfombra larga y la luz del pasillo que entra por abajo de la puerta.
export const MIRILLA_PUERTA: P2 = [540, 800];
const V: P2 = [540, 760];
const FONDO = { x1: 300, x2: 780, y1: 470, y2: 1430 };
const PUERTA = { x1: 356, x2: 724, y1: 548, y2: 1424 };
// punto a la altura `y` del fondo, proyectado hasta la coordenada `x` (sobre la recta que va al punto de fuga)
const haciaV = (px: number, py: number, x: number): P2 => [x, V[1] + ((py - V[1]) * (x - V[0])) / (px - V[0])];
const haciaVy = (px: number, py: number, y: number): P2 => [V[0] + ((px - V[0]) * (y - V[1])) / (py - V[1]), y];
const VETAS = Array.from({ length: 16 }, (_, i) => i);
export const PuertaDepto: React.FC<{ luzPasillo?: number }> = ({ luzPasillo = 1 }) => {
  const l = limitar(luzPasillo);
  const F = FONDO;
  const P = PUERTA;
  const izqArr = haciaV(F.x1, F.y1, 0);
  const derArr = haciaV(F.x2, F.y1, 1080);
  const izqAb = haciaVy(F.x1, F.y2, 1920);
  const derAb = haciaVy(F.x2, F.y2, 1920);
  const rielI = haciaV(F.x1, 1110, 0);
  const rielD = haciaV(F.x2, 1110, 1080);
  // abanico de luz en el piso desde la rendija
  const luzI = haciaVy(P.x1 + 10, P.y2, 1920);
  const luzD = haciaVy(P.x2 - 10, P.y2, 1920);
  // alfombra
  const alfI0: P2 = [400, F.y2 + 14];
  const alfD0: P2 = [680, F.y2 + 14];
  const alfI1 = haciaVy(400, F.y2, 1920);
  const alfD1 = haciaVy(680, F.y2, 1920);
  // cuadro en la pared derecha y perchero en la izquierda (en el plano de cada pared)
  const cuadro = [haciaV(F.x2, 640, 1010), haciaV(F.x2, 640, 860), haciaV(F.x2, 880, 860), haciaV(F.x2, 880, 1010)].map(([x, y], i) => [x, y + (i === 0 || i === 3 ? 0 : 0)]);
  const tabla = [haciaV(F.x1, 690, 40), haciaV(F.x1, 690, 230), haciaV(F.x1, 720, 230), haciaV(F.x1, 720, 40)];
  const pts = (a: number[][]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="pd-izq" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1C2444" />
            <stop offset="1" stopColor="#2C3760" />
          </linearGradient>
          <linearGradient id="pd-der" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#161D38" />
            <stop offset="1" stopColor="#26305A" />
          </linearGradient>
          <linearGradient id="pd-piso" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3A2A24" />
            <stop offset="1" stopColor="#1A120F" />
          </linearGradient>
          <linearGradient id="pd-puerta" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5A3A22" />
            <stop offset="0.5" stopColor="#4A2E1A" />
            <stop offset="1" stopColor="#3A2414" />
          </linearGradient>
          <linearGradient id="pd-luz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(255,226,170)" stopOpacity={0.5} />
            <stop offset="1" stopColor="rgb(255,226,170)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="pd-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#D8C089" />
            <stop offset="1" stopColor="#7A6438" />
          </linearGradient>
        </defs>
        {/* techo con plafón apagado */}
        <path d={`M 0 0 H 1080 V ${derArr[1]} L ${F.x2} ${F.y1} H ${F.x1} L 0 ${izqArr[1]} Z`} fill="#10152A" />
        <ellipse cx={540} cy={250} rx={70} ry={16} fill="#2A3150" />
        <path d="M 480 250 Q 540 290 600 250 Z" fill="#3A4266" />
        {/* paredes laterales con zócalo de madera y moldura */}
        <path d={`M 0 ${izqArr[1]} L ${F.x1} ${F.y1} V ${F.y2} L ${izqAb[0]} 1920 H 0 Z`} fill="url(#pd-izq)" />
        <path d={`M 1080 ${derArr[1]} L ${F.x2} ${F.y1} V ${F.y2} L ${derAb[0]} 1920 H 1080 Z`} fill="url(#pd-der)" />
        <path d={`M 0 ${rielI[1]} L ${F.x1} 1110 V ${F.y2} L ${izqAb[0]} 1920 H 0 Z`} fill="#3A2A20" />
        <path d={`M 1080 ${rielD[1]} L ${F.x2} 1110 V ${F.y2} L ${derAb[0]} 1920 H 1080 Z`} fill="#30231A" />
        <path d={`M 0 ${rielI[1]} L ${F.x1} 1110`} stroke="#6A4C34" strokeWidth={10} />
        <path d={`M 1080 ${rielD[1]} L ${F.x2} 1110`} stroke="#5A4028" strokeWidth={10} />
        {[0.25, 0.5, 0.75].map((u, i) => {
          const xi = u * F.x1;
          const a = haciaV(F.x1, 1130, xi);
          const b = haciaV(F.x1, F.y2 - 20, xi);
          const xd = 1080 - u * (1080 - F.x2);
          const c = haciaV(F.x2, 1130, xd);
          const d = haciaV(F.x2, F.y2 - 20, xd);
          return (
            <g key={i} stroke="#241810" strokeWidth={4} opacity={0.7}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
              <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} />
            </g>
          );
        })}
        {/* pared del fondo */}
        <rect x={F.x1} y={F.y1} width={F.x2 - F.x1} height={F.y2 - F.y1} fill="#26305A" />
        <rect x={F.x1} y={1110} width={F.x2 - F.x1} height={F.y2 - 1110} fill="#3A2A20" />
        {/* piso de tablas */}
        <path d={`M ${F.x1} ${F.y2} H ${F.x2} L ${derAb[0]} 1920 H ${izqAb[0]} Z`} fill="url(#pd-piso)" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = F.x1 + ((F.x2 - F.x1) * (i + 0.5)) / 9;
          const b = haciaVy(x, F.y2, 1920);
          return <line key={i} x1={x} y1={F.y2} x2={b[0]} y2={1920} stroke="#120C0A" strokeWidth={3} opacity={0.6} />;
        })}
        {/* alfombra larga */}
        <path d={`M ${alfI0[0]} ${alfI0[1]} H ${alfD0[0]} L ${alfD1[0]} 1920 H ${alfI1[0]} Z`} fill="#4A1E24" />
        <path d={`M ${alfI0[0] + 14} ${alfI0[1] + 8} H ${alfD0[0] - 14} L ${alfD1[0] - 50} 1920 H ${alfI1[0] + 50} Z`} fill="none" stroke="#8A5A3A" strokeWidth={6} opacity={0.7} />
        {/* abanico de luz que entra por debajo de la puerta */}
        <path d={`M ${P.x1 + 10} ${P.y2} H ${P.x2 - 10} L ${luzD[0] + 80} 1920 H ${luzI[0] - 80} Z`} fill="url(#pd-luz)" opacity={l} style={{ mixBlendMode: "screen" }} />
        {/* cuadro en la pared derecha */}
        <polygon points={pts(cuadro)} fill="#1A1208" stroke="#7A5A34" strokeWidth={8} />
        <polygon points={pts([[cuadro[0][0] - 14, cuadro[0][1] + 18], [cuadro[1][0] + 10, cuadro[1][1] + 14], [cuadro[2][0] + 10, cuadro[2][1] - 14], [cuadro[3][0] - 14, cuadro[3][1] - 18]])} fill="#2A3A5A" />
        {/* perchero con campera en la pared izquierda */}
        <polygon points={pts(tabla)} fill="#5A3E28" />
        {[80, 150].map((x, i) => {
          const g = haciaV(F.x1, 712, x);
          return <circle key={i} cx={g[0]} cy={g[1] + 6} r={7} fill="#B8A070" />;
        })}
        <g transform={`translate(${haciaV(F.x1, 712, 150)[0]} ${haciaV(F.x1, 712, 150)[1] + 6})`}>
          <path d="M -6 0 Q -70 30 -78 120 L -96 330 Q -40 350 10 340 L 46 330 L 40 120 Q 34 30 6 0 Z" fill="#283A5E" />
          <path d="M -6 0 Q -40 20 -44 80 L -2 70 L 4 0 Z" fill="#1C2A48" />
          <path d="M -78 120 L -108 300 L -86 306 L -64 170 Z" fill="#22324F" />
          <path d="M -14 70 L -10 330" stroke="#14203A" strokeWidth={4} />
          <rect x={-60} y={220} width={30} height={6} rx={3} fill="#14203A" />
        </g>
        {/* interruptor junto a la puerta */}
        <polygon points={pts([haciaV(F.x2, 860, 830), haciaV(F.x2, 860, 812), haciaV(F.x2, 940, 812), haciaV(F.x2, 940, 830)])} fill="#C9C2B0" opacity={0.75} />
        {/* marco de la puerta */}
        <rect x={P.x1 - 34} y={P.y1 - 34} width={P.x2 - P.x1 + 68} height={P.y2 - P.y1 + 40} fill="#E0D6C2" opacity={0.18} />
        <rect x={P.x1 - 26} y={P.y1 - 26} width={P.x2 - P.x1 + 52} height={P.y2 - P.y1 + 30} fill="#3A2818" />
        <rect x={P.x1 - 26} y={P.y1 - 26} width={P.x2 - P.x1 + 52} height={8} fill="#6A4C30" />
        {/* hoja de la puerta con veta */}
        <rect x={P.x1} y={P.y1} width={P.x2 - P.x1} height={P.y2 - P.y1} fill="url(#pd-puerta)" />
        {VETAS.map((i) => {
          const x = P.x1 + 10 + (i * (P.x2 - P.x1 - 20)) / 15;
          const a = 6 + random(`veta${i}`) * 10;
          return <path key={i} d={`M ${x} ${P.y1} C ${x + a} ${P.y1 + 260} ${x - a} ${P.y1 + 560} ${x + a * 0.5} ${P.y2}`} stroke="#2A180C" strokeWidth={2} fill="none" opacity={0.35} />;
        })}
        {/* tableros con bisel (luz arriba a la izquierda) */}
        {[
          [P.x1 + 44, P.y1 + 54, P.x2 - P.x1 - 88, 300],
          [P.x1 + 44, P.y1 + 420, P.x2 - P.x1 - 88, 380],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="#3A2414" />
            <path d={`M ${x} ${y + h} V ${y} H ${x + w}`} stroke="#7A5232" strokeWidth={8} fill="none" />
            <path d={`M ${x} ${y + h} H ${x + w} V ${y}`} stroke="#1E1008" strokeWidth={8} fill="none" />
            <rect x={x + 26} y={y + 26} width={w - 52} height={h - 52} fill="#4A2E1A" />
          </g>
        ))}
        {/* placa de metal abajo */}
        <rect x={P.x1 + 10} y={P.y2 - 70} width={P.x2 - P.x1 - 20} height={62} fill="url(#pd-metal)" opacity={0.55} />
        {/* cerrojo, picaporte de palanca y mirilla */}
        <circle cx={P.x2 - 56} cy={900} r={18} fill="url(#pd-metal)" />
        <rect x={P.x2 - 60} y={888} width={8} height={24} rx={3} fill="#3A2A10" />
        <rect x={P.x2 - 70} y={980} width={28} height={84} rx={10} fill="url(#pd-metal)" />
        <rect x={P.x2 - 132} y={1004} width={86} height={22} rx={11} fill="url(#pd-metal)" />
        <rect x={P.x2 - 128} y={1006} width={70} height={6} rx={3} fill="#FFF2C8" opacity={0.6} />
        <circle cx={MIRILLA_PUERTA[0]} cy={MIRILLA_PUERTA[1]} r={17} fill="url(#pd-metal)" />
        <circle cx={MIRILLA_PUERTA[0]} cy={MIRILLA_PUERTA[1]} r={9} fill={`rgb(${Math.round(30 + 200 * l)},${Math.round(40 + 180 * l)},${Math.round(50 + 130 * l)})`} />
        <circle cx={MIRILLA_PUERTA[0] - 3} cy={MIRILLA_PUERTA[1] - 3} r={3} fill="#fff" opacity={0.7} />
        {/* cadena: guía en la hoja y eslabones colgando hasta el marco */}
        <rect x={P.x2 - 150} y={826} width={70} height={14} rx={5} fill="url(#pd-metal)" />
        {Array.from({ length: 9 }, (_, i) => {
          const u = i / 8;
          const x = P.x2 - 84 + u * 92;
          const y = 833 + Math.sin(Math.PI * u) * 46;
          return <ellipse key={i} cx={x} cy={y} rx={i % 2 ? 7 : 4} ry={i % 2 ? 4 : 7} fill="none" stroke="#C9B278" strokeWidth={3.5} />;
        })}
        <rect x={P.x2 + 4} y={820} width={16} height={30} rx={4} fill="url(#pd-metal)" />
      </svg>
      {/* rendija de luz bajo la puerta */}
      <div style={{ position: "absolute", left: P.x1 + 6, top: P.y2 - 6, width: P.x2 - P.x1 - 12, height: 7, background: `rgba(255,236,200,${(0.95 * l).toFixed(2)})`, boxShadow: `0 0 22px rgba(255,226,170,${(0.9 * l).toFixed(2)})` }} />
      <Brillo x={540} y={P.y2 + 30} radio={420} achatado={0.2} fuerza={0.6 * l} color="255,226,170" />
      <Brillo x={MIRILLA_PUERTA[0]} y={MIRILLA_PUERTA[1]} radio={44} fuerza={0.7 * l} color="255,236,200" />
    </AbsoluteFill>
  );
};

// ---------- pasillo del edificio (lo que se ve por la mirilla) ----------
// Lienzo de 1080 × 2400: arriba el pasillo con el tubo de luz; abajo (y ≈ 1700) el piso frente a tu puerta.
// `luz` = tubo fluorescente (usar `titilar`); `plato` muestra el plato con el brownie y la nota.
export const PLATO_PASILLO: P2 = [500, 1790];
export const PasilloEdificio: React.FC<{ luz?: number; plato?: boolean }> = ({ luz = 1, plato = true }) => {
  const l = limitar(luz);
  const V: P2 = [540, 780]; // punto de fuga
  const fondo = { x1: 455, x2: 625, y1: 690, y2: 880 };
  // puertas laterales (u = 0 cerca, 1 lejos)
  const enPared = (lado: 1 | -1, u: number, alto: number): [number, number, number] => {
    const x = lado < 0 ? -40 + (fondo.x1 + 40) * u : 1120 - (1120 - fondo.x2) * u;
    const piso = 1500 + (fondo.y2 - 1500) * u;
    const h = alto * (1 - u * 0.86);
    return [x, piso, h];
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 2400 }}>
      <svg width={1080} height={2400} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="pe-piso" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4C4A3E" />
            <stop offset="1" stopColor="#2A2922" />
          </linearGradient>
          <linearGradient id="pe-pared" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6E7258" />
            <stop offset="1" stopColor="#4A4D3A" />
          </linearGradient>
        </defs>
        {/* techo, paredes, piso */}
        <rect x={0} y={0} width={1080} height={2400} fill="#3A3C2E" />
        <path d={`M -40 0 H 1120 L ${fondo.x2} ${fondo.y1} H ${fondo.x1} Z`} fill="#56584A" />
        <path d={`M -40 0 L ${fondo.x1} ${fondo.y1} V ${fondo.y2} L -40 1500 Z`} fill="url(#pe-pared)" />
        <path d={`M 1120 0 L ${fondo.x2} ${fondo.y1} V ${fondo.y2} L 1120 1500 Z`} fill="url(#pe-pared)" opacity={0.85} />
        <path d={`M -40 1500 L ${fondo.x1} ${fondo.y2} H ${fondo.x2} L 1120 1500 V 2400 H -40 Z`} fill="url(#pe-piso)" />
        {/* baldosas: líneas al punto de fuga y horizontales cada vez más juntas */}
        {Array.from({ length: 11 }, (_, i) => {
          const xb = -800 + i * 268;
          return <line key={`v${i}`} x1={V[0] + (xb - V[0]) * 0.115} y1={fondo.y2} x2={xb} y2={2400} stroke="#1E1D18" strokeWidth={3} opacity={0.5} />;
        })}
        {Array.from({ length: 14 }, (_, i) => {
          const y = fondo.y2 + (2400 - fondo.y2) * Math.pow(i / 13, 2.2);
          return <line key={`h${i}`} x1={-40} y1={y} x2={1120} y2={y} stroke="#1E1D18" strokeWidth={2 + i * 0.3} opacity={0.45} />;
        })}
        {/* fondo del pasillo: ventana oscura */}
        <rect x={fondo.x1} y={fondo.y1} width={fondo.x2 - fondo.x1} height={fondo.y2 - fondo.y1} fill="#20231C" />
        <rect x={fondo.x1 + 40} y={fondo.y1 + 30} width={fondo.x2 - fondo.x1 - 80} height={90} fill="#0A0E1C" stroke="#3A3C30" strokeWidth={5} />
        {/* puertas a los costados */}
        {([[-1, 0.18], [-1, 0.55], [1, 0.3], [1, 0.68]] as [1 | -1, number][]).map(([lado, u], i) => {
          const [x, piso, h] = enPared(lado, u, 980);
          const [x2, piso2, h2] = enPared(lado, u + 0.12, 980);
          return (
            <g key={i}>
              <path d={`M ${x} ${piso} L ${x} ${piso - h} L ${x2} ${piso2 - h2} L ${x2} ${piso2} Z`} fill="#3E2A1C" stroke="#241810" strokeWidth={4} />
              <circle cx={lado < 0 ? x2 - (x2 - x) * 0.15 : x2 - (x2 - x) * 0.15} cy={piso - h * 0.45} r={6 * (1 - u * 0.7)} fill="#8A7E64" />
              <text x={(x + x2) / 2} y={piso - h * 0.82} fill="#C9B98A" fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={34 * (1 - u * 0.8)} textAnchor="middle">
                {["4A", "4C", "4B", "4D"][i]}
              </text>
            </g>
          );
        })}
        {/* tubo fluorescente */}
        <path d="M 395 488 L 685 488 L 670 506 L 410 506 Z" fill="#2A2C22" />
        <rect x={412} y={504} width={256} height={22} rx={11} fill={l > 0.5 ? "#F4FFF4" : "#55584A"} />
        {/* felpudo frente a tu puerta (el plato y la nota están apoyados encima) */}
        <path d="M 170 1600 L 890 1600 L 990 2010 L 70 2010 Z" fill="rgba(0,0,0,0.35)" transform="translate(0 14)" />
        <path d="M 170 1600 L 890 1600 L 990 2010 L 70 2010 Z" fill="#6A4A2C" />
        <path d="M 200 1622 L 860 1622 L 950 1988 L 110 1988 Z" fill="none" stroke="#3A2614" strokeWidth={10} />
        {Array.from({ length: 34 }, (_, i) => (
          <line key={i} x1={190 + i * 21} y1={1610} x2={90 + i * 26.5} y2={2000} stroke="#5A3C22" strokeWidth={3} opacity={0.55} />
        ))}
      </svg>
      {plato ? (
        <>
          <div style={{ position: "absolute", left: PLATO_PASILLO[0] - 210, top: PLATO_PASILLO[1] - 124 }}>
            <Plato porciones={1} ancho={420} />
          </div>
          {/* nota doblada apoyada en el felpudo, al lado del plato */}
          <svg width={260} height={170} viewBox="0 0 260 170" style={{ position: "absolute", left: PLATO_PASILLO[0] + 170, top: PLATO_PASILLO[1] + 20, overflow: "visible" }}>
            <ellipse cx={130} cy={130} rx={118} ry={20} fill="rgba(0,0,0,0.4)" />
            <path d="M 8 74 L 140 34 L 250 84 L 118 134 Z" fill="#EDE6D3" />
            <path d="M 140 34 L 118 134" stroke="#B8AE94" strokeWidth={3} />
            <path d="M 40 82 Q 66 70 92 78 M 152 74 Q 176 66 204 80 M 60 100 Q 80 92 100 98" stroke="#1B2240" strokeWidth={4} fill="none" opacity={0.65} strokeLinecap="round" />
            <circle cx={214} cy={92} r={7} fill="#4A2A18" opacity={0.7} />
          </svg>
        </>
      ) : null}
      {/* luz del tubo: oscurece el pasillo cuando se corta y suma brillo cuando está prendido */}
      <div style={{ position: "absolute", inset: 0, background: "#05060A", opacity: (1 - l) * 0.78 }} />
      <Brillo x={540} y={515} radio={420} fuerza={0.75 * l} color="225,255,225" achatado={0.5} />
      <Brillo x={540} y={1300} radio={900} fuerza={0.16 * l} color="225,255,225" />
    </div>
  );
};

// Mini living para la tarjeta B (lienzo 1080 × 700): sillón vacío y la tele encendida.
export const EscenaLivingMini: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: -700, width: 1080, height: 1920 }}>
    <LivingNoche />
    <SillonVacio />
    <AbsoluteFill style={{ background: "rgb(40,52,110)", mixBlendMode: "multiply", opacity: 0.5 }} />
    <LuzTeleLiving />
  </div>
);

// Mini pasillo para la tarjeta A (lienzo 1080 × 700): el plato y la nota frente a la puerta.
export const EscenaPlatoMini: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, top: -1360, width: 1080, height: 2400 }}>
      <PasilloEdificio luz={titilar(f, 4, 0.4)} />
    </div>
  );
};

// ---------- brownie que se va mordiendo (grupo SVG; base en y = 0, ancho ≈ 96 a escala 1) ----------
// `mordidas` 0..3: 1 y 2 son mordiscos en el borde de arriba; 3 = no queda nada.
export const BrownieMordido: React.FC<{ mordidas: number; escala?: number; id?: string }> = ({ mordidas, escala = 1, id = "bm" }) => {
  if (mordidas >= 3) return null;
  const n = Math.floor(mordidas);
  return (
    <g transform={`scale(${escala}) translate(0 -34)`}>
      <defs>
        <mask id={`${id}-m`}>
          <rect x={-70} y={-60} width={140} height={120} fill="#fff" />
          {n >= 1 ? (
            <g fill="#000">
              <circle cx={-6} cy={-34} r={20} />
              <circle cx={14} cy={-38} r={16} />
              <circle cx={-24} cy={-36} r={14} />
            </g>
          ) : null}
          {n >= 2 ? (
            <g fill="#000">
              <circle cx={-2} cy={-20} r={22} />
              <circle cx={24} cy={-26} r={19} />
              <circle cx={-28} cy={-24} r={17} />
              <circle cx={44} cy={-30} r={14} />
            </g>
          ) : null}
        </mask>
      </defs>
      <ellipse cx={0} cy={34} rx={46} ry={6} fill="rgba(0,0,0,0.35)" />
      <g mask={`url(#${id}-m)`}>
        <path d="M -48 -10 L -32 -34 L 48 -34 L 40 -10 Z" fill="#7A4A2C" />
        <path d="M -48 -10 L 40 -10 L 40 34 L -48 34 Z" fill="#4A2A18" />
        <path d="M 40 -10 L 48 -34 L 48 8 L 40 34 Z" fill="#3A2012" />
        <path d="M -48 -10 L 40 -10" stroke="#9A6440" strokeWidth={3} strokeLinecap="round" />
        <path d="M -24 -24 L -12 -18 L 2 -27 M 14 -17 L 28 -23" stroke="#5A3420" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        {[[-30, 6], [-8, 18], [16, 4], [-18, -2], [26, 22], [0, 28]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={5} ry={3.6} fill="#2A160C" />
        ))}
      </g>
      {/* borde húmedo del mordisco */}
      {n >= 1 ? <path d={n >= 2 ? "M -46 -10 Q -28 4 -2 4 Q 24 0 46 -14" : "M -38 -30 Q -24 -18 -6 -14 Q 12 -18 30 -26"} stroke="#2A160C" strokeWidth={3} fill="none" opacity={0.6} /> : null}
    </g>
  );
};

// ---------- fondos de primeros planos ----------
// Almohadón del sillón visto de arriba (para apoyar el celular): tela con costura y un pliegue.
export const CojinSillon: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 40%, #3A6C80 0%, #24485A 55%, #14283A 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.025) 0 3px, rgba(0,0,0,0.04) 3px 6px)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d="M -40 1480 Q 540 1400 1120 1500" stroke="#132634" strokeWidth={26} fill="none" opacity={0.7} />
      <path d="M -40 1480 Q 540 1400 1120 1500" stroke="#5A8EA0" strokeWidth={5} fill="none" strokeDasharray="22 14" opacity={0.6} />
      <path d="M 80 300 Q 300 520 220 900" stroke="#14283A" strokeWidth={60} fill="none" opacity={0.35} strokeLinecap="round" />
      <path d="M 1000 200 Q 860 420 940 700" stroke="#14283A" strokeWidth={40} fill="none" opacity={0.3} strokeLinecap="round" />
      <circle cx={540} cy={1700} r={12} fill="#14283A" />
    </svg>
  </AbsoluteFill>
);

// Cocina de noche detrás del microondas: alacenas, azulejos, mesada (borde de arriba en `MESADA_Y`) y una pava.
export const MESADA_Y = 1150;
export const CocinaNoche: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "#1A2440" }} />
    {/* azulejos tipo subte */}
    <AbsoluteFill style={{ top: 430, bottom: 1920 - MESADA_Y, backgroundColor: "#22305A", backgroundImage: "linear-gradient(#141D38 3px, transparent 3px), linear-gradient(90deg, #141D38 3px, transparent 3px)", backgroundSize: "140px 70px, 140px 140px", backgroundPosition: "0 0, 70px 0" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* alacenas de arriba */}
      <rect x={-20} y={0} width={1120} height={420} fill="#3A2A22" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={20 + i * 360} y={30} width={330} height={360} rx={8} fill="#4A3628" stroke="#2A1C14" strokeWidth={6} />
          <rect x={60 + i * 360} y={70} width={250} height={280} rx={6} fill="none" stroke="#5A4434" strokeWidth={5} />
          <rect x={i % 2 ? 40 + i * 360 : 300 + i * 360} y={330} width={12} height={50} rx={5} fill="#9A8A70" />
        </g>
      ))}
      <rect x={-20} y={410} width={1120} height={22} fill="#1A120C" />
      {/* mesada */}
      <rect x={-20} y={MESADA_Y} width={1120} height={46} fill="#5A5E6A" />
      <rect x={-20} y={MESADA_Y} width={1120} height={8} fill="#8A8E9A" />
      <rect x={-20} y={MESADA_Y + 46} width={1120} height={800} fill="#2A2018" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={30 + i * 360} y={MESADA_Y + 90} width={320} height={640} rx={8} fill="#3A2C22" stroke="#1E160F" strokeWidth={6} />
      ))}
      {/* pava eléctrica a la izquierda */}
      <g transform={`translate(110 ${MESADA_Y})`}>
        <ellipse cx={0} cy={4} rx={80} ry={12} fill="rgba(0,0,0,0.4)" />
        <path d="M -60 0 L -52 -170 Q 0 -196 52 -170 L 60 0 Z" fill="#3E4656" />
        <path d="M 52 -150 Q 110 -140 96 -70 Q 90 -40 58 -40" stroke="#2A303C" strokeWidth={18} fill="none" />
        <path d="M -52 -170 L -80 -186 L -50 -150 Z" fill="#3E4656" />
        <rect x={-30} y={-210} width={60} height={20} rx={8} fill="#2A303C" />
        <path d="M -40 -150 L -36 -30" stroke="#fff" strokeWidth={6} opacity={0.12} strokeLinecap="round" />
      </g>
    </svg>
  </AbsoluteFill>
);

// Pared empapelada (rayas finas y guarda) para el primer plano del reloj.
export const ParedEmpapelada: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #24345A 0%, #1A2646 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 4px, transparent 4px 46px, rgba(0,0,0,0.06) 46px 50px, transparent 50px 92px)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 18, background: "#3A4A70", opacity: 0.6 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1578, bottom: 0, background: "#16203A" }} />
  </AbsoluteFill>
);

// Felpudo visto de cerca (fondo para la nota): fibras de coco y el borde.
export const Felpudo: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #7A5634 0%, #5A3E24 55%, #2E1E10 100%)" }} />
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(100deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 7px), repeating-linear-gradient(10deg, rgba(255,220,160,0.05) 0 2px, transparent 2px 9px)" }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 160, bottom: 160, border: "18px solid rgba(40,24,10,0.6)", borderRadius: 12 }} />
  </AbsoluteFill>
);

// =====================================================================================
// Planos y placas de la serie (sacados del capítulo 1 para reutilizarlos)
// =====================================================================================
export const AZUL_NOCHE = "radial-gradient(circle at 50% 40%, #121A33 0%, #05070F 80%)";

// Primer plano del reloj de pared parado (la aguja de los segundos tiembla pero no avanza).
export const PlanoRelojPared: React.FC<{ f: number; horas?: number; tiembla?: number }> = ({ f, horas = 3.55, tiembla = 1 }) => (
  <AbsoluteFill>
    <ParedEmpapelada />
    <RelojAgujas x={540} y={830} r={300} horas={horas} segundos={12 + tiembla * 0.5 * Math.sin(f * 1.7)} id="ra-plano" />
    <Noche fuerza={0.8} luz={0.9} centro={[540, 830]} />
    <Brillo x={1080} y={900} radio={900} fuerza={0.2 * luzTele(f, 2)} color="170,200,255" />
  </AbsoluteFill>
);

// Primer plano del móvil sobre el almohadón (`enciende` 0..1 prende la pantalla de bloqueo).
export const PlanoMovil: React.FC<{ f: number; enciende: number; hora?: string; fecha?: string; aviso?: string }> = ({ f, enciende, hora = "03:33", fecha = "sábado", aviso }) => (
  <AbsoluteFill>
    <CojinSillon />
    <div style={{ position: "absolute", left: 540 - 200, top: 880 - 410, width: 430, height: 886, borderRadius: 70, background: "rgba(0,0,0,0.55)", filter: "blur(22px)", rotate: "-9deg", translate: "24px 30px" }} />
    <Celular x={540} y={880} ancho={430} encendida={enciende} hora={hora} fecha={fecha} rot={-9} aviso={aviso} />
    <Noche fuerza={0.7} luz={0.9} centro={[540, 880]} />
    <Brillo x={540} y={880} radio={640} fuerza={0.32 * enciende} color="150,120,255" />
    <Brillo x={1080} y={600} radio={700} fuerza={0.12 * luzTele(f, 2)} color="170,200,255" />
  </AbsoluteFill>
);

// Primer plano del microondas en la cocina de noche (display verde con la hora).
const MICRO = { x: 560, ancho: 760 };
export const PlanoMicroondas: React.FC<{ f: number; hora?: string }> = ({ f, hora = "3:33" }) => (
  <AbsoluteFill>
    <CocinaNoche />
    <Microondas x={MICRO.x} y={MESADA_Y - (MICRO.ancho * 0.58) / 2} ancho={MICRO.ancho} hora={hora} brillo={0.9 + 0.1 * Math.sin(f / 3)} />
    <Noche fuerza={0.7} luz={0.88} centro={[560, 900]} />
    <Brillo x={MICRO.x + MICRO.ancho * 0.35} y={MESADA_Y - MICRO.ancho * 0.45} radio={420} fuerza={0.4} color="90,255,160" />
  </AbsoluteFill>
);

// Fondo de la pantalla de decisión (azul noche con un pulso rojo) y la pregunta grande.
export const FondoDecision: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: AZUL_NOCHE }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,59,59,${(0.08 + 0.04 * Math.sin(f / 10)).toFixed(3)}) 0%, rgba(0,0,0,0) 60%)` }} />
    </>
  );
};
// `texto`: «¿QUÉ HACES?» (castellano de España, por defecto desde el cap. 2) o «¿QUÉ HACÉS?» (cap. 1).
export const PreguntaDecision: React.FC<{ o: number; texto?: string }> = ({ o, texto = "¿QUÉ HACES?" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 96, color: "#F4F7FB", textShadow: `0 0 30px ${ROJO}AA, 0 6px 0 #3A0A0A`, opacity: o, scale: String(0.85 + 0.15 * o) }}>{texto}</div>
);

// Cierre de la serie: «3:33 · CAPÍTULO N · PRONTO», llamada a seguir y las tres redes del canal (entra en `desde`).
export const CierreSerie: React.FC<{ desde: number; proximo: number; llamada?: [string, string] }> = ({ desde, proximo, llamada = ["Síguenos para ver", "cómo sigue"] }) => {
  const f = useCurrentFrame();
  const o = Easing.inOut(Easing.cubic)(limitar((f - desde) / 10));
  // Las redes salen de config/canal.json (solo las que tienen ícono).
  const redes = (canal.redes as { red: string; nombre: string; usuario: string }[]).filter(
    (r): r is { red: "facebook" | "instagram" | "youtube"; nombre: string; usuario: string } => r.red === "facebook" || r.red === "instagram" || r.red === "youtube",
  );
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{ background: AZUL_NOCHE, opacity: o }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <RelojDigital texto="3:33" alto={150} color={ROJO} brillo={1} />
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 36, letterSpacing: 10, color: "#F4F7FB" }}>CAPÍTULO {proximo} · PRONTO</div>
        <div style={{ marginTop: 18, fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 60, color: "#F4F7FB", textAlign: "center", lineHeight: 1.1 }}>
          {llamada[0]}
          <br />
          <span style={{ color: ROJO }}>{llamada[1]}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 110, width: 860, top: 720, display: "flex", flexDirection: "column", gap: 26 }}>
        {redes.map((r, i) => {
          const e = limitar((f - desde - 6 - i * 5) / 10);
          return (
            <div key={r.red} style={{ display: "flex", alignItems: "center", gap: 28, padding: "18px 28px", borderRadius: 30, background: "rgba(10,18,32,0.92)", border: "3px solid rgba(255,255,255,0.16)", opacity: e, translate: `${(1 - e) * -60}px 0px` }}>
              <IconoRed red={r.red} tam={92} />
              <div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: "rgba(244,247,251,0.7)" }}>{r.nombre}</div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 54, color: "#F4F7FB" }}>{r.usuario}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
