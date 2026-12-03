// Geometría para dibujar a «Ella» con formas orgánicas: curvas suaves por puntos, trazos de pincel con grosor variable,
// tubos (dedos, mechones) y cápsulas con volumen muscular (brazos, piernas). Todo devuelve cadenas `d` de SVG.
export type P2 = [number, number];

export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mezclaP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const sumar = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
export const distancia = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// Gira `p` alrededor de `c`. Grados positivos = sentido horario en pantalla (igual que rotate() de SVG).
export const girar = (p: P2, grados: number, c: P2 = [0, 0]): P2 => {
  const r = (grados * Math.PI) / 180;
  const co = Math.cos(r);
  const si = Math.sin(r);
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [c[0] + x * co - y * si, c[1] + x * si + y * co];
};
// Punto a `largo` del origen en la dirección "hacia abajo" girada `grados` (0 = abajo; + = horario en pantalla).
export const polar = (origen: P2, grados: number, largo: number): P2 => {
  const r = (grados * Math.PI) / 180;
  return [origen[0] - Math.sin(r) * largo, origen[1] + Math.cos(r) * largo];
};

const f = (x: number) => (Math.round(x * 100) / 100).toString();
export const pt = (p: P2) => `${f(p[0])} ${f(p[1])}`;

// Curva suave que pasa por todos los puntos (Catmull-Rom → Bézier cúbicas).
export const suave = (ps: P2[], cerrada = false, tension = 1): string => {
  const n = ps.length;
  if (n < 2) return "";
  const g = (i: number): P2 => (cerrada ? ps[((i % n) + n) % n] : ps[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${pt(ps[0])}`;
  const fin = cerrada ? n : n - 1;
  for (let i = 0; i < fin; i++) {
    const p0 = g(i - 1);
    const p1 = g(i);
    const p2 = g(i + 1);
    const p3 = g(i + 2);
    const c1: P2 = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: P2 = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += ` C ${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return cerrada ? d + " Z" : d;
};

// Puntos a lo largo de la curva suave abierta que pasa por `ps`.
export const muestrear = (ps: P2[], porTramo = 8): P2[] => {
  const n = ps.length;
  if (n < 2) return ps.slice();
  const g = (i: number): P2 => ps[Math.max(0, Math.min(n - 1, i))];
  const out: P2[] = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = g(i - 1);
    const p1 = g(i);
    const p2 = g(i + 1);
    const p3 = g(i + 2);
    for (let k = 0; k < porTramo; k++) {
      const t = k / porTramo;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(ps[n - 1]);
  return out;
};

// Perfil de grosor de un trazo: "hoja" (fino en las dos puntas), "punta" (grueso al empezar, afina al final),
// "cola" (fino al empezar, grueso al final) o una lista de valores 0..1 repartidos a lo largo del trazo.
export type Perfil = "hoja" | "punta" | "cola" | "parejo" | number[];
const anchoPerfil = (perfil: Perfil, t: number): number => {
  if (Array.isArray(perfil)) {
    const x = t * (perfil.length - 1);
    const i = Math.min(perfil.length - 2, Math.floor(x));
    return lerp(perfil[i], perfil[i + 1], x - i);
  }
  if (perfil === "parejo") return Math.min(1, Math.min(t, 1 - t) * 12 + 0.25);
  if (perfil === "punta") return Math.pow(1 - t, 0.6) * Math.min(1, 0.35 + t * 7);
  if (perfil === "cola") return Math.pow(t, 0.6) * Math.min(1, 0.35 + (1 - t) * 7);
  return Math.pow(Math.sin(Math.PI * limitar(t)), 0.6);
};

// Trazo de pincel: línea con grosor variable que pasa por `ps` (queda como forma rellena, no como stroke).
export const pincel = (ps: P2[], grosor: number, perfil: Perfil = "hoja", porTramo = 8): string => {
  const m = muestrear(ps, porTramo);
  const n = m.length;
  const a: P2[] = [];
  const b: P2[] = [];
  for (let i = 0; i < n; i++) {
    const p = m[Math.max(0, i - 1)];
    const q = m[Math.min(n - 1, i + 1)];
    let tx = q[0] - p[0];
    let ty = q[1] - p[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const w = (grosor / 2) * anchoPerfil(perfil, i / (n - 1));
    a.push([m[i][0] - ty * w, m[i][1] + tx * w]);
    b.push([m[i][0] + ty * w, m[i][1] - tx * w]);
  }
  return `M ${a.map(pt).join(" L ")} L ${b.reverse().map(pt).join(" L ")} Z`;
};

// Tubo orgánico alrededor de una línea central, con radio propio en cada punto y puntas redondas (dedos, mechones).
export const tubo = (ps: P2[], radios: number[], porTramo = 6): string => {
  const m = muestrear(ps, porTramo);
  const n = m.length;
  const a: P2[] = [];
  const b: P2[] = [];
  let r0 = radios[0];
  let r1 = radios[radios.length - 1];
  for (let i = 0; i < n; i++) {
    const p = m[Math.max(0, i - 1)];
    const q = m[Math.min(n - 1, i + 1)];
    let tx = q[0] - p[0];
    let ty = q[1] - p[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const x = (i / (n - 1)) * (radios.length - 1);
    const k = Math.min(radios.length - 2, Math.floor(x));
    const r = radios.length > 1 ? lerp(radios[k], radios[k + 1], x - k) : radios[0];
    if (i === 0) r0 = r;
    if (i === n - 1) r1 = r;
    a.push([m[i][0] - ty * r, m[i][1] + tx * r]);
    b.push([m[i][0] + ty * r, m[i][1] - tx * r]);
  }
  const br = b.slice().reverse();
  return `M ${a.map(pt).join(" L ")} A ${f(r1)} ${f(r1)} 0 0 0 ${pt(br[0])} L ${br.slice(1).map(pt).join(" L ")} A ${f(r0)} ${f(r0)} 0 0 0 ${pt(a[0])} Z`;
};

// Cápsula orgánica entre dos articulaciones: radio `r0` en `p`, `r1` en `q`, y "panza" a cada lado
// ([cerca de p, cerca de q], en unidades; + = hacia afuera). Lado A = a la izquierda de quien va de p a q mirando la pantalla
// con la cabeza hacia q… en la práctica: para un tramo que baja, A es el lado izquierdo de la pantalla y B el derecho.
export const capsula = (p: P2, q: P2, r0: number, r1: number, a: [number, number] = [0, 0], b: [number, number] = [0, 0]): string => {
  let ux = q[0] - p[0];
  let uy = q[1] - p[1];
  const l = Math.hypot(ux, uy) || 1;
  ux /= l;
  uy /= l;
  const nx = -uy;
  const ny = ux;
  // para un tramo que baja (u = (0,1)): n = (-1, 0) → A queda a la izquierda de la pantalla
  const a0: P2 = [p[0] + nx * r0, p[1] + ny * r0];
  const a1: P2 = [q[0] + nx * r1, q[1] + ny * r1];
  const b0: P2 = [p[0] - nx * r0, p[1] - ny * r0];
  const b1: P2 = [q[0] - nx * r1, q[1] - ny * r1];
  const ca1: P2 = [lerp(a0[0], a1[0], 0.33) + nx * a[0] * 1.33, lerp(a0[1], a1[1], 0.33) + ny * a[0] * 1.33];
  const ca2: P2 = [lerp(a0[0], a1[0], 0.67) + nx * a[1] * 1.33, lerp(a0[1], a1[1], 0.67) + ny * a[1] * 1.33];
  const cb1: P2 = [lerp(b0[0], b1[0], 0.33) - nx * b[0] * 1.33, lerp(b0[1], b1[1], 0.33) - ny * b[0] * 1.33];
  const cb2: P2 = [lerp(b0[0], b1[0], 0.67) - nx * b[1] * 1.33, lerp(b0[1], b1[1], 0.67) - ny * b[1] * 1.33];
  return `M ${pt(a0)} C ${pt(ca1)} ${pt(ca2)} ${pt(a1)} A ${f(r1)} ${f(r1)} 0 0 0 ${pt(b1)} C ${pt(cb2)} ${pt(cb1)} ${pt(b0)} A ${f(r0)} ${f(r0)} 0 0 0 ${pt(a0)} Z`;
};

// Normal (lado A) de un tramo p→q, para ubicar sombras y luces de borde a lo ancho de un miembro.
export const normalDe = (p: P2, q: P2): P2 => {
  const ux = q[0] - p[0];
  const uy = q[1] - p[1];
  const l = Math.hypot(ux, uy) || 1;
  return [-uy / l, ux / l];
};

// Espeja en x una lista de puntos (para armar el lado izquierdo a partir del derecho).
export const espejo = (ps: P2[]): P2[] => ps.map(([x, y]) => [-x, y] as P2);

// Tramo de curva suave para CONTINUAR un path ya empezado en ps[0] (sirve para unir bordes con esquinas en punta).
export const continuar = (ps: P2[], tension = 1): string => suave(ps, false, tension).replace(/^M [^C]*/, "");

// Punto de una Bézier cúbica.
export const bez = (p0: P2, c1: P2, c2: P2, p3: P2, t: number): P2 => {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
  ];
};
