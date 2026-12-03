// Cuerpo completo de «Ella»: esqueleto con poses (torso, brazos, piernas, cabeza), manos de cinco dedos, respiración,
// top deportivo, calza y zapatillas. Todo en las mismas unidades que la cabeza (mentón en y ≈ 188, piso en y = PISO).
import React from "react";
import { Cabeza } from "./cara";
import { LUZ_NEUTRA, paleta, rgba, type Luz } from "./color";
import { BOCA_REPOSO, type Boca } from "./boca";
import { resolverExpresion, type Expresion, type NombreExpresion } from "./expresiones";
import { capsula, distancia, girar, lerp, limitar, pincel, polar, suave, tubo, type P2 } from "./trazo";

export const PISO = 1322;
const L_BRAZO = 232;
const L_ANTEBRAZO = 198;
const L_MUSLO = 280;
const L_PIERNA = 285;
const HOMBRO: P2 = [100, 270];
const CADERA: P2 = [50, 700];
const TOBILLO: P2 = [58, 1262];

export type PoseBrazo = { hombro: number; codo: number; muneca: number; cierre: number };
export type Pose = {
  cadera: P2; // corrimiento de la pelvis (balanceo, rebote al caminar)
  torso: number; // inclinación del tronco en grados (+ = hacia la derecha de la pantalla)
  hombros: number; // hombros que suben (encogerse, tensión), en unidades
  brazoD: PoseBrazo; // el de la derecha de la pantalla
  brazoI: PoseBrazo;
  pieD: P2; // corrimiento del tobillo respecto del reposo (y negativo = levanta el pie)
  pieI: P2;
  cabeza: { giro: number; baja: number; incl: number };
};
const BRAZO_REPOSO: PoseBrazo = { hombro: 7, codo: 9, muneca: 0, cierre: 0.25 };
export const POSE_REPOSO: Pose = {
  cadera: [0, 0],
  torso: 0,
  hombros: 0,
  brazoD: BRAZO_REPOSO,
  brazoI: BRAZO_REPOSO,
  pieD: [0, 0],
  pieI: [0, 0],
  cabeza: { giro: 0, baja: 0, incl: 0 },
};
export type PoseParcial = Partial<Omit<Pose, "brazoD" | "brazoI" | "cabeza">> & { brazoD?: Partial<PoseBrazo>; brazoI?: Partial<PoseBrazo>; cabeza?: Partial<Pose["cabeza"]> };
export const pose = (p: PoseParcial = {}): Pose => ({
  ...POSE_REPOSO,
  ...p,
  brazoD: { ...BRAZO_REPOSO, ...(p.brazoD ?? {}) },
  brazoI: { ...BRAZO_REPOSO, ...(p.brazoI ?? {}) },
  cabeza: { ...POSE_REPOSO.cabeza, ...(p.cabeza ?? {}) },
});
const mezB = (a: PoseBrazo, b: PoseBrazo, u: number): PoseBrazo => ({ hombro: lerp(a.hombro, b.hombro, u), codo: lerp(a.codo, b.codo, u), muneca: lerp(a.muneca, b.muneca, u), cierre: lerp(a.cierre, b.cierre, u) });
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const mezclarPose = (a: Pose, b: Pose, u: number): Pose => ({
  cadera: mezP(a.cadera, b.cadera, u),
  torso: lerp(a.torso, b.torso, u),
  hombros: lerp(a.hombros, b.hombros, u),
  brazoD: mezB(a.brazoD, b.brazoD, u),
  brazoI: mezB(a.brazoI, b.brazoI, u),
  pieD: mezP(a.pieD, b.pieD, u),
  pieI: mezP(a.pieI, b.pieI, u),
  cabeza: { giro: lerp(a.cabeza.giro, b.cabeza.giro, u), baja: lerp(a.cabeza.baja, b.cabeza.baja, u), incl: lerp(a.cabeza.incl, b.cabeza.incl, u) },
});

// Ángulos de brazo para que la muñeca llegue a `objetivo` (coordenadas del personaje). `lado`: 1 = derecha de la pantalla.
export const brazoHacia = (lado: 1 | -1, objetivo: P2, extra: Partial<PoseBrazo> = {}): PoseBrazo => {
  const h: P2 = [lado * HOMBRO[0], HOMBRO[1]];
  const dx = objetivo[0] - h[0];
  const dy = objetivo[1] - h[1];
  const d = limitar(Math.hypot(dx, dy), 60, L_BRAZO + L_ANTEBRAZO - 2);
  const g = (Math.atan2(-dx, dy) * 180) / Math.PI;
  const a = (Math.acos(limitar((L_BRAZO * L_BRAZO + d * d - L_ANTEBRAZO * L_ANTEBRAZO) / (2 * L_BRAZO * d), -1, 1)) * 180) / Math.PI;
  const c1 = polar(h, g - a, L_BRAZO);
  const c2 = polar(h, g + a, L_BRAZO);
  const puntaje = (c: P2) => c[1] + lado * c[0] * 0.6;
  const g1 = puntaje(c1) >= puntaje(c2) ? g - a : g + a;
  const codoP = polar(h, g1, L_BRAZO);
  const fin: P2 = [h[0] + (dx / Math.hypot(dx, dy)) * d, h[1] + (dy / Math.hypot(dx, dy)) * d];
  const g2 = (Math.atan2(-(fin[0] - codoP[0]), fin[1] - codoP[1]) * 180) / Math.PI;
  let codo = lado * (g2 - g1);
  while (codo < -180) codo += 360;
  while (codo > 180) codo -= 360;
  return { hombro: -lado * g1, codo, muneca: 0, cierre: 0.25, ...extra };
};

// Caminata de frente (en el lugar o avanzando si la escena mueve al personaje). `t` en pasos dobles (1 = ciclo completo).
export const poseCaminar = (t: number, energia = 1): Pose => {
  const f = t * Math.PI * 2;
  const s = Math.sin(f);
  const sube = (x: number) => Math.max(0, x);
  return pose({
    cadera: [s * 9 * energia, -Math.abs(Math.cos(f)) * 7 * energia],
    torso: -s * 1.6 * energia,
    pieD: [sube(s) * 5, -sube(s) * 78 * energia],
    pieI: [-sube(-s) * 5, -sube(-s) * 78 * energia],
    brazoD: { hombro: 8 - s * 3, codo: 14 - s * 16 * energia, cierre: 0.4 },
    brazoI: { hombro: 8 + s * 3, codo: 14 + s * 16 * energia, cierre: 0.4 },
    cabeza: { giro: 0, baja: 0, incl: s * 1.2 },
  });
};

// ---------- formas base (mitad derecha, en reposo) ----------
const TORSO: P2[] = [[20, 150], [27, 180], [27.5, 222], [42, 236], [76, 246], [103, 254], [112, 274], [103, 312], [98, 348], [93, 400], [79, 452], [68, 496], [73, 540], [91, 590], [103, 640], [104, 704]];
const TOP_FUERA: P2[] = [[35, 229], [62, 284], [100, 326], [125, 376], [118, 424], [94, 462]];
const TOP_DENTRO: P2[] = [[25, 233], [42, 284], [66, 330], [56, 392], [0, 412]];
const PELVIS: P2[] = [[80, 566], [93, 596], [105, 644], [106, 712], [60, 742]];

const Sombreado: React.FC<{ id: string; d: string; p: P2; q: P2; r0: number; r1: number; base: string; sombra: string; borde: string; bordeF: number; dif?: string }> = ({ id, d, p, q, r0, r1, base, sombra, borde, bordeF, dif }) => {
  // la sombra propia va del lado derecho/inferior (la luz viene de arriba a la izquierda)
  let nx = -(q[1] - p[1]);
  let ny = q[0] - p[0];
  const l = Math.hypot(nx, ny) || 1;
  nx /= l;
  ny /= l;
  if (nx * 0.85 + ny * 0.5 < 0) {
    nx = -nx;
    ny = -ny;
  }
  const o = (pt: P2, k: number): P2 => [pt[0] + nx * k, pt[1] + ny * k];
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={base} />
      <g clipPath={`url(#${id})`}>
        <path d={pincel([o(p, r0 * 0.62), o(q, r1 * 0.62)], Math.max(r0, r1) * 1.05, [0.8, 1, 1, 0.8])} fill={sombra} opacity={0.8} filter={dif} />
        <path d={pincel([o(p, -r0 * 0.9), o(q, -r1 * 0.9)], 5, "hoja")} fill={borde} opacity={bordeF * 0.55} />
      </g>
    </g>
  );
};

export type PropsElla = {
  id: string;
  luz?: Luz;
  pose?: Pose;
  expresion?: NombreExpresion | Expresion;
  boca?: Boca; // si se pasa, pisa la boca de la expresión (hablar)
  parpado?: number; // 1 abierto … 0 cerrado
  mirada?: P2;
  respira?: number; // −1..1 (usar Math.sin(frame / 14))
  delgadez?: number; // 0 sana … 1 consumida
  palidez?: number;
  ojeras?: number;
  ojosRojos?: number;
  pupila?: number;
  sudor?: number;
  vaiven?: P2;
  sombraPiso?: boolean;
  partes?: "todo" | "arriba" | "piernas"; // para sentarla: «arriba» detrás del frente del sillón y «piernas» por delante
};

export const Ella: React.FC<PropsElla> = ({ id, luz = LUZ_NEUTRA, pose: po = POSE_REPOSO, expresion, boca, parpado = 1, mirada = [0, 0], respira = 0, delgadez = 0.7, palidez = 0.7, ojeras = 1, ojosRojos = 0.4, pupila = 0.5, sudor = 0, vaiven = [0, 0], sombraPiso = true, partes = "todo" }) => {
  const verArriba = partes !== "piernas";
  const verPiernas = partes !== "arriba";
  const pal = paleta(luz, palidez);
  const exp = resolverExpresion(expresion);
  const s = pal.piel;
  const fl = lerp(1, 0.84, delgadez); // miembros más finos
  const fm = lerp(1, 0.9, delgadez);

  // ---------- tronco ----------
  const T = ([x, y]: P2): P2 => {
    const w = limitar((650 - y) / 170);
    const arriba = limitar((440 - y) / 120);
    const hombro = limitar(1 - Math.abs(y - 258) / 40) * limitar((Math.abs(x) - 40) / 40);
    const p: P2 = [x * (1 + 0.012 * respira * arriba), y - 2.4 * respira * arriba - po.hombros * hombro];
    const g = girar(p, po.torso * w, [0, 650]);
    return [g[0] + po.cadera[0], g[1] + po.cadera[1]];
  };
  const cint = lerp(1, 0.93, delgadez);
  const mitad = TORSO.map(([x, y]) => [y > 380 && y < 620 ? x * cint : x, y] as P2);
  const ambos = (ps: P2[]): P2[] => [...ps, ...ps.slice().reverse().map(([x, y]) => [-x, y] as P2)];
  const dTorso = suave(ambos(mitad).map(T), true, 0.9);
  const dTop = suave([...TOP_DENTRO, ...TOP_DENTRO.slice(0, -1).reverse().map(([x, y]) => [-x, y] as P2), ...TOP_FUERA.map(([x, y]) => [-x, y] as P2), [0, 467] as P2, ...TOP_FUERA.slice().reverse()].map(T), true, 0.85);
  const dPelvis = suave([...PELVIS, [0, 748] as P2, ...PELVIS.slice().reverse().map(([x, y]) => [-x, y] as P2)].map(([x, y]) => T([y < 620 ? x * cint : x, y])), true, 0.9);
  const L = (ps: P2[], g: number, perfil: Parameters<typeof pincel>[2] = "hoja") => pincel(ps.map(T), g, perfil);

  // ---------- piernas ----------
  const pierna = (lado: 1 | -1) => {
    const off = lado === 1 ? po.pieD : po.pieI;
    const cad: P2 = [lado * CADERA[0] + po.cadera[0], CADERA[1] + po.cadera[1]];
    const tob: P2 = [lado * TOBILLO[0] + off[0], TOBILLO[1] + off[1]];
    const d = distancia(cad, tob);
    const total = L_MUSLO + L_PIERNA;
    const u = L_MUSLO / total;
    const dobla = limitar(1 - d / total);
    // al levantar la rodilla de frente el muslo se acorta en pantalla y la rodilla queda algo más alta y afuera
    const rod: P2 = [lerp(cad[0], tob[0], u) + lado * dobla * 50, lerp(cad[1], tob[1], u) - dobla * 260 + dobla * dobla * 200];
    return { cad, rod, tob, lado, dobla };
  };
  const piernas = [pierna(-1), pierna(1)];
  const dMuslo = (p: ReturnType<typeof pierna>) => capsula(p.cad, p.rod, 53 * fm, (31 + 26 * p.dobla) * fm, p.lado === 1 ? [1, 0] : [9 * fm, 2], p.lado === 1 ? [9 * fm, 2] : [1, 0]);
  const dGemelo = (p: ReturnType<typeof pierna>) => capsula(p.rod, p.tob, (30 + 12 * p.dobla) * fm, 16.5, p.lado === 1 ? [5, -2] : [10 * fm, -2], p.lado === 1 ? [10 * fm, -2] : [5, -2]);
  const dZapa = (p: ReturnType<typeof pierna>) => {
    const k = p.lado;
    const a = p.tob;
    return suave(([[-20, -8], [-24, 18], [-30 + k * 3, 40], [-29 + k * 5, 55], [k * 5, 60], [30 + k * 5, 55], [32 + k * 3, 40], [25, 18], [20, -8]] as P2[]).map(([x, y]) => [a[0] + x, a[1] + y] as P2), true, 0.9);
  };

  // ---------- brazos ----------
  const brazo = (lado: 1 | -1) => {
    const b = lado === 1 ? po.brazoD : po.brazoI;
    const h = T([lado * HOMBRO[0], HOMBRO[1]]);
    const g1 = -lado * b.hombro + po.torso;
    const codo = polar(h, g1, L_BRAZO);
    const g2 = g1 + lado * b.codo;
    const mun = polar(codo, g2, L_ANTEBRAZO);
    const g3 = g2 + lado * b.muneca;
    const d = polar([0, 0], g3, 1);
    const n: P2 = [-d[1] * lado, d[0] * lado];
    const M = (u: number, w: number): P2 => [mun[0] + d[0] * u + n[0] * w, mun[1] + d[1] * u + n[1] * w];
    const c = limitar(b.cierre);
    const k = 1 - 0.52 * c;
    const dedos = [
      { w: 12.6, l: 41, r: 5.7 },
      { w: 4.3, l: 47, r: 5.8 },
      { w: -4.2, l: 44, r: 5.5 },
      { w: -12.2, l: 34, r: 4.8 },
    ].map(({ w, l, r }) => tubo([M(44, w), M(44 + l * 0.5 * k, w * (1 + 0.1 * (1 - c)) + c * 5), M(44 + l * k, w * (1 + 0.16 * (1 - c)) + c * 15)], [r, r * 0.95, r * 0.78]));
    const pulgar = tubo([M(10, 15), M(29, 26 + (1 - c) * 4), M(46, 27 - c * 9)], [7.6, 6.6, 5]);
    const palma = suave([M(-6, 12.5), M(12, 18.5), M(32, 19.5), M(48, 17.5), M(51, 0), M(48, -17), M(30, -18.5), M(10, -15.5), M(-6, -12.5)], true);
    const rayas = [8.4, 0, -8.3].map((w) => pincel([M(40, w), M(52, w * 1.04)], 1.8, "punta"));
    return {
      lado,
      h,
      codo,
      mun,
      dBrazo: capsula(h, codo, 25 * fl, 17.5 * fl, lado === 1 ? [2, -1] : [8 * fl, 0], lado === 1 ? [8 * fl, 0] : [2, -1]),
      dAnte: capsula(codo, mun, 18 * fl, 12.5, lado === 1 ? [4, -1] : [6 * fl, -1], lado === 1 ? [6 * fl, -1] : [4, -1]),
      mano: [palma, pulgar, ...dedos],
      rayas,
      nudillos: pincel([M(40, 15), M(43, 0), M(40, -15)], 9, "hoja"),
    };
  };
  const brazos = [brazo(-1), brazo(1)];

  // ---------- cabeza ----------
  const cu = T([0, 205]);
  const incl = po.cabeza.incl + exp.cabeza + po.torso * 0.6;
  const lin = { stroke: s.linea, strokeWidth: 5.5, strokeLinejoin: "round" as const, fill: s.linea };
  const linP = { stroke: pal.pantalon.linea, strokeWidth: 5.5, strokeLinejoin: "round" as const, fill: pal.pantalon.linea };
  const d0 = delgadez;
  const pisoX = (piernas[0].tob[0] + piernas[1].tob[0]) / 2;

  return (
    <g>
      <defs>
        <filter id={`${id}-dif`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}-dif2`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        {/* el brazo (hombro a codo) pasa por detrás del top; el antebrazo y la mano van por delante */}
        <mask id={`${id}-mb`} maskUnits="userSpaceOnUse" x={-700} y={-400} width={1400} height={2000}>
          <rect x={-700} y={-400} width={1400} height={2000} fill="#fff" />
          <path d={dTop} fill="#000" stroke="#000" strokeWidth={5} />
        </mask>
        <clipPath id={`${id}-ct`}>
          <path d={dTorso} />
        </clipPath>
        <clipPath id={`${id}-cp`}>
          <path d={dTop} />
        </clipPath>
        <clipPath id={`${id}-cv`}>
          <path d={dPelvis} />
        </clipPath>
        <linearGradient id={`${id}-gt`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={pal.top.luz} />
          <stop offset="0.45" stopColor={pal.top.base} />
          <stop offset="1" stopColor={pal.top.sombra} />
        </linearGradient>
      </defs>
      {sombraPiso && verPiernas && <ellipse cx={pisoX} cy={PISO + 2} rx={150} ry={17} fill="#000" opacity={0.3} filter={`url(#${id}-dif)`} />}

      {verArriba && (
        <>
      {/* tronco */}
      <path d={dTorso} {...lin} />
      <path d={dTorso} fill={s.base} />
      <g clipPath={`url(#${id}-ct)`}>
        <path d={L([[92, 300], [86, 420], [58, 496], [86, 600]], 40, "parejo")} fill={s.media} opacity={0.9} />
        <path d={L([[-98, 300], [-92, 400], [-66, 496], [-88, 590]], 5, "parejo")} fill={pal.borde} opacity={pal.bordeFuerza * 0.5} />
        {/* sombra de la cabeza sobre el cuello */}
        <ellipse cx={cu[0] + 4} cy={cu[1] + 4} rx={34} ry={24} fill={s.sombra} opacity={0.75} filter={`url(#${id}-dif)`} />
        {/* cuello, clavículas y hueco */}
        <path d={L([[13, 212], [8, 232], [3, 244]], 3, "punta")} fill={s.sombra} opacity={0.7} />
        <path d={L([[-13, 212], [-8, 232], [-3, 244]], 3, "punta")} fill={s.sombra} opacity={0.5} />
        <path d={L([[7, 247], [34, 243], [72, 250]], 4 + d0 * 1.5)} fill={s.sombra} opacity={0.45 + d0 * 0.35} />
        <path d={L([[-7, 247], [-34, 243], [-72, 250]], 4 + d0 * 1.5)} fill={s.sombra} opacity={0.4 + d0 * 0.3} />
        <path d={L([[10, 240], [36, 237], [70, 244]], 2.6)} fill={s.luz} opacity={0.6} />
        <path d={L([[-10, 240], [-36, 237], [-70, 244]], 2.6)} fill={s.luz} opacity={0.7} />
        {/* escote: volumen de cada pecho, luz arriba y surco al medio */}
        {([-1, 1] as const).map((k) => {
          const c = T([k * 44, 356]);
          return (
            <g key={k}>
              <ellipse cx={c[0]} cy={c[1] + 6} rx={50} ry={52} fill={s.media} opacity={0.55} filter={`url(#${id}-dif)`} />
              <ellipse cx={c[0] - 8} cy={c[1] - 8} rx={41} ry={42} fill={s.base} filter={`url(#${id}-dif2)`} />
              <ellipse cx={c[0] - 13} cy={c[1] - 16} rx={26} ry={24} fill={s.luz} opacity={k === -1 ? 0.8 : 0.55} filter={`url(#${id}-dif)`} />
              <path d={L([[k * 62, 296], [k * 40, 302], [k * 16, 318]], 3)} fill={s.media} opacity={0.5} />
            </g>
          );
        })}
        <path d={L([[4, 316], [9, 362], [3, 410]], 20, "cola")} fill={s.sombra} opacity={0.7} filter={`url(#${id}-dif2)`} />
        <path d={L([[0, 302], [2, 356], [0, 412]], 6, "cola")} fill={s.honda} opacity={0.9} />
        {/* abdomen: línea media, ombligo, costillas y crestas (más marcadas cuanto más delgada) */}
        <path d={L([[0, 440], [1, 480], [0, 518]], 2.6)} fill={s.media} opacity={0.75} />
        <path d={L([[0, 524], [1, 532], [0, 540]], 4.2)} fill={s.honda} opacity={0.85} />
        <path d={L([[-6, 541], [0, 545], [6, 541]], 2)} fill={s.luz} opacity={0.6} />
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            <path d={L([[30 + i * 6, 440 + i * 17], [52 + i * 3, 446 + i * 17], [70 - i * 3, 440 + i * 16]], 2.6)} fill={s.sombra} opacity={d0 * 0.5} />
            <path d={L([[-30 - i * 6, 440 + i * 17], [-52 - i * 3, 446 + i * 17], [-70 + i * 3, 440 + i * 16]], 2.6)} fill={s.sombra} opacity={d0 * 0.4} />
          </React.Fragment>
        ))}
        <path d={L([[70, 536], [56, 552], [46, 572]], 3.4, "punta")} fill={s.sombra} opacity={0.3 + d0 * 0.4} />
        <path d={L([[-70, 536], [-56, 552], [-46, 572]], 3.4, "punta")} fill={s.sombra} opacity={0.25 + d0 * 0.35} />
      </g>

        </>
      )}
      {verPiernas && (
        <>
      {/* piernas y pelvis (calza): contorno unido y después los rellenos */}
      <g {...linP}>
        <path d={dPelvis} />
        {piernas.map((p) => (
          <React.Fragment key={p.lado}>
            <path d={dMuslo(p)} />
            <path d={dGemelo(p)} />
          </React.Fragment>
        ))}
      </g>
      {piernas.map((p) => (
        <React.Fragment key={p.lado}>
          <Sombreado id={`${id}-g${p.lado}`} d={dGemelo(p)} p={p.rod} q={p.tob} r0={30 * fm} r1={16.5} base={pal.pantalon.base} sombra={pal.pantalon.sombra} borde={pal.borde} bordeF={pal.bordeFuerza} dif={`url(#${id}-dif2)`} />
          <Sombreado id={`${id}-m${p.lado}`} d={dMuslo(p)} p={p.cad} q={p.rod} r0={53 * fm} r1={31 * fm} base={pal.pantalon.base} sombra={pal.pantalon.sombra} borde={pal.borde} bordeF={pal.bordeFuerza} dif={`url(#${id}-dif2)`} />
          {/* rodilla y brillo del muslo */}
          <path d={pincel([[p.rod[0] - 15, p.rod[1] - 6], [p.rod[0], p.rod[1] + 5], [p.rod[0] + 15, p.rod[1] - 6]], 3.2)} fill={pal.pantalon.honda} opacity={0.7} />
          <path d={pincel([[lerp(p.cad[0], p.rod[0], 0.12) - 17, lerp(p.cad[1], p.rod[1], 0.12)], [lerp(p.cad[0], p.rod[0], 0.8) - 9, lerp(p.cad[1], p.rod[1], 0.8)]], 9)} fill={pal.pantalon.luz} opacity={0.5} />
        </React.Fragment>
      ))}
      <path d={dPelvis} fill={pal.pantalon.base} />
      <g clipPath={`url(#${id}-cv)`}>
        <path d={L([[40, 560], [78, 610], [96, 700]], 46, "parejo")} fill={pal.pantalon.sombra} opacity={0.8} />
        <path d={L([[-90, 600], [-100, 660], [-98, 720]], 6)} fill={pal.borde} opacity={pal.bordeFuerza * 0.5} />
        <path d={L([[0, 690], [0, 750]], 3.4, "cola")} fill={pal.pantalon.honda} />
        <path d={L([[-40, 716], [-14, 738], [0, 744]], 3)} fill={pal.pantalon.honda} opacity={0.8} />
        <path d={L([[40, 716], [14, 738], [0, 744]], 3)} fill={pal.pantalon.honda} opacity={0.8} />
        {/* cintura elástica */}
        <path d={suave([[-90, 560], [-40, 571], [0, 573], [40, 571], [90, 560], [92, 584], [40, 593], [0, 595], [-40, 593], [-92, 584]].map((q) => T(q as P2)), true)} fill={pal.pantalon.honda} />
        <path d={L([[-84, 579], [-40, 589], [0, 591], [40, 589], [84, 579]], 2.4, "parejo")} fill={pal.pantalon.luz} opacity={0.55} />
      </g>
      {/* cordón */}
      <path d={L([[-5, 588], [-12, 612], [-9, 640]], 4, "punta")} fill={pal.pantalon.cordon} />
      <path d={L([[5, 588], [10, 616], [15, 634]], 4, "punta")} fill={pal.pantalon.cordon} />

      {/* zapatillas */}
      {piernas.map((p) => {
        const a = p.tob;
        const k = p.lado;
        const cid = `${id}-z${k}`;
        return (
          <g key={k}>
            <clipPath id={cid}>
              <path d={dZapa(p)} />
            </clipPath>
            <path d={dZapa(p)} fill={pal.zapa.linea} stroke={pal.zapa.linea} strokeWidth={5} strokeLinejoin="round" />
            <path d={dZapa(p)} fill={pal.zapa.base} />
            <g clipPath={`url(#${cid})`}>
              <path d={pincel([[a[0] + 26, a[1] - 6], [a[0] + 33, a[1] + 50]], 22, "parejo")} fill={pal.zapa.sombra} />
              <path d={pincel([[a[0] - 14, a[1] + 2], [a[0] - 20, a[1] + 34]], 9)} fill={pal.zapa.luz} />
              <rect x={a[0] - 45} y={a[1] + 46} width={95} height={20} fill={pal.zapa.suela} />
              <rect x={a[0] - 45} y={a[1] + 55} width={95} height={12} fill={pal.zapa.suelaOsc} />
              <path d={pincel([[a[0] - 26 + k * 4, a[1] + 40], [a[0] + k * 5, a[1] + 31], [a[0] + 28 + k * 4, a[1] + 40]], 3)} fill={pal.zapa.sombra} />
              {[4, 13, 22].map((y) => (
                <path key={y} d={pincel([[a[0] - 9 + k * 2, a[1] + y], [a[0] + 9 + k * 2, a[1] + y + 1]], 3.2, "parejo")} fill={pal.zapa.linea} opacity={0.75} />
              ))}
              <path d={pincel([[a[0] - k * 27, a[1] + 26], [a[0] - k * 14, a[1] + 44]], 6)} fill={pal.zapa.acento} />
            </g>
            {/* puño de la calza */}
            <path d={pincel([[a[0] - 19, a[1] - 10], [a[0], a[1] - 6], [a[0] + 19, a[1] - 10]], 7, "parejo")} fill={pal.pantalon.honda} />
          </g>
        );
      })}

        </>
      )}
      {verArriba && (
        <>
      {/* top deportivo de tiras al cuello, escote en U profundo */}
      <path d={dTop} fill={pal.top.linea} stroke={pal.top.linea} strokeWidth={5} strokeLinejoin="round" />
      <path d={dTop} fill={`url(#${id}-gt)`} />
      <g clipPath={`url(#${id}-cp)`}>
        {([-1, 1] as const).map((k) => {
          const c = (x: number, y: number) => T([k * 80 + x, y + 8]);
          return (
            <g key={k}>
              <ellipse cx={c(-8, 372)[0]} cy={c(-8, 372)[1]} rx={24} ry={26} fill={pal.top.luz} opacity={k === -1 ? 0.8 : 0.45} filter={`url(#${id}-dif)`} />
              <path d={pincel([c(-52, 396), c(-30, 424), c(0, 434), c(30, 422), c(46, 386)], 24, "hoja")} fill={pal.top.sombra} opacity={0.9} filter={`url(#${id}-dif)`} />
              <path d={pincel([c(-58, 412), c(-30, 434), c(0, 440), c(32, 430), c(46, 404)], 5.5, "hoja")} fill={pal.top.honda} opacity={0.8} />
            </g>
          );
        })}
        <path d={L([[104, 330], [116, 376], [102, 456]], 16, "parejo")} fill={pal.top.sombra} opacity={0.7} />
        {/* banda de abajo, ribete del escote y costuras */}
        <path d={L([[-108, 449], [-48, 454], [0, 455], [48, 454], [108, 449]], 2.6, "parejo")} fill={pal.top.ribete} />
        <path d={L([[-100, 460], [0, 465], [100, 460]], 9, "parejo")} fill={pal.top.sombra} opacity={0.45} />
        <path d={L([[28, 236], [45, 284], [69, 330], [59, 394], [3, 415]], 4, "parejo")} fill={pal.top.luz} opacity={0.75} />
        <path d={L([[-28, 236], [-45, 284], [-69, 330], [-59, 394], [-3, 415]], 4, "parejo")} fill={pal.top.luz} opacity={0.9} />
        <path d={L([[-37, 232], [-60, 288], [-96, 330], [-121, 374]], 4, "parejo")} fill={pal.borde} opacity={pal.bordeFuerza * 0.6} />
      </g>
      {/* cabeza */}
      <g transform={`translate(${(cu[0]).toFixed(2)} ${(cu[1] - 193).toFixed(2)}) rotate(${incl.toFixed(2)} 0 200)`}>
        <Cabeza id={`${id}-cab`} pal={pal} giro={po.cabeza.giro} baja={po.cabeza.baja + exp.cabezaBaja} exp={exp} boca={boca ?? exp.boca ?? BOCA_REPOSO} parpado={parpado} mirada={[mirada[0] + exp.mirada[0], mirada[1] + exp.mirada[1]]} ojosRojos={ojosRojos} ojeras={ojeras} pupila={pupila} demacrada={delgadez} sudor={sudor} vaiven={vaiven} />
      </g>

        </>
      )}
      {/* brazos y manos (por delante del tronco; sentada, también por delante de los muslos) */}
      {(
        <>
      {brazos.map((b) => (
        <g key={b.lado}>
          <g {...lin}>
            <path d={b.dBrazo} mask={`url(#${id}-mb)`} />
            <path d={b.dAnte} />
            {b.mano.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          {b.mano.slice(2).map((d, i) => (
            <path key={i} d={d} fill={s.base} stroke={rgba(s.linea, 0.55)} strokeWidth={1.3} />
          ))}
          <path d={b.mano[0]} fill={s.base} />
          <path d={b.nudillos} fill={s.media} opacity={0.5} />
          {b.rayas.map((d, i) => (
            <path key={i} d={d} fill={s.linea} opacity={0.6} />
          ))}
          <path d={b.mano[1]} fill={s.base} stroke={rgba(s.linea, 0.6)} strokeWidth={1.3} />
          <Sombreado id={`${id}-a${b.lado}`} d={b.dAnte} p={b.codo} q={b.mun} r0={18.5 * fl} r1={12.5} base={s.base} sombra={s.media} borde={pal.borde} bordeF={pal.bordeFuerza} dif={`url(#${id}-dif2)`} />
<g mask={`url(#${id}-mb)`}>
            <Sombreado id={`${id}-b${b.lado}`} d={b.dBrazo} p={b.h} q={b.codo} r0={24 * fl} r1={18 * fl} base={s.base} sombra={s.media} borde={pal.borde} bordeF={pal.bordeFuerza} dif={`url(#${id}-dif2)`} />
          </g>
          {/* pliegue del codo */}
          <path d={pincel([[b.codo[0] - 9, b.codo[1] - 2], [b.codo[0], b.codo[1] + 3], [b.codo[0] + 9, b.codo[1] - 2]], 2.4)} fill={s.sombra} opacity={0.6} />
        </g>
      ))}
        </>
      )}
    </g>
  );
};
