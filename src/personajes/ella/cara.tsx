// Cabeza de «Ella» (de frente, con giro y cabeceo simulados en 3D): contorno que se deforma al girar,
// ojos con párpados, iris y reflejos, cejas, nariz, boca paramétrica, orejas con aros y pelo recogido en un rodete despeinado.
// Coordenadas del personaje: coronilla en y ≈ 14, mentón en y ≈ 187, centro en x = 0.
import React from "react";
import { bez, continuar, lerp, limitar, pincel, pt, suave, type P2 } from "./trazo";
import type { Paleta } from "./color";
import type { Boca } from "./boca";
import type { Expresion } from "./expresiones";

export const GIRO_MAX = 26; // grados de giro real con giro = ±1
const PIV_Y = 118; // altura del eje de cabeceo (orejas)

export type PropsCabeza = {
  id: string;
  pal: Paleta;
  giro: number; // −1..1 (+ = mira hacia la derecha de la pantalla)
  baja: number; // cabeceo: + agacha, − levanta
  exp: Expresion;
  boca: Boca;
  parpado: number; // multiplicador del párpado (parpadeo): 1 abierto, 0 cerrado
  mirada: P2; // −1..1
  ojosRojos: number;
  ojeras: number;
  pupila: number; // 0..1 (dilatada con los estimulantes)
  demacrada: number;
  sudor: number;
  vaiven: P2; // arrastre de mechones y aros (unidades)
};

// Contorno de la cara, mitad derecha de arriba al mentón: [x, y, z, peso del lado hacia donde gira, peso del otro lado].
const CONTORNO: [number, number, number, number, number][] = [
  [0, 14, 0, 0, 0],
  [34, 17, 0, 0, 0],
  [56, 34, 0, 0, 0],
  [63.5, 62, 14, 0.5, 0],
  [64.5, 88, 28, 1, 0.1],
  [63.5, 110, 34, 1, 0.25],
  [57.5, 130, 34, 1, 0.5],
  [49.5, 150, 18, 1, 0.5],
  [35.5, 168.5, 40, 1, 1],
  [18.5, 181.5, 52, 1, 1],
  [0, 187.5, 56, 1, 1],
];
const OREJA: P2[] = [[60.5, 98], [66.5, 94], [71.6, 98.5], [72.6, 109], [71, 121], [67.2, 130.5], [62.6, 134.5], [59.5, 126], [59, 111]];
// Casco de pelo: borde de afuera (fijo, es la silueta del cráneo) y línea de nacimiento (se mueve con la cara).
const PELO_FUERA: P2[] = [[63.5, 93], [66.4, 76], [65.6, 56], [59.5, 34], [44.5, 15.5], [22, 6.2], [0, 3.6], [-22, 6.2], [-44.5, 15.5], [-59.5, 34], [-65.6, 56], [-66.4, 76], [-63.5, 93]];
const NACIMIENTO: [number, number, number][] = [[-62, 93, 8], [-62, 80, 14], [-60.5, 66, 20], [-55, 50, 32], [-44, 39.5, 44], [-26, 34.6, 55], [-10, 34.2, 59], [2, 36.6, 60], [14, 34.4, 59], [28, 35, 55], [45, 40, 44], [55.5, 50.5, 32], [60.5, 66, 20], [62, 80, 14], [62, 93, 8]];
const HEBRAS: [number, number, number][][] = [
  [[-62, 78, 16], [-59, 50, 10], [-42, 24, 4], [-18, 8, 0]],
  [[-56, 56, 28], [-46, 34, 20], [-26, 15, 10], [-8, 6, 0]],
  [[-41, 43, 44], [-32, 26, 30], [-16, 12, 12], [-3, 5, 0]],
  [[-19, 37.5, 56], [-13, 22, 36], [-5, 10, 14], [1, 5, 0]],
  [[6, 36, 60], [8, 22, 38], [8, 10, 14], [6, 5, 0]],
  [[27, 38, 54], [23, 24, 34], [16, 12, 14], [10, 6, 0]],
  [[46, 46, 40], [39, 30, 24], [26, 15, 10], [14, 7, 0]],
  [[59, 64, 22], [54, 42, 14], [38, 21, 6], [20, 9, 0]],
];
const MANCHAS: [number, number, number, number][] = [[-40, 124, 46, 1.1], [-34, 131, 50, 0.8], [-47, 131, 40, 0.9], [36, 126, 48, 1], [44, 133, 42, 0.8], [-8, 120, 74, 0.7], [12, 76, 56, 0.9], [-22, 170, 52, 0.9], [26, 164, 50, 0.8]];

export const Cabeza: React.FC<PropsCabeza> = ({ id, pal, giro, baja, exp, boca, parpado, mirada, ojosRojos, ojeras, pupila, demacrada, sudor, vaiven }) => {
  const th = (giro * GIRO_MAX * Math.PI) / 180;
  const co = Math.cos(th);
  const si = Math.sin(th);
  const ph = (baja * 20 * Math.PI) / 180;
  const cp = Math.cos(ph);
  const sp = Math.sin(ph);
  // Proyección de un punto de la cabeza (x al costado, y abajo, z hacia la cámara) con giro y cabeceo.
  const P = (x: number, y: number, z: number, peso = 1): P2 => {
    const x1 = lerp(x, x * co + z * si, peso);
    const z1 = -x * si + z * co;
    return [x1, PIV_Y + (y - PIV_Y) * cp + z1 * sp];
  };
  // Cuánto se angosta (o ensancha) algo dibujado sobre la cara en (x, z) al girar.
  const esc = (x: number, z: number) => {
    const a = Math.atan2(x, z);
    return limitar(Math.cos(a + th) / Math.cos(a), 0.25, 1.3);
  };
  const s = pal.piel;
  const sf = pal.sombraFuerza;
  const jd = boca.apertura * 6.5; // caída de la mandíbula al abrir la boca
  const v = vaiven;

  // ---------- contorno ----------
  const cont = (lado: 1 | -1): P2[] =>
    CONTORNO.map(([x, y, z, fl, fc], i) => {
      const peso = lado * giro > 0 ? fl : fc;
      const xx = i === 6 ? lerp(x + 3.6, x, demacrada) : i === 7 ? lerp(x + 1.6, x, demacrada) : x;
      const [px, py] = P(lado * xx, y, z, peso);
      return [px, py + (i >= 7 ? jd * [0.2, 0.62, 0.92, 1][i - 7] : 0)];
    });
  const der = cont(1);
  const izq = cont(-1);
  const dCabeza = suave([...der, ...izq.slice(1, -1).reverse()], true);
  const dOreja = (lado: 1 | -1) => suave(OREJA.map(([x, y]) => P(lado * x, y, -6)), true);

  // ---------- pelo ----------
  const nac = NACIMIENTO.map(([x, y, z]) => P(x, y, z));
  const dCasco = suave([...PELO_FUERA, ...nac], true, 0.9);
  // el relleno nítido nace un poco más arriba; debajo va una copia difuminada para que el borde sea suave
  const dCascoNitido = suave([...PELO_FUERA, ...nac.map(([x, y]) => [x * 0.985, y - 2.4] as P2)], true, 0.9);
  const [bx, by] = P(4, -15, -38); // centro del rodete (queda detrás: se corre al revés que la cara)
  const B = (dx: number, dy: number): P2 => [bx + dx, by + dy];
  const dRodete = suave([B(-30, 8), B(-37, -6), B(-31, -21), B(-17, -30), B(-3, -27), B(8, -36), B(24, -34), B(35, -22), B(34, -9), B(39, 2), B(27, 13), B(4, 17), B(-15, 15)], true);

  // ---------- ojos ----------
  const ojo = (l: 1 | -1) => {
    const [cx, cy] = P(l * 33.5, 104, 50);
    const k = esc(l * 33.5, 50);
    const q = (dx: number, dy: number): P2 => [cx + l * dx * k, cy + dy];
    const ab = Math.max(0, exp.parpadoSup * parpado);
    const cierra = 1 - limitar(ab);
    const sube = exp.parpadoInf * 4.4 + cierra * 1.1;
    const I = q(-18.5, 3);
    const O = q(19.5, -1);
    const L1 = q(11, 9.4 - sube);
    const L2 = q(-9, 9.8 - sube);
    const U1 = q(-9.5, lerp(8.8 - sube, -12.6, ab));
    const U2 = q(9.5, lerp(8.4 - sube, -14, ab));
    const abertura = `M ${pt(I)} C ${pt(U1)} ${pt(U2)} ${pt(O)} C ${pt(L1)} ${pt(L2)} ${pt(I)} Z`;
    const sup = (t: number) => bez(I, U1, U2, O, t);
    const inf = (t: number) => bez(O, L1, L2, I, t);
    const ref = (t: number) => bez(I, q(-9.5, -12.6), q(9.5, -14), O, t); // párpado abierto de referencia
    const pliegue: P2[] = [0.1, 0.3, 0.52, 0.76, 1].map((t) => {
      const [x, y] = ref(t);
      return [x, y - 4.4 + cierra * 1.8 + Math.max(0, ab - 1) * 5] as P2;
    });
    pliegue.push(q(23.5, -3 + cierra * 1.5));
    const gx = limitar(mirada[0] + exp.mirada[0], -1, 1);
    const gy = limitar(mirada[1] + exp.mirada[1], -1, 1);
    const ix = cx + gx * 6.8 * k;
    const iy = cy + 0.9 + gy * 4.8;
    const rI = 10;
    const rx = rI * lerp(1, k, 0.5);
    const rP = lerp(2.8, 6, pupila);
    const cid = `${id}-o${l === 1 ? "d" : "i"}`;
    const dyp = lerp(2.6, -3.2, limitar(ab));
    const pest = (t: number, largo: number): P2[] => {
      const [x, y] = sup(t);
      return [[x, y], [x + l * largo * k, y + dyp * (largo / 3.4)]];
    };
    return (
      <g key={l}>
        <defs>
          <clipPath id={cid}>
            <path d={abertura} />
          </clipPath>
        </defs>
        {/* cuenca: sombra violácea de cansancio */}
        <ellipse cx={cx} cy={cy + 3} rx={23 * k} ry={14} fill={s.ojera} opacity={0.12 * ojeras} filter={`url(#${id}-b4)`} />
        {/* bolsa y ojera */}
        <path d={suave([q(-18.5, 5), q(-10, 10.8), q(2, 11.8), q(13, 10), q(19.5, 3.6), q(14.5, 13.4), q(2.5, 16.8), q(-9.5, 14.8)], true)} fill={s.ojera} opacity={0.24 * ojeras} filter={`url(#${id}-b1)`} />
        <path d={pincel([q(-16.5, 10.6), q(-8, 14.9), q(3, 16.2), q(13, 13.4)], 1.3)} fill={s.honda} opacity={0.38 * ojeras} />
        {/* párpado móvil (piel entre el pliegue y las pestañas), apenas más oscuro */}
        <path d={`M ${pt(pliegue[0])} ${continuar(pliegue.slice(0, 5))} L ${pt(O)} C ${pt(U2)} ${pt(U1)} ${pt(I)} Z`} fill={s.sombra} opacity={0.22 + 0.16 * ojeras} />
        <g clipPath={`url(#${cid})`}>
          <path d={abertura} fill={pal.ojo.esclera} />
          <path d={abertura} fill={`url(#${id}-esc)`} />
          <path d={abertura} fill={pal.ojo.rojo} opacity={0.2 * ojosRojos} />
          {ojosRojos > 0.2
            ? [
                [I, q(-13, 1), q(-9, 2.6)],
                [I, q(-13.5, 5), q(-9.5, 5.6)],
                [O, q(14.5, -1.8), q(10.5, -0.4)],
                [O, q(15, 2.4), q(11, 3.4)],
              ].map((p, i) => <path key={i} d={pincel(p, 0.9, "punta")} fill={pal.ojo.rojo} opacity={0.75 * ojosRojos} />)
            : null}
          <ellipse cx={ix} cy={iy} rx={rx} ry={rI} fill={`url(#${id}-iris)`} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2 + 0.2;
            const r0 = rP + 0.6;
            const r1 = rI - 1.3 - (i % 3) * 0.7;
            return <line key={i} x1={ix + Math.cos(a) * r0 * (rx / rI)} y1={iy + Math.sin(a) * r0} x2={ix + Math.cos(a) * r1 * (rx / rI)} y2={iy + Math.sin(a) * r1} stroke={i % 2 ? pal.ojo.irisInt : pal.ojo.irisExt} strokeWidth={0.7} opacity={i % 2 ? 0.55 : 0.4} strokeLinecap="round" />;
          })}
          <ellipse cx={ix} cy={iy} rx={rx - 0.6} ry={rI - 0.6} fill="none" stroke={pal.ojo.irisExt} strokeWidth={1.5} />
          <ellipse cx={ix} cy={iy} rx={rP * (rx / rI)} ry={rP} fill={pal.ojo.pupila} />
          {/* sombra del párpado sobre el ojo */}
          <path d={`M ${pt(I)} C ${pt(U1)} ${pt(U2)} ${pt(O)}`} stroke="#2A1626" strokeWidth={8} opacity={0.3} fill="none" />
          {/* reflejos */}
          <ellipse cx={ix - 3.4} cy={iy - 4} rx={2.7} ry={3} fill="#FFFFFF" opacity={0.95} />
          <circle cx={ix + 3.8} cy={iy + 4} r={1.3} fill="#FFFFFF" opacity={0.5} />
          <circle cx={q(-17.2, 3.4)[0]} cy={q(-17.2, 3.4)[1]} r={2.3} fill={pal.ojo.lagrimal} />
        </g>
        {/* pliegue del párpado */}
        <path d={pincel(pliegue, 1.3, [0.2, 0.8, 1, 1, 0.8, 0.1])} fill={s.honda} opacity={0.7} />
        {/* línea de pestañas de arriba (más gruesa hacia afuera) y dos pestañas sueltas */}
        <path d={pincel([I, sup(0.2), sup(0.45), sup(0.7), sup(0.9), O, q(22, -2.6 + cierra * 3)], 2.8, [0.2, 0.5, 0.75, 1, 1, 0.7, 0])} fill={pal.ojo.pestana} />
        <path d={pincel(pest(0.9, 3), 1.1, "punta", 3)} fill={pal.ojo.pestana} />
        <path d={pincel(pest(0.76, 2.2), 0.9, "punta", 3)} fill={pal.ojo.pestana} />
        {/* párpado de abajo */}
        <path d={pincel([inf(0.03), inf(0.25), inf(0.5), inf(0.74)], 1.2)} fill={s.honda} opacity={0.75} />
      </g>
    );
  };

  // ---------- cejas ----------
  const ceja = (l: 1 | -1) => {
    const e = exp;
    const pts: P2[] = [
      P(l * 14.5, 86.5 - e.cejaInt - e.cejaAlt, 56),
      P(l * 26.5, 82 - e.cejaAlt - e.cejaInt * 0.55 - e.cejaExt * 0.15, 55),
      P(l * 40, 80.4 - e.cejaAlt - e.cejaExt * 0.85 - e.cejaInt * 0.12, 48),
      P(l * 54, 86.4 - e.cejaAlt - e.cejaExt, 36),
    ];
    return <path key={l} d={pincel(pts, 5.2, [0.7, 1, 0.82, 0.1])} fill={pal.pelo.base} />;
  };

  // ---------- boca ----------
  const dibujarBoca = () => {
    const b = boca;
    const [mx, my] = P(0, 155.5, 60);
    const km = co;
    const hw = b.ancho * (1 - 0.36 * b.redondez);
    const ul = 5.2 * (1 + 0.3 * b.redondez) * (1 - 0.3 * b.tension);
    const ll = 7.8 * (1 + 0.32 * b.redondez) * (1 - 0.25 * b.tension);
    const H = b.apertura * (15 + 4 * b.redondez);
    const yT = -H * 0.24;
    const yB = H * 0.76;
    const yC = -b.curva + H * 0.2;
    const p = (dx: number, dy: number): P2 => [mx + dx * km, my + dy];
    const yEnT = (t: number) => lerp(yT, yC, Math.pow(t, 1.7));
    const yEnB = (t: number) => lerp(yB, yC, Math.pow(t, 1.9));
    const yAbajo = (t: number) => lerp(yB + ll, yC + 0.6, Math.pow(t, 2.4));
    const izqC = p(-hw, yC);
    const derC = p(hw, yC);
    const supArriba: P2[] = [izqC, p(-hw * 0.56, yT - ul * 0.72), p(-4.4, yT - ul - 0.7), p(0, yT - ul + 0.9), p(4.4, yT - ul - 0.7), p(hw * 0.56, yT - ul * 0.72), derC];
    const lineaSup: P2[] = [izqC, p(-hw * 0.6, yEnT(0.6)), p(-hw * 0.25, yEnT(0.25) + 0.3), p(0, yT + 0.7), p(hw * 0.25, yEnT(0.25) + 0.3), p(hw * 0.6, yEnT(0.6)), derC];
    const lineaInf: P2[] = [izqC, p(-hw * 0.6, yEnB(0.6)), p(-hw * 0.25, yEnB(0.25)), p(0, yB), p(hw * 0.25, yEnB(0.25)), p(hw * 0.6, yEnB(0.6)), derC];
    const infAbajo: P2[] = [derC, p(hw * 0.62, yAbajo(0.62)), p(hw * 0.3, yAbajo(0.3)), p(0, yB + ll), p(-hw * 0.3, yAbajo(0.3)), p(-hw * 0.62, yAbajo(0.62)), izqC];
    const dSup = `M ${pt(izqC)} ${continuar(supArriba)} ${continuar(lineaSup.slice().reverse())} Z`;
    const dInf = `M ${pt(izqC)} ${continuar(lineaInf)} ${continuar(infAbajo)} Z`;
    const dCav = `M ${pt(izqC)} ${continuar(lineaSup)} ${continuar(lineaInf.slice().reverse())} Z`;
    const abierta = H > 0.9;
    const altoDientes = Math.max(Math.min(5.4, H * 0.46), H * b.dientes * 0.5) * (0.3 + 0.7 * b.dientes);
    return (
      <g>
        {/* sombra bajo el labio y surco */}
        <ellipse cx={mx} cy={my + yB + ll + 4.2} rx={11 * km} ry={3.2} fill={s.sombra} opacity={0.5 * sf} filter={`url(#${id}-b1)`} />
        {abierta ? (
          <>
            <defs>
              <clipPath id={`${id}-cav`}>
                <path d={dCav} />
              </clipPath>
            </defs>
            <path d={dCav} fill={pal.labio.boca} />
            <g clipPath={`url(#${id}-cav)`}>
              <ellipse cx={mx} cy={my + yB - H * 0.1} rx={hw * 0.56 * km} ry={Math.max(1, H * 0.34)} fill={pal.labio.lengua} opacity={limitar((H - 3.5) / 4) * (0.35 + 0.65 * b.lengua)} />
              <rect x={mx - hw * 0.76 * km} y={my + yT - 3} width={hw * 1.52 * km} height={3 + altoDientes} rx={1.6} fill={pal.labio.dientes} opacity={limitar(b.dientes * 1.4 + 0.15)} />
              {b.tension > 0.7 && b.dientes > 0.8 ? (
                <>
                  <rect x={mx - hw * 0.72 * km} y={my + yT + altoDientes + 0.5} width={hw * 1.44 * km} height={H} rx={1.6} fill={pal.labio.dientes} opacity={0.92} />
                  <path d={`M ${mx - hw * 0.7 * km} ${my + yT + altoDientes + 0.2} L ${mx + hw * 0.7 * km} ${my + yT + altoDientes + 0.2}`} stroke={pal.labio.linea} strokeWidth={0.9} opacity={0.7} />
                </>
              ) : null}
              <path d={`M ${pt(izqC)} ${continuar(lineaSup)}`} stroke="#1A0A10" strokeWidth={3} opacity={0.35} fill="none" />
            </g>
          </>
        ) : null}
        <path d={dInf} fill={pal.labio.inf} />
        <path d={dSup} fill={pal.labio.sup} />
        {b.labioMordido > 0.3 ? <rect x={mx - hw * 0.5 * km} y={my + yT - 0.5} width={hw * km} height={3.4 * b.labioMordido} rx={1.4} fill={pal.labio.dientes} /> : null}
        <ellipse cx={mx - 2 * km} cy={my + yB + ll * 0.44} rx={hw * 0.3 * km} ry={ll * 0.2} fill={pal.labio.luz} opacity={0.55} />
        {/* línea entre los labios (cuando está cerrada) y comisuras */}
        {abierta ? null : <path d={pincel(lineaSup, 2, [0.25, 0.8, 1, 1, 1, 0.8, 0.25])} fill={pal.labio.linea} />}
        <path d={pincel(supArriba.slice(1, 6), 1, [0.1, 0.8, 0.6, 0.8, 0.1])} fill={s.honda} opacity={0.35} />
        {[-1, 1].map((l) => (
          <path key={l} d={pincel([p(l * (hw - 0.6), yC - 0.4), p(l * (hw + 2.4), yC + 1.3 - b.curva * 0.18)], 1.5, "punta", 4)} fill={pal.labio.linea} opacity={0.7} />
        ))}
        {/* grietas de labios secos */}
        <path d={pincel([p(-3.4, yB + 1.4), p(-3.9, yB + ll * 0.7)], 0.7, "hoja", 3)} fill={pal.labio.linea} opacity={0.4 * demacrada} />
        <path d={pincel([p(4.6, yB + 1.6), p(4.9, yB + ll * 0.62)], 0.7, "hoja", 3)} fill={pal.labio.linea} opacity={0.35 * demacrada} />
      </g>
    );
  };

  const sg = giro >= 0 ? 1 : -1;
  const lineaNariz = limitar((Math.abs(giro) - 0.1) * 2.4);
  const cejas = exp.cejaInt;
  const frente = limitar((exp.cejaAlt + exp.cejaExt * 0.5 + Math.max(0, exp.cejaInt) * 0.4 - 2.5) / 5);
  const hebraV = (ps: [number, number, number][], k: number): P2[] => ps.map(([x, y, z], i) => {
    const [px, py] = P(x, y, z);
    const w = (i / (ps.length - 1)) ** 1.5 * k;
    return [px + v[0] * w, py + v[1] * w * 0.4] as P2;
  });

  return (
    <g>
      <defs>
        <clipPath id={`${id}-cab`}>
          <path d={dCabeza} />
        </clipPath>
        <clipPath id={`${id}-casco`}>
          <path d={dCasco} />
        </clipPath>
        <filter id={`${id}-b1`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <filter id={`${id}-b2`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <filter id={`${id}-b4`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4.6" />
        </filter>
        <radialGradient id={`${id}-iris`} cx="50%" cy="58%" r="60%">
          <stop offset="0%" stopColor={pal.ojo.irisInt} />
          <stop offset="55%" stopColor={pal.ojo.iris} />
          <stop offset="100%" stopColor={pal.ojo.irisExt} />
        </radialGradient>
        <radialGradient id={`${id}-esc`} cx="50%" cy="50%" r="60%">
          <stop offset="55%" stopColor={pal.ojo.escleraSombra} stopOpacity={0} />
          <stop offset="100%" stopColor={pal.ojo.escleraSombra} stopOpacity={0.9} />
        </radialGradient>
        <linearGradient id={`${id}-piel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={s.luz} />
          <stop offset="45%" stopColor={s.base} />
          <stop offset="100%" stopColor={s.media} />
        </linearGradient>
        {/* La sombra lateral pierde intensidad hacia el centro de la cara. */}
        <linearGradient id={`${id}-plano`} gradientUnits="userSpaceOnUse" x1={P(25, 115, 46)[0]} y1="0" x2={P(65, 110, 28)[0]} y2="0">
          <stop offset="0%" stopColor={s.sombra} stopOpacity={0} />
          <stop offset="45%" stopColor={s.sombra} stopOpacity={0.28} />
          <stop offset="100%" stopColor={s.sombra} stopOpacity={0.85} />
        </linearGradient>
        <radialGradient id={`${id}-pomulo`} cx="45%" cy="45%" r="67%">
          <stop offset="0%" stopColor={s.sombra} stopOpacity={0.6} />
          <stop offset="60%" stopColor={s.media} stopOpacity={0.3} />
          <stop offset="100%" stopColor={s.media} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-pelo`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.pelo.medio} />
          <stop offset="60%" stopColor={pal.pelo.base} />
        </linearGradient>
      </defs>

      {/* rodete (detrás del cráneo) con mechones sueltos */}
      <g>
        {[
          [B(26, -30), B(35, -41), B(39, -52)],
          [B(-24, -24), B(-35, -33), B(-45, -33)],
          [B(35, -6), B(47, -10), B(53, -3)],
          [B(-33, 0), B(-44, 1), B(-49, 9)],
          [B(6, -33), B(5, -45), B(-2, -52)],
          [B(-10, -28), B(-16, -40), B(-12, -48)],
        ].map((ps, i) => (
          <path key={i} d={pincel(ps.map(([x, y], j) => [x + v[0] * j * 0.6, y + v[1] * j * 0.25] as P2), 2.1, "punta")} fill={pal.pelo.base} />
        ))}
        <path d={dRodete} fill={pal.pelo.linea} stroke={pal.pelo.linea} strokeWidth={3} strokeLinejoin="round" />
        <path d={dRodete} fill={`url(#${id}-pelo)`} />
        {/* vueltas del rodete */}
        <path d={pincel([B(-28, 4), B(-27, -14), B(-14, -24), B(-2, -20), B(2, -6)], 2)} fill={pal.pelo.medio} />
        <path d={pincel([B(4, -24), B(12, -31), B(24, -27), B(30, -14), B(26, 2)], 2)} fill={pal.pelo.medio} />
        <path d={pincel([B(-16, 10), B(-10, -6), B(6, -12), B(20, -4), B(22, 8)], 1.8)} fill={pal.pelo.medio} opacity={0.9} />
        <path d={pincel([B(-31, -8), B(-25, -20), B(-12, -26)], 2.2)} fill={pal.pelo.luz} opacity={0.75} />
        <path d={pincel([B(22, -31), B(32, -21), B(33, -8)], 2.2)} fill={pal.pelo.brillo} opacity={0.75 * pal.bordeFuerza + 0.15} />
        {/* gomita (acento de la marca) */}
        <path d={pincel([B(-19, 17.5), B(-6, 14), B(10, 14), B(23, 17.5)], 5, "parejo")} fill={pal.goma.sombra} />
        <path d={pincel([B(-18, 16.4), B(-6, 13), B(10, 13), B(22, 16.4)], 2.6, "parejo")} fill={pal.goma.base} />
      </g>

      {/* Este mechón pasa por detrás de la oreja, también en los giros. */}
      <path d={pincel(hebraV([[-51, 44, 38], [-61, 66, 28], [-64.5, 92, 26], [-62.5, 112, 28]], 4), 1.1, "punta")} fill={pal.pelo.base} />

      {/* orejas + cabeza: un solo contorno */}
      <g fill={s.linea} stroke={s.linea} strokeWidth={3.4} strokeLinejoin="round">
        <path d={dOreja(-1)} />
        <path d={dOreja(1)} />
        <path d={dCabeza} transform="translate(0.4 0.6)" />
      </g>
      <path d={dOreja(-1)} fill={s.base} />
      <path d={dOreja(1)} fill={s.media} />
      <path d={dCabeza} fill={`url(#${id}-piel)`} />

      {/* volumen de la cara */}
      <g clipPath={`url(#${id}-cab)`}>
        <ellipse cx={-22} cy={70} rx={52} ry={60} fill={s.luz} opacity={0.3} filter={`url(#${id}-b4)`} />
        {/* Plano lateral derecho: transición suave que conserva el volumen del pómulo. */}
        <path
          d={suave([P(44, 40, 36), P(50, 66, 36), P(52.5, 92, 38), P(54.5, 108, 38), P(45.5, 121, 45), P(37.5, 138, 50), P(31, 156, 50), P(24, 172 + jd * 0.8, 50), P(14, 184 + jd, 52), [20, 200 + jd], [90, 190], [90, 36]], true)}
          fill={`url(#${id}-plano)`}
          opacity={0.53 * sf}
          filter={`url(#${id}-b2)`}
        />
        <path d="M 60 30 C 64 70 62 120 52 160 L 84 170 L 84 30 Z" fill={s.honda} opacity={0.16 * sf} filter={`url(#${id}-b2)`} />
        {/* lado iluminado: solo el hueco bajo el pómulo */}
        <path d={suave([P(-61, 117, 28), P(-50, 121, 42), P(-40, 132, 50), P(-35.5, 142, 52), P(-40, 145, 50), P(-49, 135, 42), P(-59, 126, 30)], true)} fill={`url(#${id}-pomulo)`} opacity={0.55 * demacrada * sf} filter={`url(#${id}-b2)`} />
        {/* pómulo iluminado, mentón */}
        <ellipse cx={P(-45, 116, 46)[0]} cy={P(-45, 116, 46)[1]} rx={11} ry={4.6} transform={`rotate(-18 ${pt(P(-45, 116, 46))})`} fill={s.luz} opacity={0.38} filter={`url(#${id}-b2)`} />
        <ellipse cx={P(-3, 177, 58)[0]} cy={P(-3, 177, 58)[1] + jd} rx={9} ry={5} fill={s.luz} opacity={0.3} filter={`url(#${id}-b1)`} />
        {/* irritación alrededor de la nariz */}
        {[-1, 1].map((l) => (
          <ellipse key={l} cx={P(l * 9.5, 134.5, 66)[0]} cy={P(l * 9.5, 134.5, 66)[1]} rx={6.5} ry={4.4} fill={s.rubor} opacity={0.3} filter={`url(#${id}-b1)`} />
        ))}
        {MANCHAS.map(([x, y, z, r], i) => (
          <circle key={i} cx={P(x, y, z)[0]} cy={P(x, y, z)[1]} r={r} fill={s.rubor} opacity={0.55} />
        ))}

        {/* nariz */}
        <path d={suave([P(4.5, 93, 58), P(7.5, 110, 66), P(10.2, 127, 72), P(11.5, 134, 64), P(6, 136.5, 72), P(3.6, 128, 78), P(3.8, 110, 70)], true)} fill={s.sombra} opacity={limitar(0.42 + 0.3 * giro, 0.1, 0.7) * sf} filter={`url(#${id}-b1)`} />
        <ellipse cx={P(-1.2, 129, 81)[0]} cy={P(-1.2, 129, 81)[1]} rx={4} ry={3} fill={s.luz} opacity={0.5} filter={`url(#${id}-b1)`} />
        <path d={pincel([P(-2, 100, 60), P(-2.4, 114, 70), P(-1.8, 124, 78)], 3)} fill={s.luz} opacity={0.3} filter={`url(#${id}-b1)`} />
        {lineaNariz > 0 ? <path d={pincel([P(sg * 2.5, 97, 60), P(sg * 4.6, 113, 70), P(sg * 6, 126, 79), P(sg * 3, 132.5, 82)], 1.7)} fill={s.linea} opacity={lineaNariz * 0.85} /> : null}
        <path d={pincel([P(5, 137.6, 70), P(9, 139.2, 66), P(12, 137, 62), P(12.2, 132.5, 62)], 1.8)} fill={s.linea} opacity={0.9} />
        <path d={pincel([P(-5, 137.6, 70), P(-9, 139.2, 66), P(-12, 137, 62), P(-12.2, 132.5, 62)], 1.5)} fill={s.linea} opacity={0.6} />
        {[-1, 1].map((l) => (
          <path key={l} d={suave([P(l * 2.8, 137.2, 74), P(l * 5.6, 135.7, 72), P(l * 8.4, 137, 68), P(l * 5.6, 138.5, 71)], true)} fill={s.linea} opacity={0.85} />
        ))}
        <path d={pincel([P(-3.6, 138.9, 76), P(0, 140.3, 78), P(3.6, 138.9, 76)], 1.4)} fill={s.linea} opacity={0.6} />
        {[-1, 1].map((l) => (
          <path key={l} d={pincel([P(l * 2.6, 143, 72), P(l * 3.1, 147.2, 66)], 0.9, "hoja", 4)} fill={s.sombra} opacity={0.3} />
        ))}
        {/* ceño y arrugas de la frente según la expresión */}
        {cejas > 2.5
          ? [-1, 1].map((l) => <path key={l} d={pincel([P(l * 4.2, 81 - cejas * 0.4, 58), P(l * 5.4, 90 - cejas * 0.3, 58)], 1.3, "hoja", 4)} fill={s.honda} opacity={limitar((cejas - 2.5) / 4) * 0.7} />)
          : null}
        {cejas < -1.5
          ? [-1, 1].map((l) => <path key={l} d={pincel([P(l * 3.4, 80, 58), P(l * 4.6, 92, 58)], 1.6, "hoja", 4)} fill={s.honda} opacity={limitar((-cejas - 1.5) / 3) * 0.8} />)
          : null}
        {frente > 0
          ? [64, 71].map((y, i) => <path key={y} d={pincel([P(-30 + i * 4, y + 1, 52), P(0, y - 1.2, 58), P(30 - i * 4, y + 1, 52)], 1.2)} fill={s.honda} opacity={frente * 0.45} />)
          : null}

        {dibujarBoca()}
        {ojo(-1)}
        {ojo(1)}
        {ceja(-1)}
        {ceja(1)}
        {sudor > 0
          ? [[-52, 66, 30, 1], [-58, 96, 20, 0.7]].map(([x, y, z, k], i) => {
              const [px, py] = P(x, y, z);
              return (
                <g key={i} opacity={sudor * k}>
                  <path d={`M ${px} ${py - 7} C ${px + 5} ${py}, ${px + 4.4} ${py + 5}, ${px} ${py + 5} C ${px - 4.4} ${py + 5}, ${px - 5} ${py}, ${px} ${py - 7} Z`} fill="#BFE6F6" opacity={0.85} />
                  <circle cx={px - 1.4} cy={py + 1.4} r={1.2} fill="#FFFFFF" />
                </g>
              );
            })
          : null}
        {/* contraluz frío en el borde derecho de la cara */}
        <path d={dCabeza} fill="none" stroke={pal.borde} strokeWidth={4.2} opacity={0.7 * pal.bordeFuerza} transform="translate(-2.8 -0.4)" />
      </g>

      {/* detalle de las orejas y aros */}
      {[-1, 1].map((l) => {
        const visible = l * giro < 0.3;
        if (!visible) return null;
        const lob = P(l * 63.6, 133.6, -5);
        const abre = 2 + 4 * limitar(-l * giro);
        return (
          <g key={l}>
            <path d={pincel([P(l * 65.6, 100.5, -6), P(l * 69.2, 106, -6), P(l * 68.8, 118, -6), P(l * 65.4, 127, -6)], 1.3)} fill={s.honda} opacity={0.8} />
            <path d={pincel([P(l * 63.4, 107, -6), P(l * 65.6, 113, -6), P(l * 63.8, 119.5, -6)], 1.1)} fill={s.sombra} />
            <ellipse cx={lob[0] + v[0] * 0.7} cy={lob[1] + 6.4} rx={abre} ry={6.4} fill="none" stroke={pal.aro.sombra} strokeWidth={2.4} />
            <ellipse cx={lob[0] + v[0] * 0.7} cy={lob[1] + 6.4} rx={abre} ry={6.4} fill="none" stroke={pal.aro.base} strokeWidth={1.5} />
            <path d={`M ${lob[0] + v[0] * 0.7 - abre} ${lob[1] + 6} A ${abre} 6.4 0 0 1 ${lob[0] + v[0] * 0.7 - abre * 0.2} ${lob[1] + 0.2}`} fill="none" stroke={pal.aro.luz} strokeWidth={1.1} strokeLinecap="round" />
          </g>
        );
      })}

      {/* casco de pelo tirante hacia el rodete: sombra suave sobre la frente, relleno y contorno solo por fuera */}
      <g clipPath={`url(#${id}-cab)`}>
        <path d={suave(nac)} fill="none" stroke={s.sombra} strokeWidth={9} opacity={0.4 * sf} filter={`url(#${id}-b2)`} />
      </g>
      <path d={suave(PELO_FUERA)} fill="none" stroke={pal.pelo.linea} strokeWidth={3} strokeLinecap="round" />
      <g clipPath={`url(#${id}-cab)`}>
        <path d={dCasco} fill={pal.pelo.base} filter={`url(#${id}-b1)`} opacity={0.9} />
      </g>
      <path d={dCascoNitido} fill={`url(#${id}-pelo)`} />
      <g clipPath={`url(#${id}-casco)`}>
        {HEBRAS.map((h, i) => (
          <path key={i} d={pincel(h.map(([x, y, z]) => P(x, y, z)), i === 2 || i === 3 ? 2.2 : 1.7)} fill={i === 2 || i === 3 ? pal.pelo.luz : pal.pelo.medio} opacity={i === 2 || i === 3 ? 0.85 : 0.95} />
        ))}
        <path d={suave([[-62, 24], [-40, 8], [-10, 4], [-8, 14], [-36, 22], [-56, 44]], true)} fill={pal.pelo.luz} opacity={0.22} filter={`url(#${id}-b2)`} />
        <path d={dCasco} fill="none" stroke={pal.pelo.brillo} strokeWidth={5.5} opacity={0.8 * pal.bordeFuerza} transform="translate(-3.4 1)" />
      </g>
      {/* pelitos del nacimiento */}
      {[1, 2, 3, 4, 6, 8, 10, 11, 12, 13].map((i, j) => {
        const a = nac[i];
        const haciaDentro = a[0] > 0 ? -1 : 1;
        const largo = 4.5 + ((j * 7) % 5);
        return <path key={i} d={pincel([[a[0], a[1] - 1.5], [a[0] + haciaDentro * (1.5 + (j % 3)), a[1] + largo * 0.5], [a[0] + haciaDentro * ((j % 2) * 3 - 0.5), a[1] + largo]], 0.9, "punta", 4)} fill={pal.pelo.base} opacity={0.6} />;
      })}
      {/* mechones sueltos que enmarcan la cara */}
      <g clipPath={`url(#${id}-cab)`}>
        <path d={pincel(hebraV([[-47, 39, 42], [-56.5, 60, 34], [-59, 86, 34], [-55.5, 112, 38], [-50.5, 130, 42]], 5), 2.6, [0.5, 1, 0.9, 0.55, 0.05])} fill={pal.pelo.base} />
      </g>
      <path d={pincel(hebraV([[47, 40, 42], [56.5, 60, 34], [58.5, 82, 34], [55, 102, 38]], 4), 2, [0.5, 1, 0.8, 0.05])} fill={pal.pelo.base} />
      <path d={pincel(hebraV([[16, 36, 58], [24, 46, 56], [27, 58, 55]], 2), 1.1, "punta")} fill={pal.pelo.base} opacity={0.8} />
    </g>
  );
};
