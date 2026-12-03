// Kit de ambiente: luz, profundidad, cámara viva y acabado de imagen.
// Todo es determinista (depende solo del frame) y liviano de renderizar.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { CURVA, lerp, ruido, tramoK } from "./animacion";

type P2 = [number, number];

// ---------- cámara viva con paralaje ----------
// La cámara nunca está del todo quieta: deriva apenas, empuja lento hacia adelante y puede panear.
// Las <Capa> se mueven distinto según su profundidad (0 = fondo lejano, 1 = plano del personaje, >1 = primer plano).
type Cam = { dx: number; dy: number; zoom: number };
const CamContext = createContext<Cam>({ dx: 0, dy: 0, zoom: 1 });

export const CamaraViva: React.FC<{
  children: React.ReactNode;
  duracion?: number; // frames de la escena (para el empuje lento)
  empuje?: number; // zoom extra al final de la escena (0.04 = 4 %)
  deriva?: number; // px de vaivén "a pulso"
  paneo?: P2; // desplazamiento de cámara pedido (px), para travellings
  zoom?: number; // zoom pedido (1 = sin zoom)
  origen?: P2; // punto hacia el que empuja
  semilla?: number;
}> = ({ children, duracion = 240, empuje = 0.035, deriva = 5, paneo = [0, 0], zoom = 1, origen = [540, 900], semilla = 1 }) => {
  const f = useCurrentFrame();
  const z = zoom * (1 + empuje * tramoK(f, 0, duracion, CURVA.entra));
  const dx = paneo[0] + ruido(f, semilla, 0.5) * deriva;
  const dy = paneo[1] + ruido(f, semilla + 5, 0.4) * deriva * 0.7;
  return (
    <CamContext.Provider value={{ dx, dy, zoom: z }}>
      <AbsoluteFill style={{ transformOrigin: `${origen[0]}px ${origen[1]}px`, scale: String(z), translate: `${-dx}px ${-dy}px` }}>{children}</AbsoluteFill>
    </CamContext.Provider>
  );
};

// Capa con profundidad: se desplaza respecto de la cámara para dar paralaje.
export const Capa: React.FC<{ profundidad: number; children: React.ReactNode; desenfoque?: number; oscurecer?: number }> = ({ profundidad, children, desenfoque = 0, oscurecer = 0 }) => {
  const cam = useContext(CamContext);
  const k = 1 - profundidad; // el fondo (0) casi no acompaña a la cámara; el primer plano (>1) la exagera
  return (
    <AbsoluteFill style={{ translate: `${cam.dx * k}px ${cam.dy * k}px`, filter: desenfoque || oscurecer ? `blur(${desenfoque}px) brightness(${1 - oscurecer})` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// Elemento en primer plano, fuera de foco (da profundidad y tapa el vacío de los bordes).
export const PrimerPlano: React.FC<{ children: React.ReactNode; desenfoque?: number; oscurecer?: number; profundidad?: number }> = ({ children, desenfoque = 7, oscurecer = 0.45, profundidad = 1.8 }) => (
  <Capa profundidad={profundidad} desenfoque={desenfoque} oscurecer={oscurecer}>
    {children}
  </Capa>
);

// ---------- luz ----------
// Resplandor de una fuente (lámpara, pantalla, ventana). `parpadeo` simula una pantalla o una vela.
export const Resplandor: React.FC<{ x: number; y: number; radio: number; color?: string; fuerza?: number; parpadeo?: number; semilla?: number }> = ({ x, y, radio, color = "255,197,61", fuerza = 0.3, parpadeo = 0, semilla = 3 }) => {
  const f = useCurrentFrame();
  const k = fuerza * (1 + parpadeo * ruido(f, semilla, 6) * 0.5);
  return (
    <div
      style={{
        position: "absolute",
        left: x - radio,
        top: y - radio,
        width: radio * 2,
        height: radio * 2,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(${color},${k.toFixed(3)}) 0%, rgba(${color},${(k * 0.45).toFixed(3)}) 35%, rgba(${color},0) 70%)`,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

// Haz de luz que entra por una ventana y cae al piso (cuadrilátero difuminado).
export const HazDeLuz: React.FC<{ desde: [P2, P2]; hasta: [P2, P2]; color?: string; fuerza?: number }> = ({ desde, hasta, color = "190,215,255", fuerza = 0.16 }) => {
  const f = useCurrentFrame();
  const k = fuerza * (1 + ruido(f, 9, 0.6) * 0.08);
  const id = `haz-${Math.round(desde[0][0])}-${Math.round(desde[0][1])}`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={desde[0][0]} y1={desde[0][1]} x2={hasta[0][0]} y2={hasta[0][1]}>
          <stop offset="0%" stopColor={`rgba(${color},${(k * 1.2).toFixed(3)})`} />
          <stop offset="100%" stopColor={`rgba(${color},0)`} />
        </linearGradient>
        <filter id={`${id}-b`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      <path d={`M ${desde[0].join(" ")} L ${desde[1].join(" ")} L ${hasta[1].join(" ")} L ${hasta[0].join(" ")} Z`} fill={`url(#${id})`} filter={`url(#${id}-b)`} />
    </svg>
  );
};

// Motas de polvo flotando en la luz.
export const Polvo: React.FC<{ zona?: [number, number, number, number]; cantidad?: number; color?: string; semilla?: string; opacidad?: number }> = ({ zona = [0, 300, 1080, 1100], cantidad = 26, color = "255,240,210", semilla = "polvo", opacidad = 0.5 }) => {
  const f = useCurrentFrame();
  const [x0, y0, w, h] = zona;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: cantidad }, (_, i) => {
        const bx = random(`${semilla}-x-${i}`);
        const by = random(`${semilla}-y-${i}`);
        const r = 1.6 + random(`${semilla}-r-${i}`) * 2.6;
        const vel = 0.25 + random(`${semilla}-v-${i}`) * 0.5;
        const x = x0 + ((bx * w + f * vel * 0.6 + ruido(f, i, 0.7) * 24) % w);
        const y = y0 + ((((by * h - f * vel * 0.35 + ruido(f, i + 40, 0.5) * 18) % h) + h) % h);
        const brillo = 0.35 + 0.65 * Math.max(0, Math.sin(f / 22 + i * 1.9));
        return <circle key={i} cx={x} cy={y} r={r} fill={`rgba(${color},${(opacidad * brillo).toFixed(3)})`} />;
      })}
    </svg>
  );
};

// Sombra de contacto blanda (para muebles y objetos apoyados).
export const SombraPiso: React.FC<{ x: number; y: number; ancho: number; alto?: number; fuerza?: number }> = ({ x, y, ancho, alto, fuerza = 0.45 }) => (
  <div
    style={{
      position: "absolute",
      left: x - ancho / 2,
      top: y - (alto ?? ancho * 0.14) / 2,
      width: ancho,
      height: alto ?? ancho * 0.14,
      borderRadius: "50%",
      background: `radial-gradient(ellipse, rgba(0,0,0,${fuerza}) 0%, rgba(0,0,0,${fuerza * 0.5}) 45%, rgba(0,0,0,0) 72%)`,
      pointerEvents: "none",
    }}
  />
);

// ---------- acabado de imagen ----------
// Viñeta: oscurece los bordes y lleva la mirada al centro.
export const Vineta: React.FC<{ fuerza?: number; centro?: P2 }> = ({ fuerza = 0.5, centro = [540, 860] }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at ${centro[0]}px ${centro[1]}px, rgba(0,0,0,0) 55%, rgba(4,8,16,${fuerza}) 100%)`, pointerEvents: "none" }} />
);

// Grano fino (textura de película): saca el aspecto "plano de vector". Una sola imagen SVG que se desplaza.
const GRANO_SVG = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`.replace(/%23/g, "#"),
)}")`;
export const Grano: React.FC<{ fuerza?: number }> = ({ fuerza = 0.1 }) => {
  const f = useCurrentFrame();
  const paso = Math.floor(f / 2);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: GRANO_SVG,
        backgroundSize: "320px 320px",
        backgroundPosition: `${Math.floor(random(`gx${paso}`) * 320)}px ${Math.floor(random(`gy${paso}`) * 320)}px`,
        mixBlendMode: "overlay",
        opacity: fuerza,
        pointerEvents: "none",
      }}
    />
  );
};

// Acabado completo de una escena: viñeta + grano (+ un velo de color opcional para unificar la paleta).
export const Acabado: React.FC<{ vineta?: number; grano?: number; velo?: string; centro?: P2 }> = ({ vineta = 0.5, grano = 0.1, velo, centro }) => (
  <>
    {velo ? <AbsoluteFill style={{ background: velo, mixBlendMode: "soft-light", pointerEvents: "none" }} /> : null}
    <Vineta fuerza={vineta} centro={centro} />
    <Grano fuerza={grano} />
  </>
);

// Transición de luz entre dos momentos del día (0 = noche, 1 = día): devuelve colores para paredes y velos.
export const luzDelDia = (dia: number) => ({
  pared: [`rgb(${Math.round(lerp(26, 62, dia))},${Math.round(lerp(43, 78, dia))},${Math.round(lerp(74, 104, dia))})`, `rgb(${Math.round(lerp(18, 48, dia))},${Math.round(lerp(35, 62, dia))},${Math.round(lerp(60, 86, dia))})`] as [string, string],
  velo: `rgba(255,226,170,${(0.16 * dia).toFixed(3)})`,
});

// Cielo de estrellas que titilan + nebulosa suave (para paneles de «pausa» con fondo espacial). Va arriba del fondo.
export const Estrellas: React.FC<{ cantidad?: number; o?: number; nebulosa?: [string, string]; semilla?: string }> = ({ cantidad = 70, o = 1, nebulosa = ["90,120,255", "155,138,251"], semilla = "est" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: -200, top: 200, width: 900, height: 700, borderRadius: "50%", background: `radial-gradient(circle, rgba(${nebulosa[0]},0.16) 0%, rgba(${nebulosa[0]},0) 70%)` }} />
      <div style={{ position: "absolute", left: 420, top: 900, width: 900, height: 800, borderRadius: "50%", background: `radial-gradient(circle, rgba(${nebulosa[1]},0.14) 0%, rgba(${nebulosa[1]},0) 70%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: cantidad }, (_, i) => {
          const x = random(`${semilla}x${i}`) * 1080 + Math.sin(f / 200 + i) * 3;
          const y = random(`${semilla}y${i}`) * 1920;
          const r = 0.8 + random(`${semilla}r${i}`) * 2.4;
          const brillo = 0.25 + 0.75 * Math.abs(Math.sin(f / (14 + random(`${semilla}v${i}`) * 30) + i));
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="#EAF2FF" opacity={brillo} />
              {r > 2.6 ? <path d={`M ${x - r * 3} ${y} L ${x + r * 3} ${y} M ${x} ${y - r * 3} L ${x} ${y + r * 3}`} stroke="#EAF2FF" strokeWidth={1} opacity={brillo * 0.6} /> : null}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
