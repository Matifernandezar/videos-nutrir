// Kit de ciencia: luz como onda, moléculas de bolas y palitos, equipo de laboratorio y gráficos de análisis.
// Todo depende solo del frame (determinista) y se dibuja en coordenadas de pantalla (1080×1920) salvo que se indique.
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { CURVA, limitar, tramoK } from "./animacion";
import { Trazo } from "./graficos";

import { COLOR, tintaSobre } from "../../marca/tema";
type P2 = [number, number];
const TINTA = COLOR.tintaClara;

// ---------- luz que viaja como onda ----------
// Recorre la poligonal `puntos` (fuente → impacto → rebote o salida) a partir de `desde` a `velocidad` px por cuadro.
// La onda ondula (amplitud y longitud en px) y "fluye"; en el frente lleva un fotón brillante.
// `amplitudes` (uno por tramo) permite que se apague al atravesar algo (p. ej. [1, 0.25]).
const largoDe = (pts: P2[]) => pts.slice(1).reduce((acc, p, i) => acc + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export const OndaLuz: React.FC<{ puntos: P2[]; desde: number; velocidad?: number; amplitud?: number; longitud?: number; color?: string; grosor?: number; amplitudes?: number[]; opacidad?: number; hasta?: number }> = ({ puntos, desde, velocidad = 30, amplitud = 16, longitud = 70, color = "#9B8AFB", grosor = 7, amplitudes, opacidad = 1, hasta }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const total = largoDe(puntos);
  const frente = Math.min(total, (f - desde) * velocidad);
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 10);
  const d: string[] = [];
  let recorrido = 0;
  let punta: P2 = puntos[0];
  for (let s = 0; s + 1 < puntos.length; s++) {
    const a = puntos[s];
    const b = puntos[s + 1];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / L;
    const ny = (b[0] - a[0]) / L;
    const amp = amplitud * (amplitudes?.[s] ?? 1);
    for (let t = 0; t <= L; t += 5) {
      const g = recorrido + t;
      if (g > frente) break;
      const u = t / L;
      // la onda se achica cerca de los vértices para que el quiebre no se vea roto
      const borde = Math.min(1, t / 18, (L - t) / 18);
      const off = amp * borde * Math.sin(((g - f * velocidad * 0.35) / longitud) * Math.PI * 2);
      const p: P2 = [a[0] + (b[0] - a[0]) * u + nx * off, a[1] + (b[1] - a[1]) * u + ny * off];
      d.push(`${d.length ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
      punta = p;
    }
    recorrido += L;
  }
  if (d.length < 2) return null;
  const camino = d.join(" ");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: opacidad * sale, overflow: "visible" }}>
      <path d={camino} stroke={color} strokeWidth={grosor * 3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.18} />
      <path d={camino} stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={camino} stroke="#FFFFFF" strokeWidth={grosor * 0.3} fill="none" strokeLinecap="round" opacity={0.7} />
      {frente < total ? (
        <>
          <circle cx={punta[0]} cy={punta[1]} r={grosor * 2.6} fill={color} opacity={0.35} />
          <circle cx={punta[0]} cy={punta[1]} r={grosor * 1.2} fill="#FFFFFF" />
        </>
      ) : null}
    </svg>
  );
};

// ---------- molécula de bolas y palitos ----------
// Coordenadas propias (unidades) centradas en 0,0; `escala` px por unidad. Colores CPK suaves: C gris, H blanco, O coral, S amarillo, N azul.
export type ElementoAtomo = "C" | "H" | "O" | "S" | "N" | "P";
export type Atomo = { id: string; el: ElementoAtomo; p: P2 };
export type Enlace = [string, string, number?]; // a, b, orden (1 simple, 2 doble)
const ESTILO_ATOMO: Record<ElementoAtomo, { r: number; luz: string; base: string; sombra: string; letra: string }> = {
  C: { r: 26, luz: "#9AA7BD", base: "#4F5B70", sombra: "#262E3D", letra: TINTA },
  H: { r: 16, luz: "#FFFFFF", base: "#DDE3EC", sombra: "#9AA4B5", letra: "#0A1220" },
  O: { r: 25, luz: "#FFB3A8", base: "#FF5E5B", sombra: "#A3262A", letra: TINTA },
  S: { r: 34, luz: "#FFF3A8", base: "#FFD43B", sombra: "#B98A00", letra: "#3A2A00" },
  N: { r: 25, luz: "#A9C8FF", base: "#4D8BEC", sombra: "#22488C", letra: TINTA },
  P: { r: 31, luz: "#FFD3A3", base: "#FF9F43", sombra: "#A85A12", letra: "#2A1600" },
};
export const MoleculaBolas: React.FC<{
  atomos: Atomo[];
  enlaces: Enlace[];
  x: number;
  y: number;
  escala?: number;
  id: string; // prefijo único para los degradados
  tinte?: Record<string, string>; // id de átomo → color que reemplaza al del elemento (p. ej. resaltar una cadena)
  mover?: Record<string, P2>; // id → desplazamiento (unidades) para separar fragmentos
  opacidad?: Record<string, number>; // id → opacidad del átomo (los enlaces toman la menor de sus dos puntas)
  enlaceO?: Record<string, number>; // "a-b" → opacidad del enlace (para romperlo o formarlo)
  letras?: boolean; // muestra la letra en los átomos que no son C ni H
  brillo?: number; // 0..1 halo general
  colorBrillo?: string;
  rot?: number;
  o?: number;
}> = ({ atomos, enlaces, x, y, escala = 1, id, tinte = {}, mover = {}, opacidad = {}, enlaceO = {}, letras = true, brillo = 0, colorBrillo = "#FFD43B", rot = 0, o = 1 }) => {
  const pos = (a: Atomo): P2 => [a.p[0] + (mover[a.id]?.[0] ?? 0), a.p[1] + (mover[a.id]?.[1] ?? 0)];
  const porId = Object.fromEntries(atomos.map((a) => [a.id, a]));
  const xs = atomos.map((a) => pos(a)[0]);
  const ys = atomos.map((a) => pos(a)[1]);
  const m = 70;
  const vb = [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m];
  const colorDe = (a: Atomo) => tinte[a.id];
  return (
    <svg viewBox={vb.join(" ")} width={vb[2] * escala} height={vb[3] * escala} style={{ position: "absolute", left: x + vb[0] * escala, top: y + vb[1] * escala, overflow: "visible", opacity: o, rotate: `${rot}deg`, transformOrigin: `${-vb[0] * escala}px ${-vb[1] * escala}px` }}>
      <defs>
        {(Object.keys(ESTILO_ATOMO) as ElementoAtomo[]).map((el) => (
          <radialGradient key={el} id={`${id}-${el}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor={ESTILO_ATOMO[el].luz} />
            <stop offset="55%" stopColor={ESTILO_ATOMO[el].base} />
            <stop offset="100%" stopColor={ESTILO_ATOMO[el].sombra} />
          </radialGradient>
        ))}
        <filter id={`${id}-halo`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      {brillo > 0.01 ? (
        <g filter={`url(#${id}-halo)`} opacity={0.75 * brillo}>
          {atomos.map((a) => (
            <circle key={a.id} cx={pos(a)[0]} cy={pos(a)[1]} r={ESTILO_ATOMO[a.el].r * 1.9} fill={colorBrillo} opacity={opacidad[a.id] ?? 1} />
          ))}
        </g>
      ) : null}
      {enlaces.map(([ia, ib, orden = 1]) => {
        const a = porId[ia];
        const b = porId[ib];
        if (!a || !b) return null;
        const op = Math.min(opacidad[ia] ?? 1, opacidad[ib] ?? 1, enlaceO[`${ia}-${ib}`] ?? enlaceO[`${ib}-${ia}`] ?? 1);
        if (op <= 0.01) return null;
        const [ax, ay] = pos(a);
        const [bx, by] = pos(b);
        const L = Math.hypot(bx - ax, by - ay) || 1;
        const nx = (-(by - ay) / L) * 7;
        const ny = ((bx - ax) / L) * 7;
        const lineas = orden === 2 ? [-1, 1] : [0];
        return (
          <g key={`${ia}-${ib}`} opacity={op}>
            {lineas.map((k) => (
              <g key={k}>
                <line x1={ax + nx * k} y1={ay + ny * k} x2={bx + nx * k} y2={by + ny * k} stroke="#1B2333" strokeWidth={orden === 2 ? 9 : 13} strokeLinecap="round" />
                <line x1={ax + nx * k} y1={ay + ny * k} x2={bx + nx * k} y2={by + ny * k} stroke="#AEB9CC" strokeWidth={orden === 2 ? 4 : 6} strokeLinecap="round" />
              </g>
            ))}
          </g>
        );
      })}
      {atomos.map((a) => {
        const e = ESTILO_ATOMO[a.el];
        const [ax, ay] = pos(a);
        const t = colorDe(a);
        return (
          <g key={a.id} opacity={opacidad[a.id] ?? 1}>
            <circle cx={ax} cy={ay} r={e.r} fill={t ?? `url(#${id}-${a.el})`} stroke={t ? "rgba(0,0,0,0.35)" : e.sombra} strokeWidth={2} />
            {t ? <circle cx={ax - e.r * 0.3} cy={ay - e.r * 0.32} r={e.r * 0.36} fill="#FFFFFF" opacity={0.45} /> : <circle cx={ax - e.r * 0.32} cy={ay - e.r * 0.34} r={e.r * 0.26} fill="#FFFFFF" opacity={0.5} />}
            {letras && a.el !== "C" && a.el !== "H" ? (
              <text x={ax} y={ay + e.r * 0.36} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={e.r * 1.05} fill={e.letra}>
                {a.el}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- cromatógrafo de gases (equipo de laboratorio) ----------
// (x, y) = centro del equipo; lienzo propio 560 × 460. Torre de muestras con viales arriba (por ahí entra la muestra:
// `puertoEquipoCromatografo`), horno con ventana donde se ve la columna enrollada, pantalla con picos y garrafa de gas.
// `avance` 0..1: los compuestos recorren la columna y se separan (cada uno a su velocidad). `entrada` 0..1: vapor entrando.
const ALTO_CG = 460;
export const puertoEquipoCromatografo = (x: number, y: number, ancho = 560): P2 => [x + (150 - 280) * (ancho / 560), y + (24 - ALTO_CG / 2) * (ancho / 560)];
export const EquipoCromatografo: React.FC<{ x: number; y: number; ancho?: number; avance?: number; entrada?: number; colores?: string[]; titulo?: string; o?: number }> = ({ x, y, ancho = 560, avance = 0, entrada = 0, colores = ["#9FD65A", "#4DD4EC", "#9B8AFB", "#FFD43B", "#2FBF9B"], titulo = "CROMATÓGRAFO", o = 1 }) => {
  const f = useCurrentFrame();
  const k = ancho / 560;
  const espiral = (u: number): P2 => {
    const ang = u * 3.4 * Math.PI * 2 - Math.PI / 2;
    const r = 26 + 80 * (1 - u);
    return [190 + Math.cos(ang) * r * 1.2, 288 + Math.sin(ang) * r];
  };
  const d = Array.from({ length: 141 }, (_, i) => espiral(i / 140)).map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const viales = Array.from({ length: 9 }, (_, i) => -Math.PI + (i / 8) * Math.PI);
  return (
    <svg viewBox={`0 0 560 ${ALTO_CG}`} width={560 * k} height={ALTO_CG * k} style={{ position: "absolute", left: x - 280 * k, top: y - (ALTO_CG / 2) * k, overflow: "visible", opacity: o }}>
      <defs>
        <linearGradient id="cg-caja" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EEF2F8" />
          <stop offset="100%" stopColor="#B4BFD0" />
        </linearGradient>
        <linearGradient id="cg-gas" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1F6E8C" />
          <stop offset="45%" stopColor="#4DB2D6" />
          <stop offset="100%" stopColor="#1F6E8C" />
        </linearGradient>
      </defs>
      <ellipse cx={280} cy={452} rx={276} ry={12} fill="rgba(0,0,0,0.35)" />
      {/* garrafa de gas portador y su manguera */}
      <path d="M 506 120 Q 506 92 470 100 Q 450 104 446 150" stroke="#5A6578" strokeWidth={7} fill="none" strokeLinecap="round" />
      <rect x={484} y={110} width={58} height={336} rx={26} fill="url(#cg-gas)" stroke="#164F66" strokeWidth={3} />
      <rect x={500} y={84} width={26} height={30} rx={6} fill="#5A6578" />
      <rect x={494} y={76} width={38} height={12} rx={6} fill="#3A4458" />
      <rect x={484} y={200} width={58} height={14} fill="#F4F7FB" opacity={0.7} />
      {/* cuerpo */}
      <rect x={20} y={124} width={432} height={322} rx={22} fill="url(#cg-caja)" stroke="#7D8AA0" strokeWidth={4} />
      <rect x={20} y={124} width={432} height={34} rx={17} fill="#D3DBE7" />
      <text x={330} y={148} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={20} letterSpacing={2.5} fill="#3A4458">{titulo}</text>
      {/* torre de muestras con bandeja de viales */}
      <rect x={96} y={52} width={108} height={76} rx={10} fill="#C9D3E2" stroke="#7D8AA0" strokeWidth={3} />
      <ellipse cx={150} cy={44} rx={92} ry={20} fill="#5A6578" />
      <ellipse cx={150} cy={40} rx={92} ry={20} fill="#AEB9CC" />
      {viales.map((a, i) => (
        <rect key={i} x={150 + Math.cos(a) * 72 - 6} y={40 + Math.sin(a) * 14 - 22} width={12} height={24} rx={4} fill={colores[i % colores.length]} stroke="#3A4458" strokeWidth={1.5} opacity={0.9} />
      ))}
      <rect x={144} y={14} width={12} height={34} rx={4} fill="#3A4458" />
      {entrada > 0
        ? Array.from({ length: 5 }, (_, i) => {
            const u = ((f / 14 + i / 5) % 1) * entrada;
            return <circle key={i} cx={150 + Math.sin(f / 4 + i) * 6} cy={-26 + u * 52} r={9 - 4 * u} fill={colores[i % colores.length]} opacity={entrada * (1 - u)} />;
          })
        : null}
      {/* horno con la columna enrollada */}
      <rect x={44} y={176} width={292} height={250} rx={16} fill="#0E1626" stroke="#5A6578" strokeWidth={6} />
      <rect x={52} y={184} width={276} height={10} rx={5} fill="#FF9A5B" opacity={0.25 + 0.25 * avance} />
      <path d={d} stroke="#3A4A66" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#8A97AD" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
      {avance > 0
        ? colores.map((c, i) => {
            const p = espiral(limitar(avance * (0.55 + 0.45 * ((i + 1) / colores.length)) * 1.15));
            return (
              <g key={i}>
                <circle cx={p[0]} cy={p[1]} r={15} fill={c} opacity={0.3} />
                <circle cx={p[0]} cy={p[1]} r={8} fill={c} />
              </g>
            );
          })
        : null}
      {/* pantalla con picos y controles */}
      <rect x={352} y={176} width={84} height={96} rx={10} fill="#0E1626" stroke="#5A6578" strokeWidth={3} />
      <path d={`M 360 258 L 372 258 L 378 ${258 - 40 * Math.min(1, avance * 3)} L 384 258 L 396 258 L 402 ${258 - 60 * limitar(avance * 3 - 0.6)} L 408 258 L 428 258`} stroke="#4DD4EC" strokeWidth={3} fill="none" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={368 + i * 26} cy={300} r={9} fill={i === 0 && avance > 0 && Math.sin(f / 3) > 0 ? "#B6F23E" : "#5A6578"} />
      ))}
      <rect x={358} y={326} width={72} height={86} rx={10} fill="#C9D3E2" stroke="#7D8AA0" strokeWidth={3} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={370} y={340 + i * 22} width={48} height={10} rx={5} fill="#8A97AD" />
      ))}
    </svg>
  );
};

// ---------- cromatograma: la línea se dibuja de izquierda a derecha y aparecen los picos ----------
// (x, y) = esquina superior izquierda del área. Cada pico: posición `u` (0..1), `alto` (0..1), `ancho` (0..1, sigma),
// color y etiqueta opcional. `resaltar` = índice del pico que brilla y late (el «responsable»).
export type PicoCromatograma = { u: number; alto: number; ancho?: number; color?: string; etiqueta?: string };
export const CromatogramaPicos: React.FC<{ x: number; y: number; ancho: number; alto: number; picos: PicoCromatograma[]; avance: number; resaltar?: number; brilloResalte?: number; color?: string; tamano?: number; ejeX?: string }> = ({ x, y, ancho, alto, picos, avance, resaltar, brilloResalte = 1, color = COLOR.celeste, tamano = 26, ejeX = "tiempo →" }) => {
  const f = useCurrentFrame();
  const base = alto - 20;
  const valor = (u: number) => picos.reduce((acc, p) => acc + p.alto * Math.exp(-((u - p.u) ** 2) / (2 * (p.ancho ?? 0.012) ** 2)), 0);
  const n = 220;
  const pts: string[] = [];
  for (let i = 0; i <= n * avance; i++) {
    const u = i / n;
    pts.push(`${i ? "L" : "M"} ${(u * ancho).toFixed(1)} ${(base - valor(u) * (base - 30)).toFixed(1)}`);
  }
  const pr = resaltar !== undefined ? picos[resaltar] : undefined;
  const late = 0.6 + 0.4 * Math.sin(f / 4);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto + 40 }}>
      <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={0} y1={base} x2={ancho} y2={base} stroke="#5A6A88" strokeWidth={4} strokeLinecap="round" />
        <line x1={0} y1={base} x2={0} y2={10} stroke="#5A6A88" strokeWidth={4} strokeLinecap="round" />
        {pr && avance >= pr.u ? (
          <>
            <ellipse cx={pr.u * ancho} cy={base - (pr.alto * (base - 30)) / 2} rx={34} ry={(pr.alto * (base - 30)) / 2 + 30} fill={pr.color ?? "#FFD43B"} opacity={0.22 * brilloResalte * late} />
            <line x1={pr.u * ancho} y1={base} x2={pr.u * ancho} y2={base - pr.alto * (base - 30) - 10} stroke={pr.color ?? "#FFD43B"} strokeWidth={3} strokeDasharray="6 8" opacity={brilloResalte} />
          </>
        ) : null}
        <path d={pts.join(" ")} stroke={color} strokeWidth={12} fill="none" opacity={0.15} strokeLinejoin="round" />
        <path d={pts.join(" ")} stroke={color} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {pr && avance >= pr.u
          ? (() => {
              const i0 = Math.floor((pr.u - 3 * (pr.ancho ?? 0.012)) * n);
              const i1 = Math.ceil((pr.u + 3 * (pr.ancho ?? 0.012)) * n);
              const seg = Array.from({ length: i1 - i0 + 1 }, (_, j) => {
                const u = (i0 + j) / n;
                return `${j ? "L" : "M"} ${(u * ancho).toFixed(1)} ${(base - valor(u) * (base - 30)).toFixed(1)}`;
              }).join(" ");
              return <path d={seg} stroke={pr.color ?? "#FFD43B"} strokeWidth={8} fill="none" strokeLinecap="round" opacity={brilloResalte} />;
            })()
          : null}
        {avance > 0 && avance < 1 ? <circle cx={avance * ancho} cy={base - valor(avance) * (base - 30)} r={9} fill="#FFFFFF" /> : null}
      </svg>
      {picos.map((p, i) =>
        p.etiqueta && avance >= p.u + 0.02 ? (
          <div key={i} style={{ position: "absolute", left: p.u * ancho, top: base - p.alto * (base - 30) - 18, translate: "-50% -100%", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tamano, color: p.color ?? TINTA, whiteSpace: "nowrap", opacity: tramoK(f, 0, 1) * limitar((avance - p.u - 0.02) * 20), textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>
            {p.etiqueta}
          </div>
        ) : null,
      )}
      <div style={{ position: "absolute", right: 0, top: base + 10, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 24, color: "#8A9BB8" }}>{ejeX}</div>
    </div>
  );
};

// ---------- árbol de familia (parentesco botánico, evolutivo o de compuestos) ----------
// Tronco desde la raíz (x, y) hacia arriba que se abre en ramas; cada rama termina en un ícono con su etiqueta.
// `desde`: cuadro en que empieza a crecer. `enlace`: arco punteado entre las dos primeras puntas con un texto («primos»).
export type RamaArbol = { texto: string; color: string; icono: React.ReactNode; desde?: number };
export const ArbolFamilia: React.FC<{ x: number; y: number; ancho: number; alto: number; desde: number; raiz: string; ramas: RamaArbol[]; enlace?: { texto: string; desde: number; color?: string }; color?: string; tamano?: number; radioIcono?: number }> = ({ x, y, ancho, alto, desde, raiz, ramas, enlace, color = COLOR.celeste, tamano = 38, radioIcono = 110 }) => {
  const f = useCurrentFrame();
  const horquilla: P2 = [x, y - alto * 0.42];
  const puntas: P2[] = ramas.map((_, i) => [x - ancho / 2 + (ramas.length === 1 ? ancho / 2 : (ancho * i) / (ramas.length - 1)), y - alto]);
  const crece = (i: number) => (ramas[i].desde ?? desde + 14 + i * 6);
  const ePunta = (i: number) => tramoK(f, crece(i) + 10, crece(i) + 22, CURVA.rebote);
  const eRaiz = tramoK(f, desde, desde + 12, CURVA.rebote);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Trazo d={`M ${x} ${y - 40} L ${horquilla[0]} ${horquilla[1]}`} desde={desde + 4} duracion={12} color={color} grosor={12} />
        {puntas.map((p, i) => (
          <Trazo key={i} d={`M ${horquilla[0]} ${horquilla[1]} C ${horquilla[0]} ${horquilla[1] - alto * 0.25} ${p[0]} ${horquilla[1] - alto * 0.12} ${p[0]} ${p[1] + radioIcono + 6}`} desde={crece(i)} duracion={14} color={ramas[i].color} grosor={10} />
        ))}
        {enlace && puntas.length > 1
          ? <Trazo d={`M ${puntas[0][0] + radioIcono * 0.9} ${puntas[0][1] - radioIcono * 0.55} Q ${(puntas[0][0] + puntas[1][0]) / 2} ${puntas[0][1] - radioIcono * 1.6} ${puntas[1][0] - radioIcono * 0.9} ${puntas[1][1] - radioIcono * 0.55}`} desde={enlace.desde} duracion={14} color={enlace.color ?? "#FFC53D"} grosor={7} punteado />
          : null}
        <circle cx={horquilla[0]} cy={horquilla[1]} r={16 * tramoK(f, desde + 14, desde + 20, CURVA.rebote)} fill={color} />
      </svg>
      {puntas.map((p, i) => {
        const e = ePunta(i);
        if (e <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: p[0], top: p[1], translate: "-50% -50%", scale: String(0.4 + 0.6 * e), opacity: limitar(e * 1.5) }}>
            <div style={{ position: "relative", width: radioIcono * 2, height: radioIcono * 2, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #2E4521 0%, #182612 80%)", border: `7px solid ${ramas[i].color}`, boxShadow: `0 0 34px ${ramas[i].color}66, 0 14px 30px rgba(0,0,0,0.5)` }}>
              {ramas[i].icono}
            </div>
            <div style={{ position: "absolute", left: "50%", top: radioIcono * 2 + 16, translate: "-50% 0", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, color: ramas[i].color, whiteSpace: "nowrap", textShadow: "0 3px 10px rgba(0,0,0,0.7)" }}>{ramas[i].texto}</div>
          </div>
        );
      })}
      {eRaiz > 0 ? (
        <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(0.5 + 0.5 * eRaiz), opacity: limitar(eRaiz * 1.5), padding: `${tamano * 0.3}px ${tamano * 0.7}px`, borderRadius: 999, background: COLOR.panelFuerte, border: `5px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, color: COLOR.tinta, whiteSpace: "nowrap", boxShadow: `0 0 30px ${color}55` }}>
          {raiz}
        </div>
      ) : null}
      {enlace && puntas.length > 1 && f >= enlace.desde + 8 ? (
        <div style={{ position: "absolute", left: (puntas[0][0] + puntas[1][0]) / 2, top: puntas[0][1] - radioIcono * 1.2, translate: "-50% -50%", scale: String(0.5 + 0.5 * tramoK(f, enlace.desde + 8, enlace.desde + 20, CURVA.rebote)), padding: "10px 26px", borderRadius: 999, background: enlace.color ?? COLOR.ambar, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano * 0.9, color: tintaSobre(enlace.color ?? COLOR.ambar), whiteSpace: "nowrap", boxShadow: "0 10px 26px rgba(0,0,0,0.45)" }}>
          {enlace.texto}
        </div>
      ) : null}
    </>
  );
};

// ---------- lupa: agranda lo que lleva adentro (children centrados en la lente) ----------
export const LupaAumento: React.FC<{ x: number; y: number; radio?: number; angulo?: number; color?: string; o?: number; children?: React.ReactNode }> = ({ x, y, radio = 130, angulo = 45, color = "#C9D3E2", o = 1, children }) => {
  const a = (angulo * Math.PI) / 180;
  const mango: [P2, P2] = [[x + Math.cos(a) * (radio + 10), y + Math.sin(a) * (radio + 10)], [x + Math.cos(a) * (radio * 2.1), y + Math.sin(a) * (radio * 2.1)]];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={mango[0][0]} y1={mango[0][1]} x2={mango[1][0]} y2={mango[1][1]} stroke="#3A2A20" strokeWidth={radio * 0.34} strokeLinecap="round" />
        <line x1={mango[0][0]} y1={mango[0][1]} x2={mango[1][0]} y2={mango[1][1]} stroke="#6B4A36" strokeWidth={radio * 0.2} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: x - radio, top: y - radio, width: radio * 2, height: radio * 2, borderRadius: "50%", overflow: "hidden", background: "radial-gradient(circle at 40% 35%, #2E4521 0%, #182612 85%)", border: `${radio * 0.12}px solid ${color}`, boxShadow: `0 0 0 4px #5A6578, 0 16px 34px rgba(0,0,0,0.5)` }}>
        <div style={{ position: "absolute", left: radio, top: radio, width: 0, height: 0 }}>{children}</div>
        <div style={{ position: "absolute", left: radio * 0.25, top: radio * 0.18, width: radio * 0.7, height: radio * 0.36, borderRadius: "50%", background: "rgba(255,255,255,0.18)", rotate: "-30deg" }} />
      </div>
    </div>
  );
};
