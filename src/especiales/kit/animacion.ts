// Kit de animación del canal: funciones puras para que el movimiento tenga peso, anticipación y vida.
// Regla: nada se mueve con una interpolación lineal "pelada". Todo gesto pasa por una de estas curvas.
import { Easing, interpolate } from "remotion";

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- curvas ----------
export const CURVA = {
  suave: Easing.inOut(Easing.cubic), // movimiento neutro
  entra: Easing.out(Easing.cubic), // algo que llega y frena
  sale: Easing.in(Easing.cubic), // algo que arranca y se va
  rebote: Easing.out(Easing.back(1.7)), // llega, se pasa un poco y vuelve (overshoot)
  anticipa: Easing.in(Easing.back(1.4)), // toma impulso hacia atrás antes de salir
  elastica: Easing.out(Easing.elastic(1)), // vibra al llegar (carteles, golpes)
  pesada: Easing.bezier(0.7, 0, 0.2, 1), // objetos con peso / cámara
} as const;

// 0→1 entre dos frames con la curva elegida.
export const tramoK = (frame: number, desde: number, hasta: number, curva: (x: number) => number = CURVA.suave) =>
  interpolate(frame, [desde, Math.max(desde + 1, hasta)], [0, 1], { ...CLAMP, easing: curva });

// 0→1→0: sube entre [a, b], se sostiene y baja entre [c, d]. Para gestos que van y vuelven.
export const pulso = (frame: number, a: number, b: number, c: number, d: number, curva: (x: number) => number = CURVA.suave) =>
  tramoK(frame, a, b, curva) * (1 - tramoK(frame, c, d, curva));

// Animación por claves: [[frame, valor, curva?], …]. La curva de cada clave rige el tramo que LLEGA a ella.
export type Clave = [number, number, ((x: number) => number)?];
export const claves = (frame: number, ks: Clave[]): number => {
  if (frame <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1, c] = ks[i];
    const [f0, v0] = ks[i - 1];
    if (frame <= f1) return lerp(v0, v1, (c ?? CURVA.suave)(limitar((frame - f0) / Math.max(1, f1 - f0))));
  }
  return ks[ks.length - 1][1];
};

// Gesto con anticipación y asentamiento: retrocede un poco, va al destino, se pasa y se acomoda.
// Devuelve un valor que arranca en 0 y termina en 1 (con valores < 0 y > 1 en el camino).
export const gesto = (frame: number, desde: number, duracion = 14, fuerza = 0.12) =>
  claves(frame, [
    [desde, 0],
    [desde + duracion * 0.22, -fuerza, CURVA.entra],
    [desde + duracion * 0.7, 1 + fuerza * 0.8, CURVA.suave],
    [desde + duracion, 1, CURVA.suave],
  ]);

// ---------- vida (movimiento continuo que no se repite a la vista) ----------
// Ruido suave determinista en [-1, 1] (suma de senos con frecuencias no múltiplos entre sí).
export const ruido = (frame: number, semilla = 0, velocidad = 1) => {
  const t = (frame * velocidad) / 30;
  const s = semilla * 12.9898;
  return (Math.sin(t * 1.3 + s) + Math.sin(t * 2.17 + s * 1.7) * 0.6 + Math.sin(t * 3.71 + s * 0.6) * 0.3) / 1.9;
};

// Respiración: 0..1 con inhalación más corta que la exhalación.
export const respirar = (frame: number, periodo = 96, fase = 0) => {
  const u = (((frame + fase) % periodo) + periodo) % periodo / periodo;
  return u < 0.4 ? CURVA.suave(u / 0.4) : 1 - CURVA.suave((u - 0.4) / 0.6);
};

// Parpadeo natural: intervalos irregulares (2–5 s) y, cada tanto, parpadeo doble. Devuelve apertura 0..1.
export const parpadeo = (frame: number, semilla = 0) => {
  const hash = (n: number) => {
    const x = Math.sin(n * 127.1 + semilla * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  // Se recorre una grilla de ventanas de 60 frames; cada ventana tiene 0 o 1 parpadeos (y a veces 2).
  const ventana = Math.floor(frame / 60);
  let apertura = 1;
  for (let v = ventana - 1; v <= ventana; v++) {
    if (v < 0) continue;
    const r = hash(v);
    if (r < 0.28) continue; // ventana sin parpadeo
    const inicio = v * 60 + Math.floor(hash(v + 0.5) * 44);
    const doble = hash(v + 0.9) > 0.8;
    for (const t0 of doble ? [inicio, inicio + 9] : [inicio]) {
      const d = frame - t0;
      if (d >= 0 && d < 7) apertura = Math.min(apertura, d < 2 ? 1 - d / 2 : d < 3 ? 0 : (d - 3) / 4);
    }
  }
  return apertura;
};

// Micro-movimientos de los ojos (sacadas): saltos chicos y esporádicos alrededor de la mirada pedida.
export const sacada = (frame: number, semilla = 0): [number, number] => {
  const paso = Math.floor(frame / 38);
  const h = (n: number) => {
    const x = Math.sin((paso + n) * 91.7 + semilla * 13.3) * 43758.5453;
    return x - Math.floor(x);
  };
  return h(0) > 0.55 ? [(h(1) - 0.5) * 5, (h(2) - 0.5) * 3] : [0, 0];
};

// Arrastre (follow-through): evalúa la misma animación unos frames atrás. Para pelo, cabeza, objetos colgantes.
export const conRetraso = <T,>(animacion: (frame: number) => T, frame: number, retraso: number) => animacion(frame - retraso);

// Estirar y aplastar conservando volumen: `cuanto` > 0 estira en Y, < 0 aplasta.
export const estirar = (cuanto: number) => ({ scaleX: 1 / Math.sqrt(1 + cuanto), scaleY: 1 + cuanto });

// Trayectoria en arco entre dos puntos (las manos y los objetos no viajan en línea recta).
export const arco = (a: [number, number], b: [number, number], u: number, altura = 40): [number, number] => [
  lerp(a[0], b[0], u),
  lerp(a[1], b[1], u) - Math.sin(Math.PI * limitar(u)) * altura,
];

// Entrada escalonada: devuelve el frame de arranque del elemento i de una lista.
export const escalonar = (desde: number, i: number, paso = 4) => desde + i * paso;

// Fase acumulada (en ciclos) de un ritmo que acelera o frena: va a `r0` ciclos por frame hasta `a`, cambia en rampa hasta `b`
// y sigue a `r1`. Sirve para latidos, parpadeos o giros que cambian de velocidad sin saltos (ej.: 70 lpm = 0,039; 140 lpm = 0,078).
export const faseAcelerada = (frame: number, a: number, b: number, r0: number, r1: number) => {
  if (frame <= a) return r0 * frame;
  const d = Math.max(1, b - a);
  if (frame <= b) return r0 * frame + ((r1 - r0) * (frame - a) * (frame - a)) / (2 * d);
  return r0 * frame + ((r1 - r0) * d) / 2 + (r1 - r0) * (frame - b);
};
