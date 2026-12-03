// Boca paramétrica de «Ella»: formas (visemas) para hablar y sincronización labial a partir del texto y sus tiempos.
import { lerp } from "./trazo";

export type Boca = {
  ancho: number; // medio ancho en unidades del personaje (reposo ≈ 19)
  apertura: number; // 0 cerrada … 1 bien abierta (baja la mandíbula)
  curva: number; // + comisuras hacia arriba (sonrisa), − hacia abajo
  redondez: number; // 0..1 labios en círculo (o, u)
  dientes: number; // 0..1 cuánto se ven los dientes de arriba
  lengua: number; // 0..1 lengua a la vista
  labioMordido: number; // 0..1 labio de abajo contra los dientes (f)
  tension: number; // 0..1 labios apretados (m, b, p; angustia)
};

export const BOCA_REPOSO: Boca = { ancho: 20, apertura: 0, curva: -1, redondez: 0, dientes: 0, lengua: 0, labioMordido: 0, tension: 0 };

export const mezclarBoca = (a: Boca, b: Boca, u: number): Boca => ({
  ancho: lerp(a.ancho, b.ancho, u),
  apertura: lerp(a.apertura, b.apertura, u),
  curva: lerp(a.curva, b.curva, u),
  redondez: lerp(a.redondez, b.redondez, u),
  dientes: lerp(a.dientes, b.dientes, u),
  lengua: lerp(a.lengua, b.lengua, u),
  labioMordido: lerp(a.labioMordido, b.labioMordido, u),
  tension: lerp(a.tension, b.tension, u),
});

const V = (p: Partial<Boca>): Boca => ({ ...BOCA_REPOSO, curva: 0, ...p });
// Visemas del español (formas de boca por sonido).
export const VISEMAS = {
  sil: V({ curva: -1 }),
  a: V({ apertura: 0.86, ancho: 19.5, dientes: 0.55, lengua: 0.75 }),
  e: V({ apertura: 0.5, ancho: 21.5, dientes: 0.9, lengua: 0.45 }),
  i: V({ apertura: 0.26, ancho: 22.5, dientes: 1, lengua: 0.1, curva: 1.2 }),
  o: V({ apertura: 0.64, ancho: 15, redondez: 0.75, dientes: 0.15, lengua: 0.3 }),
  u: V({ apertura: 0.32, ancho: 12.5, redondez: 1 }),
  m: V({ tension: 0.85, ancho: 18.5 }), // m, b, p, v
  f: V({ apertura: 0.16, labioMordido: 1, dientes: 1, ancho: 19.5 }),
  l: V({ apertura: 0.36, ancho: 20, dientes: 0.8, lengua: 1 }), // l, d, t, n, ñ
  s: V({ apertura: 0.17, ancho: 21, dientes: 1 }), // s, z, c suave, x, ch, y, ll
  k: V({ apertura: 0.32, ancho: 19.5, dientes: 0.5, lengua: 0.2 }), // k, q, g, j, c fuerte
  r: V({ apertura: 0.28, ancho: 19, dientes: 0.65, lengua: 0.6 }),
} as const;
export type Visema = keyof typeof VISEMAS;

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Texto → lista de visemas con su peso de duración.
export const visemasDeTexto = (texto: string): { v: Visema; peso: number }[] => {
  const t = sinTildes(texto).replace(/[^a-zñ]/g, "");
  const out: { v: Visema; peso: number }[] = [];
  const vocal = (c: string) => "aeiou".includes(c);
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    const sig = t[i + 1] ?? "";
    if (vocal(c)) {
      out.push({ v: c as Visema, peso: 1.5 });
    } else if (c === "h") {
      if (t[i - 1] === "c") continue; // "ch" ya contado
    } else if (c === "q") {
      out.push({ v: "k", peso: 0.8 });
      if (sig === "u") i++;
    } else if (c === "g") {
      out.push({ v: "k", peso: 0.8 });
      if (sig === "u" && "ei".includes(t[i + 2] ?? "")) i++;
    } else if (c === "c") {
      out.push({ v: sig === "h" || "ei".includes(sig) ? "s" : "k", peso: 0.8 });
    } else if ("bpmv".includes(c)) {
      out.push({ v: "m", peso: 0.9 });
    } else if (c === "f") {
      out.push({ v: "f", peso: 0.9 });
    } else if ("dtnlñ".includes(c)) {
      if (c === "l" && sig === "l") {
        out.push({ v: "s", peso: 0.9 });
        i++;
      } else out.push({ v: "l", peso: 0.75 });
    } else if (c === "r") {
      out.push({ v: "r", peso: sig === "r" ? 1.1 : 0.7 });
      if (sig === "r") i++;
    } else if (c === "y") {
      out.push({ v: sig === "" ? "i" : "s", peso: sig === "" ? 1.3 : 0.8 });
    } else if (c === "w") {
      out.push({ v: "u", peso: 1 });
    } else {
      out.push({ v: "s", peso: 0.8 }); // s, z, x, j → dientes juntos (la j con algo más de apertura, se aproxima)
    }
  }
  return out;
};

export type PalabraHablada = { texto: string; desde: number; hasta: number }; // tiempos en cuadros
type Clave = { t: number; boca: Boca };

// Arma las claves de boca de un texto con tiempos por palabra.
export const clavesDeHabla = (palabras: PalabraHablada[], reposo: Boca = BOCA_REPOSO): Clave[] => {
  const claves: Clave[] = [];
  let finAnterior = -1000;
  for (const p of palabras) {
    const vs = visemasDeTexto(p.texto);
    if (!vs.length) continue;
    const dur = Math.max(1, p.hasta - p.desde);
    if (p.desde - finAnterior > 5) {
      // hubo una pausa: la boca descansa hasta un instante antes de arrancar
      if (claves.length) claves.push({ t: finAnterior + 2.5, boca: reposo });
      claves.push({ t: p.desde - 1.5, boca: reposo });
    }
    const total = vs.reduce((s, v) => s + v.peso, 0);
    let acum = 0;
    for (const v of vs) {
      const centro = p.desde + ((acum + v.peso / 2) / total) * dur;
      claves.push({ t: centro, boca: { ...VISEMAS[v.v], curva: VISEMAS[v.v].curva + reposo.curva * 0.5 } });
      acum += v.peso;
    }
    finAnterior = p.hasta;
  }
  if (claves.length) claves.push({ t: finAnterior + 3, boca: reposo });
  return claves;
};

const suavizar = (u: number) => u * u * (3 - 2 * u);
// Boca en el cuadro `frame` según las claves (con coarticulación: cada forma se funde con la siguiente).
export const bocaEnClaves = (claves: Clave[], frame: number, reposo: Boca = BOCA_REPOSO): Boca => {
  if (!claves.length || frame <= claves[0].t) return reposo;
  if (frame >= claves[claves.length - 1].t) return reposo;
  let lo = 0;
  let hi = claves.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (claves[mid].t <= frame) lo = mid;
    else hi = mid;
  }
  const a = claves[lo];
  const b = claves[hi];
  return mezclarBoca(a.boca, b.boca, suavizar((frame - a.t) / Math.max(0.001, b.t - a.t)));
};
