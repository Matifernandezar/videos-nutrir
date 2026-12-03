// Kit de química: moléculas de bolas y varillas con volumen (giran apenas en 3D), datos de moléculas listas,
// cromatógrafo de laboratorio y cromatograma (picos que se dibujan).
// Uso típico:
//   <Molecula x={540} y={700} escala={1.4} datos={MOL_PRENILTIOL} t={f} resaltar={[5]} letras={["S", "H"]} />
//   <Cromatografo x={540} y={600} ancho={760} t={f} encendido={1} rotulo="CROMATÓGRAFO · 2021" />
//   <Cromatograma x={90} y={900} ancho={900} alto={380} t={f} avance={0.6} picos={[{ u: 0.2, alto: 0.9, color: "#FFE45C" }]} />
import React from "react";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { limitar, ruido } from "./animacion";

import { COLOR } from "../../marca/tema";
type P2 = [number, number];

// ---------- átomos ----------
export type Elemento = "C" | "H" | "O" | "S" | "N";
export type AtomoM = { x: number; y: number; el: Elemento; z?: number; grupo?: string };
export type EnlaceM = [number, number, number?]; // [i, j, orden (1 simple, 2 doble)]
export type DatosMolecula = { atomos: AtomoM[]; enlaces: EnlaceM[] };

// colores [luz, base, sombra] y radio de cada elemento (convención CPK simplificada)
export const COLOR_ELEMENTO: Record<Elemento, [string, string, string]> = {
  C: ["#C9D1DE", "#5E6878", "#262C37"],
  H: ["#FFFFFF", "#DCE4EF", "#8796AD"],
  O: ["#FFC2B8", "#FF5E5B", "#8E2424"],
  S: ["#FFF8C9", "#FFD23F", "#A97A00"],
  N: ["#D2DEFF", "#5B7BFF", "#25388F"],
};
export const RADIO_ELEMENTO: Record<Elemento, number> = { C: 30, H: 17, O: 29, S: 40, N: 29 };

// Una molécula como <g> (para usar dentro de otro <svg>). Coordenadas propias en unidades; `escala` las multiplica.
// - `t`: frame para el giro 3D suave (los átomos con `z` se cruzan por delante y por detrás).
// - `grupos`: desplazamiento y opacidad por grupo (para separar o juntar partes); los enlaces entre grupos distintos
//   usan `union` (0 = cortados, 1 = unidos).
// - `resaltar`: índices de átomos con halo luminoso; `letras`: elementos que llevan su símbolo escrito.
export const MoleculaG: React.FC<{
  datos: DatosMolecula;
  escala?: number;
  t?: number;
  giro?: number;
  grupos?: Record<string, { dx?: number; dy?: number; o?: number }>;
  union?: number;
  resaltar?: number[];
  colorHalo?: string;
  halo?: number;
  letras?: Elemento[];
  sinH?: boolean;
  id?: string;
}> = ({ datos, escala = 1, t = 0, giro = 0.22, grupos = {}, union = 1, resaltar = [], colorHalo = "255,210,63", halo = 1, letras = [], sinH = false, id = "mol" }) => {
  const a = giro * Math.sin(t / 38);
  const inclina = 0.06 * Math.sin(t / 53 + 1);
  const pos = datos.atomos.map((at) => {
    const g = grupos[at.grupo ?? ""] ?? {};
    const z = at.z ?? 0;
    const x = at.x * Math.cos(a) + z * Math.sin(a);
    const zz = -at.x * Math.sin(a) + z * Math.cos(a);
    const y = at.y + x * inclina;
    const prof = 1 + zz / 900; // más cerca = más grande
    return { x: (x + (g.dx ?? 0)) * escala, y: (y + (g.dy ?? 0)) * escala, z: zz, prof, o: g.o ?? 1, el: at.el, grupo: at.grupo ?? "" };
  });
  const oculto = (i: number) => sinH && datos.atomos[i].el === "H" && datos.enlaces.some(([p, q]) => (p === i && datos.atomos[q].el === "C") || (q === i && datos.atomos[p].el === "C"));
  const orden = pos.map((_, i) => i).sort((i, j) => pos[i].z - pos[j].z);
  const r = (i: number) => RADIO_ELEMENTO[pos[i].el] * escala * pos[i].prof;
  return (
    <g>
      <defs>
        {(Object.keys(COLOR_ELEMENTO) as Elemento[]).map((el) => (
          <radialGradient key={el} id={`${id}-${el}`} cx="34%" cy="30%" r="74%">
            <stop offset="0%" stopColor={COLOR_ELEMENTO[el][0]} />
            <stop offset="48%" stopColor={COLOR_ELEMENTO[el][1]} />
            <stop offset="100%" stopColor={COLOR_ELEMENTO[el][2]} />
          </radialGradient>
        ))}
        <radialGradient id={`${id}-halo`}>
          <stop offset="0%" stopColor={`rgba(${colorHalo},0.75)`} />
          <stop offset="45%" stopColor={`rgba(${colorHalo},0.28)`} />
          <stop offset="100%" stopColor={`rgba(${colorHalo},0)`} />
        </radialGradient>
      </defs>
      {/* halos por detrás de todo */}
      {resaltar.map((i) =>
        pos[i] && halo > 0 ? <circle key={`h${i}`} cx={pos[i].x} cy={pos[i].y} r={r(i) * (2.6 + 0.25 * Math.sin(t / 6))} fill={`url(#${id}-halo)`} opacity={halo * pos[i].o} /> : null,
      )}
      {/* enlaces (varillas con brillo; los dobles van de a dos) */}
      {datos.enlaces.map(([i, j, n = 1], k) => {
        if (oculto(i) || oculto(j)) return null;
        const pi = pos[i];
        const pj = pos[j];
        const entre = pi.grupo !== pj.grupo;
        const o = Math.min(pi.o, pj.o) * (entre ? union : 1);
        if (o <= 0.01) return null;
        const dx = pj.x - pi.x;
        const dy = pj.y - pi.y;
        const L = Math.hypot(dx, dy) || 1;
        const nx = (-dy / L) * 9 * escala;
        const ny = (dx / L) * 9 * escala;
        const desp = n === 2 ? [-1, 1] : [0];
        const g = (pi.el === "H" || pj.el === "H" ? 9 : 14) * escala;
        return (
          <g key={k} opacity={o}>
            {desp.map((s) => (
              <g key={s}>
                <line x1={pi.x + nx * s} y1={pi.y + ny * s} x2={pj.x + nx * s} y2={pj.y + ny * s} stroke="#3B4558" strokeWidth={g + 4 * escala} strokeLinecap="round" />
                <line x1={pi.x + nx * s} y1={pi.y + ny * s} x2={pj.x + nx * s} y2={pj.y + ny * s} stroke="#9AA6BA" strokeWidth={g} strokeLinecap="round" />
                <line x1={pi.x + nx * s - 2 * escala} y1={pi.y + ny * s - 3 * escala} x2={pj.x + nx * s - 2 * escala} y2={pj.y + ny * s - 3 * escala} stroke="rgba(255,255,255,0.55)" strokeWidth={g * 0.3} strokeLinecap="round" />
              </g>
            ))}
          </g>
        );
      })}
      {/* átomos de atrás hacia adelante */}
      {orden.map((i) => {
        if (oculto(i)) return null;
        const p = pos[i];
        if (p.o <= 0.01) return null;
        const rr = r(i);
        const conLetra = letras.includes(p.el);
        return (
          <g key={i} opacity={p.o}>
            <ellipse cx={p.x + rr * 0.12} cy={p.y + rr * 0.92} rx={rr * 0.8} ry={rr * 0.2} fill="rgba(0,0,0,0.22)" />
            <circle cx={p.x} cy={p.y} r={rr} fill={`url(#${id}-${p.el})`} />
            <circle cx={p.x} cy={p.y} r={rr} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth={2.5 * escala} />
            <ellipse cx={p.x - rr * 0.34} cy={p.y - rr * 0.4} rx={rr * 0.26} ry={rr * 0.16} fill="rgba(255,255,255,0.75)" transform={`rotate(-30 ${p.x - rr * 0.34} ${p.y - rr * 0.4})`} />
            {conLetra ? (
              <text x={p.x} y={p.y + rr * 0.36} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={rr * 1.05} fill={p.el === "S" || p.el === "H" ? "#3A2A00" : "#FFFFFF"} opacity={p.el === "H" ? 0.7 : 0.92}>
                {p.el}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

// La misma molécula en un <svg> propio, centrada en (x, y) de la pantalla.
export const Molecula: React.FC<React.ComponentProps<typeof MoleculaG> & { x: number; y: number; o?: number; rot?: number }> = ({ x, y, o = 1, rot = 0, ...props }) => (
  <svg width={1080} height={1920} viewBox={`${-x} ${-y} 1080 1920`} style={{ position: "absolute", left: 0, top: 0, opacity: o, overflow: "visible", pointerEvents: "none" }}>
    <g transform={`rotate(${rot})`}>
      <MoleculaG {...props} />
    </g>
  </svg>
);

// ---------- moléculas listas ----------
// Preniltiol = 3-metil-2-buteno-1-tiol (3-MBT), (CH3)2C=CH–CH2–SH: el olor «skunky» del cannabis y de la cerveza
// expuesta a la luz. Grupo "p" = la cadena prenilo (5 carbonos); grupo "s" = el –SH (azufre + hidrógeno).
// Índices: 0–4 carbonos, 5 = S, 6 = H del tiol, 7+ = hidrógenos de los carbonos.
export const MOL_PRENILTIOL: DatosMolecula = {
  atomos: [
    { x: -170, y: -70, el: "C", grupo: "p" },
    { x: -95, y: -8, el: "C", grupo: "p" },
    { x: -112, y: 84, el: "C", z: -30, grupo: "p" },
    { x: -5, y: -44, el: "C", grupo: "p" },
    { x: 82, y: 14, el: "C", grupo: "p" },
    { x: 178, y: -30, el: "S", grupo: "s" },
    { x: 248, y: 22, el: "H", grupo: "s" },
    { x: -228, y: -96, el: "H", z: 20, grupo: "p" },
    { x: -178, y: -134, el: "H", z: -40, grupo: "p" },
    { x: -206, y: -24, el: "H", z: 50, grupo: "p" },
    { x: -170, y: 112, el: "H", z: -10, grupo: "p" },
    { x: -90, y: 144, el: "H", z: -50, grupo: "p" },
    { x: -66, y: 104, el: "H", z: 30, grupo: "p" },
    { x: -2, y: -110, el: "H", grupo: "p" },
    { x: 64, y: 76, el: "H", z: 40, grupo: "p" },
    { x: 118, y: 62, el: "H", z: -40, grupo: "p" },
  ],
  enlaces: [
    [0, 1], [1, 2], [1, 3, 2], [3, 4], [4, 5], [5, 6],
    [0, 7], [0, 8], [0, 9], [2, 10], [2, 11], [2, 12], [3, 13], [4, 14], [4, 15],
  ],
};

// Isohumulona simplificada (ácido amargo del lúpulo en la cerveza): anillo de 5 carbonos con oxígenos, una cadena
// lateral y la cadena prenilo (grupo "p", misma posición que en MOL_PRENILTIOL). El carbono del anillo que la sostiene
// (índice 5) ocupa el lugar del azufre del preniltiol: la luz corta ese enlace y la cadena se va a buscar un azufre.
export const MOL_ISOHUMULONA: DatosMolecula = {
  atomos: [
    ...MOL_PRENILTIOL.atomos.slice(0, 5),
    { x: 178, y: -30, el: "C", grupo: "n" }, // 5: carbono del anillo que sostiene la cadena
    { x: 262, y: -82, el: "C", grupo: "n" },
    { x: 342, y: -24, el: "C", grupo: "n" },
    { x: 312, y: 66, el: "C", grupo: "n" },
    { x: 214, y: 62, el: "C", grupo: "n" },
    { x: 270, y: -168, el: "O", grupo: "n" }, // 10
    { x: 172, y: 140, el: "O", grupo: "n" },
    { x: 372, y: 140, el: "O", grupo: "n" },
    { x: 440, y: 120, el: "H", grupo: "n" },
    { x: 438, y: -64, el: "C", grupo: "n" }, // 14: cadena lateral (acilo)
    { x: 452, y: -152, el: "O", grupo: "n" },
    { x: 522, y: -8, el: "C", z: 30, grupo: "n" },
    { x: 606, y: -50, el: "C", grupo: "n" },
    { x: 690, y: 0, el: "C", z: -30, grupo: "n" },
    { x: 610, y: -138, el: "C", grupo: "n" },
    ...MOL_PRENILTIOL.atomos.slice(7),
  ],
  enlaces: [
    [0, 1], [1, 2], [1, 3, 2], [3, 4], [4, 5],
    [5, 6], [6, 7], [7, 8], [8, 9], [9, 5], [6, 10, 2], [9, 11, 2], [8, 12], [12, 13],
    [7, 14], [14, 15, 2], [14, 16], [16, 17], [17, 18], [17, 19],
    [0, 20], [0, 21], [0, 22], [2, 23], [2, 24], [2, 25], [3, 26], [4, 27], [4, 28],
  ],
};

// ---------- cromatógrafo de gases (equipo de laboratorio) ----------
// (x, y) = centro del equipo. `encendido` 0..1 prende la columna y las luces; un pulso recorre la columna enrollada.
// `muestra` 0..1 hace brillar el puerto de inyección (arriba a la izquierda) cuando entra el aroma.
export const PUERTO_CROMATOGRAFO: P2 = [-200, -318]; // puerto de inyección, relativo al centro y en unidades del ancho 760
export const Cromatografo: React.FC<{ x: number; y: number; ancho?: number; t?: number; encendido?: number; muestra?: number; rotulo?: string; acento?: string }> = ({ x, y, ancho = 760, t = 0, encendido = 1, muestra = 0, rotulo = "CROMATÓGRAFO", acento = COLOR.celeste }) => {
  const vueltas = 6;
  const espiral = Array.from({ length: vueltas * 40 + 1 }, (_, i) => {
    const u = i / 40;
    const rr = 34 + u * 17;
    const ang = u * Math.PI * 2;
    return `${i ? "L" : "M"} ${(-170 + rr * Math.cos(ang) * 1.05).toFixed(1)} ${(20 + rr * Math.sin(ang) * 0.92).toFixed(1)}`;
  }).join(" ");
  const largoEspiral = 2400;
  const pulso = ((t * 22) % largoEspiral) * encendido;
  return (
    <svg width={ancho * 1.1} height={ancho * 0.9} viewBox="-418 -342 836 684" style={{ position: "absolute", left: x - (ancho * 1.1) / 2, top: y - (ancho * 0.9) / 2, overflow: "visible" }}>
      <defs>
        <linearGradient id="cg-cuerpo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E9EEF5" />
          <stop offset="55%" stopColor="#B9C5D6" />
          <stop offset="100%" stopColor="#7D8BA1" />
        </linearGradient>
        <linearGradient id="cg-lado" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="18%" stopColor="rgba(255,255,255,0)" />
          <stop offset="85%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.25)" />
        </linearGradient>
        <radialGradient id="cg-horno" cx="45%" cy="45%" r="70%">
          <stop offset="0%" stopColor={`rgba(77,212,236,${0.25 + 0.2 * encendido})`} />
          <stop offset="100%" stopColor="#081221" />
        </radialGradient>
        <filter id="cg-brillo" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {/* sombra en la mesa */}
      <ellipse cx={0} cy={318} rx={400} ry={26} fill="rgba(0,0,0,0.35)" />
      {/* puerto de inyección */}
      <rect x={-232} y={-300} width={64} height={70} rx={10} fill="#8E9BB0" />
      <rect x={-246} y={-318} width={92} height={26} rx={10} fill="#C9D3E2" />
      <ellipse cx={-200} cy={-318} rx={30} ry={8} fill="#2A3346" />
      <circle cx={-200} cy={-318} r={46} fill={`rgba(142,224,90,${0.5 * muestra})`} filter="url(#cg-brillo)" />
      {/* cuerpo */}
      <rect x={-400} y={-240} width={800} height={540} rx={34} fill="url(#cg-cuerpo)" />
      <rect x={-400} y={-240} width={800} height={540} rx={34} fill="url(#cg-lado)" />
      <rect x={-400} y={-240} width={800} height={540} rx={34} fill="none" stroke="#5A677D" strokeWidth={5} />
      <rect x={-380} y={-226} width={760} height={10} rx={5} fill="rgba(255,255,255,0.6)" />
      {/* puerta del horno con la columna enrollada */}
      <rect x={-372} y={-190} width={420} height={420} rx={26} fill="#566379" />
      <rect x={-356} y={-174} width={388} height={388} rx={20} fill="url(#cg-horno)" />
      <g transform="translate(0 0)">
        <path d={espiral} fill="none" stroke="#2C4F6E" strokeWidth={10} strokeLinecap="round" />
        <path d={espiral} fill="none" stroke={acento} strokeWidth={5} strokeLinecap="round" opacity={0.35 + 0.45 * encendido} />
        <path d={espiral} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeDasharray={`70 ${largoEspiral}`} strokeDashoffset={-pulso} opacity={encendido} filter="url(#cg-brillo)" />
        <path d={espiral} fill="none" stroke="#EFFFFF" strokeWidth={4} strokeLinecap="round" strokeDasharray={`50 ${largoEspiral}`} strokeDashoffset={-pulso - 10} opacity={encendido} />
      </g>
      <path d="M -340 -160 L -180 -160 L -330 180 Z" fill="rgba(255,255,255,0.07)" />
      <rect x={30} y={-40} width={26} height={90} rx={10} fill="#3A475D" />
      {/* panel derecho: pantallita, perillas y luces */}
      <rect x={84} y={-190} width={290} height={180} rx={18} fill="#0B1626" stroke="#3A475D" strokeWidth={6} />
      <polyline
        points={Array.from({ length: 30 }, (_, i) => `${100 + i * 9},${-80 - (encendido * 60 * Math.exp(-(((i - 8 - (t / 6) % 22) / 2) ** 2)) + 6 * Math.abs(ruido(t + i * 7, 3, 3)) * encendido)}`).join(" ")}
        fill="none"
        stroke={COLOR.acento}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <text x={110} y={-150} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={24} fill={COLOR.celeste} opacity={0.85}>
        GC × GC
      </text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle cx={130 + i * 96} cy={60} r={30} fill="#3A475D" />
          <circle cx={130 + i * 96} cy={60} r={22} fill="#C9D3E2" />
          <line x1={130 + i * 96} y1={60} x2={130 + i * 96 + 16 * Math.cos(i * 1.7 + t / 40)} y2={60 + 16 * Math.sin(i * 1.7 + t / 40)} stroke="#3A475D" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => {
        const prende = encendido * (0.4 + 0.6 * limitar(Math.sin(t / (5 + i) + i * 2) * 2));
        const c = ["#B6F23E", "#4DD4EC", "#FFC53D", "#FF5E5B"][i];
        return <circle key={i} cx={120 + i * 66} cy={150} r={13} fill={c} opacity={0.25 + 0.75 * prende} style={{ filter: prende > 0.6 ? `drop-shadow(0 0 8px ${c})` : undefined }} />;
      })}
      {/* placa con el nombre */}
      <rect x={-372} y={240} width={744} height={46} rx={12} fill="#1C2738" />
      <text x={0} y={274} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={30} letterSpacing={4} fill={COLOR.tintaClara}>
        {rotulo}
      </text>
    </svg>
  );
};

// ---------- cromatograma ----------
// Pantalla con la señal del detector: cada pico es una gaussiana en `u` (0..1 del tiempo), con `alto` (0..1) y color.
// `avance` (0..1) revela la línea de izquierda a derecha con un cursor; los picos ya revelados se rellenan de su color.
// `resaltado`: índice del pico que late con un halo. `enPico(i)` (helper) da el punto de la cima en pantalla.
export type Pico = { u: number; alto: number; color?: string; ancho?: number };
const PAD = { izq: 46, der: 30, arr: 40, aba: 56 };
export const cimaPico = (x: number, y: number, ancho: number, alto: number, p: Pico): P2 => [x + PAD.izq + p.u * (ancho - PAD.izq - PAD.der), y + alto - PAD.aba - p.alto * (alto - PAD.arr - PAD.aba)];
export const Cromatograma: React.FC<{ x: number; y: number; ancho: number; alto: number; picos: Pico[]; avance: number; t?: number; resaltado?: number; titulo?: string; eje?: string; atenuar?: number[]; id?: string }> = ({ x, y, ancho, alto, picos, avance, t = 0, resaltado, titulo, eje = "tiempo →", atenuar = [], id = "crg" }) => {
  const w = ancho - PAD.izq - PAD.der;
  const h = alto - PAD.arr - PAD.aba;
  const base = alto - PAD.aba;
  const senal = (u: number) => picos.reduce((s, p) => s + p.alto * Math.exp(-(((u - p.u) / (p.ancho ?? 0.012)) ** 2) / 2), 0) + 0.012 * (0.5 + 0.5 * Math.sin(u * 140)) * 0.6;
  const N = 260;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    return [PAD.izq + u * w, base - limitar(senal(u), 0, 1.05) * h] as P2;
  });
  const linea = pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const corte = PAD.izq + limitar(avance) * w;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, height: alto }}>
      <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <clipPath id={`${id}-rev`}>
            <rect x={0} y={-40} width={corte} height={alto + 80} />
          </clipPath>
          <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <rect x={0} y={0} width={ancho} height={alto} rx={28} fill="rgba(8,16,30,0.94)" stroke="rgba(77,212,236,0.55)" strokeWidth={4} />
        {/* grilla */}
        {Array.from({ length: 5 }, (_, i) => (
          <line key={`g${i}`} x1={PAD.izq} x2={ancho - PAD.der} y1={PAD.arr + (h * i) / 4} y2={PAD.arr + (h * i) / 4} stroke="rgba(175,192,216,0.12)" strokeWidth={2} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} y1={PAD.arr} y2={base} x1={PAD.izq + (w * i) / 8} x2={PAD.izq + (w * i) / 8} stroke="rgba(175,192,216,0.08)" strokeWidth={2} />
        ))}
        <line x1={PAD.izq} y1={base} x2={ancho - PAD.der} y2={base} stroke="rgba(175,192,216,0.6)" strokeWidth={3} />
        <line x1={PAD.izq} y1={PAD.arr - 10} x2={PAD.izq} y2={base} stroke="rgba(175,192,216,0.6)" strokeWidth={3} />
        <text x={ancho - PAD.der} y={alto - 16} textAnchor="end" fontFamily={FUENTE_TEXTO} fontWeight={700} fontSize={24} fill={COLOR.tintaClaraSuave}>
          {eje}
        </text>
        {titulo ? (
          <text x={PAD.izq + 10} y={PAD.arr - 8} fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={24} fill={COLOR.tintaClaraSuave}>
            {titulo}
          </text>
        ) : null}
        <g clipPath={`url(#${id}-rev)`}>
          {/* relleno de color debajo de cada pico */}
          {picos.map((p, i) => {
            const an = (p.ancho ?? 0.012) * 3.2;
            const tramo = pts.filter(([px]) => (px - PAD.izq) / w >= p.u - an && (px - PAD.izq) / w <= p.u + an);
            if (!tramo.length) return null;
            const d = `M ${tramo[0][0]} ${base} ${tramo.map((q) => `L ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ")} L ${tramo[tramo.length - 1][0]} ${base} Z`;
            const ate = atenuar.includes(i) ? 0.35 : 1;
            return (
              <g key={i} opacity={ate}>
                {resaltado === i ? <path d={d} fill={p.color ?? COLOR.celeste} opacity={0.6 + 0.3 * Math.sin(t / 4)} filter={`url(#${id}-glow)`} /> : null}
                <path d={d} fill={p.color ?? COLOR.celeste} opacity={0.42} />
              </g>
            );
          })}
          <path d={linea} fill="none" stroke={COLOR.celeste} strokeWidth={9} opacity={0.25} filter={`url(#${id}-glow)`} />
          <path d={linea} fill="none" stroke="#E8FBFF" strokeWidth={4.5} strokeLinejoin="round" />
        </g>
        {/* cursor de lectura */}
        {avance > 0 && avance < 1 ? (
          <g>
            <line x1={corte} x2={corte} y1={PAD.arr - 6} y2={base} stroke={COLOR.acento} strokeWidth={3} opacity={0.7} />
            <circle cx={corte} cy={base - limitar(senal(limitar(avance)), 0, 1.05) * h} r={10} fill={COLOR.acento} />
            <circle cx={corte} cy={base - limitar(senal(limitar(avance)), 0, 1.05) * h} r={22} fill="rgba(182,242,62,0.3)" />
          </g>
        ) : null}
      </svg>
    </div>
  );
};
