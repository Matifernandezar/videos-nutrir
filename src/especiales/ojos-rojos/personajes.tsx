// Personajes del video "ojos rojos", dibujados por capas (cada parte con su pivote).
// Sistema de coordenadas propio: x = 0 en el centro del cuerpo, y = 0 arriba de la cabeza;
// ojos en (±42, 150), boca en (0, 228), hombros en (±138, 350), cadera en (±52, 650), pies en y ≈ 1060.
import React from "react";
import { useCurrentFrame } from "remotion";
import { parpadeo as parpadeoNatural, respirar, ruido, sacada } from "../kit/animacion";

export type Ceja = { y: number; rot: number };

// Brazo hacia un punto (cinemática inversa de dos tramos). `objetivo` en coordenadas del personaje
// (las mismas de este archivo: hombros en (±138, 350)). Devuelve los ángulos para `brazoIzq`/`brazoDer`.
// El codo se dobla hacia afuera del cuerpo. Si el punto queda lejos, el brazo se estira hacia él.
export const brazoHacia = (lado: 1 | -1, objetivo: [number, number], codoAdentro = false): Brazo => {
  const L1 = 175;
  const L2 = 168;
  const sx = 138 * lado;
  const sy = 350;
  const vx = objetivo[0] - sx;
  const vy = objetivo[1] - sy;
  const d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 0.5, Math.hypot(vx, vy)));
  const dir = Math.atan2(-vx, vy); // ángulo que lleva el vector "hacia abajo" a la dirección del objetivo
  const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const t1 = codoAdentro ? dir + lado * a : dir - lado * a; // codo hacia afuera (o hacia adentro/abajo)
  const ex = sx - L1 * Math.sin(t1);
  const ey = sy + L1 * Math.cos(t1);
  const t2 = Math.atan2(-(objetivo[0] - ex), objetivo[1] - ey);
  const g = 180 / Math.PI;
  const norm = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180; // ángulo en (-180, 180]
  return { hombro: norm(t1 * g * lado), codo: norm((t2 - t1) * g * lado) };
};

// IK "natural" (regla de la casa para TODOS los personajes; ver guia-produccion/visual.md → Brazos):
// 1) Mano por delante del cuerpo y por debajo del hombro (sostener, escribir, guardia, hombros…):
//    el codo queda al costado del cuerpo, apenas afuera y abajo, y el antebrazo apunta a la mano
//    con ESCORZO (se acorta, porque va hacia adelante). Así no aparecen "alas" ni codos metidos en el pecho.
// 2) Mano arriba del hombro o lejos (saludar, golpear, rascarse, tapar la boca): IK de dos segmentos,
//    eligiendo el codo hacia afuera salvo que quede muy alto; en ese caso, el de abajo.
const L1_BRAZO = 175;
const L2_BRAZO = 168;
const CODO_COSTADO: [number, number] = [173, 521]; // a 175 (largo del brazo) del hombro (138, 350)
export const brazoNatural = (lado: 1 | -1, objetivo: [number, number]): Brazo => {
  const g = 180 / Math.PI;
  const norm = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
  const sx = 138 * lado;
  const sy = 350;
  const ex = CODO_COSTADO[0] * lado;
  const ey = CODO_COSTADO[1];
  const dx = objetivo[0] - ex;
  const dy = objetivo[1] - ey;
  const f = Math.hypot(dx, dy);
  if (objetivo[1] >= 330 && f <= L2_BRAZO * 1.1) {
    const t1 = Math.atan2(-(ex - sx), ey - sy);
    const t2 = Math.atan2(-dx, dy);
    return { hombro: norm(t1 * g * lado), codo: norm((t2 - t1) * g * lado), ante: Math.max(0.3, f / L2_BRAZO) };
  }
  // 1b) Mano por delante de la cara o del pecho alto (tomar de una taza, tocar una pantalla, taparse la boca):
  //     el codo va adelante y abajo, así que brazo y antebrazo se ven en escorzo (más cortos). Sin "alas".
  if (lado * objetivo[0] < 180 && objetivo[1] >= 170 && objetivo[1] < 720) {
    const cx = 185 * lado;
    const cy = Math.min(521, Math.max(420, objetivo[1] + 150));
    const t1 = Math.atan2(-(cx - sx), cy - sy);
    const t2 = Math.atan2(-(objetivo[0] - cx), objetivo[1] - cy);
    const sup = Math.hypot(cx - sx, cy - sy) / L1_BRAZO;
    const ante = Math.hypot(objetivo[0] - cx, objetivo[1] - cy) / L2_BRAZO;
    if (ante <= 1.3) return { hombro: norm(t1 * g * lado), codo: norm((t2 - t1) * g * lado), ante: Math.max(0.3, ante), sup: Math.max(0.35, sup) };
  }
  const codo = (b: Brazo): [number, number] => {
    const t1 = (b.hombro * lado) / g;
    return [sx - L1_BRAZO * Math.sin(t1), sy + L1_BRAZO * Math.cos(t1)];
  };
  const a = brazoHacia(lado, objetivo, false);
  const b = brazoHacia(lado, objetivo, true);
  const [ax, ay] = codo(a);
  const [bx, by] = codo(b);
  const afueraA = lado * ax >= lado * bx;
  const [fuera, dentro, yFuera, yDentro] = afueraA ? [a, b, ay, by] : [b, a, by, ay];
  return yFuera < 150 && yDentro >= yFuera ? dentro : fuera;
};

// Cinemática directa: dónde queda la mano (unidades del lienzo de 600) para un brazo dado. Sirve para que un objeto
// (botella, taza, celular) siga a la mano mientras el brazo se mezcla con `mezclarBrazo`.
export const posMano = (lado: 1 | -1, b: Brazo): [number, number] => {
  const t1 = (b.hombro * lado * Math.PI) / 180;
  const t2 = t1 + (b.codo * lado * Math.PI) / 180;
  const ex = 138 * lado - L1_BRAZO * (b.sup ?? 1) * Math.sin(t1);
  const ey = 350 + L1_BRAZO * (b.sup ?? 1) * Math.cos(t1);
  return [ex - L2_BRAZO * (b.ante ?? 1) * Math.sin(t2), ey + L2_BRAZO * (b.ante ?? 1) * Math.cos(t2)];
};
// Interpola dos poses de brazo en ángulos (el codo no salta en mitad del movimiento).
const difAng = (a: number, b: number) => ((((b - a + 180) % 360) + 360) % 360) - 180; // camino más corto
export const mezclarBrazo = (a: Brazo, b: Brazo, u: number): Brazo => ({ hombro: a.hombro + difAng(a.hombro, b.hombro) * u, codo: a.codo + difAng(a.codo, b.codo) * u, ante: (a.ante ?? 1) + ((b.ante ?? 1) - (a.ante ?? 1)) * u, sup: (a.sup ?? 1) + ((b.sup ?? 1) - (a.sup ?? 1)) * u });

// Mezcla dos puntos (para mover la mano por un camino).
export const mezclar = (a: [number, number], b: [number, number], u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
export type Brazo = { hombro: number; codo: number; ante?: number; sup?: number }; // ante: largo del antebrazo (1 = normal; < 1 = escorzo)

export type PropsPersona = {
  quien: "hijo" | "mama" | "ella" | "amigo"; // ella: mujer adulta de pelo largo con top de tiras; amigo: el amigo de Matute (rulos, barba, campera naranja)
  ancho: number; // px en pantalla del lienzo (600 unidades)
  cabeza?: number; // inclinación en grados
  cabezaBaja?: number; // 0..1 cabeceo hacia adelante (la cabeza cae, se ve desde arriba)
  giro?: number; // -1..1: desplaza rasgos para sugerir giro de cabeza
  mirada?: [number, number]; // desplazamiento de pupilas (unidades del lienzo)
  parpado?: number; // 1 abierto, 0.45 entrecerrado, 0 cerrado (se suma al parpadeo automático)
  cejaIzq?: Ceja;
  cejaDer?: Ceja;
  boca?: { apertura: number; curva: number; ancho?: number };
  ojosRojos?: number; // 0..1
  ojeras?: number; // 0..1 ojeras marcadas (cansancio)
  sudor?: number; // 0..1 (gota)
  brazoIzq?: Brazo;
  brazoDer?: Brazo;
  brazosCruzados?: number; // 0..1 (mamá)
  paso?: number; // fase de caminata en ciclos; amplitud con `caminando`
  caminando?: number; // 0..1
  respiracion?: boolean;
  temblor?: number; // 0..1
  sinPiernas?: boolean; // planos medios (recorta abajo)
  parpadeoAuto?: boolean; // false para acercamientos al ojo
  objetoIzq?: React.ReactNode; // algo en la mano (coordenadas centradas en la mano)
  objetoDer?: React.ReactNode;
  brazoDerAdelante?: boolean; // dibuja el brazo derecho por delante del torso
  brazoIzqAdelante?: boolean;
  brazoDerSobreCara?: boolean; // dibuja el brazo derecho (y su objeto) por delante de la cabeza: gotas en el ojo, mano a la cara
  brazoIzqSobreCara?: boolean;
  desnudo?: boolean; // sin ropa (siempre con censura pixelada encima, ver Pixelado)
  vida?: number; // 0..1 movimiento espontáneo (parpadeo, micro-miradas, cabeza, respiración). Por defecto 1.
  demacrado?: number; // 0..1 cara chupada, pómulos marcados, cuello fino y ropa que le queda grande
  ropa?: { base: string; sombra: string; luz: string }; // color de la prenda (para personajes demostrativos distintos de Matute)
  prenda?: "top" | "deportivo"; // solo «ella»: top de tiras (por defecto) o top deportivo corto + jogging con cordones
  peinado?: "suelto" | "rodete"; // solo «ella»: pelo largo suelto (por defecto) o rodete despeinado con mechones sueltos
  marcas?: number; // 0..1 marcas chicas en los antebrazos (rasguños), sin detalle explícito
  palidez?: number; // 0..1 piel más pálida y apagada
  pelo?: string; // color del pelo y las cejas (para otro personaje con el mismo cuerpo, p. ej. el amigo de Matute)
  gorra?: string; // gorra puesta hacia atrás (color), solo «hijo»
  barba?: boolean; // solo «hijo»: barba de unos días (por defecto, sí)
  delantal?: string; // delantal de cocina (color) sobre la ropa, por debajo de los brazos
};

const PIEL = { hijo: "#D9A07A", mama: "#C98B64", ella: "#E2AC86", amigo: "#A8714E" };
const PIEL_SOMBRA = { hijo: "#B97F5C", mama: "#A8704D", ella: "#BE8763", amigo: "#865336" };
const ROPA = { hijo: "#7C6CF0", mama: "#FF7A66", ella: "#D2557A", amigo: "#E8833A" };
const ROPA_SOMBRA = { hijo: "#5E50C8", mama: "#E05A4C", ella: "#A93E5E", amigo: "#BC6026" };
const PELO = { hijo: "#2B1D16", mama: "#3A2620", ella: "#3A2216", amigo: "#161010" };
const PIEL_LUZ = { hijo: "#E8B48E", mama: "#D9A07A", ella: "#F0C4A2", amigo: "#C28A64" };
const ROPA_LUZ = { hijo: "#9486FF", mama: "#FF9482", ella: "#EC7B9B", amigo: "#FFA960" };
const PELO_LUZ = { hijo: "#4A3328", mama: "#5A3E34", ella: "#6A4230", amigo: "#3B2C26" };

// Contorno del top deportivo de «ella»: tiras anchas desde los hombros, escote en U y costados que siguen el busto.
const ESCOTE_D = "M -88 330 Q -86 380 -64 414 Q -34 452 0 456 Q 34 452 64 414 Q 86 380 88 330";
const TOP_D = "M -110 316 L -88 330 Q -86 380 -64 414 Q -34 452 0 456 Q 34 452 64 414 Q 86 380 88 330 L 110 316 L 132 404 Q 160 460 140 512 L 130 548 L -130 548 L -140 512 Q -160 460 -132 404 Z";

// Torso de «ella»: hombros y escote con piel, top de tiras al cuerpo con busto amplio, cintura marcada y jean.
// Sin detalles explícitos: el volumen se sugiere con la silueta del top y sombras suaves.
const TorsoElla: React.FC<{ ropa: string; sombra: string; idRopa: string; pielSombra: string; dm: number; deportivo?: boolean }> = ({ ropa, sombra, idRopa, pielSombra, dm, deportivo }) =>
  deportivo ? (
  <g>
    {/* torso con la cintura descubierta (muy delgada) */}
    <path d="M -134 384 Q -134 320 -80 306 L 80 306 Q 134 320 134 384 Q 124 470 112 520 Q 98 580 104 650 L -104 650 Q -98 580 -112 520 Q -124 470 -134 384 Z" fill="url(#pj-piel-ella)" />
    <path d="M -100 342 Q -56 356 -16 346 M 16 346 Q 56 356 100 342" stroke={pielSombra} strokeWidth={4 + 3 * dm} fill="none" strokeLinecap="round" opacity={0.45 + 0.45 * dm} />
    {/* costillas y abdomen hundido (según demacrado) */}
    <g stroke={pielSombra} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.25 + 0.5 * dm}>
      <path d="M -96 584 Q -66 594 -36 586 M -92 604 Q -66 612 -42 606 M 96 584 Q 66 594 36 586 M 92 604 Q 66 612 42 606" />
      <path d="M 0 556 L 0 612" opacity={0.6} />
    </g>
    <ellipse cx={0} cy={618} rx={5} ry={7} fill={pielSombra} />
    {/* jogging: cintura elástica con cordones */}
    <path d="M -110 630 L 110 630 L 126 704 Q 0 720 -126 704 Z" fill="#3A3F4A" />
    <rect x={-112} y={628} width={224} height={20} rx={8} fill="#2E323B" />
    <path d="M -10 646 q -6 30 -16 52 M 10 646 q 6 30 16 52" stroke="#B9BFC9" strokeWidth={5} fill="none" strokeLinecap="round" />
    {/* ---- top deportivo: una sola pieza con escote en U, tiras anchas, copas moldeadas y banda elástica ---- */}
    <defs>
      <radialGradient id="ella-busto-piel" cx="40%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#F2CBAD" />
        <stop offset="60%" stopColor="#E2AC86" />
        <stop offset="100%" stopColor={pielSombra} />
      </radialGradient>
      <pattern id="ella-jaspeado" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
        <circle cx={3} cy={3} r={1.6} fill="rgba(255,255,255,0.35)" />
        <circle cx={10} cy={9} r={1.2} fill="rgba(0,0,0,0.3)" />
      </pattern>
      <clipPath id="ella-top">
        <path d={TOP_D} />
      </clipPath>
    </defs>
    {/* volumen del busto en piel (se ve arriba del escote) */}
    {[-1, 1].map((l) => (
      <circle key={l} cx={l * 62} cy={448} r={80} fill="url(#ella-busto-piel)" />
    ))}
    <path d="M 0 404 Q -5 428 0 452" stroke={pielSombra} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />
    <path d="M -24 400 Q -8 420 -5 446 M 24 400 Q 8 420 5 446" stroke={pielSombra} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.35} />
    {[-1, 1].map((l) => (
      <path key={l} d={`M ${l * 30} 388 Q ${l * 62} 372 ${l * 100} 390`} stroke="rgba(255,255,255,0.4)" strokeWidth={7} fill="none" strokeLinecap="round" />
    ))}
    {/* tela */}
    <path d={TOP_D} fill={`url(#${idRopa})`} />
    <g clipPath="url(#ella-top)">
      <rect x={-200} y={300} width={400} height={300} fill="url(#ella-jaspeado)" opacity={0.45} />
      {/* copas: sombra en media luna debajo de cada una y brillo arriba */}
      {[-1, 1].map((l) => (
        <g key={l}>
          <path d={`M ${l * 4} 500 Q ${l * 60} 548 ${l * 150} 492 L ${l * 150} 560 L ${l * 4} 560 Z`} fill={sombra} opacity={0.55} />
          <path d={`M ${l * 4} 500 Q ${l * 60} 548 ${l * 150} 492`} stroke={sombra} strokeWidth={5} fill="none" />
          <path d={`M ${l * 36} 474 Q ${l * 76} 460 ${l * 118} 478`} stroke="rgba(255,255,255,0.28)" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* costura central entre copas */}
      <path d="M 0 462 L 0 528" stroke={sombra} strokeWidth={4} opacity={0.7} />
      {/* sombra del lado derecho del cuerpo */}
      <path d="M 120 380 L 170 380 L 170 570 L 112 570 Q 150 470 120 380 Z" fill={sombra} opacity={0.3} />
    </g>
    {/* ribete del escote y de las tiras, con pespunte */}
    <path d={ESCOTE_D} stroke="#4A4F58" strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={ESCOTE_D} transform="translate(0 9)" stroke="rgba(255,255,255,0.45)" strokeWidth={2.5} strokeDasharray="6 7" fill="none" />
    <path d="M -132 404 L -110 316 M 132 404 L 110 316" stroke="#4A4F58" strokeWidth={8} strokeLinecap="round" />
    {/* banda elástica de dos tonos con pespuntes */}
    <rect x={-130} y={528} width={260} height={30} rx={10} fill="#4A4F58" />
    <rect x={-130} y={540} width={260} height={6} fill="#9AA0AA" opacity={0.7} />
    <path d="M -122 533 L 122 533 M -122 553 L 122 553" stroke="rgba(255,255,255,0.4)" strokeWidth={2.5} strokeDasharray="6 7" />
  </g>
  ) : (
  <g>
    {/* hombros, cuello y escote (piel) */}
    <path d="M -134 384 Q -134 320 -80 306 L 80 306 Q 134 320 134 384 L 122 470 L -122 470 Z" fill="url(#pj-piel-ella)" />
    {/* clavículas (más marcadas si está demacrada) */}
    <path d="M -100 342 Q -56 356 -16 346 M 16 346 Q 56 356 100 342" stroke={pielSombra} strokeWidth={4 + 3 * dm} fill="none" strokeLinecap="round" opacity={0.45 + 0.45 * dm} />
    {/* jean (tiro y cintura) */}
    <path d="M -116 640 L 116 640 L 128 702 Q 0 720 -128 702 Z" fill="#34507E" />
    <path d="M -118 652 L 118 652" stroke="#273D63" strokeWidth={10} />
    <rect x={-8} y={648} width={16} height={22} rx={4} fill="#C9A24A" />
    {/* top: busto amplio que sobresale a los costados, cintura más angosta */}
    <path d="M -116 394 Q -158 446 -134 508 Q -112 560 -110 600 Q -114 630 -116 650 L 116 650 Q 114 630 110 600 Q 112 560 134 508 Q 158 446 116 394 Q 58 380 0 404 Q -58 380 -116 394 Z" fill={`url(#${idRopa})`} />
    {/* sombra del lado derecho */}
    <path d="M 60 392 Q 92 386 116 394 Q 158 446 134 508 Q 112 560 110 600 Q 114 630 116 650 L 70 650 Q 96 560 80 470 Z" fill={sombra} opacity={0.35} />
    {/* volumen del busto: brillo arriba y sombra suave debajo */}
    <ellipse cx={-54} cy={440} rx={46} ry={26} fill="rgba(255,255,255,0.16)" />
    <ellipse cx={54} cy={440} rx={46} ry={26} fill="rgba(255,255,255,0.1)" />
    <path d="M -126 500 Q -64 534 -8 506 M 8 506 Q 64 534 126 500" stroke={sombra} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.55} />
    {/* borde del escote y tiras */}
    <path d="M -94 396 Q -50 384 0 404 Q 50 384 94 396" stroke={sombra} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -78 396 L -88 310 M 78 396 L 88 310" stroke={ropa} strokeWidth={14} strokeLinecap="round" />
    {/* dobladillo del top */}
    <path d="M -116 644 Q 0 660 116 644" stroke={sombra} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
  );

// Mano con pulgar (coordenadas centradas en la mano; el antebrazo llega desde -y).
// Se exporta para dibujar manos sueltas por delante de objetos (tazas, tablets) con el mismo estilo.
export const ManoSVG: React.FC<{ lado: 1 | -1; piel: string; sombra: string }> = ({ lado, piel, sombra }) => (
  <g>
    <ellipse cx={-lado * 25} cy={0} rx={10} ry={18} transform={`rotate(${lado * 30} ${-lado * 25} 0)`} fill={piel} stroke={sombra} strokeWidth={3} />
    <rect x={-27} y={-28} width={54} height={62} rx={24} fill={piel} stroke={sombra} strokeWidth={3} />
    <path d="M -9 14 L -9 29 M 9 14 L 9 29" stroke={sombra} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
  </g>
);
export const Mano: React.FC<{ quien?: "hijo" | "mama" | "ella" | "amigo"; lado?: 1 | -1; tam?: number; rot?: number }> = ({ quien = "hijo", lado = 1, tam = 60, rot = 0 }) => (
  <svg width={tam} height={tam * 1.15} viewBox="-40 -34 80 74" style={{ display: "block", overflow: "visible", rotate: `${rot}deg` }}>
    <ManoSVG lado={lado} piel={PIEL[quien]} sombra={PIEL_SOMBRA[quien]} />
  </svg>
);

// Delantal de cocina (pechera con tiras al cuello, bolsillo, lazo a la cintura y guarda roja), en unidades del lienzo.
const DelantalSVG: React.FC<{ color: string }> = ({ color }) => (
  <g>
    <path d="M -50 372 L -28 302 M 50 372 L 28 302" stroke={color} strokeWidth={13} strokeLinecap="round" fill="none" />
    <path d="M -50 372 L -28 302 M 50 372 L 28 302" stroke="rgba(0,0,0,0.12)" strokeWidth={4} strokeLinecap="round" fill="none" />
    <path d="M -82 366 Q 0 354 82 366 L 90 560 Q 136 570 140 600 L 146 900 Q 0 932 -146 900 L -140 600 Q -136 570 -90 560 Z" fill={color} stroke="rgba(0,0,0,0.18)" strokeWidth={4} />
    <path d="M 44 364 L 82 366 L 90 560 Q 136 570 140 600 L 146 900 Q 110 912 74 918 Z" fill="rgba(0,0,0,0.08)" />
    <path d="M -140 594 Q 0 614 140 594" stroke="rgba(0,0,0,0.16)" strokeWidth={10} fill="none" />
    <path d="M 138 596 Q 172 590 178 612 Q 160 618 150 606 M 150 604 Q 176 628 166 650" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={-62} y={650} width={124} height={92} rx={14} fill="rgba(0,0,0,0.07)" stroke="rgba(0,0,0,0.16)" strokeWidth={4} />
    <path d="M -144 872 Q 0 904 144 872" stroke="#FF5E5B" strokeWidth={10} fill="none" />
    <path d="M -142 852 Q 0 884 142 852" stroke="#FF5E5B" strokeWidth={5} fill="none" opacity={0.7} />
  </g>
);

const Ojo: React.FC<{
  x: number;
  apertura: number;
  mirada: [number, number];
  rojo: number;
  piel: string;
  pielSombra: string;
}> = ({ x, apertura, mirada, rojo, piel, pielSombra }) => {
  const rx = 30;
  const ry = 24;
  const ab = Math.max(0, Math.min(1, apertura));
  // Párpado superior baja según la apertura; el inferior sube un poco al entrecerrar.
  const sup = -ry - 2 + (1 - ab) * (2 * ry + 2);
  const inf = ry + 2 - Math.max(0, 0.7 - ab) * 18;
  const blanco = `rgb(${255}, ${Math.round(250 - 70 * rojo)}, ${Math.round(246 - 80 * rojo)})`;
  const id = `ojo${x > 0 ? "d" : "i"}`;
  return (
    <g transform={`translate(${x} 150)`}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <ellipse cx={0} cy={0} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={blanco} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* venitas: aparecen con el enrojecimiento */}
        <g stroke="#D8343A" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={rojo * 0.95}>
          <path d="M -30 -4 Q -22 -2 -16 4 T -10 10" />
          <path d="M -30 8 Q -24 6 -18 12" />
          <path d="M 30 -6 Q 22 -2 17 4 T 11 9" />
          <path d="M 30 7 Q 24 6 19 13" />
          <path d="M -28 -12 Q -20 -10 -15 -14" />
          <path d="M 28 -12 Q 21 -11 15 -15" />
        </g>
        <circle cx={mirada[0]} cy={mirada[1]} r={15.5} fill="#3A2114" />
        <circle cx={mirada[0]} cy={mirada[1]} r={13} fill="#5A3620" />
        <circle cx={mirada[0]} cy={mirada[1] + 3} r={9} fill="#7A4A2A" opacity={0.55} />
        <circle cx={mirada[0]} cy={mirada[1]} r={7.5} fill="#120A06" />
        <circle cx={mirada[0] + 5} cy={mirada[1] - 6} r={4.2} fill="#FFFFFF" opacity={0.95} />
        <circle cx={mirada[0] - 5} cy={mirada[1] + 5} r={2} fill="#FFFFFF" opacity={0.55} />
        {/* sombra del párpado sobre el ojo */}
        <ellipse cx={0} cy={-ry - 4} rx={rx + 4} ry={12} fill="#2A1A14" opacity={0.16} />
        {/* párpados */}
        <rect x={-rx - 4} y={-ry - 40} width={2 * rx + 8} height={40 + (sup + ry)} fill={piel} />
        <rect x={-rx - 4} y={inf} width={2 * rx + 8} height={40} fill={piel} />
        <rect x={-rx - 4} y={sup - 4 + (ab < 0.98 ? 0 : -50)} width={2 * rx + 8} height={5} fill={pielSombra} opacity={0.5} />
      </g>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke="#2A1A14" strokeWidth={3} opacity={0.45} />
      {/* línea de pestañas: acompaña al párpado superior */}
      {ab > 0.12 ? (
        <path d={`M ${-rx} ${Math.min(0, sup + 8)} Q 0 ${sup - 7} ${rx} ${Math.min(0, sup + 8)}`} stroke="#2A1A14" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
      ) : (
        <path d={`M ${-rx} 2 Q 0 12 ${rx} 2`} stroke="#2A1A14" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
      )}
      {/* bordes del párpado irritado */}
      <ellipse cx={0} cy={0} rx={rx + 2} ry={ry + 2} fill="none" stroke="#E2585A" strokeWidth={3} opacity={rojo * 0.35} />
    </g>
  );
};

const BrazoSVG: React.FC<{ lado: 1 | -1; b: Brazo; color: string; sombra: string; piel: string; pielSombra: string; puno?: boolean; objeto?: React.ReactNode; contorno?: string; marcas?: number; flaco?: number }> = ({ lado, b, color, sombra, piel, pielSombra, puno = true, objeto, contorno, marcas = 0, flaco = 0 }) => (
  <g transform={`translate(${138 * lado} 350) rotate(${b.hombro * lado})`}>
    <rect x={-34} y={-20} width={68} height={30 + 175 * (b.sup ?? 1)} rx={34} fill={color} stroke={contorno} strokeWidth={contorno ? 5 : 0} transform={flaco ? `scale(${1 - 0.32 * flaco} 1)` : undefined} />
    <rect x={lado === 1 ? 4 : -32} y={-6} width={26} height={Math.max(26, 5 + 175 * (b.sup ?? 1))} rx={13} fill={sombra} opacity={0.45} transform={flaco ? `scale(${1 - 0.32 * flaco} 1)` : undefined} />
    <g transform={`translate(0 ${175 * (b.sup ?? 1)}) rotate(${b.codo * lado})`}>
      <rect x={-31} y={-16} width={62} height={16 + 160 * (b.ante ?? 1)} rx={31} fill={color} stroke={contorno} strokeWidth={contorno ? 5 : 0} transform={flaco ? `scale(${1 - 0.32 * flaco} 1)` : undefined} />
      {(b.ante ?? 1) > 0.5 ? <rect x={lado === 1 ? 5 : -29} y={-4} width={24} height={150 * (b.ante ?? 1) - 20} rx={12} fill={sombra} opacity={0.35} transform={flaco ? `scale(${1 - 0.32 * flaco} 1)` : undefined} /> : null}
      {puno ? <rect x={-33} y={168 * (b.ante ?? 1) - 40} width={66} height={22} rx={11} fill={sombra} /> : null}
      {marcas > 0 ? (
        <g opacity={marcas} stroke="#B5524E" strokeWidth={4} strokeLinecap="round">
          <path d={`M ${-12 * lado} ${50 * (b.ante ?? 1)} l ${14 * lado} 8`} />
          <path d={`M ${4 * lado} ${96 * (b.ante ?? 1)} l ${12 * lado} 6`} />
          <circle cx={-6 * lado} cy={126 * (b.ante ?? 1)} r={3} fill="#B5524E" />
        </g>
      ) : null}
      {/* objeto en la mano: se mantiene derecho aunque el brazo gire */}
      {objeto ? <g transform={`translate(0 ${168 * (b.ante ?? 1)}) rotate(${-(b.hombro + b.codo) * lado})`}>{objeto}</g> : null}
      <g transform={`translate(0 ${168 * (b.ante ?? 1)})`}>
        <ManoSVG lado={lado} piel={piel} sombra={pielSombra} />
      </g>
    </g>
  </g>
);

export const Persona: React.FC<PropsPersona> = (p) => {
  const frame = useCurrentFrame();
  const q = p.quien;
  const piel = PIEL[q];
  const pielSombra = PIEL_SOMBRA[q];
  const dm = p.demacrado ?? 0;
  const ropa = p.desnudo ? piel : p.ropa?.base ?? ROPA[q];
  const ropaSombra = p.desnudo ? pielSombra : p.ropa?.sombra ?? ROPA_SOMBRA[q];
  const ropaLuz = p.ropa?.luz ?? ROPA_LUZ[q];
  const brazosPiel = Boolean(p.desnudo) || q === "ella"; // top de tiras: brazos descubiertos
  const brazoColor = brazosPiel ? piel : ropa;
  const brazoSombra = brazosPiel ? pielSombra : ropaSombra;
  const idRopa = `pj-ropa-${q}${p.desnudo ? "-d" : p.ropa ? "-" + p.ropa.base.slice(1) : ""}`;
  const pelo = p.pelo ?? PELO[q];
  const peloLuz = p.pelo ? "rgba(255,236,210,0.32)" : PELO_LUZ[q];
  const cam = p.caminando ?? 0;
  const fase = (p.paso ?? 0) * Math.PI * 2;
  const rebote = -Math.abs(Math.sin(fase)) * 16 * cam;
  const vida = p.vida ?? 1;
  const semilla = q === "mama" ? 7 : q === "ella" ? 5 : q === "amigo" ? 9 : 2;
  const aire = p.respiracion === false ? 0 : respirar(frame, 96, semilla * 11); // 0..1
  const respira = (aire - 0.5) * 6;
  const temblor = (p.temblor ?? 0) * Math.sin(frame * 2.7) * 3;
  // Parpadeo automático cada ~3,3 s (desfasado entre personajes).
  const parpadeo = p.parpadeoAuto === false ? 1 : parpadeoNatural(frame, semilla);
  const apertura = Math.min(p.parpado ?? 1, parpadeo);
  const giro = (p.giro ?? 0) * 22;
  const micro = p.parpadeoAuto === false ? [0, 0] : sacada(frame, semilla);
  const mir: [number, number] = [(p.mirada ?? [0, 0])[0] + micro[0] * vida, (p.mirada ?? [0, 0])[1] + micro[1] * vida];
  // cabeza: micro-inclinación espontánea + contrapeso al caminar
  const cabezaViva = ruido(frame, semilla, 0.8) * 1.3 * vida + Math.sin(fase) * -1.6 * cam;
  const caderaX = Math.sin(fase) * 7 * cam;
  const troncoRot = Math.sin(fase) * 1.4 * cam;
  const cejaI = p.cejaIzq ?? { y: 0, rot: 0 };
  const cejaD = p.cejaDer ?? { y: 0, rot: 0 };
  const boca = p.boca ?? { apertura: 0, curva: 8 };
  const anchoBoca = boca.ancho ?? 40;
  const balanceo = Math.sin(fase) * 26 * cam;
  const bIzq = p.brazoIzq ?? { hombro: 10 - balanceo, codo: -14 };
  const bDer = p.brazoDer ?? { hombro: 10 + balanceo, codo: -14 };
  const cruz = p.brazosCruzados ?? 0;
  const alto = 1100;

  const pierna = (lado: 1 | -1) => {
    const f = Math.sin(fase + (lado === 1 ? 0 : Math.PI));
    const levanta = Math.max(0, f) * cam; // pierna en el aire: se acorta (viene hacia cámara)
    const largo = 380 - levanta * 70;
    const jogging = q === "ella" && p.prenda === "deportivo";
    const pantalon = p.desnudo ? piel : jogging ? "#3A3F4A" : q === "ella" ? "#34507E" : "#2C3E66";
    const pantalonSombra = p.desnudo ? pielSombra : jogging ? "#2A2E36" : q === "ella" ? "#273D63" : "#22314F";
    return (
      <g transform={`translate(${52 * lado + f * 6 * cam} 640)`}>
        <rect x={-40} y={0} width={80} height={largo} rx={34} fill={pantalon} />
        <rect x={lado === 1 ? 6 : -36} y={10} width={30} height={largo - 40} rx={15} fill={pantalonSombra} opacity={0.6} />
        {p.desnudo ? (
          <ellipse cx={8 * lado} cy={largo + 12} rx={56} ry={26} fill={piel} />
        ) : (
          <>
            {/* botamanga */}
            <rect x={-42} y={largo - 44} width={84} height={20} rx={10} fill={pantalonSombra} />
            {/* zapatilla: capellada, puntera y suela */}
            <path d={`M ${-50 + 8 * lado} ${largo + 16} Q ${-50 + 8 * lado} ${largo - 20} ${8 * lado} ${largo - 22} Q ${50 + 8 * lado} ${largo - 20} ${50 + 8 * lado} ${largo + 16} Z`} fill={q !== "mama" ? "#F4F7FB" : "#5A3A2E"} />
            <path d={`M ${-22 + 8 * lado} ${largo - 6} L ${22 + 8 * lado} ${largo - 6} M ${-18 + 8 * lado} ${largo + 3} L ${18 + 8 * lado} ${largo + 3}`} stroke={q !== "mama" ? "#AFC0D8" : "#3E2820"} strokeWidth={4} strokeLinecap="round" />
            <rect x={-56 + 8 * lado} y={largo + 10} width={112} height={18} rx={9} fill={q !== "mama" ? "#C9D3E2" : "#2E1E18"} />
          </>
        )}
      </g>
    );
  };

  return (
    <svg
      viewBox={`-300 -40 600 ${alto}`}
      width={p.ancho}
      height={(p.ancho * alto) / 600}
      style={{ overflow: "visible", position: "absolute", left: -p.ancho / 2, top: 0, filter: p.palidez ? `saturate(${(1 - 0.4 * p.palidez).toFixed(2)}) brightness(${(1 + 0.05 * p.palidez).toFixed(2)})` : undefined }}
    >
      <defs>
        <radialGradient id={`pj-piel-${q}`} cx="38%" cy="32%" r="78%">
          <stop offset="0%" stopColor={PIEL_LUZ[q]} />
          <stop offset="55%" stopColor={piel} />
          <stop offset="100%" stopColor={pielSombra} />
        </radialGradient>
        <linearGradient id={idRopa} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0%" stopColor={p.desnudo ? PIEL_LUZ[q] : ropaLuz} />
          <stop offset="45%" stopColor={ropa} />
          <stop offset="100%" stopColor={ropaSombra} />
        </linearGradient>
        <linearGradient id={`pj-cuello-${q}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A5A40" />
          <stop offset="70%" stopColor={pielSombra} />
        </linearGradient>
        <filter id="pj-sombra-piso" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <g transform={`translate(${temblor} ${rebote})`}>
        {/* sombra en el piso (blanda) */}
        {p.sinPiernas ? null : <ellipse cx={0} cy={1052 - rebote} rx={190 - Math.abs(rebote) * 2} ry={24} fill="rgba(0,0,0,0.5)" filter="url(#pj-sombra-piso)" />}
        {p.sinPiernas ? null : (
          <>
            {pierna(-1)}
            {pierna(1)}
          </>
        )}
        {/* torso */}
        <g transform={`translate(${caderaX} ${respira * 0.5}) rotate(${troncoRot} 0 690) translate(0 690) scale(${1 + 0.012 * aire} 1) translate(0 -690)`}>
          {cruz < 0.5 ? (
            <>
              {p.brazoIzqAdelante ? null : <BrazoSVG lado={-1} b={bIzq} color={brazoColor} sombra={brazoSombra} piel={piel} pielSombra={pielSombra} puno={!brazosPiel} objeto={p.objetoIzq} contorno={brazosPiel ? "#A8694C" : ropaSombra} marcas={p.marcas} flaco={brazosPiel ? dm : 0} />}
              {p.brazoDerAdelante ? null : <BrazoSVG lado={1} b={bDer} color={brazoColor} sombra={brazoSombra} piel={piel} pielSombra={pielSombra} puno={!brazosPiel} objeto={p.objetoDer} contorno={brazosPiel ? "#A8694C" : ropaSombra} marcas={p.marcas} flaco={brazosPiel ? dm : 0} />}
            </>
          ) : null}
          {q === "ella" && !p.desnudo ? <TorsoElla ropa={ropa} sombra={ropaSombra} idRopa={idRopa} pielSombra={pielSombra} dm={dm} deportivo={p.prenda === "deportivo"} /> : null}
          {q === "ella" && !p.desnudo ? null : (
          <>
          <path d="M -150 380 Q -150 318 -86 306 L 86 306 Q 150 318 150 380 L 128 690 Q 0 712 -128 690 Z" fill={`url(#${idRopa})`} />
          <path d="M 60 316 L 86 306 Q 150 318 150 380 L 128 690 Q 100 696 70 699 Z" fill={ropaSombra} opacity={0.4} />
          {p.desnudo ? null : (
            <>
              {/* cuello de la prenda y dobladillo */}
              <path d="M -58 306 Q 0 356 58 306 L 44 300 Q 0 336 -44 300 Z" fill={ropaSombra} />
              <path d="M -129 672 Q 0 694 129 672 L 128 690 Q 0 712 -128 690 Z" fill={ropaSombra} opacity={0.85} />
              {dm > 0 ? (
                <g opacity={dm}>
                  {/* buzo que le queda grande: dobladillo caído y pliegues que cuelgan */}
                  <path d="M -132 684 Q -140 740 -110 752 Q 0 772 110 752 Q 140 740 132 684 Q 0 708 -132 684 Z" fill={ropa} />
                  <path d="M -112 748 Q 0 770 112 748" stroke={ropaSombra} strokeWidth={10} fill="none" strokeLinecap="round" />
                  <path d="M -96 420 Q -70 520 -92 650 M 96 420 Q 70 520 92 650 M -40 470 Q -26 560 -44 680 M 44 470 Q 26 560 44 680" stroke={ropaSombra} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} />
                </g>
              ) : null}
            </>
          )}
          {q === "hijo" && !p.desnudo && p.delantal ? null : q === "hijo" && !p.desnudo ? (
            <>
              {/* cierre de la campera y tira de la mochila */}
              <rect x={-4} y={330} width={8} height={360} fill={ropaSombra} />
              <path d="M -112 318 L -80 690" stroke="#1E2A44" strokeWidth={22} strokeLinecap="round" />
              <path d="M 112 318 L 80 690" stroke="#1E2A44" strokeWidth={22} strokeLinecap="round" />
            </>
          ) : p.desnudo ? (
            <>
              {/* torso descubierto: pectorales, tetillas, ombligo y una leve línea de abdomen */}
              <path d="M -112 430 Q -60 462 -8 432" stroke={ropaSombra} strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d="M 8 432 Q 60 462 112 430" stroke={ropaSombra} strokeWidth={7} fill="none" strokeLinecap="round" />
              <circle cx={-62} cy={428} r={8} fill="#B5735A" />
              <circle cx={62} cy={428} r={8} fill="#B5735A" />
              <path d="M 0 470 L 0 560" stroke={ropaSombra} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
              <ellipse cx={0} cy={600} rx={7} ry={10} fill={ropaSombra} />
            </>
          ) : (
            <>
              {/* cárdigan: solapas y botones */}
              <path d="M -40 306 L 0 420 L 40 306" fill="#FFE3D6" />
              {[460, 530, 600].map((y) => (
                <circle key={y} cx={0} cy={y} r={9} fill="#FFE3D6" />
              ))}
            </>
          )}
          </>
          )}
          {p.delantal && !p.desnudo ? <DelantalSVG color={p.delantal} /> : null}
          {p.brazoIzqAdelante && cruz < 0.5 ? <BrazoSVG lado={-1} b={bIzq} color={brazoColor} sombra={brazoSombra} piel={piel} pielSombra={pielSombra} puno={!brazosPiel} objeto={p.objetoIzq} contorno={brazosPiel ? "#A8694C" : ropaSombra} marcas={p.marcas} flaco={brazosPiel ? dm : 0} /> : null}
          {p.brazoDerAdelante && cruz < 0.5 ? <BrazoSVG lado={1} b={bDer} color={brazoColor} sombra={brazoSombra} piel={piel} pielSombra={pielSombra} puno={!brazosPiel} objeto={p.objetoDer} contorno={brazosPiel ? "#A8694C" : ropaSombra} marcas={p.marcas} flaco={brazosPiel ? dm : 0} /> : null}
          {cruz >= 0.5 ? (
            <g opacity={Math.min(1, (cruz - 0.5) * 4)}>
              {/* brazos cruzados sobre el pecho */}
              <rect x={-170} y={330} width={70} height={190} rx={35} fill={ropa} />
              <rect x={100} y={330} width={70} height={190} rx={35} fill={ropa} />
              <rect x={-150} y={440} width={300} height={78} rx={39} fill={ropaSombra} />
              <rect x={-140} y={420} width={280} height={72} rx={36} fill={ropa} />
              <circle cx={-128} cy={470} r={28} fill={piel} />
              <circle cx={128} cy={452} r={28} fill={piel} />
            </g>
          ) : null}
        </g>
        {/* cabeza */}
        <g transform={`translate(${caderaX * 0.6} ${respira + 46 * (p.cabezaBaja ?? 0)}) rotate(${(p.cabeza ?? 0) + cabezaViva} 0 290) translate(0 290) scale(1 ${1 - 0.07 * (p.cabezaBaja ?? 0)}) translate(0 -290)`}>
          {q === "ella" && p.peinado === "rodete" ? (
            <>
              {/* rodete despeinado arriba de la cabeza y mechones sueltos */}
              <circle cx={18} cy={-14} r={54} fill={pelo} />
              <path d="M -16 -40 Q 18 -74 56 -36 M 0 -6 Q 30 -30 62 0" stroke={PELO_LUZ[q]} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
              <path d="M 60 -48 q 26 -14 30 -40 M -20 -50 q -20 -22 -14 -46" stroke={pelo} strokeWidth={7} fill="none" strokeLinecap="round" />
            </>
          ) : q === "ella" ? (
            <>
              {/* pelo largo, ondulado, cae por detrás de los hombros */}
              <path d="M -124 120 Q -134 -4 0 -6 Q 134 -4 128 120 Q 146 250 158 350 Q 140 380 118 366 Q 124 320 100 280 Q 86 260 70 254 L -70 254 Q -86 260 -100 280 Q -124 320 -118 366 Q -140 380 -158 350 Q -146 250 -124 120 Z" fill={pelo} />
              <path d="M 120 200 Q 138 280 132 350 M -120 200 Q -138 280 -132 350" stroke={PELO_LUZ[q]} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
            </>
          ) : null}
          <rect x={-34 + 12 * dm} y={240} width={68 - 24 * dm} height={80} rx={20 - 6 * dm} fill={`url(#pj-cuello-${q})`} />
          {q === "mama" ? (
            <>
              {/* rodete */}
              <circle cx={0} cy={18} r={62} fill={pelo} />
              <path d="M -20 -30 Q 0 -44 24 -30" stroke="#9AA3B5" strokeWidth={10} fill="none" strokeLinecap="round" />
            </>
          ) : null}
          <ellipse cx={-118 + giro * 0.2} cy={160} rx={22} ry={30} fill={pielSombra} />
          <ellipse cx={118 + giro * 0.2} cy={160} rx={22} ry={30} fill={pielSombra} />
          <path d={`M ${-124 + giro * 0.2} 150 Q ${-112 + giro * 0.2} 160 ${-120 + giro * 0.2} 174`} stroke="#8A5A40" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d={`M ${124 + giro * 0.2} 150 Q ${112 + giro * 0.2} 160 ${120 + giro * 0.2} 174`} stroke="#8A5A40" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
          {q === "ella" ? (
            <>
              <circle cx={-122 + giro * 0.2} cy={204} r={12} fill="none" stroke="#FFC53D" strokeWidth={4} />
              <circle cx={122 + giro * 0.2} cy={204} r={12} fill="none" stroke="#FFC53D" strokeWidth={4} />
            </>
          ) : null}
          {q === "mama" ? (
            <>
              <circle cx={-120 + giro * 0.2} cy={196} r={8} fill="#FFC53D" />
              <circle cx={120 + giro * 0.2} cy={196} r={8} fill="#FFC53D" />
            </>
          ) : null}
          <ellipse cx={0} cy={150} rx={112 - 10 * dm} ry={128} fill={`url(#pj-piel-${q})`} />
          {dm > 0 ? (
            <g opacity={dm}>
              {/* mejillas hundidas, pómulos marcados y mentón más afilado */}
              <path d="M -96 176 Q -74 214 -82 250 Q -96 226 -100 190 Z" fill={pielSombra} opacity={0.75} />
              <path d="M 96 176 Q 74 214 82 250 Q 96 226 100 190 Z" fill={pielSombra} opacity={0.75} />
              <path d="M -88 182 Q -70 170 -52 178 M 88 182 Q 70 170 52 178" stroke={pielSombra} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
            </g>
          ) : null}
          {q === "hijo" ? (
            <>
              {/* barba de unos días: lo hace leer como adulto */}
              {p.barba === false ? null : <path d="M -96 190 Q -90 270 0 280 Q 90 270 96 190 Q 70 236 0 240 Q -70 236 -96 190 Z" fill="#6B4A3A" opacity={0.35} />}
              {/* pelo corto despeinado */}
              <path d="M -114 130 Q -122 40 -40 22 Q 10 0 60 18 Q 128 36 116 128 Q 98 80 70 76 Q 40 58 10 70 Q -30 54 -56 78 Q -92 86 -114 130 Z" fill={pelo} />
              <path d="M -20 30 Q 0 6 26 26" stroke={peloLuz} strokeWidth={8} fill="none" strokeLinecap="round" />
              <path d="M -84 76 Q -60 40 -24 34" stroke={peloLuz} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
              <path d="M 50 34 Q 84 44 98 78" stroke={peloLuz} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.45} />
              {p.gorra ? (
                <g>
                  {/* gorra hacia atrás: la visera asoma detrás de la coronilla y adelante se ve el hueco del ajuste */}
                  <path d="M -96 6 Q -40 -34 40 -30 Q 120 -24 150 -2 Q 120 16 60 10 Q -20 6 -96 22 Z" fill={p.gorra} />
                  <path d="M -96 6 Q -40 -34 40 -30 Q 120 -24 150 -2" stroke="rgba(0,0,0,0.25)" strokeWidth={5} fill="none" />
                  <path d="M -118 98 Q -126 2 0 -6 Q 126 2 118 98 Q 0 74 -118 98 Z" fill={p.gorra} />
                  <path d="M -118 98 Q -126 2 0 -6 Q 126 2 118 98" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth={6} />
                  <path d="M -70 84 Q -84 30 -30 4 M 70 84 Q 84 30 30 4" stroke="rgba(0,0,0,0.18)" strokeWidth={4} fill="none" />
                  <path d="M -64 40 Q -40 10 -6 6" stroke="rgba(255,255,255,0.28)" strokeWidth={9} fill="none" strokeLinecap="round" />
                  <path d="M -38 86 Q 0 46 38 86 Z" fill={pelo} />
                  <path d="M -38 86 Q 0 46 38 86" stroke="rgba(0,0,0,0.3)" strokeWidth={5} fill="none" />
                  <circle cx={0} cy={-4} r={9} fill={p.gorra} stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
                </g>
              ) : null}
            </>
          ) : q === "ella" ? (
            <>
              <path d="M -118 160 Q -128 26 -10 16 Q 110 8 122 140 Q 104 84 66 72 Q 24 96 -30 64 Q -70 96 -100 112 Q -112 130 -118 160 Z" fill={pelo} />
              {p.peinado === "rodete" ? (
                <path d="M -110 110 Q -136 190 -118 260 M -96 120 Q -112 180 -104 230 M 112 108 Q 132 176 120 236 M 40 40 Q 70 110 52 170" stroke={pelo} strokeWidth={6} fill="none" strokeLinecap="round" />
              ) : (
                <path d="M -114 130 Q -132 210 -112 286 Q -96 236 -98 164 Z M 116 124 Q 134 210 114 286 Q 98 236 100 160 Z" fill={pelo} />
              )}
              <path d="M -60 40 Q -10 20 40 30" stroke={PELO_LUZ[q]} strokeWidth={8} fill="none" strokeLinecap="round" />
              <path d="M -90 92 Q -60 60 -30 64" stroke={PELO_LUZ[q]} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
            </>
          ) : q === "amigo" ? (
            <>
              {/* barba completa y bigote (la boca se dibuja encima) */}
              <path d="M -108 168 Q -104 272 0 292 Q 104 272 108 168 Q 96 212 64 226 Q 32 212 0 214 Q -32 212 -64 226 Q -96 212 -108 168 Z" fill={pelo} opacity={0.92} />
              <path d="M -40 222 Q -20 208 0 214 Q 20 208 40 222 Q 20 218 0 222 Q -20 218 -40 222 Z" fill={pelo} />
              <path d="M -70 262 Q 0 286 70 262" stroke={PELO_LUZ[q]} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
              {/* rulos: corona de círculos sobre la frente */}
              <path d="M -116 140 Q -128 30 0 14 Q 128 30 116 140 Q 104 96 70 84 Q 0 66 -70 84 Q -104 96 -116 140 Z" fill={pelo} />
              {[[-104, 104, 26], [-92, 62, 30], [-60, 32, 32], [-20, 16, 32], [22, 14, 32], [62, 30, 32], [94, 60, 30], [108, 102, 26], [-40, 60, 26], [0, 50, 26], [40, 58, 26]].map(([cx, cy, r], i) => (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={r} fill={pelo} />
                  <path d={`M ${cx - r * 0.5} ${cy - r * 0.2} Q ${cx} ${cy - r * 0.75} ${cx + r * 0.5} ${cy - r * 0.2}`} stroke={PELO_LUZ[q]} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
                </g>
              ))}
            </>
          ) : (
            <>
              <path d="M -114 150 Q -124 40 -20 30 Q 110 22 116 150 Q 100 92 60 74 Q 10 96 -50 80 Q -96 96 -114 150 Z" fill={pelo} />
              <path d="M 40 40 Q 80 50 96 96" stroke="#9AA3B5" strokeWidth={9} fill="none" strokeLinecap="round" />
              {/* arrugas suaves de expresión */}
              <path d="M -84 196 Q -78 206 -70 210" stroke={pielSombra} strokeWidth={4} fill="none" strokeLinecap="round" />
              <path d="M 84 196 Q 78 206 70 210" stroke={pielSombra} strokeWidth={4} fill="none" strokeLinecap="round" />
            </>
          )}
          <g transform={`translate(${giro} 0)`}>
            {/* mejillas */}
            <ellipse cx={-66} cy={200} rx={20} ry={11} fill="#E9846C" opacity={0.35 * (1 - dm)} />
            <ellipse cx={66} cy={200} rx={20} ry={11} fill="#E9846C" opacity={0.35 * (1 - dm)} />
            {(p.ojeras ?? 0) > 0 ? (
              <>
                <path d="M -76 160 Q -42 186 -8 160 Q -42 174 -76 160 Z" fill="#6A4C8C" opacity={0.55 * (p.ojeras ?? 0)} />
                <path d="M 8 160 Q 42 186 76 160 Q 42 174 8 160 Z" fill="#6A4C8C" opacity={0.55 * (p.ojeras ?? 0)} />
              </>
            ) : null}
            <Ojo x={-42} apertura={apertura} mirada={mir} rojo={p.ojosRojos ?? 0} piel={piel} pielSombra={pielSombra} />
            <Ojo x={42} apertura={apertura} mirada={mir} rojo={p.ojosRojos ?? 0} piel={piel} pielSombra={pielSombra} />
            {q === "ella" && apertura > 0.3 ? <path d="M -72 136 l -12 -10 M -66 130 l -8 -12 M 72 136 l 12 -10 M 66 130 l 8 -12" stroke="#2A1A14" strokeWidth={5} strokeLinecap="round" /> : null}
            {/* cejas */}
            <g transform={`translate(-44 ${108 + cejaI.y}) rotate(${cejaI.rot})`}>
              <path d="M -31 2 Q -8 -12 27 -8 Q 33 -7 32 0 Q 31 7 25 6 Q -6 1 -27 8 Q -34 8 -31 2 Z" fill={pelo} />
            </g>
            <g transform={`translate(44 ${108 + cejaD.y}) rotate(${cejaD.rot}) scale(-1 1)`}>
              <path d="M -31 2 Q -8 -12 27 -8 Q 33 -7 32 0 Q 31 7 25 6 Q -6 1 -27 8 Q -34 8 -31 2 Z" fill={pelo} />
            </g>
            {/* nariz */}
            <path d="M 0 160 Q -8 192 -2 198 Q 6 202 12 196" stroke={pielSombra} strokeWidth={5} fill="none" strokeLinecap="round" />
            {/* boca */}
            <g transform="translate(0 232)">
              {boca.apertura > 0.05 ? (
                <>
                  <ellipse cx={0} cy={4} rx={anchoBoca * 0.5} ry={6 + boca.apertura * 20} fill="#4A161A" />
                  {boca.apertura > 0.3 ? (
                    <>
                      <rect x={-anchoBoca * 0.3} y={4 - (6 + boca.apertura * 20) + 3} width={anchoBoca * 0.6} height={Math.min(9, 3 + boca.apertura * 8)} rx={4} fill="#F4F7FB" />
                      <ellipse cx={0} cy={4 + (6 + boca.apertura * 20) * 0.55} rx={anchoBoca * 0.26} ry={(6 + boca.apertura * 20) * 0.34} fill="#E0646C" />
                    </>
                  ) : null}
                </>
              ) : null}
              <path
                d={`M ${-anchoBoca / 2} 0 Q 0 ${boca.curva} ${anchoBoca / 2} 0`}
                stroke={q === "ella" ? "#A83A50" : "#5A1F22"}
                strokeWidth={q === "ella" ? 8 : 6}
                fill="none"
                strokeLinecap="round"
              />
            </g>
          </g>
          {/* gota de sudor */}
          {(p.sudor ?? 0) > 0 ? (
            <path
              d="M 120 60 Q 108 86 112 98 Q 120 110 130 98 Q 134 86 120 60 Z"
              fill="#7FD6F2"
              opacity={p.sudor}
              transform={`translate(0 ${(1 - (p.sudor ?? 0)) * -20 + (frame % 40) * 0.4})`}
            />
          ) : null}
        </g>
        {/* brazos por delante de la cara (ponerse gotas, rascarse un ojo, taparse la boca): se dibujan después de la cabeza */}
        {p.brazoIzqSobreCara ? <BrazoSVG lado={-1} b={bIzq} color={brazoColor} sombra={brazoSombra} piel={piel} pielSombra={pielSombra} puno={!brazosPiel} objeto={p.objetoIzq} contorno={brazosPiel ? "#A8694C" : ropaSombra} marcas={p.marcas} flaco={brazosPiel ? dm : 0} /> : null}
        {p.brazoDerSobreCara ? <BrazoSVG lado={1} b={bDer} color={brazoColor} sombra={brazoSombra} piel={piel} pielSombra={pielSombra} puno={!brazosPiel} objeto={p.objetoDer} contorno={brazosPiel ? "#A8694C" : ropaSombra} marcas={p.marcas} flaco={brazosPiel ? dm : 0} /> : null}
      </g>
    </svg>
  );
};
