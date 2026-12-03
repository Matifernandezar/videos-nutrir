// Expresiones de «Ella»: cada una es un juego de valores (cejas, párpados, boca, pose de cabeza) que se pueden mezclar.
import { lerp, type P2 } from "./trazo";
import { BOCA_REPOSO, mezclarBoca, type Boca } from "./boca";

export type Expresion = {
  cejaInt: number; // extremo interno de las cejas (+ = sube; tristeza y preocupación lo suben, enojo lo baja)
  cejaExt: number; // extremo externo
  cejaAlt: number; // altura general
  parpadoSup: number; // 1 = abierto normal · 0 = cerrado · > 1 = ojos muy abiertos
  parpadoInf: number; // 0..1 párpado de abajo que sube (tensión, dolor, sonrisa)
  boca: Boca;
  cabezaBaja: number; // pose de cabeza que acompaña (se suma a la que pida la escena)
  cabeza: number; // inclinación lateral en grados
  mirada: P2; // desvío de la mirada propio de la expresión (−1..1)
};

const E = (p: Partial<Omit<Expresion, "boca">> & { boca?: Partial<Boca> }): Expresion => ({
  cejaInt: 0,
  cejaExt: 0,
  cejaAlt: 0,
  parpadoSup: 0.94,
  parpadoInf: 0,
  cabezaBaja: 0,
  cabeza: 0,
  mirada: [0, 0],
  ...p,
  boca: { ...BOCA_REPOSO, ...(p.boca ?? {}) },
});

export const EXPRESIONES = {
  neutra: E({}),
  // Agotamiento: párpados pesados, cejas vencidas, boca apenas entreabierta, cabeza que cae.
  agotada: E({ cejaInt: 1.6, cejaExt: -1.6, cejaAlt: -1, parpadoSup: 0.66, parpadoInf: 0.08, cabezaBaja: 0.16, cabeza: 3, mirada: [0, 0.3], boca: { curva: -2.2, ancho: 18.5, apertura: 0.05 } }),
  // Tristeza: cejas en ángulo (suben por dentro), mirada baja, comisuras hacia abajo.
  triste: E({ cejaInt: 5.2, cejaExt: -2.6, parpadoSup: 0.74, parpadoInf: 0.2, cabezaBaja: 0.28, cabeza: -4, mirada: [-0.2, 0.6], boca: { curva: -4.6, ancho: 17.5, tension: 0.3 } }),
  // Sorpresa: cejas arriba, ojos bien abiertos, boca en «o».
  sorprendida: E({ cejaInt: 6.5, cejaExt: 6, cejaAlt: 3, parpadoSup: 1.3, cabezaBaja: -0.1, boca: { apertura: 0.5, redondez: 0.55, ancho: 15.5, dientes: 0.3, curva: 0 } }),
  // Preocupación: cejas juntas y altas por dentro, párpado de abajo tenso, labios apretados.
  preocupada: E({ cejaInt: 4.6, cejaExt: -0.6, cejaAlt: 0.6, parpadoSup: 1, parpadoInf: 0.36, cabeza: -3, mirada: [0.3, 0.1], boca: { curva: -2.6, ancho: 17, tension: 0.6, apertura: 0.04 } }),
  // Alerta (el cuerpo en «modo alarma»): ojos muy abiertos y fijos, mandíbula tensa.
  alerta: E({ cejaInt: 2, cejaExt: 3.2, cejaAlt: 2, parpadoSup: 1.24, parpadoInf: 0.14, boca: { tension: 0.9, ancho: 18, curva: -1 } }),
  // Mandíbula apretada (bruxismo): dientes a la vista, ceño fruncido.
  aprieta: E({ cejaInt: -3.2, cejaExt: 0.5, parpadoSup: 0.8, parpadoInf: 0.6, boca: { apertura: 0.2, ancho: 21.5, dientes: 1, tension: 1, curva: -1 } }),
  // Alivio / media sonrisa.
  alivio: E({ cejaInt: 1, cejaAlt: 0.6, parpadoSup: 0.86, parpadoInf: 0.34, boca: { curva: 3.4, ancho: 21 } }),
} as const;
export type NombreExpresion = keyof typeof EXPRESIONES;

export const mezclarExpresion = (a: Expresion, b: Expresion, u: number): Expresion => ({
  cejaInt: lerp(a.cejaInt, b.cejaInt, u),
  cejaExt: lerp(a.cejaExt, b.cejaExt, u),
  cejaAlt: lerp(a.cejaAlt, b.cejaAlt, u),
  parpadoSup: lerp(a.parpadoSup, b.parpadoSup, u),
  parpadoInf: lerp(a.parpadoInf, b.parpadoInf, u),
  boca: mezclarBoca(a.boca, b.boca, u),
  cabezaBaja: lerp(a.cabezaBaja, b.cabezaBaja, u),
  cabeza: lerp(a.cabeza, b.cabeza, u),
  mirada: [lerp(a.mirada[0], b.mirada[0], u), lerp(a.mirada[1], b.mirada[1], u)],
});

// Acepta el nombre de una expresión o una expresión ya armada.
export const resolverExpresion = (e: NombreExpresion | Expresion | undefined): Expresion =>
  e === undefined ? EXPRESIONES.agotada : typeof e === "string" ? EXPRESIONES[e] : e;
