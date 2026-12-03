// Arte del Short "¿Por qué el café te manda a cagar tan rápido?".
// Taza, puerta del baño, intestino caricaturizado, torso con estómago y colon, interior del colon
// e íconos de redes. Esquemas didácticos simplificados (no a escala).
import React from "react";
import { useCurrentFrame } from "remotion";
import { FUENTE_TEXTO, FUENTE_TITULO } from "../../marca/fuentes";

export const K = {
  lima: "#B6F23E",
  turquesa: "#2FBF9B",
  celeste: "#4DD4EC",
  violeta: "#9B8AFB",
  ambar: "#FFC53D",
  coral: "#FF5E5B",
  tinta: "#F4F7FB",
  fondo: "#0A1220",
  cafe: "#6B3A22",
  cafeClaro: "#C08A5A",
  heces: "#7A4A2A",
  colon: "#E9A0AE",
  colonOscuro: "#C2617A",
};

type P2 = [number, number];

// Punto y tangente sobre una polilínea (t de 0 a 1).
export const puntoEn = (pts: P2[], t: number): P2 => {
  const largos = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = largos.reduce((a, b) => a + b, 0);
  let d = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < largos.length; i++) {
    if (d <= largos[i]) {
      const k = largos[i] ? d / largos[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= largos[i];
  }
  return pts[pts.length - 1];
};

// ---------- taza ----------
// Grupo SVG centrado en el asa (para sostenerla en la mano). `nivel` 0..1 de café; `vapor` 0..1.
export const TazaG: React.FC<{ nivel?: number; vapor?: number; rotulo?: string; color?: string }> = ({ nivel = 0.8, vapor = 1, rotulo, color = "#F4F7FB" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {vapor > 0
        ? [-22, 0, 22].map((dx, i) => (
            <path key={i} d={`M ${dx - 40} -70 q 12 -20 0 -40 q -12 -20 0 -40`} stroke="#E6EDF7" strokeWidth={7} fill="none" strokeLinecap="round" opacity={vapor * (0.35 + 0.35 * Math.sin(f / 9 + i * 2))} transform={`translate(0 ${-((f * 0.8 + i * 14) % 24)})`} />
          ))
        : null}
      <path d="M -6 -38 q 34 0 34 30 q 0 30 -34 30" stroke={color} strokeWidth={12} fill="none" />
      <path d="M -96 -60 L -6 -60 L -14 40 Q -16 56 -34 56 L -68 56 Q -86 56 -88 40 Z" fill={color} />
      <path d={`M ${-94 + (1 - nivel) * 4} ${-54 + (1 - nivel) * 80} L ${-8 - (1 - nivel) * 4} ${-54 + (1 - nivel) * 80}`} stroke={K.cafe} strokeWidth={10} strokeLinecap="round" opacity={nivel > 0.02 ? 1 : 0} />
      {rotulo ? (
        <text x={-51} y={12} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={18} fill={K.cafe}>
          {rotulo}
        </text>
      ) : null}
    </g>
  );
};

// ---------- puerta del baño ----------
export const PuertaBano: React.FC<{ x: number; y: number; alto: number; brillo?: number }> = ({ x, y, alto, brillo = 0 }) => {
  const f = useCurrentFrame();
  const w = alto * 0.42;
  return (
    <svg width={w + 40} height={alto + 20} style={{ position: "absolute", left: x - 20, top: y - 10, overflow: "visible" }}>
      <rect x={10} y={0} width={w + 20} height={alto + 10} fill="#4A6286" />
      <rect x={20} y={10} width={w} height={alto} fill="#8C5C40" />
      <rect x={40} y={40} width={w - 40} height={alto * 0.38} rx={10} fill="#7A4E34" />
      <rect x={40} y={alto * 0.52} width={w - 40} height={alto * 0.38} rx={10} fill="#7A4E34" />
      <circle cx={w} cy={alto * 0.5} r={12} fill="#FFC53D" />
      {/* cartel del baño (inodoro esquemático) */}
      <g transform={`translate(${20 + w / 2} ${alto * 0.22})`}>
        <circle r={52} fill="#F4F7FB" stroke={K.celeste} strokeWidth={6} />
        {brillo > 0 ? <circle r={52 + 18 * Math.abs(Math.sin(f / 5))} fill="none" stroke={K.ambar} strokeWidth={6} opacity={brillo} /> : null}
        <rect x={-22} y={-30} width={20} height={34} rx={4} fill="#4A6286" />
        <path d="M -24 6 L 26 6 Q 26 26 4 30 L 0 40 L -14 40 L -14 30 Q -24 24 -24 6 Z" fill="#4A6286" />
      </g>
    </svg>
  );
};

// ---------- intestino caricaturizado que grita ----------
export const IntestinoGriton: React.FC<{ tam: number; grito: number }> = ({ tam, grito }) => {
  const f = useCurrentFrame();
  const temblor = grito * Math.sin(f * 2.3) * 4;
  const boca = 0.4 + 0.6 * grito * (0.7 + 0.3 * Math.abs(Math.sin(f / 2)));
  return (
    <svg width={tam} height={tam} viewBox="-200 -200 400 400" style={{ overflow: "visible", display: "block" }}>
      <g transform={`translate(${temblor} 0)`}>
        {/* intestino enrollado */}
        <path d="M -120 60 C -170 -40 -80 -150 20 -130 C 130 -110 160 0 100 70 C 40 140 -60 130 -70 60 C -78 0 -10 -50 50 -20 C 90 0 70 60 20 60" stroke={K.colonOscuro} strokeWidth={78} fill="none" strokeLinecap="round" />
        <path d="M -120 60 C -170 -40 -80 -150 20 -130 C 130 -110 160 0 100 70 C 40 140 -60 130 -70 60 C -78 0 -10 -50 50 -20 C 90 0 70 60 20 60" stroke={K.colon} strokeWidth={62} fill="none" strokeLinecap="round" />
        {/* cara */}
        <g transform="translate(-10 -40)">
          <ellipse cx={-38} cy={-10} rx={22} ry={26} fill="#FFFFFF" />
          <ellipse cx={38} cy={-10} rx={22} ry={26} fill="#FFFFFF" />
          <circle cx={-34} cy={-4} r={10} fill="#1B1B22" />
          <circle cx={34} cy={-4} r={10} fill="#1B1B22" />
          <path d="M -66 -44 L -16 -28" stroke="#1B1B22" strokeWidth={10} strokeLinecap="round" />
          <path d="M 66 -44 L 16 -28" stroke="#1B1B22" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={0} cy={44} rx={34} ry={10 + 30 * boca} fill="#5A1F22" />
          <ellipse cx={0} cy={56 + 10 * boca} rx={18} ry={8 * boca} fill="#E0716C" />
        </g>
        {/* megáfono */}
        <g transform={`translate(110 -70) rotate(${-20 + grito * 6})`}>
          <path d="M 0 -18 L 90 -54 L 90 54 L 0 18 Z" fill={K.ambar} stroke="#C99520" strokeWidth={6} />
          <rect x={-24} y={-18} width={28} height={36} rx={6} fill="#C99520" />
          {grito > 0.1
            ? [0, 1, 2].map((i) => (
                <path key={i} d={`M ${110 + i * 26} -40 q 18 40 0 80`} stroke="#F4F7FB" strokeWidth={7} fill="none" strokeLinecap="round" opacity={grito * (0.4 + 0.6 * Math.abs(Math.sin(f / 3 + i)))} />
              ))
            : null}
        </g>
      </g>
    </svg>
  );
};

// ---------- torso con estómago y colon ----------
// Coordenadas en px de la composición (1080×1920). El colon es un marco: ciego (abajo a la izquierda
// de la pantalla, lado derecho del cuerpo), ascendente, transverso, descendente, sigmoides y recto.
export const COLON: P2[] = [
  [400, 1190],
  [380, 1060],
  [385, 920],
  [430, 860],
  [560, 850],
  [690, 862],
  [735, 920],
  [740, 1060],
  [725, 1170],
  [660, 1240],
  [575, 1245],
];
export const RECTO: P2 = [545, 1300];
export const ESTOMAGO: P2 = [640, 760];
export const RUTA_NERVIOSA: P2[] = [
  [640, 780],
  [590, 700],
  [545, 660],
  [520, 800],
  [520, 960],
  [450, 1000],
  [395, 1000],
];
export const RUTA_HORMONAL: P2[] = [
  [610, 800],
  [600, 860],
  [600, 900],
  [700, 940],
  [735, 1000],
];

export const Torso: React.FC<{
  colonDestacado?: number; // 0..1 brillo del colon
  contraccion?: number; // 0..1 intensidad de las ondas de contracción
  estomagoLleno?: number; // 0..1 (comida o bebida en el estómago)
  contenidoEstomago?: "comida" | "cafe";
  contenidoColon?: number; // 0..1 heces de comidas anteriores visibles
  avanceContenido?: number; // 0..1 cuánto avanzó el contenido hacia el recto
  recto?: number; // 0..1 distensión del recto
  atenuarResto?: number;
}> = ({ colonDestacado = 0, contraccion = 0, estomagoLleno = 0, contenidoEstomago = "comida", contenidoColon = 0, avanceContenido = 0, recto = 0, atenuarResto = 0 }) => {
  const f = useCurrentFrame();
  const N = 34;
  const haustras = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1);
    const [x, y] = puntoEn(COLON, u);
    // onda que recorre el colon hacia el recto
    const fase = u * 9 - f / 6;
    const aprieta = contraccion * Math.max(0, Math.cos(fase)) ** 3;
    return { x, y, r: 34 * (1 - 0.32 * aprieta) };
  });
  const llena = estomagoLleno;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* silueta del cuerpo */}
      <path d="M 540 330 m -130 0 a 130 145 0 1 0 260 0 a 130 145 0 1 0 -260 0" fill="#16263F" stroke={K.turquesa} strokeWidth={6} />
      <path d="M 495 470 L 495 560 L 300 610 Q 230 630 226 710 L 236 1420 L 844 1420 L 854 710 Q 850 630 780 610 L 585 560 L 585 470" fill="#16263F" stroke={K.turquesa} strokeWidth={6} />
      <g opacity={1 - 0.6 * atenuarResto}>
        {/* esófago y estómago */}
        <path d="M 540 470 L 545 640 Q 560 690 600 700" stroke="#F28C9A" strokeWidth={24} fill="none" strokeLinecap="round" />
        <g transform={`translate(${ESTOMAGO[0]} ${ESTOMAGO[1]}) scale(${1 + 0.1 * llena})`}>
          <path d="M -50 -70 C -100 -40 -100 60 -30 90 C 40 120 120 60 100 -10 C 90 -60 40 -80 10 -60 C -10 -50 -20 -80 -50 -70 Z" fill="#F28C9A" stroke="#C2617A" strokeWidth={7} />
          {llena > 0
            ? contenidoEstomago === "cafe"
              ? <path d={`M -88 ${60 - 70 * llena} Q 0 ${50 - 70 * llena} 96 ${40 - 70 * llena} C 110 60 40 120 -30 90 C -70 74 -88 60 -88 ${60 - 70 * llena} Z`} fill={K.cafeClaro} opacity={0.9} />
              : Array.from({ length: Math.round(8 * llena) }, (_, i) => <circle key={i} cx={-40 + (i % 4) * 30} cy={60 - Math.floor(i / 4) * 28} r={13} fill={["#E8A93A", "#7DD957", "#C98B64"][i % 3]} />)
            : null}
        </g>
        {/* intestino delgado (fondo, atenuado) */}
        <path d="M 600 830 C 470 900 640 940 520 980 C 420 1010 640 1060 520 1100 C 430 1130 600 1170 520 1180" stroke="#F2B8C2" strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.55} />
      </g>
      {/* colon con haustras que se contraen */}
      {colonDestacado > 0 ? (
        <path d={`M ${COLON.map((p) => p.join(" ")).join(" L ")} L ${RECTO.join(" ")}`} stroke={K.lima} strokeWidth={96} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.18 * colonDestacado} />
      ) : null}
      {haustras.map((h, i) => (
        <circle key={i} cx={h.x} cy={h.y} r={h.r} fill={K.colon} stroke={K.colonOscuro} strokeWidth={5} />
      ))}
      {/* recto */}
      <ellipse cx={RECTO[0]} cy={RECTO[1]} rx={40 + 22 * recto} ry={46 + 20 * recto} fill={K.colon} stroke={K.colonOscuro} strokeWidth={6} />
      <rect x={RECTO[0] - 12} y={RECTO[1] + 40 + 18 * recto} width={24} height={50} rx={10} fill={K.colonOscuro} />
      {/* contenido de comidas anteriores */}
      {contenidoColon > 0
        ? [0.45, 0.58, 0.7, 0.8, 0.88].map((u0, i) => {
            const u = Math.min(1.02, u0 + avanceContenido * (1.02 - u0) * (0.6 + i * 0.1));
            const [x, y] = u >= 1 ? [RECTO[0] + (i - 2) * 10, RECTO[1] - 6 + (i % 2) * 10] : puntoEn(COLON, u);
            return <ellipse key={i} cx={x} cy={y} rx={18} ry={14} fill={K.heces} opacity={contenidoColon} />;
          })
        : null}
    </svg>
  );
};

// ---------- interior del colon (vista de costado, el recto a la derecha) ----------
export const InteriorColon: React.FC<{ onda: number; recto: number; ganas: number }> = ({ onda, recto, ganas }) => {
  const f = useCurrentFrame();
  const cy = 860;
  const R = 150;
  const xOnda = 100 + onda * 480; // anillo de contracción que avanza
  const radio = (x: number) => {
    const d = Math.abs(x - xOnda);
    const aprieta = Math.max(0, 1 - d / 90);
    return R * (1 - 0.62 * aprieta * Math.min(1, onda * 6));
  };
  const xs = Array.from({ length: 60 }, (_, i) => -40 + (i / 59) * 740);
  const arriba = xs.map((x) => `${x.toFixed(1)},${(cy - radio(x) + Math.sin(x / 40) * 6).toFixed(1)}`);
  const abajo = xs.map((x) => `${x.toFixed(1)},${(cy + radio(x) - Math.sin(x / 40) * 6).toFixed(1)}`).reverse();
  const rR = 150 + 55 * recto; // recto que se distiende suavemente
  const bloques = [0, 1, 2, 3].map((i) => {
    const base = 230 + i * 105;
    const empuje = Math.max(0, xOnda + 120 - base) * 1.0;
    const x = Math.min(780 + (i - 1.5) * 45, base + empuje);
    return { x, y: cy + Math.sin(i * 2.1) * 30 };
  });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={1080} height={1920} fill="#F3DCD6" />
      {/* recto (bolsa a la derecha) */}
      <ellipse cx={790} cy={cy + 30} rx={rR * 0.9} ry={rR} fill="#E9A0AE" stroke={K.colonOscuro} strokeWidth={14} />
      <rect x={770} y={cy + rR + 10} width={44} height={180} rx={18} fill={K.colonOscuro} />
      {/* tubo del colon */}
      <polygon points={[...arriba, ...abajo].join(" ")} fill="#E9A0AE" />
      <polyline points={arriba.join(" ")} fill="none" stroke={K.colonOscuro} strokeWidth={14} />
      <polyline points={abajo.reverse().join(" ")} fill="none" stroke={K.colonOscuro} strokeWidth={14} />
      {/* pliegues de la pared */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = 20 + i * 80;
        return <path key={i} d={`M ${x} ${cy - radio(x) + 8} q 10 ${radio(x) * 0.25} 0 ${radio(x) * 0.5}`} stroke="#D98494" strokeWidth={6} fill="none" opacity={0.7} />;
      })}
      {/* flechas del anillo de contracción */}
      {onda > 0.02 ? (
        <g opacity={Math.min(1, onda * 8)}>
          <path d={`M ${xOnda} ${cy - R - 70} L ${xOnda} ${cy - R * 0.4}`} stroke={K.lima} strokeWidth={12} strokeLinecap="round" />
          <path d={`M ${xOnda - 22} ${cy - R * 0.55} L ${xOnda} ${cy - R * 0.35} L ${xOnda + 22} ${cy - R * 0.55}`} stroke={K.lima} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${xOnda} ${cy + R + 70} L ${xOnda} ${cy + R * 0.4}`} stroke={K.lima} strokeWidth={12} strokeLinecap="round" />
          <path d={`M ${xOnda - 22} ${cy + R * 0.55} L ${xOnda} ${cy + R * 0.35} L ${xOnda + 22} ${cy + R * 0.55}`} stroke={K.lima} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${xOnda + 40} ${cy} L ${xOnda + 150} ${cy} M ${xOnda + 120} ${cy - 26} L ${xOnda + 152} ${cy} L ${xOnda + 120} ${cy + 26}`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      ) : null}
      {/* contenido (formas simples) */}
      {bloques.map((b, i) => (
        <ellipse key={i} cx={b.x} cy={b.y} rx={58} ry={44} fill={K.heces} stroke="#5A3420" strokeWidth={5} />
      ))}
      {/* sensación de distensión: ondas desde el recto */}
      {ganas > 0
        ? [0, 1].map((k) => {
            const o = ((f / 20 + k / 2) % 1 + 1) % 1;
            return <ellipse key={k} cx={790} cy={cy + 30} rx={rR * 0.9 + o * 120} ry={rR + o * 120} fill="none" stroke={K.ambar} strokeWidth={8} opacity={ganas * (1 - o)} />;
          })
        : null}
    </svg>
  );
};

// ---------- íconos de redes (esquemas simples) ----------
export const IconoRed: React.FC<{ red: "facebook" | "instagram" | "youtube"; tam: number }> = ({ red, tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 100 100" style={{ display: "block", flexShrink: 0 }}>
    {red === "facebook" ? (
      <>
        <rect x={4} y={4} width={92} height={92} rx={22} fill="#1877F2" />
        <text x={58} y={82} textAnchor="middle" fontFamily={FUENTE_TITULO} fontWeight={900} fontSize={76} fill="#FFFFFF">f</text>
      </>
    ) : red === "instagram" ? (
      <>
        <defs>
          <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#FEDA75" />
            <stop offset="35%" stopColor="#FA7E1E" />
            <stop offset="65%" stopColor="#D62976" />
            <stop offset="100%" stopColor="#4F5BD5" />
          </linearGradient>
        </defs>
        <rect x={4} y={4} width={92} height={92} rx={24} fill="url(#ig-grad)" />
        <rect x={22} y={22} width={56} height={56} rx={17} fill="none" stroke="#FFFFFF" strokeWidth={8} />
        <circle cx={50} cy={50} r={13} fill="none" stroke="#FFFFFF" strokeWidth={8} />
        <circle cx={67} cy={33} r={4.5} fill="#FFFFFF" />
      </>
    ) : (
      <>
        <rect x={4} y={18} width={92} height={64} rx={20} fill="#FF0000" />
        <path d="M 41 35 L 66 50 L 41 65 Z" fill="#FFFFFF" />
      </>
    )}
  </svg>
);
