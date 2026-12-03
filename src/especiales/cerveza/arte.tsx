// Arte de «¿Por qué algunas cervezas huelen igual que la marihuana?» (Plato Lógico).
// Botellas de vidrio verde, transparente y ámbar (diseños genéricos, sin marcas), tapa corona, destapador,
// nariz de perfil, heladera exhibidora, sol y el living soleado donde pasa la historia.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Alfombra, CuadroPared, HazDeLuz, MesaBistro, Pared, Piso, Planta, Polvo, VentanaSol, luzDelDia } from "../kit";

export type P2 = [number, number];
const hash = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- botellas ----------
export type TipoBotella = "verde" | "transparente" | "ambar";
export const AMARILLO_MOL = "#FFD23F"; // color del preniltiol en todo el video
type Vidrio = { vidrio: string; borde: string; cerveza: [string, string]; brillo: number; etiqueta: "estrella" | "sol" | "clasica" };
export const VIDRIOS: Record<TipoBotella, Vidrio> = {
  verde: { vidrio: "rgba(24,140,66,0.82)", borde: "#0C4F25", cerveza: ["#93B92C", "#4E7A14"], brillo: 0.5, etiqueta: "estrella" },
  transparente: { vidrio: "rgba(220,238,250,0.22)", borde: "rgba(200,222,240,0.95)", cerveza: ["#FFD460", "#E89A1A"], brillo: 0.65, etiqueta: "sol" },
  ambar: { vidrio: "rgba(96,40,10,0.93)", borde: "#2E1204", cerveza: ["#8C4612", "#4E2006"], brillo: 0.35, etiqueta: "clasica" },
};
const CUERPO = "M -16 -402 L -16 -308 C -16 -270 -48 -260 -48 -215 L -48 -16 Q -48 0 -32 0 L 32 0 Q 48 0 48 -16 L 48 -215 C 48 -260 16 -270 16 -308 L 16 -402 Z";
export const ALTO_BOTELLA = 440; // unidades: de la base (y = 0) a la tapa (y ≈ -434)
export const BOCA_BOTELLA: P2 = [0, -420];

const Estrella: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <path
    d={Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      return `${i ? "L" : "M"} ${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(" ") + " Z"}
    fill={color}
    stroke="rgba(0,0,0,0.25)"
    strokeWidth={1.5}
  />
);

// Tapa corona (para dibujarla volando). (0, 0) = centro.
export const TapaCorona: React.FC<{ color?: string; rot?: number }> = ({ color = "#D5DCE6", rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <path d={Array.from({ length: 21 }, (_, i) => `${i ? "L" : "M"} ${-24 + i * 2.4} ${i % 2 ? 8 : 4}`).join(" ") + " L 24 -6 Q 24 -12 18 -12 L -18 -12 Q -24 -12 -24 -6 Z"} fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth={1.5} />
    <rect x={-16} y={-11} width={22} height={4} rx={2} fill="rgba(255,255,255,0.7)" />
  </g>
);

// Botella como <g>: (0, 0) = centro de la base. `nivel` 0..1 de cerveza, `tapa` puesta o no, `lima` en el pico,
// `luz` 0..1 = la luz la atraviesa (brilla por dentro), `espuma` 0..1 (al destapar), `gotas` de condensación.
export const BotellaG: React.FC<{ tipo: TipoBotella; id: string; t?: number; nivel?: number; tapa?: boolean; lima?: boolean; luz?: number; espuma?: number; gotas?: boolean; colorTapa?: string }> = ({ tipo, id, t = 0, nivel = 0.94, tapa = true, lima = false, luz = 0, espuma = 0, gotas = true, colorTapa }) => {
  const v = VIDRIOS[tipo];
  const yNivel = -(18 + 352 * nivel);
  const espumaY = yNivel - 26 * espuma;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={CUERPO} />
        </clipPath>
        <linearGradient id={`${id}-cer`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={v.cerveza[1]} />
          <stop offset="40%" stopColor={v.cerveza[0]} />
          <stop offset="100%" stopColor={v.cerveza[1]} />
        </linearGradient>
        <linearGradient id={`${id}-vol`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(0,0,0,0.42)" />
          <stop offset="22%" stopColor="rgba(0,0,0,0)" />
          <stop offset="34%" stopColor="rgba(255,255,255,0.14)" />
          <stop offset="52%" stopColor="rgba(0,0,0,0)" />
          <stop offset="86%" stopColor="rgba(0,0,0,0.18)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.5)" />
        </linearGradient>
        <radialGradient id={`${id}-luz`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,252,220,0.95)" />
          <stop offset="45%" stopColor="rgba(255,236,150,0.5)" />
          <stop offset="100%" stopColor="rgba(255,236,150,0)" />
        </radialGradient>
        <linearGradient id={`${id}-plata`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9AA6B8" />
          <stop offset="40%" stopColor="#F4F7FB" />
          <stop offset="100%" stopColor="#A7B2C4" />
        </linearGradient>
      </defs>
      <ellipse cx={4} cy={2} rx={58} ry={9} fill="rgba(0,0,0,0.32)" />
      {/* vidrio de atrás */}
      <path d={CUERPO} fill={v.vidrio} />
      <g clipPath={`url(#${id}-c)`}>
        {/* cerveza */}
        <rect x={-50} y={yNivel} width={100} height={-yNivel + 4} fill={`url(#${id}-cer)`} opacity={tipo === "transparente" ? 0.95 : 0.8} />
        <ellipse cx={0} cy={yNivel} rx={50} ry={3} fill="rgba(255,255,255,0.35)" />
        {espuma > 0 ? <rect x={-20} y={espumaY} width={40} height={yNivel - espumaY + 6} rx={8} fill="#FFF8E6" opacity={0.92} /> : null}
        {/* burbujas */}
        {Array.from({ length: 16 }, (_, i) => {
          const alto = -yNivel - 10;
          const vel = 1.2 + hash(i + 3) * 1.8;
          const y = -(((t * vel + hash(i) * alto) % alto) + 6);
          const x = (hash(i + 9) - 0.5) * (y < -300 ? 22 : 74) + Math.sin(t / 7 + i) * 2;
          return <circle key={i} cx={x} cy={y} r={1.6 + hash(i + 5) * 2.2} fill="rgba(255,255,255,0.65)" />;
        })}
        {/* la luz que entra */}
        {luz > 0 ? (
          <>
            <ellipse cx={0} cy={-190} rx={110} ry={230} fill={`url(#${id}-luz)`} opacity={luz} />
            {Array.from({ length: 7 }, (_, i) => (
              <circle key={i} cx={(hash(i + 31) - 0.5) * 70} cy={-40 - hash(i + 41) * 300} r={3 + 3 * Math.abs(Math.sin(t / 5 + i))} fill="#FFFDE8" opacity={luz * 0.9} />
            ))}
          </>
        ) : null}
        {/* etiquetas (sin marcas: solo forma y color) */}
        {v.etiqueta === "estrella" ? (
          <g>
            <ellipse cx={0} cy={-150} rx={41} ry={58} fill={`url(#${id}-plata)`} stroke="#E6EBF2" strokeWidth={3} />
            <ellipse cx={0} cy={-150} rx={34} ry={50} fill="none" stroke="#1D7A3E" strokeWidth={2.5} />
            <rect x={-24} y={-150} width={48} height={9} rx={4} fill="#1D6A38" />
            <rect x={-17} y={-133} width={34} height={6} rx={3} fill="#5E7A6A" />
            <rect x={-20} y={-122} width={40} height={4} rx={2} fill="#A7B6AE" />
            <Estrella x={0} y={-186} r={13} color="#E8312C" />
            {/* etiqueta del cuello */}
            <rect x={-18} y={-376} width={36} height={44} fill={`url(#${id}-plata)`} />
            <rect x={-18} y={-344} width={36} height={8} fill="#1D6A38" />
            <Estrella x={0} y={-360} r={7} color="#E8312C" />
          </g>
        ) : v.etiqueta === "sol" ? (
          <g>
            <rect x={-50} y={-206} width={100} height={102} fill="#16306B" />
            <rect x={-50} y={-206} width={100} height={7} fill="#E9B949" />
            <rect x={-50} y={-111} width={100} height={7} fill="#E9B949" />
            <circle cx={0} cy={-156} r={21} fill="#F6F8FC" stroke="#E9B949" strokeWidth={4} />
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d="M -4 -26 L 0 -34 L 4 -26 Z" fill="#E9B949" transform={`translate(0 -156) rotate(${i * 36})`} />
            ))}
            <circle cx={0} cy={-156} r={9} fill="#E9B949" />
            <rect x={-26} y={-128} width={52} height={6} rx={3} fill="#E9B949" opacity={0.9} />
            <rect x={-18} y={-372} width={36} height={34} fill="#16306B" />
            <rect x={-18} y={-358} width={36} height={6} fill="#E9B949" />
          </g>
        ) : (
          <g>
            <rect x={-50} y={-200} width={100} height={96} rx={6} fill="#EFE2C2" />
            <rect x={-50} y={-176} width={100} height={22} fill="#B3261E" />
            <rect x={-26} y={-142} width={52} height={7} rx={3} fill="#6B4A2A" />
            <rect x={-18} y={-128} width={36} height={5} rx={2} fill="#9C7A55" />
            <rect x={-18} y={-370} width={36} height={30} fill="#EFE2C2" />
          </g>
        )}
        <rect x={-50} y={-420} width={100} height={440} fill={`url(#${id}-vol)`} />
      </g>
      {/* brillos del vidrio */}
      <path d="M -37 -226 L -37 -30" stroke="rgba(255,255,255,0.5)" strokeWidth={8} strokeLinecap="round" opacity={v.brillo} />
      <path d="M -27 -226 L -27 -150" stroke="rgba(255,255,255,0.4)" strokeWidth={3} strokeLinecap="round" opacity={v.brillo} />
      <path d="M -10 -396 L -10 -316" stroke="rgba(255,255,255,0.55)" strokeWidth={5} strokeLinecap="round" opacity={v.brillo} />
      <path d="M -40 -238 Q -30 -262 -14 -276" stroke="rgba(255,255,255,0.45)" strokeWidth={6} fill="none" strokeLinecap="round" opacity={v.brillo} />
      <path d="M 40 -200 L 40 -40" stroke="rgba(255,255,255,0.25)" strokeWidth={3} strokeLinecap="round" />
      {gotas
        ? Array.from({ length: 14 }, (_, i) => {
            const y = -30 - hash(i + 60) * 170;
            const x = (hash(i + 70) - 0.5) * 82;
            return (
              <g key={`g${i}`}>
                <ellipse cx={x} cy={y} rx={2.6} ry={3.6} fill="rgba(255,255,255,0.32)" />
                <circle cx={x - 0.8} cy={y - 1.4} r={1} fill="rgba(255,255,255,0.8)" />
              </g>
            );
          })
        : null}
      <path d={CUERPO} fill="none" stroke={v.borde} strokeWidth={3} />
      {/* pico */}
      <rect x={-20} y={-420} width={40} height={20} rx={7} fill={v.vidrio} stroke={v.borde} strokeWidth={3} />
      <rect x={-15} y={-416} width={10} height={6} rx={3} fill="rgba(255,255,255,0.5)" />
      {tapa ? (
        <g transform="translate(0 -424)">
          <TapaCorona color={colorTapa ?? (tipo === "verde" ? "#1E8A45" : tipo === "transparente" ? "#E9B949" : "#C9D3E2")} />
        </g>
      ) : null}
      {lima ? (
        <g transform="translate(0 -426) rotate(-14)">
          <path d="M -30 6 A 30 30 0 0 1 30 6 Z" fill="#3E9A2E" />
          <path d="M -25 6 A 25 25 0 0 1 25 6 Z" fill="#CDEB8B" />
          {[-60, -30, 0, 30, 60].map((a) => (
            <path key={a} d="M 0 6 L 0 -16" stroke="#9BCB4E" strokeWidth={2.5} transform={`rotate(${a} 0 6)`} />
          ))}
          <path d="M -30 6 L 30 6" stroke="#2E7A22" strokeWidth={3} />
        </g>
      ) : null}
    </g>
  );
};

// Botella ubicada en la pantalla: (x, y) = centro de la base; `alto` en px.
export const Botella: React.FC<React.ComponentProps<typeof BotellaG> & { x: number; y: number; alto?: number; rot?: number; o?: number }> = ({ x, y, alto = 300, rot = 0, o = 1, ...props }) => (
  <svg width={1080} height={1920} viewBox={`${-x} ${-y} 1080 1920`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o, pointerEvents: "none" }}>
    <g transform={`rotate(${rot}) scale(${alto / ALTO_BOTELLA})`}>
      <BotellaG {...props} />
    </g>
  </svg>
);
// Punto de la botella (en unidades propias) → pantalla.
export const enBotella = (x: number, y: number, alto: number, p: P2, rot = 0): P2 => {
  const k = alto / ALTO_BOTELLA;
  const a = (rot * Math.PI) / 180;
  return [x + k * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), y + k * (p[0] * Math.sin(a) + p[1] * Math.cos(a))];
};

// Destapador en la mano (coordenadas de la mano, unidades del personaje): la cabeza queda a ≈ (88, -4).
// `palanca` 0..1 lo gira hacia arriba (el gesto de destapar).
export const Destapador: React.FC<{ palanca?: number }> = ({ palanca = 0 }) => (
  <g transform={`rotate(${-24 * palanca})`}>
    <rect x={-14} y={-11} width={86} height={22} rx={11} fill="#8E9BB0" />
    <rect x={-14} y={-11} width={86} height={8} rx={4} fill="#D5DCE6" />
    <path d="M 66 -22 Q 112 -24 114 4 Q 112 28 70 22 Z" fill="#B9C5D6" stroke="#5A677D" strokeWidth={3} />
    <ellipse cx={90} cy={0} rx={13} ry={9} fill="#2C3446" />
  </g>
);

// ---------- nariz de perfil (primer plano) ----------
// (0, 0) = punta de la nariz; la cara queda a la izquierda. `olfatea` 0..1 abre la fosa y frunce apenas.
export const Nariz: React.FC<{ olfatea?: number; sorpresa?: number; piel?: [string, string] }> = ({ olfatea = 0, sorpresa = 0, piel = ["#E8B48E", "#B97F5C"] }) => (
  <g>
    <defs>
      <linearGradient id="nz-piel" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stopColor={piel[1]} />
        <stop offset="70%" stopColor={piel[0]} />
        <stop offset="100%" stopColor="#F2C6A2" />
      </linearGradient>
    </defs>
    <path d="M -420 -330 L -230 -330 C -200 -300 -160 -250 -150 -200 C -140 -150 -90 -90 -40 -40 C -10 -10 14 4 6 26 C 0 46 -24 52 -52 50 C -66 52 -70 60 -86 64 C -100 80 -98 100 -104 120 C -96 150 -100 176 -126 196 L -420 196 Z" fill="url(#nz-piel)" />
    {/* ala de la nariz y fosa */}
    <path d={`M -104 34 C -96 ${6 - 6 * olfatea} -50 ${10 - 4 * olfatea} -46 42`} stroke={piel[1]} strokeWidth={7} fill="none" strokeLinecap="round" />
    <ellipse cx={-60} cy={46} rx={18 + 6 * olfatea} ry={7 + 3 * olfatea} fill="#5A2E22" transform="rotate(-12 -60 46)" />
    {/* ojo y ceja */}
    <ellipse cx={-238} cy={-190} rx={34} ry={22 + 10 * sorpresa} fill="#FFFFFF" />
    <circle cx={-224} cy={-188} r={13} fill="#2B1D16" />
    <circle cx={-220} cy={-193} r={4} fill="#FFFFFF" />
    <path d={`M -290 ${-238 - 18 * sorpresa} Q -246 ${-262 - 22 * sorpresa} -196 ${-236 - 16 * sorpresa}`} stroke="#2B1D16" strokeWidth={13} fill="none" strokeLinecap="round" />
    <ellipse cx={-210} cy={-60} rx={60} ry={30} fill="#E9846C" opacity={0.22} />
    {/* labio */}
    <path d="M -100 136 Q -112 150 -132 152" stroke="#9A4A3A" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- sol (ícono con rayos que giran) ----------
export const Sol: React.FC<{ tam?: number; t?: number }> = ({ tam = 100, t = 0 }) => (
  <g>
    <circle r={tam * 1.6} fill="rgba(255,226,120,0.16)" />
    <g transform={`rotate(${t * 0.6})`}>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M ${-tam * 0.12} ${-tam * 0.78} L 0 ${-tam * 1.25} L ${tam * 0.12} ${-tam * 0.78} Z`} fill="#FFC53D" transform={`rotate(${i * 30})`} />
      ))}
    </g>
    <circle r={tam * 0.66} fill="#FFD93B" stroke="#F2A81D" strokeWidth={tam * 0.06} />
    <circle cx={-tam * 0.2} cy={-tam * 0.22} r={tam * 0.2} fill="rgba(255,255,255,0.5)" />
  </g>
);

// ---------- heladera exhibidora (de almacén o kiosco) con tubo de luz ----------
// (0, 0) = centro de la base; alto ≈ 430. `luz` 0..1 prende el tubo.
export const HeladeraExhibidora: React.FC<{ luz?: number; t?: number }> = ({ luz = 1, t = 0 }) => (
  <g>
    <ellipse cx={0} cy={4} rx={150} ry={14} fill="rgba(0,0,0,0.3)" />
    <rect x={-140} y={-430} width={280} height={430} rx={18} fill="#E9EEF5" />
    <rect x={-140} y={-430} width={280} height={60} rx={18} fill="#FF5E5B" />
    <rect x={-140} y={-386} width={280} height={16} fill="#FF5E5B" />
    <rect x={-116} y={-360} width={232} height={326} rx={10} fill="#1B2D4A" />
    {/* tubo de luz */}
    <rect x={-100} y={-352} width={200} height={12} rx={6} fill={luz > 0.3 ? "#F4FBFF" : "#7D8BA1"} />
    <rect x={-112} y={-358} width={224} height={300} fill={`rgba(220,240,255,${0.18 * luz * (0.92 + 0.08 * Math.sin(t / 2))})`} />
    {/* estantes con botellitas */}
    {[0, 1, 2].map((r) => (
      <g key={r}>
        <rect x={-112} y={-250 + r * 96} width={224} height={6} fill="#AFC0D8" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(${-88 + i * 35} ${-250 + r * 96}) scale(0.18)`}>
            <path d={CUERPO} fill={["#1E8A45", "#E8C46A", "#6B3010"][(i + r) % 3]} />
          </g>
        ))}
      </g>
    ))}
    <rect x={-116} y={-360} width={232} height={326} rx={10} fill="none" stroke="#C9D3E2" strokeWidth={8} />
    <path d="M -90 -350 L -40 -350 L -110 -50 L -110 -200 Z" fill="rgba(255,255,255,0.1)" />
    <rect x={92} y={-240} width={10} height={80} rx={5} fill="#C9D3E2" />
  </g>
);

// ---------- el living soleado (la escena de la historia) ----------
// Ventana grande a la izquierda con el sol entrando en diagonal hacia la mesa de la derecha.
export const VENTANA = { x: 70, y: 200, ancho: 400, alto: 540 };
export const PISO_Y = 1380;
export const LivingSol: React.FC<{ luz?: number }> = ({ luz = 1 }) => {
  const dia = luzDelDia(1);
  return (
    <>
      <Pared y={PISO_Y} colores={dia.pared} zocalo="#566C92" />
      <VentanaSol x={VENTANA.x} y={VENTANA.y} ancho={VENTANA.ancho} alto={VENTANA.alto} sol={[0.72, 0.2]} fuerza={luz} />
      <CuadroPared x={720} y={330} ancho={200} alto={150} rot={2} />
      <Piso y={PISO_Y} tipo="madera" colores={["#6A4A52", "#3A2A36"]} />
      <Alfombra x={500} y={1470} ancho={940} alto={160} color="#4E6A8E" borde="#7E9AC0" />
      <Planta x={1010} y={1396} escala={1.05} semilla={2} />
      <HazDeLuz desde={[[VENTANA.x + 10, VENTANA.y + VENTANA.alto], [VENTANA.x + VENTANA.ancho, VENTANA.y + 40]]} hasta={[[640, 1560], [1080, 1080]]} color="255,226,160" fuerza={0.26 * luz} />
      <Polvo zona={[300, 500, 700, 800]} cantidad={26} opacidad={0.45} semilla="cerveza" />
    </>
  );
};
export const Mesa: React.FC<{ x: number; y: number; ancho?: number }> = ({ x, y, ancho = 360 }) => <MesaBistro x={x} y={y} ancho={ancho} piso={1450} />;
// Velo cálido de la tarde (va arriba de todo en el living).
export const VeloSol: React.FC<{ fuerza?: number }> = ({ fuerza = 1 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 20% 18%, rgba(255,220,150,${(0.2 + 0.02 * Math.sin(f / 30)) * fuerza}) 0%, rgba(255,220,150,0) 60%)`, pointerEvents: "none", mixBlendMode: "screen" }} />;
};
