// Ojo y gotas: piezas reutilizables para videos de ojos rojos, alergia, sueño, pantallas, colirios, lágrimas.
// - OjoPrimerPlano: un ojo enorme y detallado (vasos que se ensanchan, iris con fibras, pestañas, brillo húmedo),
//   con barrido tipo escáner que lo pasa de un estado a otro y onda de impacto de una gota.
// - CorteOjoDetallado: corte lateral del ojo con párpados, conjuntiva (con sus vasos), córnea, cristalino, retina y nervio.
// - VasoMuscular: vaso visto de costado con anillos de músculo que lo aprietan «como una pinza» y receptores en la pared.
// - Gotero (frasquito de gotas sin marcas: descongestivo o lágrimas), GotaCristal, Salpicadura.
// - Moléculas reales para MoleculaBolas: tetrahidrozolina y nafazolina (comparten el anillo de imidazolina).
// Son esquemas didácticos, no dibujos anatómicos a escala.
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { limitar, lerp } from "./animacion";
import type { Atomo, Enlace } from "./ciencia";

type P2 = [number, number];
const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const difAng = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const mezclaColor = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * limitar(u))).join(",")})`;
};

// =====================================================================================
// Ojo en primer plano (viewBox 1000×700; centro del ojo en 500,352)
// =====================================================================================
export const OJO_VB = { ancho: 1000, alto: 700 };
export const OJO_CENTRO: P2 = [500, 352];
const RADIO_IRIS = 168;
const LIMBO = 196;
// Punto del ojo (unidades del viewBox) → píxeles dentro de un OjoPrimerPlano de `ancho` px ubicado con su esquina en (x, y).
export const enOjo = (x: number, y: number, ancho: number, p: P2): P2 => [x + (p[0] * ancho) / 1000, y + (p[1] * ancho) / 1000];

type Segmento = { a: P2; c: P2; b: P2; w: number; nivel: number };
// Red de vasos de la conjuntiva: troncos que nacen en los bordes (más en los rincones) y van hacia el iris, con ramas.
const generarVasos = (semilla: string): Segmento[] => {
  const segs: Segmento[] = [];
  const C = OJO_CENTRO;
  const rama = (inicio: P2, ang: number, w: number, largo: number, nivel: number, k: string) => {
    const pts: P2[] = [inicio];
    let a = ang;
    let p = inicio;
    const pasos = 10;
    for (let i = 1; i <= pasos; i++) {
      a += (random(`${k}a${i}`) - 0.5) * 0.75;
      a += difAng(Math.atan2(C[1] - p[1], C[0] - p[0]), a) * 0.07;
      const paso = (largo / pasos) * (0.75 + random(`${k}l${i}`) * 0.5);
      p = [p[0] + Math.cos(a) * paso, p[1] + Math.sin(a) * paso];
      if (dist(p, C) < LIMBO + 6) break;
      pts.push(p);
      if (nivel < 2 && i > 1 && random(`${k}b${i}`) < (nivel === 0 ? 0.42 : 0.3)) {
        const lado = random(`${k}s${i}`) < 0.5 ? -1 : 1;
        rama(p, a + lado * (0.45 + random(`${k}g${i}`) * 0.7), w * 0.58, largo * 0.55, nivel + 1, `${k}-${i}`);
      }
    }
    const n = pts.length;
    if (n < 2) return;
    const mid = (i: number): P2 => [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    for (let i = 0; i < n - 1; i++) {
      const ww = w * (1 - 0.55 * (i / Math.max(1, n - 1)));
      const a0 = i === 0 ? pts[0] : mid(i - 1);
      segs.push({ a: a0, c: pts[i], b: mid(i), w: ww, nivel });
      if (i === n - 2) segs.push({ a: mid(i), c: pts[i + 1], b: pts[i + 1], w: ww * 0.8, nivel });
    }
  };
  const troncos: [P2, number, number, number][] = [];
  // rincón interno (izquierda) y externo (derecha): los más gruesos
  for (let i = 0; i < 6; i++) troncos.push([[70 + random(`${semilla}ix${i}`) * 60, 290 + i * 30 + random(`${semilla}iy${i}`) * 16], (random(`${semilla}ia${i}`) - 0.5) * 0.7, 7.5 - i * 0.35, 260]);
  for (let i = 0; i < 6; i++) troncos.push([[930 - random(`${semilla}ox${i}`) * 60, 270 + i * 30 + random(`${semilla}oy${i}`) * 16], Math.PI + (random(`${semilla}oa${i}`) - 0.5) * 0.7, 7.5 - i * 0.35, 260]);
  // arriba y abajo (bajo los párpados)
  for (let i = 0; i < 5; i++) troncos.push([[260 + i * 120 + random(`${semilla}tx${i}`) * 40, 120 + random(`${semilla}ty${i}`) * 30], Math.PI / 2 + (random(`${semilla}ta${i}`) - 0.5) * 0.9, 5, 170]);
  for (let i = 0; i < 4; i++) troncos.push([[300 + i * 130 + random(`${semilla}bx${i}`) * 40, 590 - random(`${semilla}by${i}`) * 30], -Math.PI / 2 + (random(`${semilla}ba${i}`) - 0.5) * 0.9, 4.5, 150]);
  troncos.forEach(([p, a, w, l], i) => rama(p, a, w, l, 0, `${semilla}-t${i}`));
  return segs;
};

const FIBRAS_IRIS = Array.from({ length: 120 }, (_, i) => ({
  a: (i / 120) * Math.PI * 2 + (random(`fib-a${i}`) - 0.5) * 0.04,
  r0: 0.42 + random(`fib-r0${i}`) * 0.12,
  r1: 0.7 + random(`fib-r1${i}`) * 0.28,
  claro: random(`fib-c${i}`) < 0.55,
  ancho: 2 + random(`fib-w${i}`) * 3.5,
}));

export const OjoPrimerPlano: React.FC<{
  ancho: number;
  id: string; // prefijo único para degradados y recortes
  rojez?: number; // 0..1 vasos ensanchados y rojos
  rojezNueva?: number; // estado que deja el barrido (p. ej. 0 = blanco)
  barrido?: number; // 0..1 posición del barrido luminoso (izquierda → derecha); sin valor, no hay barrido
  apertura?: number; // 0 cerrado .. 1 abierto
  mirada?: P2; // desplazamiento del iris (unidades del viewBox)
  pupila?: number; // 0.6 chica .. 1.4 grande
  iris?: [string, string, string]; // claro, medio, oscuro
  piel?: [string, string]; // piel, sombra
  humedad?: number; // 0..1 brillo húmedo (más lágrima)
  impacto?: { p: P2; u: number }; // onda de una gota que toca la superficie: punto y avance 0..1
  pelicula?: number; // 0..1 capa de líquido que se reparte sobre el ojo (gota/lágrima artificial)
  colorPelicula?: string; // "r,g,b"
  ceja?: boolean;
  irritacion?: number; // 0..1 bordes de los párpados enrojecidos
  semilla?: string;
}> = ({ ancho, id, rojez = 0, rojezNueva, barrido, apertura = 1, mirada = [0, 0], pupila = 1, iris = ["#C08A52", "#6B4022", "#2A170C"], piel = ["#D9A07A", "#B97F5C"], humedad = 0.5, impacto, pelicula = 0, colorPelicula = "150,225,255", ceja = true, irritacion, semilla = "ojo" }) => {
  const f = useCurrentFrame();
  const segs = useMemo(() => generarVasos(semilla), [semilla]);
  const ab = limitar(apertura);
  const I: P2 = [96, 380];
  const O: P2 = [908, 338];
  const sup = `M ${I[0]} ${I[1]} C 290 ${372 - 318 * ab} 700 ${352 - 330 * ab} ${O[0]} ${O[1]}`;
  const inf = `C 720 ${338 + 236 * ab} 290 ${382 + 226 * ab} ${I[0]} ${I[1]}`;
  const contorno = `${sup} ${inf} Z`;
  const C: P2 = [OJO_CENTRO[0] + mirada[0], OJO_CENTRO[1] + mirada[1]];
  const irr = irritacion ?? rojez;
  const corte = barrido === undefined ? -1 : barrido * 1000;
  const late = 1 + 0.05 * rojez * Math.sin(f / 4.5); // los vasos ensanchados laten apenas
  const capaBlanca = (r: number, sufijo: string) => {
    const blanco = mezclaColor("#FBF8F5", "#F3C9C0", r * 0.85);
    return (
      <g>
        <rect x={0} y={0} width={1000} height={700} fill={blanco} />
        {/* sombra esférica del globo y tinte rosado de la conjuntiva irritada (más fuerte en la periferia) */}
        <rect x={0} y={0} width={1000} height={700} fill={`url(#${id}-esfera)`} />
        <rect x={0} y={0} width={1000} height={700} fill={`url(#${id}-inyeccion)`} opacity={0.15 + 0.85 * r} />
        <g strokeLinecap="round" fill="none">
          {segs.map((s, i) => (
            <path key={`${sufijo}v${i}`} d={`M ${s.a[0].toFixed(1)} ${s.a[1].toFixed(1)} Q ${s.c[0].toFixed(1)} ${s.c[1].toFixed(1)} ${s.b[0].toFixed(1)} ${s.b[1].toFixed(1)}`} stroke={s.nivel === 0 ? "#A9121E" : "#C21F2B"} strokeWidth={s.w * (0.45 + 1.55 * r) * late} opacity={(s.nivel === 2 ? 0.1 : 0.22) + (s.nivel === 2 ? 0.75 : 0.72) * r} />
          ))}
          {segs.map((s, i) =>
            s.nivel < 2 ? <path key={`${sufijo}h${i}`} d={`M ${s.a[0].toFixed(1)} ${s.a[1].toFixed(1)} Q ${s.c[0].toFixed(1)} ${s.c[1].toFixed(1)} ${s.b[0].toFixed(1)} ${s.b[1].toFixed(1)}`} stroke="#FF8A8A" strokeWidth={s.w * (0.12 + 0.4 * r)} opacity={0.5 * r} transform="translate(-1 -1.5)" /> : null,
          )}
        </g>
      </g>
    );
  };
  const radioIris = RADIO_IRIS;
  const rp = 58 * pupila;
  return (
    <svg viewBox="0 0 1000 700" width={ancho} height={ancho * 0.7} style={{ display: "block", overflow: "visible" }}>
      <defs>
        <clipPath id={`${id}-abertura`}>
          <path d={contorno} />
        </clipPath>
        <clipPath id={`${id}-corte`}>
          <rect x={-50} y={-50} width={Math.max(0, corte + 50)} height={800} />
        </clipPath>
        <radialGradient id={`${id}-esfera`} cx="50%" cy="52%" r="62%">
          <stop offset="45%" stopColor="rgba(0,0,0,0)" />
          <stop offset="85%" stopColor="rgba(120,70,70,0.22)" />
          <stop offset="100%" stopColor="rgba(90,40,40,0.45)" />
        </radialGradient>
        <radialGradient id={`${id}-inyeccion`} cx="50%" cy="50%" r="58%">
          <stop offset="38%" stopColor="rgba(220,70,70,0)" />
          <stop offset="75%" stopColor="rgba(220,70,70,0.35)" />
          <stop offset="100%" stopColor="rgba(190,40,40,0.65)" />
        </radialGradient>
        <radialGradient id={`${id}-iris`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={iris[1]} />
          <stop offset="38%" stopColor={iris[0]} />
          <stop offset="72%" stopColor={iris[1]} />
          <stop offset="100%" stopColor={iris[2]} />
        </radialGradient>
        <linearGradient id={`${id}-sombraSup`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(40,15,10,0.55)" />
          <stop offset="100%" stopColor="rgba(40,15,10,0)" />
        </linearGradient>
        <linearGradient id={`${id}-piel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={piel[1]} />
          <stop offset="35%" stopColor={piel[0]} />
          <stop offset="70%" stopColor={piel[0]} />
          <stop offset="100%" stopColor={piel[1]} />
        </linearGradient>
        <linearGradient id={`${id}-haz`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(120,240,255,0)" />
          <stop offset="70%" stopColor="rgba(160,245,255,0.55)" />
          <stop offset="92%" stopColor="rgba(255,255,255,0.95)" />
          <stop offset="100%" stopColor="rgba(160,245,255,0)" />
        </linearGradient>
        <filter id={`${id}-difuso`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {/* piel alrededor: frente, pliegue del párpado y pómulo */}
      <rect x={-300} y={-300} width={1600} height={1300} fill={`url(#${id}-piel)`} />
      <ellipse cx={500} cy={700} rx={620} ry={150} fill={piel[1]} opacity={0.35} />
      <path d={`M 40 ${360 - 10} C 260 ${150 - 150 * ab} 720 ${120 - 150 * ab} 960 ${330}`} stroke={piel[1]} strokeWidth={34} fill="none" opacity={0.55} filter={`url(#${id}-difuso)`} />
      <path d={`M 70 ${355} C 270 ${210 - 120 * ab} 720 ${190 - 125 * ab} 940 ${322}`} stroke="#8A5A40" strokeWidth={6} fill="none" opacity={0.45} strokeLinecap="round" />
      <path d={`M 120 ${420 + 40 * ab} C 330 ${560 + 110 * ab} 700 ${545 + 110 * ab} 900 ${375 + 30 * ab}`} stroke={piel[1]} strokeWidth={20} fill="none" opacity={0.35} filter={`url(#${id}-difuso)`} />
      {/* ceja: base suave + pelos que nacen hacia arriba en la cabeza de la ceja y se acuestan hacia la cola */}
      {ceja ? (
        <g>
          <path d={(() => {
            const pts = Array.from({ length: 21 }, (_, i) => i / 20);
            const c = (u: number): P2 => [120 + 780 * u, 34 - 66 * Math.sin(Math.PI * (0.05 + 0.75 * u)) - 30 * (1 - ab)];
            const g = (u: number) => 52 * (1 - 0.62 * u);
            const arriba = pts.map((u) => `${c(u)[0].toFixed(1)} ${(c(u)[1] - g(u) / 2).toFixed(1)}`);
            const abajo = [...pts].reverse().map((u) => `${c(u)[0].toFixed(1)} ${(c(u)[1] + g(u) / 2).toFixed(1)}`);
            return `M ${arriba.join(" L ")} L ${abajo.join(" L ")} Z`;
          })()} fill="#3A2418" opacity={0.42} filter={`url(#${id}-difuso)`} />
          {Array.from({ length: 170 }, (_, i) => {
            const u = random(`${semilla}cu${i}`);
            const cx = 120 + 780 * u;
            const cy = 34 - 66 * Math.sin(Math.PI * (0.05 + 0.75 * u)) - 30 * (1 - ab) + (random(`${semilla}cv${i}`) - 0.5) * 52 * (1 - 0.62 * u);
            const ang = lerp(-1.4, -0.22, Math.min(1, u * 1.8)) + (random(`${semilla}ca${i}`) - 0.5) * 0.3;
            const largo = (30 + random(`${semilla}cl${i}`) * 20) * (1 - 0.3 * u);
            return <path key={i} d={`M ${cx.toFixed(1)} ${cy.toFixed(1)} q ${(Math.cos(ang) * largo * 0.5).toFixed(1)} ${(Math.sin(ang) * largo * 0.5 - 4).toFixed(1)} ${(Math.cos(ang) * largo).toFixed(1)} ${(Math.sin(ang) * largo).toFixed(1)}`} stroke={i % 4 ? "#2E1C12" : "#4A3020"} strokeWidth={4.5 - 1.8 * u} fill="none" strokeLinecap="round" opacity={0.9} />;
          })}
        </g>
      ) : null}
      {/* globo ocular visible */}
      <g clipPath={`url(#${id}-abertura)`}>
        {capaBlanca(rojez, "a")}
        {barrido !== undefined && rojezNueva !== undefined ? <g clipPath={`url(#${id}-corte)`}>{capaBlanca(rojezNueva, "b")}</g> : null}
        {/* carúncula (rincón interno) */}
        <ellipse cx={I[0] + 36} cy={I[1] - 4} rx={34} ry={42 * Math.max(0.2, ab)} fill={mezclaColor("#E9A49A", "#D9505A", rojez)} />
        <ellipse cx={I[0] + 30} cy={I[1] - 14} rx={12} ry={9} fill="#FFFFFF" opacity={0.45} />
        {/* iris */}
        <g>
          <circle cx={C[0]} cy={C[1]} r={radioIris + 8} fill="rgba(60,30,20,0.25)" filter={`url(#${id}-difuso)`} />
          <circle cx={C[0]} cy={C[1]} r={radioIris} fill={`url(#${id}-iris)`} />
          {FIBRAS_IRIS.map((fb, i) => (
            <line key={i} x1={C[0] + Math.cos(fb.a) * radioIris * fb.r0} y1={C[1] + Math.sin(fb.a) * radioIris * fb.r0} x2={C[0] + Math.cos(fb.a + 0.03) * radioIris * fb.r1} y2={C[1] + Math.sin(fb.a + 0.03) * radioIris * fb.r1} stroke={fb.claro ? iris[0] : iris[2]} strokeWidth={fb.ancho} opacity={fb.claro ? 0.55 : 0.4} strokeLinecap="round" />
          ))}
          {/* collarete y criptas */}
          <circle cx={C[0]} cy={C[1]} r={radioIris * 0.52} fill="none" stroke={iris[0]} strokeWidth={7} strokeDasharray="14 9" opacity={0.6} />
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2 + 0.3;
            return <ellipse key={i} cx={C[0] + Math.cos(a) * radioIris * 0.66} cy={C[1] + Math.sin(a) * radioIris * 0.66} rx={12} ry={7} transform={`rotate(${(a * 180) / Math.PI} ${C[0] + Math.cos(a) * radioIris * 0.66} ${C[1] + Math.sin(a) * radioIris * 0.66})`} fill={iris[2]} opacity={0.45} />;
          })}
          <circle cx={C[0]} cy={C[1]} r={radioIris - 5} fill="none" stroke={iris[2]} strokeWidth={14} opacity={0.85} />
          <circle cx={C[0]} cy={C[1]} r={rp + 10} fill="none" stroke={iris[1]} strokeWidth={8} opacity={0.7} />
          <circle cx={C[0]} cy={C[1]} r={rp} fill="#070403" />
        </g>
        {/* película de líquido que se reparte (gota recién puesta) */}
        {pelicula > 0 ? <rect x={0} y={0} width={1000} height={700} fill={`rgba(${colorPelicula},${(0.16 * pelicula).toFixed(3)})`} /> : null}
        {/* sombra del párpado superior y de las pestañas sobre el globo */}
        <path d={`${sup} L ${O[0]} 0 L ${I[0]} 0 Z`} fill="rgba(0,0,0,0)" />
        <path d={`M ${I[0]} ${I[1]} C 290 ${372 - 318 * ab + 70} 700 ${352 - 330 * ab + 70} ${O[0]} ${O[1]} L ${O[0]} 0 L ${I[0]} 0 Z`} fill={`url(#${id}-sombraSup)`} opacity={0.9} />
        {/* onda de impacto de la gota */}
        {impacto && impacto.u > 0 && impacto.u < 1
          ? [0, 0.18, 0.36].map((d, k) => {
              const u = limitar((impacto.u - d) / (1 - d));
              if (u <= 0) return null;
              return <ellipse key={k} cx={impacto.p[0]} cy={impacto.p[1]} rx={40 + 520 * u} ry={(40 + 520 * u) * 0.55} fill="none" stroke="rgba(230,250,255,0.95)" strokeWidth={10 * (1 - u) + 2} opacity={(1 - u) * 0.85} />;
            })
          : null}
        {/* brillos húmedos: ventana reflejada sobre la córnea + menisco lagrimal */}
        <g opacity={0.6 + 0.4 * humedad}>
          <path d={`M ${C[0] + 40} ${C[1] - 118} q 70 -10 96 44 l -34 26 q -26 -36 -70 -36 Z`} fill="#FFFFFF" opacity={0.92} />
          <path d={`M ${C[0] + 74} ${C[1] - 30} l 34 -16 l 10 22 l -34 14 Z`} fill="#FFFFFF" opacity={0.7} />
          <circle cx={C[0] - 70} cy={C[1] + 78} r={13} fill="#FFFFFF" opacity={0.55} />
          <path d={`M 240 ${300 - 60 * ab} Q 500 ${210 - 150 * ab} 780 ${280 - 60 * ab}`} stroke="#FFFFFF" strokeWidth={9} fill="none" opacity={0.18 + 0.25 * humedad} strokeLinecap="round" />
        </g>
        <path d={`M ${O[0]} ${O[1]} ${inf}`} stroke="#EAF8FF" strokeWidth={6 + 10 * humedad} fill="none" opacity={0.35 + 0.45 * humedad} transform="translate(0 -6)" />
      </g>
      {/* barrido luminoso tipo escáner */}
      {barrido !== undefined && barrido > 0 && barrido < 1 ? (
        <g>
          <rect x={corte - 260} y={-40} width={280} height={780} fill={`url(#${id}-haz)`} opacity={0.9} />
          <rect x={corte - 6} y={-40} width={12} height={780} fill="#FFFFFF" opacity={0.95} />
          <rect x={corte - 30} y={-40} width={60} height={780} fill="rgba(140,245,255,0.6)" filter={`url(#${id}-difuso)`} />
        </g>
      ) : null}
      {/* bordes de los párpados: línea del margen, línea de agua y enrojecimiento */}
      <path d={`M ${O[0]} ${O[1]} ${inf}`} stroke={mezclaColor("#D88C80", "#D24A50", irr)} strokeWidth={14} fill="none" opacity={0.85} />
      <path d={sup} stroke="#3A1E14" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={sup} stroke={mezclaColor("#C98070", "#D24A50", irr)} strokeWidth={4} fill="none" transform="translate(0 -10)" opacity={0.7} />
      {/* pestañas superiores (más largas hacia afuera) e inferiores */}
      {ab > 0.05
        ? Array.from({ length: 46 }, (_, i) => {
            const u = 0.06 + (i / 45) * 0.9;
            // punto sobre la curva del párpado superior (bezier cúbica)
            const bx = (1 - u) ** 3 * I[0] + 3 * (1 - u) ** 2 * u * 290 + 3 * (1 - u) * u * u * 700 + u ** 3 * O[0];
            const by = (1 - u) ** 3 * I[1] + 3 * (1 - u) ** 2 * u * (372 - 318 * ab) + 3 * (1 - u) * u * u * (352 - 330 * ab) + u ** 3 * O[1];
            const largo = (40 + 60 * Math.sin(u * Math.PI * 0.95)) * (0.85 + random(`${semilla}pe${i}`) * 0.3) * (0.4 + 0.6 * ab);
            const ang = -Math.PI / 2 + (u - 0.45) * 1.5;
            const ex = bx + Math.cos(ang) * largo;
            const ey = by + Math.sin(ang) * largo;
            return <path key={i} d={`M ${bx.toFixed(1)} ${by.toFixed(1)} Q ${(bx + ex) / 2 + 10 * (u - 0.3)} ${(by + ey) / 2 + 8} ${ex.toFixed(1)} ${ey.toFixed(1)}`} stroke="#1E120C" strokeWidth={5.5 - 2 * Math.abs(u - 0.6)} fill="none" strokeLinecap="round" />;
          })
        : null}
      {ab > 0.05
        ? Array.from({ length: 24 }, (_, i) => {
            const u = 0.25 + (i / 23) * 0.68;
            const bx = (1 - u) ** 3 * O[0] + 3 * (1 - u) ** 2 * u * 720 + 3 * (1 - u) * u * u * 290 + u ** 3 * I[0];
            const by = (1 - u) ** 3 * O[1] + 3 * (1 - u) ** 2 * u * (338 + 236 * ab) + 3 * (1 - u) * u * u * (382 + 226 * ab) + u ** 3 * I[1];
            const largo = 22 + 16 * Math.sin(u * Math.PI);
            return <line key={i} x1={bx} y1={by + 6} x2={bx + (0.5 - u) * 30} y2={by + 6 + largo} stroke="#2A1810" strokeWidth={3} strokeLinecap="round" opacity={0.75} />;
          })
        : null}
      {ab <= 0.05 ? <path d={`M ${I[0]} ${I[1]} C 290 372 700 352 ${O[0]} ${O[1]}`} stroke="#1E120C" strokeWidth={10} fill="none" strokeLinecap="round" /> : null}
      {/* reflejo general (piel húmeda) */}
      <ellipse cx={500} cy={-20 + 60 * ab} rx={260} ry={30} fill="#FFFFFF" opacity={0.08} />
    </svg>
  );
};

// =====================================================================================
// Corte lateral del ojo (mira a la derecha). Unidades: globo de radio 300 centrado en (0,0); viewBox -560 -420 1120 840.
// =====================================================================================
export const CORTE = {
  conjuntivaSup: [228, -190] as P2, // conjuntiva bulbar arriba (donde están los vasos que se ven rojos)
  conjuntivaInf: [228, 190] as P2,
  cornea: [372, 0] as P2,
  cristalino: [215, 0] as P2,
  iris: [258, -120] as P2,
  esclera: [-150, -258] as P2,
  retina: [-262, 60] as P2,
  nervio: [-430, 0] as P2,
  parpadoSup: [400, -250] as P2,
  vitreo: [-20, 40] as P2,
};
export const enCorte = (x: number, y: number, escala: number, p: P2): P2 => [x + p[0] * escala, y + p[1] * escala];
const polar = (r: number, gr: number): P2 => [r * Math.cos((gr * Math.PI) / 180), r * Math.sin((gr * Math.PI) / 180)];
const arcoD = (r: number, a0: number, a1: number) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

export const CorteOjoDetallado: React.FC<{
  x: number;
  y: number;
  escala?: number;
  id: string;
  dilata?: number; // 0..1 vasos de la conjuntiva ensanchados (más rojos)
  aprieta?: number; // 0..1 vasos apretados (blancos)
  resaltar?: number; // 0..1 halo sobre la conjuntiva
  o?: number;
}> = ({ x, y, escala = 1, id, dilata = 0, aprieta = 0, resaltar = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const R = 300;
  const grosorVaso = (7 + 12 * dilata) * (1 - 0.7 * aprieta);
  const rojoVaso = mezclaColor("#D8343A", "#F3B7B4", aprieta);
  // vasos de la conjuntiva bulbar (de la cara anterior del ojo, por fuera de la esclerótica), arriba y abajo
  const vasos = [-62, -54, -46, -38, 38, 46, 54, 62];
  return (
    <svg viewBox="-560 -420 1120 840" width={1120 * escala} height={840 * escala} style={{ position: "absolute", left: x - 560 * escala, top: y - 420 * escala, overflow: "visible", opacity: o }}>
      <defs>
        <radialGradient id={`${id}-vitreo`} cx="45%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#24395E" />
          <stop offset="100%" stopColor="#101C33" />
        </radialGradient>
        <radialGradient id={`${id}-cristalino`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#E9FAFF" />
          <stop offset="100%" stopColor="#8FD3EC" />
        </radialGradient>
        <linearGradient id={`${id}-parpado`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B97F5C" />
          <stop offset="100%" stopColor="#E2AC86" />
        </linearGradient>
        <filter id={`${id}-halo`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      {/* músculos rectos (detrás) */}
      <path d={`M -470 -60 Q -200 -330 160 -296 L 168 -270 Q -190 -300 -440 -30 Z`} fill="#C9646E" opacity={0.55} />
      <path d={`M -470 60 Q -200 330 160 296 L 168 270 Q -190 300 -440 30 Z`} fill="#C9646E" opacity={0.55} />
      {/* nervio óptico */}
      <path d="M -292 -52 L -520 -64 Q -540 0 -520 64 L -292 52 Z" fill="#EBC98F" stroke="#C9A46A" strokeWidth={6} />
      {[-30, 0, 30].map((dy) => (
        <path key={dy} d={`M -300 ${dy * 0.8} L -515 ${dy}`} stroke="#D8B070" strokeWidth={5} opacity={0.6} />
      ))}
      {/* esclerótica (pared blanca), coroides y retina */}
      <circle r={R} fill="#F5EFEA" />
      <circle r={R - 26} fill="#7A2430" />
      <circle r={R - 36} fill="#E98F5E" />
      <circle r={R - 46} fill={`url(#${id}-vitreo)`} />
      {/* hueco frontal: la córnea reemplaza a la esclerótica */}
      <path d={`${arcoD(R + 2, -36, 36)} L ${polar(R - 50, 36)[0]} ${polar(R - 50, 36)[1]} ${arcoD(R - 50, 36, -36).replace("M", "L")} Z`} fill="#0D1A30" />
      {/* cuerpo ciliar */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${polar(R - 30, 36 * s)[0]} ${polar(R - 30, 36 * s)[1]} L 210 ${150 * s} L 236 ${118 * s} L ${polar(R - 10, 30 * s)[0]} ${polar(R - 10, 30 * s)[1]} Z`} fill="#8A3A44" />
      ))}
      {/* cristalino */}
      <ellipse cx={212} cy={0} rx={52} ry={122} fill={`url(#${id}-cristalino)`} stroke="#BFEFFF" strokeWidth={4} />
      {/* iris (dos «cortinas» delante del cristalino) */}
      {[-1, 1].map((s) => (
        <rect key={s} x={250} y={s < 0 ? -178 : 64} width={18} height={114} rx={9} fill="#6B4024" />
      ))}
      {/* córnea: cúpula transparente */}
      <path d={`M ${polar(R, -36)[0]} ${polar(R, -36)[1]} Q ${R + 150} 0 ${polar(R, 36)[0]} ${polar(R, 36)[1]}`} fill="rgba(160,225,255,0.16)" stroke="#A8E9FF" strokeWidth={10} />
      <path d={`M ${polar(R, -28)[0] + 18} ${polar(R, -28)[1]} Q ${R + 110} -40 ${R + 70} -20`} stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
      {/* párpados en corte (arriba y abajo, delante del ojo) */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M 120 ${-344 * s} Q 372 ${-372 * s} 448 ${-150 * s} Q 456 ${-102 * s} 410 ${-98 * s} Q 340 ${-150 * s} 250 ${-262 * s} Q 200 ${-316 * s} 120 ${-322 * s} Z`} fill={`url(#${id}-parpado)`} stroke="#9A6446" strokeWidth={4} />
          <path d={`M 150 ${-352 * s} Q 360 ${-372 * s} 436 ${-190 * s}`} stroke="#F0C3A0" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M ${414 + k * 8} ${(-104 + k * 2) * s} q ${30 + k * 4} ${(8 + k * 6) * s} ${52 + k * 6} ${(4 + k * 10) * s}`} stroke="#2A1A14" strokeWidth={5} fill="none" strokeLinecap="round" />
          ))}
        </g>
      ))}
      {/* conjuntiva: membrana transparente que tapiza el párpado por dentro, se pliega (fondo de saco) y cubre el blanco */}
      {[-1, 1].map((s) => {
        const p60 = polar(R + 8, -60 * s);
        const p37 = polar(R + 8, -37 * s);
        const d = `M 405 ${-106 * s} Q 336 ${-160 * s} 248 ${-266 * s} Q 200 ${-318 * s} 166 ${-300 * s} Q 150 ${-280 * s} ${p60[0].toFixed(1)} ${p60[1].toFixed(1)} A ${R + 8} ${R + 8} 0 0 ${s < 0 ? 1 : 0} ${p37[0].toFixed(1)} ${p37[1].toFixed(1)}`;
        return (
          <g key={s}>
            {resaltar > 0 ? <path d={d} stroke={`rgba(77,212,236,${(0.75 * resaltar * (0.75 + 0.25 * Math.sin(f / 6))).toFixed(3)})`} strokeWidth={40} fill="none" strokeLinecap="round" filter={`url(#${id}-halo)`} /> : null}
            <path d={d} stroke="rgba(255,190,190,0.55)" strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d={d} stroke="#FFE9E6" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      {/* vasos de la conjuntiva (cortados de través: puntos rojos) */}
      {vasos.map((a, i) => {
        const [vx, vy] = polar(R + 9, a);
        return <circle key={i} cx={vx} cy={vy} r={grosorVaso} fill={rojoVaso} stroke="#FFB3B8" strokeWidth={2} />;
      })}
    </svg>
  );
};

// =====================================================================================
// Vaso con músculo liso y receptores (visto de costado). Coordenadas de pantalla.
// =====================================================================================
// `aprieta` 0..1: los anillos de músculo se contraen y estrangulan el vaso (forma de «salchichas»).
// `dilata` 0..1: el vaso se ensancha (rebote, inflamación). `activos` 0..1: los receptores se encienden.
export const anillosVaso = (x: number, largo: number, n = 4): number[] => Array.from({ length: n }, (_, i) => x - largo / 2 + (largo * (i + 0.5)) / n);
export const radioVaso = (radio: number, aprieta: number, dilata: number) => radio * (1 + 0.62 * dilata) * (1 - 0.58 * aprieta);
// Puntos (en pantalla) donde están los receptores de arriba (y abajo con `abajo`), para que las moléculas lleguen ahí.
export const receptoresVaso = (x: number, y: number, largo: number, radio: number, aprieta: number, dilata: number, n = 4, abajo = false): P2[] => {
  const r = radioVaso(radio, aprieta, dilata) + 26 + 22;
  return anillosVaso(x, largo, n).map((ax) => [ax, y + (abajo ? r : -r)]);
};

export const VasoMuscular: React.FC<{
  x: number;
  y: number;
  largo?: number;
  radio?: number;
  aprieta?: number;
  dilata?: number;
  activos?: number;
  anillos?: number;
  flujo?: number; // velocidad de los glóbulos
  ocupados?: number; // 0..1 moléculas acopladas a los receptores (se dibujan en azul)
  colorMolecula?: string;
  id: string;
  o?: number;
}> = ({ x, y, largo = 860, radio = 120, aprieta = 0, dilata = 0, activos = 0, anillos = 4, flujo = 1, ocupados = 0, colorMolecula = "#4D8BEC", id, o = 1 }) => {
  const f = useCurrentFrame();
  const ax = anillosVaso(0, largo, anillos);
  const ancho = largo / anillos;
  // perfil: en cada anillo el vaso se cierra más (gaussiana); entre anillos queda un poco más ancho
  const r0 = radio * (1 + 0.62 * dilata);
  const perfil = (px: number) => {
    let cierre = 0;
    for (const a of ax) cierre = Math.max(cierre, Math.exp(-(((px - a) / (ancho * 0.28)) ** 2)));
    return r0 * (1 - aprieta * (0.3 + 0.48 * cierre));
  };
  const N = 48;
  const xs = Array.from({ length: N + 1 }, (_, i) => -largo / 2 - 40 + (i / N) * (largo + 80));
  const borde = (s: 1 | -1, extra = 0) => xs.map((px, i) => `${i ? "L" : "M"} ${px.toFixed(1)} ${(s * (perfil(px) + extra)).toFixed(1)}`).join(" ");
  const luz = `${borde(-1)} ${[...xs].reverse().map((px) => `L ${px.toFixed(1)} ${perfil(px).toFixed(1)}`).join(" ")} Z`;
  const pared = 26;
  const cantidad = Math.round(22 * (1 - 0.55 * aprieta) * (1 + 0.4 * dilata));
  const vel = (3.6 + 2 * aprieta) * flujo;
  const musculo = mezclaColor("#C8505E", "#FF6A4A", activos);
  return (
    <svg width={largo + 200} height={(radio * 1.62 + pared + 90) * 2} viewBox={`${-largo / 2 - 100} ${-(radio * 1.62 + pared + 90)} ${largo + 200} ${(radio * 1.62 + pared + 90) * 2}`} style={{ position: "absolute", left: x - largo / 2 - 100, top: y - (radio * 1.62 + pared + 90), overflow: "visible", opacity: o }}>
      <defs>
        <linearGradient id={`${id}-sangre`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5A0F1A" />
          <stop offset="50%" stopColor="#A01E2C" />
          <stop offset="100%" stopColor="#5A0F1A" />
        </linearGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity={0} />
          <stop offset="8%" stopColor="#fff" stopOpacity={1} />
          <stop offset="92%" stopColor="#fff" stopOpacity={1} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <rect x={-largo / 2 - 100} y={-600} width={largo + 200} height={1200} fill={`url(#${id}-fade)`} />
        </mask>
        <clipPath id={`${id}-luz`}>
          <path d={luz} />
        </clipPath>
        <filter id={`${id}-brillo`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <g mask={`url(#${id}-mask)`}>
        {/* pared exterior (adventicia + músculo) */}
        {([-1, 1] as const).map((s) => (
          <path key={s} d={`${borde(s, pared)} ${[...xs].reverse().map((px) => `L ${px.toFixed(1)} ${(s * perfil(px)).toFixed(1)}`).join(" ")} Z`} fill="#E58C96" />
        ))}
        <path d={luz} fill={`url(#${id}-sangre)`} />
        <g clipPath={`url(#${id}-luz)`}>
          {Array.from({ length: cantidad }, (_, i) => {
            const L = largo + 80;
            const gx = -L / 2 + ((((i * L) / cantidad + f * vel + random(`${id}gx${i}`) * 50) % L) + L) % L;
            const rr = perfil(gx);
            const gy = (random(`${id}gy${i}`) * 2 - 1) * Math.max(4, rr - 22) + Math.sin(f / 9 + i) * 3;
            const r = Math.min(24, Math.max(9, rr * 0.22)) * (0.85 + random(`${id}gr${i}`) * 0.3);
            return (
              <g key={i} transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)}) rotate(${(Math.sin(f / 12 + i * 2) * 24).toFixed(1)})`}>
                <ellipse rx={r} ry={r * 0.7} fill="#E8394A" stroke="#FF8A92" strokeWidth={2.5} />
                <ellipse rx={r * 0.45} ry={r * 0.28} fill="#B31E30" />
              </g>
            );
          })}
        </g>
        {/* endotelio */}
        {([-1, 1] as const).map((s) => (
          <path key={`e${s}`} d={borde(s, 3)} stroke="#FFD0D6" strokeWidth={6} fill="none" />
        ))}
        {/* anillos de músculo liso: cinturones que abrazan el vaso */}
        {ax.map((a, i) => {
          const rr = perfil(a) + pared;
          const w = ancho * 0.34;
          return (
            <g key={`m${i}`}>
              {activos > 0 ? <rect x={a - w / 2 - 8} y={-rr - 8} width={w + 16} height={(rr + 8) * 2} rx={w / 2} fill="#FF7A4A" opacity={0.4 * activos} filter={`url(#${id}-brillo)`} /> : null}
              <rect x={a - w / 2} y={-rr} width={w} height={rr * 2} rx={w / 2.2} fill={musculo} opacity={0.88} />
              {Array.from({ length: 5 }, (_, k) => (
                <path key={k} d={`M ${a - w / 2 + 6} ${-rr + 14 + ((rr * 2 - 28) * k) / 4} Q ${a} ${-rr + 4 + ((rr * 2 - 28) * k) / 4} ${a + w / 2 - 6} ${-rr + 14 + ((rr * 2 - 28) * k) / 4}`} stroke="#FFB0A0" strokeWidth={3} fill="none" opacity={0.55} />
              ))}
              <rect x={a - w / 2 + 6} y={-rr + 6} width={8} height={rr * 2 - 12} rx={4} fill="#FFFFFF" opacity={0.25} />
              {/* receptores arriba y abajo: una «copa» donde encaja la molécula */}
              {([-1, 1] as const).map((s) => {
                const ry = s * (rr + 22);
                const lleno = limitar(ocupados * anillos * 2 - (i * 2 + (s > 0 ? 1 : 0)));
                return (
                  <g key={s} transform={`translate(${a} ${ry}) rotate(${s > 0 ? 180 : 0})`}>
                    <path d="M -26 18 L -26 -6 Q -26 -22 -12 -22 L -12 -4 L 12 -4 L 12 -22 Q 26 -22 26 -6 L 26 18 Z" fill={mezclaColor("#F0C24A", "#FFF1A0", activos)} stroke="#8A6A10" strokeWidth={3} />
                    {activos > 0 ? <circle cx={0} cy={-8} r={34} fill="#FFE27A" opacity={0.35 * activos} filter={`url(#${id}-brillo)`} /> : null}
                    {lleno > 0 ? (
                      <g transform={`translate(0 ${-14 - 30 * (1 - lleno)}) scale(${0.6 + 0.4 * lleno})`} opacity={lleno}>
                        <circle cx={0} cy={0} r={13} fill={colorMolecula} stroke="#CFE2FF" strokeWidth={3} />
                        <circle cx={-14} cy={-14} r={9} fill={colorMolecula} stroke="#CFE2FF" strokeWidth={2.5} />
                        <circle cx={14} cy={-14} r={9} fill={colorMolecula} stroke="#CFE2FF" strokeWidth={2.5} />
                      </g>
                    ) : null}
                  </g>
                );
              })}
            </g>
          );
        })}
        {/* contorno exterior */}
        {([-1, 1] as const).map((s) => (
          <path key={`c${s}`} d={borde(s, pared)} stroke="#FFB3BE" strokeWidth={4} fill="none" opacity={0.85} />
        ))}
      </g>
    </svg>
  );
};

// =====================================================================================
// Gotero (frasquito de gotas, sin marcas) — dibujado parado con la punta arriba en (0, -285·tam); base en (0, 0).
// =====================================================================================
export type TipoGotero = "descongestivo" | "lagrimas";
const ESTILO_GOTERO: Record<TipoGotero, { banda: string; bandaOscura: string; tapa: string; tapaOscura: string; liquido: string }> = {
  descongestivo: { banda: "#E8394A", bandaOscura: "#A81E2C", tapa: "#E8394A", tapaOscura: "#9E1A28", liquido: "rgba(190,225,255,0.55)" },
  lagrimas: { banda: "#2FBF9B", bandaOscura: "#1C7F67", tapa: "#4DD4EC", tapaOscura: "#2391A6", liquido: "rgba(170,240,255,0.6)" },
};
export const PUNTA_GOTERO = 285;
export const GoteroG: React.FC<{ tipo?: TipoGotero; tam?: number; tapa?: number; apretar?: number; etiqueta?: string[]; rayos?: number; nivel?: number; id: string }> = ({ tipo = "descongestivo", tam = 1, tapa = 0, apretar = 0, etiqueta = [], rayos = 0, nivel = 0.7, id }) => {
  const e = ESTILO_GOTERO[tipo];
  const sx = 1 - 0.1 * apretar;
  const tapaY = -tapa * 150;
  return (
    <g transform={`scale(${tam})`}>
      <defs>
        <linearGradient id={`${id}-plastico`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9D6E6" />
          <stop offset="25%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#EEF3F9" />
          <stop offset="100%" stopColor="#AFBED2" />
        </linearGradient>
        <linearGradient id={`${id}-banda`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={e.bandaOscura} />
          <stop offset="30%" stopColor={e.banda} />
          <stop offset="100%" stopColor={e.bandaOscura} />
        </linearGradient>
        <linearGradient id={`${id}-tapa`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={e.tapaOscura} />
          <stop offset="35%" stopColor={e.tapa} />
          <stop offset="100%" stopColor={e.tapaOscura} />
        </linearGradient>
      </defs>
      {/* cuerpo */}
      <g transform={`scale(${sx} 1)`}>
        <path d="M -62 -10 Q -64 0 -50 0 L 50 0 Q 64 0 62 -10 L 62 -150 Q 62 -186 28 -196 L -28 -196 Q -62 -186 -62 -150 Z" fill={`url(#${id}-plastico)`} stroke="#8FA3BD" strokeWidth={3} />
        {/* líquido (se ve más con rayos) */}
        <path d={`M -56 -8 L 56 -8 L 56 ${-8 - 150 * nivel} L -56 ${-8 - 150 * nivel} Z`} fill={e.liquido} opacity={0.35 + 0.6 * rayos} />
        {rayos > 0
          ? Array.from({ length: 9 }, (_, i) => (
              <g key={i} opacity={rayos} transform={`translate(${-36 + (i % 3) * 36 + ((i * 7) % 5) * 2} ${-26 - Math.floor(i / 3) * 36})`}>
                <circle r={9} fill="#4D8BEC" stroke="#CFE2FF" strokeWidth={2} />
                <circle cx={-10} cy={-9} r={6} fill="#4D8BEC" />
                <circle cx={10} cy={-9} r={6} fill="#4D8BEC" />
              </g>
            ))
          : null}
        {/* etiqueta */}
        <rect x={-62} y={-150} width={124} height={108} fill={`url(#${id}-banda)`} opacity={1 - 0.75 * rayos} />
        <rect x={-62} y={-150} width={124} height={8} fill="#FFFFFF" opacity={0.35 * (1 - rayos)} />
        <g opacity={1 - 0.75 * rayos}>
          {tipo === "descongestivo" ? (
            <g transform="translate(0 -118)">
              <path d="M -30 0 Q 0 -20 30 0 Q 0 20 -30 0 Z" fill="#FFFFFF" />
              <circle r={9} fill="#2A6FD6" />
              <circle r={4} fill="#0A1220" />
            </g>
          ) : (
            <path d="M 0 -138 Q 16 -112 16 -102 A 16 16 0 0 1 -16 -102 Q -16 -112 0 -138 Z" fill="#FFFFFF" />
          )}
          {etiqueta.map((t, i) => (
            <text key={i} x={0} y={-74 + i * 22} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={i === 0 ? 19 : 15} fill="#FFFFFF" letterSpacing={0.5}>
              {t}
            </text>
          ))}
        </g>
        <path d="M -44 -186 Q -50 -100 -44 -14" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />
        {apretar > 0 ? (
          <>
            <path d="M -62 -120 Q -44 -95 -62 -70" stroke="#8FA3BD" strokeWidth={4} fill="none" opacity={apretar} />
            <path d="M 62 -120 Q 44 -95 62 -70" stroke="#8FA3BD" strokeWidth={4} fill="none" opacity={apretar} />
          </>
        ) : null}
      </g>
      {/* cuello y pico */}
      <rect x={-26} y={-212} width={52} height={20} rx={4} fill="#DCE5F0" stroke="#8FA3BD" strokeWidth={3} />
      <path d={`M -20 -212 L -9 ${-PUNTA_GOTERO + 8} Q 0 ${-PUNTA_GOTERO - 4} 9 ${-PUNTA_GOTERO + 8} L 20 -212 Z`} fill={`url(#${id}-plastico)`} stroke="#8FA3BD" strokeWidth={3} />
      {/* tapa */}
      {tapa < 1 ? (
        <g transform={`translate(0 ${tapaY})`} opacity={1 - limitar((tapa - 0.6) / 0.4)}>
          <path d="M -32 -200 L -26 -300 Q -26 -312 -14 -312 L 14 -312 Q 26 -312 26 -300 L 32 -200 Z" fill={`url(#${id}-tapa)`} stroke={e.tapaOscura} strokeWidth={3} />
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={-20 + i * 8} y1={-292} x2={-21 + i * 8.2} y2={-210} stroke="rgba(0,0,0,0.18)" strokeWidth={3} />
          ))}
          <rect x={-20} y={-304} width={8} height={90} rx={4} fill="#FFFFFF" opacity={0.3} />
        </g>
      ) : null}
    </g>
  );
};
// Gotero ubicado en pantalla. `rot` en grados (180 = punta hacia abajo, para ponerse gotas); gira alrededor de su centro.
export const Gotero: React.FC<React.ComponentProps<typeof GoteroG> & { x: number; y: number; rot?: number; o?: number }> = ({ x, y, rot = 0, o = 1, ...props }) => {
  const t = props.tam ?? 1;
  return (
    <svg width={10} height={10} viewBox="-5 -5 10 10" style={{ position: "absolute", left: x - 5, top: y - 5, overflow: "visible", opacity: o }}>
      <g transform={`rotate(${rot}) translate(0 ${150 * t})`}>
        <GoteroG {...props} />
      </g>
    </svg>
  );
};
// Punta del pico de un Gotero en pantalla (para que la gota salga de ahí).
export const puntaGotero = (x: number, y: number, tam = 1, rot = 0): P2 => {
  const a = (rot * Math.PI) / 180;
  const ly = 150 * tam - PUNTA_GOTERO * tam;
  return [x - Math.sin(a) * ly, y + Math.cos(a) * ly];
};

// =====================================================================================
// Gota de cristal y salpicadura
// =====================================================================================
// Gota con refracción: (x, y) = centro de la parte redonda; `estira` > 0 la alarga al caer; `forma` 0 = esfera colgando, 1 = lágrima.
export const GotaCristal: React.FC<{ x: number; y: number; r: number; estira?: number; forma?: number; tinte?: string; o?: number; id: string }> = ({ x, y, r, estira = 0, forma = 1, tinte = "150,220,255", o = 1, id }) => {
  const punta = r * (1.1 + 1.3 * forma);
  const d = `M 0 ${-punta} C ${r * 0.35} ${-punta * 0.55} ${r} ${-r * 0.45} ${r} 0 A ${r} ${r} 0 0 1 ${-r} 0 C ${-r} ${-r * 0.45} ${-r * 0.35} ${-punta * 0.55} 0 ${-punta} Z`;
  return (
    <svg width={r * 4} height={r * 6} viewBox={`${-r * 2} ${-r * 4} ${r * 4} ${r * 6}`} style={{ position: "absolute", left: x - r * 2, top: y - r * 4, overflow: "visible", opacity: o }}>
      <defs>
        <radialGradient id={`${id}-cuerpo`} cx="45%" cy="62%" r="60%">
          <stop offset="0%" stopColor={`rgba(${tinte},0.12)`} />
          <stop offset="70%" stopColor={`rgba(${tinte},0.35)`} />
          <stop offset="100%" stopColor={`rgba(40,90,140,0.75)`} />
        </radialGradient>
      </defs>
      <g transform={`scale(${1 - 0.18 * estira} ${1 + 0.45 * estira})`}>
        <ellipse cx={r * 0.15} cy={r * 1.05} rx={r * 0.9} ry={r * 0.22} fill="rgba(0,0,0,0.12)" />
        <path d={d} fill={`url(#${id}-cuerpo)`} stroke="rgba(230,250,255,0.95)" strokeWidth={Math.max(2, r * 0.05)} />
        {/* reflejo del entorno (franja oscura curva) y cáustica luminosa abajo */}
        <path d={`M ${-r * 0.7} ${r * 0.1} Q 0 ${r * 0.55} ${r * 0.7} ${r * 0.1}`} stroke="rgba(30,60,100,0.35)" strokeWidth={r * 0.14} fill="none" strokeLinecap="round" />
        <ellipse cx={r * 0.25} cy={r * 0.62} rx={r * 0.38} ry={r * 0.18} fill="rgba(255,255,255,0.75)" />
        <ellipse cx={-r * 0.4} cy={-r * 0.35} rx={r * 0.2} ry={r * 0.36} fill="#FFFFFF" opacity={0.95} transform={`rotate(25 ${-r * 0.4} ${-r * 0.35})`} />
        <circle cx={-r * 0.12} cy={-r * 0.72} r={r * 0.08} fill="#FFFFFF" opacity={0.9} />
      </g>
    </svg>
  );
};

// Salpicadura de una gota que cae sobre una superficie: corona, gotitas que saltan en arco y anillos. `u` 0..1.
export const Salpicadura: React.FC<{ x: number; y: number; u: number; tam?: number; color?: string; semilla?: string }> = ({ x, y, u, tam = 1, color = "200,240,255", semilla = "sp" }) => {
  if (u <= 0 || u >= 1) return null;
  const k = tam;
  return (
    <svg width={10} height={10} viewBox="-5 -5 10 10" style={{ position: "absolute", left: x - 5, top: y - 5, overflow: "visible" }}>
      {/* corona */}
      <path d={`M ${-90 * k * (0.4 + u)} 0 Q ${-60 * k * (0.4 + u)} ${-110 * k * Math.sin(Math.min(1, u * 1.6) * Math.PI)} 0 ${-30 * k * (1 - u)} Q ${60 * k * (0.4 + u)} ${-110 * k * Math.sin(Math.min(1, u * 1.6) * Math.PI)} ${90 * k * (0.4 + u)} 0`} fill={`rgba(${color},0.35)`} stroke={`rgba(${color},0.95)`} strokeWidth={5} opacity={1 - u} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = -Math.PI * (0.08 + 0.84 * (i / 11)) + (random(`${semilla}a${i}`) - 0.5) * 0.2;
        const v = (180 + random(`${semilla}v${i}`) * 160) * k;
        const px = Math.cos(a) * v * u;
        const py = Math.sin(a) * v * u + 520 * k * u * u;
        const r = (6 + random(`${semilla}r${i}`) * 9) * k * (1 - 0.5 * u);
        return <circle key={i} cx={px} cy={py} r={r} fill={`rgba(${color},0.9)`} stroke="#FFFFFF" strokeWidth={2} opacity={1 - u * u} />;
      })}
      {[0, 0.15, 0.3].map((d, i) => {
        const w = limitar((u - d) / (1 - d));
        return w > 0 ? <ellipse key={i} cx={0} cy={6} rx={(40 + 300 * w) * k} ry={(12 + 90 * w) * k} fill="none" stroke={`rgba(${color},0.8)`} strokeWidth={6 * (1 - w) + 1} opacity={1 - w} /> : null;
      })}
    </svg>
  );
};

// =====================================================================================
// Moléculas reales (enlace = 80 unidades) para MoleculaBolas: comparten el anillo de imidazolina («la llave» del receptor α).
// =====================================================================================
const desplazar = (atomos: Atomo[], dx: number, dy: number): Atomo[] => atomos.map((a) => ({ ...a, p: [a.p[0] + dx, a.p[1] + dy] as P2 }));
// Tetrahidrozolina: tetralina (anillo aromático + anillo saturado) con la imidazolina en C1.
export const TETRAHIDROZOLINA_ATOMOS: Atomo[] = desplazar(
  [
    { id: "c8a", el: "C", p: [69.3, -40] },
    { id: "c8", el: "C", p: [0, -80] },
    { id: "c7", el: "C", p: [-69.3, -40] },
    { id: "c6", el: "C", p: [-69.3, 40] },
    { id: "c5", el: "C", p: [0, 80] },
    { id: "c4a", el: "C", p: [69.3, 40] },
    { id: "c1", el: "C", p: [138.6, -80] },
    { id: "c2", el: "C", p: [207.8, -40] },
    { id: "c3", el: "C", p: [207.8, 40] },
    { id: "c4", el: "C", p: [138.6, 80] },
    { id: "ci2", el: "C", p: [138.6, -160] },
    { id: "n1", el: "N", p: [73.9, -207] },
    { id: "ci5", el: "C", p: [98.6, -283.1] },
    { id: "ci4", el: "C", p: [178.6, -283.1] },
    { id: "n3", el: "N", p: [203.3, -207] },
    { id: "h1", el: "H", p: [16, -240] },
  ],
  -104,
  92,
);
export const TETRAHIDROZOLINA_ENLACES: Enlace[] = [
  ["c8a", "c8", 2], ["c8", "c7"], ["c7", "c6", 2], ["c6", "c5"], ["c5", "c4a", 2], ["c4a", "c8a"],
  ["c8a", "c1"], ["c1", "c2"], ["c2", "c3"], ["c3", "c4"], ["c4", "c4a"],
  ["c1", "ci2"], ["ci2", "n1"], ["n1", "ci5"], ["ci5", "ci4"], ["ci4", "n3"], ["n3", "ci2", 2], ["n1", "h1"],
];
// Nafazolina: naftaleno (dos anillos aromáticos) + CH2 + imidazolina.
export const NAFAZOLINA_ATOMOS: Atomo[] = desplazar(
  [
    { id: "c8a", el: "C", p: [69.3, -40] },
    { id: "c8", el: "C", p: [0, -80] },
    { id: "c7", el: "C", p: [-69.3, -40] },
    { id: "c6", el: "C", p: [-69.3, 40] },
    { id: "c5", el: "C", p: [0, 80] },
    { id: "c4a", el: "C", p: [69.3, 40] },
    { id: "c1", el: "C", p: [138.6, -80] },
    { id: "c2", el: "C", p: [207.8, -40] },
    { id: "c3", el: "C", p: [207.8, 40] },
    { id: "c4", el: "C", p: [138.6, 80] },
    { id: "cm", el: "C", p: [138.6, -160] },
    { id: "ci2", el: "C", p: [207.9, -200] },
    { id: "n1", el: "N", p: [216.2, -279.5] },
    { id: "ci5", el: "C", p: [294.5, -296.2] },
    { id: "ci4", el: "C", p: [334.5, -226.9] },
    { id: "n3", el: "N", p: [281.0, -167.4] },
    { id: "h1", el: "H", p: [172, -340] },
  ],
  -132,
  100,
);
export const NAFAZOLINA_ENLACES: Enlace[] = [
  ["c8a", "c4a", 2], ["c8", "c7", 2], ["c6", "c5", 2], ["c8a", "c8"], ["c7", "c6"], ["c5", "c4a"],
  ["c8a", "c1"], ["c1", "c2", 2], ["c2", "c3"], ["c3", "c4", 2], ["c4", "c4a"],
  ["c1", "cm"], ["cm", "ci2"], ["ci2", "n1"], ["n1", "ci5"], ["ci5", "ci4"], ["ci4", "n3"], ["n3", "ci2", 2], ["n1", "h1"],
];
export const ANILLO_IMIDAZOLINA = ["ci2", "n1", "ci5", "ci4", "n3", "h1"];
// Tinte para resaltar el anillo que encaja en el receptor α (p. ej. `tinte={tinteImidazolina("#4D8BEC")}`).
export const tinteImidazolina = (color: string): Record<string, string> => Object.fromEntries(ANILLO_IMIDAZOLINA.filter((k) => k !== "h1").map((k) => [k, color]));
// helper chico usado por escenas: interpolar puntos
export const mezclaP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
