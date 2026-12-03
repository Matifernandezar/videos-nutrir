// Efectos del kit: entradas con rebote, estallidos, ondas, sacudidas de cámara, destellos, tachados y texto por palabras.
// Todo se calcula por frame (sin animaciones CSS) y respeta la regla del kit: nada se mueve con una interpolación lineal pelada.
// Uso típico:
//   <Aparecer desde={fDato} x={540} y={700} tipo="pop" estallido={M.lima}> <Chip …/> </Aparecer>
//   const [dx, dy, rot] = useSacudida([fGolpe]);  →  <Sacudida golpes={[fGolpe]}> … </Sacudida>
//   <Ondas x={500} y={900} desde={fAlarma} color="255,94,91" />
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { CURVA, limitar, ruido, tramoK } from "./animacion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

import { COLOR, tintaSobre } from "../../marca/tema";
type P2 = [number, number];

// ---------- entradas ----------
export type TipoEntrada = "pop" | "sube" | "baja" | "desliza" | "escala" | "gira";
// Devuelve los estilos de una entrada (para aplicar a un elemento propio sin envolverlo).
export const estiloEntrada = (frame: number, desde: number, tipo: TipoEntrada = "pop", duracion = 12): React.CSSProperties => {
  const u = tramoK(frame, desde, desde + duracion, CURVA.entra);
  const r = tramoK(frame, desde, desde + duracion, CURVA.rebote); // se pasa un poco y vuelve
  const o = limitar(u * 1.6);
  switch (tipo) {
    case "sube":
      return { opacity: o, translate: `0px ${(1 - r) * 60}px` };
    case "baja":
      return { opacity: o, translate: `0px ${(r - 1) * 60}px` };
    case "desliza":
      return { opacity: o, translate: `${(1 - r) * -90}px 0px` };
    case "escala":
      return { opacity: o, scale: String(1.35 - 0.35 * u) };
    case "gira":
      return { opacity: o, scale: String(0.6 + 0.4 * r), rotate: `${(1 - r) * -14}deg` };
    default:
      return { opacity: o, scale: String(0.55 + 0.45 * r) };
  }
};

// Envoltorio: centra `children` en (x, y) y lo hace entrar en `desde`. Con `estallido` (un color) larga un estallido al llegar.
export const Aparecer: React.FC<{ desde: number; x?: number; y?: number; tipo?: TipoEntrada; duracion?: number; estallido?: string; hasta?: number; children: React.ReactNode }> = ({ desde, x, y, tipo = "pop", duracion = 12, estallido, hasta, children }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 8, CURVA.sale);
  const est = estiloEntrada(f, desde, tipo, duracion);
  const ubicado = x !== undefined && y !== undefined;
  return (
    <>
      {estallido && ubicado ? <Estallido x={x} y={y} desde={desde + Math.round(duracion * 0.45)} color={estallido} /> : null}
      <div style={{ position: ubicado ? "absolute" : "relative", left: x, top: y, translate: ubicado ? "-50% -50%" : undefined }}>
        <div style={{ ...est, opacity: (est.opacity as number) * sale, transformOrigin: "50% 50%" }}>{children}</div>
      </div>
    </>
  );
};

// ---------- estallido de partículas (cuando algo aparece o impacta) ----------
export const Estallido: React.FC<{ x: number; y: number; desde: number; color?: string; radio?: number; cantidad?: number; duracion?: number; semilla?: string }> = ({ x, y, desde, color = COLOR.ambar, radio = 130, cantidad = 12, duracion = 16, semilla = "est" }) => {
  const f = useCurrentFrame();
  const t = (f - desde) / duracion;
  if (t < 0 || t > 1) return null;
  const sale = CURVA.entra(t);
  return (
    <svg width={radio * 2.6} height={radio * 2.6} viewBox={`${-radio * 1.3} ${-radio * 1.3} ${radio * 2.6} ${radio * 2.6}`} style={{ position: "absolute", left: x - radio * 1.3, top: y - radio * 1.3, pointerEvents: "none", overflow: "visible" }}>
      <circle r={radio * (0.3 + 0.75 * sale)} fill="none" stroke={color} strokeWidth={6 * (1 - t)} opacity={1 - t} />
      {Array.from({ length: cantidad }, (_, i) => {
        const a = (i / cantidad) * Math.PI * 2 + random(`${semilla}-a${i}`) * 0.4;
        const largo = radio * (0.7 + 0.5 * random(`${semilla}-l${i}`));
        const r0 = largo * (0.25 + 0.55 * sale);
        const r1 = largo * (0.45 + 0.6 * sale);
        return i % 3 === 0 ? (
          <circle key={i} cx={Math.cos(a) * r1} cy={Math.sin(a) * r1} r={7 * (1 - t)} fill={color} opacity={1 - t} />
        ) : (
          <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={color} strokeWidth={7 * (1 - t * 0.7)} strokeLinecap="round" opacity={1 - t * t} />
        );
      })}
    </svg>
  );
};

// ---------- ondas concéntricas (alarma, latido, señal que se emite) ----------
// `color` en formato "r,g,b". Sin `hasta` siguen mientras dure la escena.
export const Ondas: React.FC<{ x: number; y: number; desde: number; hasta?: number; color?: string; radio?: number; periodo?: number; cantidad?: number; grosor?: number }> = ({ x, y, desde, hasta, color = "77,212,236", radio = 220, periodo = 30, cantidad = 3, grosor = 6 }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const apaga = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 10);
  return (
    <svg width={radio * 2.2} height={radio * 2.2} viewBox={`${-radio * 1.1} ${-radio * 1.1} ${radio * 2.2} ${radio * 2.2}`} style={{ position: "absolute", left: x - radio * 1.1, top: y - radio * 1.1, pointerEvents: "none" }}>
      {Array.from({ length: cantidad }, (_, i) => {
        const u = (((f - desde) / periodo + i / cantidad) % 1 + 1) % 1;
        if (f - desde < (i / cantidad) * periodo) return null; // cada onda nace a su turno
        return <circle key={i} r={radio * CURVA.entra(u)} fill="none" stroke={`rgba(${color},${((1 - u) * 0.9 * apaga).toFixed(3)})`} strokeWidth={grosor * (1 - u * 0.6)} />;
      })}
    </svg>
  );
};

// ---------- sacudida de cámara (impactos, sustos, golpes) ----------
// Cada golpe arranca fuerte y se apaga en `duracion` frames. Devuelve [dx, dy, rotación en grados].
export const sacudida = (frame: number, golpes: number[], fuerza = 14, duracion = 12): [number, number, number] => {
  let dx = 0;
  let dy = 0;
  let rot = 0;
  golpes.forEach((g, i) => {
    const t = (frame - g) / duracion;
    if (t < 0 || t > 1) return;
    const k = Math.pow(1 - t, 2) * fuerza;
    dx += ruido(frame, 11 + i, 9) * k;
    dy += ruido(frame, 23 + i, 9) * k * 0.8;
    rot += ruido(frame, 37 + i, 7) * k * 0.06;
  });
  return [dx, dy, rot];
};
export const useSacudida = (golpes: number[], fuerza = 14, duracion = 12) => sacudida(useCurrentFrame(), golpes, fuerza, duracion);
export const Sacudida: React.FC<{ golpes: number[]; fuerza?: number; duracion?: number; children: React.ReactNode }> = ({ golpes, fuerza, duracion, children }) => {
  const [dx, dy, rot] = useSacudida(golpes, fuerza, duracion);
  return <div style={{ position: "absolute", inset: 0, translate: `${dx}px ${dy}px`, rotate: `${rot}deg` }}>{children}</div>;
};

// ---------- destello de pantalla completa (revelación, corte fuerte) ----------
export const Destello: React.FC<{ en: number; color?: string; fuerza?: number; duracion?: number }> = ({ en, color = "255,255,255", fuerza = 0.55, duracion = 10 }) => {
  const f = useCurrentFrame();
  const t = (f - en) / duracion;
  if (t < 0 || t > 1) return null;
  const o = (t < 0.15 ? t / 0.15 : 1 - CURVA.entra((t - 0.15) / 0.85)) * fuerza;
  return <div style={{ position: "absolute", inset: 0, background: `rgb(${color})`, opacity: o, pointerEvents: "none", mixBlendMode: "screen" }} />;
};

// ---------- tachado a mano (una línea o cruz) sobre una caja de ancho × alto ----------
export const Tachado: React.FC<{ desde: number; ancho: number; alto: number; color?: string; grosor?: number; cruz?: boolean }> = ({ desde, ancho, alto, color = COLOR.coral, grosor = 12, cruz = true }) => {
  const f = useCurrentFrame();
  const a = tramoK(f, desde, desde + 8, CURVA.entra);
  const b = tramoK(f, desde + 5, desde + 13, CURVA.entra);
  const m = grosor;
  // trazo levemente curvo, como hecho a mano
  const linea = (x0: number, y0: number, x1: number, y1: number, u: number) => {
    const cx = (x0 + x1) / 2 + (y1 - y0) * 0.06;
    const cy = (y0 + y1) / 2 - (x1 - x0) * 0.06;
    const largo = Math.hypot(x1 - x0, y1 - y0) * 1.05;
    return <path d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`} stroke={color} strokeWidth={grosor} strokeLinecap="round" fill="none" strokeDasharray={largo} strokeDashoffset={largo * (1 - u)} />;
  };
  return (
    <svg width={ancho} height={alto} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {cruz ? (
        <>
          {linea(m, m, ancho - m, alto - m, a)}
          {linea(ancho - m, m, m, alto - m, b)}
        </>
      ) : (
        linea(m, alto * 0.55, ancho - m, alto * 0.45, a)
      )}
    </svg>
  );
};

// ---------- texto que entra palabra por palabra (títulos, frases clave) ----------
export const TextoPorPalabras: React.FC<{ texto: string; desde: number; paso?: number; tamano?: number; color?: string; acento?: string; peso?: number; fuente?: string; ancho?: number; alinear?: "center" | "left" }> = ({ texto, desde, paso = 4, tamano = 56, color = COLOR.tintaClara, acento = COLOR.acento, peso = 900, fuente, ancho = 900, alinear = "center" }) => {
  const f = useCurrentFrame();
  // *palabra* = destacada con el color de acento
  const palabras = texto.split(" ").map((p) => ({ txt: p.replace(/\*/g, ""), destacada: /^\*.*\*[^\p{L}]*$/u.test(p) }));
  return (
    <div style={{ width: ancho, display: "flex", flexWrap: "wrap", justifyContent: alinear === "center" ? "center" : "flex-start", gap: `0 ${tamano * 0.28}px`, fontFamily: fuente, fontWeight: peso, fontSize: tamano, lineHeight: 1.12 }}>
      {palabras.map((p, i) => (
        <span key={i} style={{ display: "inline-block", color: p.destacada ? acento : color, ...estiloEntrada(f, desde + i * paso, "sube", 10) }}>
          {p.txt}
        </span>
      ))}
    </div>
  );
};

// ---------- trayectoria con estela (objeto que viaja de A a B dejando rastro) ----------
export const Estela: React.FC<{ desde: P2; hasta: P2; inicio: number; duracion?: number; color?: string; tam?: number; altura?: number; children?: React.ReactNode }> = ({ desde, hasta, inicio, duracion = 18, color = COLOR.celeste, tam = 18, altura = 80, children }) => {
  const f = useCurrentFrame();
  const pos = (u: number): P2 => [desde[0] + (hasta[0] - desde[0]) * u, desde[1] + (hasta[1] - desde[1]) * u - Math.sin(Math.PI * u) * altura];
  const u = tramoK(f, inicio, inicio + duracion, CURVA.suave);
  if (f < inicio) return null;
  const [x, y] = pos(u);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: 8 }, (_, i) => {
          const ui = Math.max(0, u - (i + 1) * 0.035);
          const [px, py] = pos(ui);
          return u < 1 ? <circle key={i} cx={px} cy={py} r={tam * (1 - i / 9)} fill={color} opacity={0.5 * (1 - i / 8)} /> : null;
        })}
      </svg>
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>{children ?? <div style={{ width: tam * 2, height: tam * 2, borderRadius: tam, background: color }} />}</div>
    </>
  );
};

// ---------- sello de goma que cae y golpea («MITO ✕», «FALSO», «VERDADERO ✓») ----------
// Centrado en (x, y). Cae desde grande, golpea en `desde + 5` (ahí van la Sacudida y el sonido) y queda torcido.
export const Sello: React.FC<{ texto: string; x: number; y: number; desde: number; color?: string; tamano?: number; rot?: number; hasta?: number }> = ({ texto, x, y, desde, color = COLOR.coral, tamano = 130, rot = -12, hasta }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const cae = tramoK(f, desde, desde + 5, CURVA.entra);
  const rebote = Math.exp(-Math.max(0, f - desde - 5) / 4) * Math.sin(Math.max(0, f - desde - 5) / 1.6) * 0.07;
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 8, CURVA.sale);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", pointerEvents: "none" }}>
      <div style={{ scale: String(2.7 - 1.7 * cae + rebote), rotate: `${rot + (1 - cae) * 10}deg`, opacity: Math.min(1, cae * 1.6) * sale, padding: `${tamano * 0.1}px ${tamano * 0.34}px`, borderRadius: tamano * 0.16, border: `${tamano * 0.09}px solid ${color}`, outline: `${tamano * 0.03}px solid ${color}`, outlineOffset: tamano * 0.05, background: "rgba(250,245,232,0.92)", color, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, letterSpacing: tamano * 0.04, lineHeight: 1.05, whiteSpace: "nowrap", textShadow: `0 0 ${tamano * 0.2}px ${color}88`, boxShadow: `0 ${tamano * 0.12}px ${tamano * 0.4}px rgba(0,0,0,0.6)` }}>
        {texto}
      </div>
    </div>
  );
};

// ---------- desdoble: una copia translúcida («fantasma») que se separa del original ----------
// Va por encima del original ya dibujado: `fantasma` es la copia (mismo dibujo, sin el decorado). `separa` 0..1.
export const Desdoble: React.FC<{ separa: number; desplazamiento?: P2; color?: string; opacidad?: number; fantasma: React.ReactNode }> = ({ separa, desplazamiento = [150, -170], color = COLOR.celeste, opacidad = 0.6, fantasma }) => {
  const f = useCurrentFrame();
  if (separa <= 0.01) return null;
  const flota = Math.sin(f / 14) * 10 * separa;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", translate: `${desplazamiento[0] * separa}px ${desplazamiento[1] * separa + flota}px`, rotate: `${4 * separa * Math.sin(f / 22)}deg`, transformOrigin: "50% 60%", opacity: opacidad * Math.min(1, separa * 3), filter: `saturate(0.35) brightness(1.45) drop-shadow(0 0 22px ${color}) drop-shadow(0 0 6px ${color})` }}>
      {fantasma}
    </div>
  );
};

// ---------- visión de túnel (mareo, desmayo, pánico): viñeta negra que se cierra desde los bordes ----------
// `fuerza` 0..1 (0,4 = se nota; 1 = casi todo negro). `centro` = hacia dónde queda el hueco. `late` = pulsa con el frame.
export const VisionTunel: React.FC<{ fuerza: number; centro?: P2; late?: number }> = ({ fuerza, centro = [540, 860], late = 0.04 }) => {
  const f = useCurrentFrame();
  if (fuerza <= 0.001) return null;
  const k = limitar(fuerza + late * fuerza * Math.sin(f / 4));
  const r0 = 78 - 60 * k;
  const r1 = 128 - 78 * k;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: limitar(k * 3), background: `radial-gradient(ellipse 72% 58% at ${centro[0]}px ${centro[1]}px, rgba(0,0,0,0) ${r0.toFixed(1)}%, rgba(0,0,0,0.55) ${((r0 + r1) / 2).toFixed(1)}%, rgba(0,0,0,0.97) ${r1.toFixed(1)}%)` }} />
  );
};

// ---------- nube de olor (aroma que viaja de un punto a otro: una botella, una comida, una planta → la nariz) ----------
// `avance` 0..1 = hasta dónde llegó el frente de la nube; `curva` = cuánto se arquea (negativo = hacia arriba).
// Bocanadas difusas + tres hilos ondulados de «olor» (el lenguaje clásico de la historieta).
export const NubeOlor: React.FC<{ desde: P2; hasta: P2; avance: number; t?: number; color?: string; o?: number; ancho?: number; curva?: number; id?: string }> = ({ desde, hasta, avance, t = 0, color = "142,224,90", o = 1, ancho = 1, curva = -120, id = "nube" }) => {
  if (avance <= 0.001 || o <= 0.001) return null;
  const c: P2 = [(desde[0] + hasta[0]) / 2, (desde[1] + hasta[1]) / 2 + curva];
  const punto = (u: number): P2 => [(1 - u) ** 2 * desde[0] + 2 * (1 - u) * u * c[0] + u * u * hasta[0], (1 - u) ** 2 * desde[1] + 2 * (1 - u) * u * c[1] + u * u * hasta[1]];
  const normal = (u: number): P2 => {
    const a = punto(Math.max(0, u - 0.01));
    const b = punto(Math.min(1, u + 0.01));
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  };
  const inicio = Math.max(0, avance - 0.9);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", opacity: o }}>
      <defs>
        <radialGradient id={`${id}-b`}>
          <stop offset="0%" stopColor={`rgba(${color},0.6)`} />
          <stop offset="60%" stopColor={`rgba(${color},0.25)`} />
          <stop offset="100%" stopColor={`rgba(${color},0)`} />
        </radialGradient>
      </defs>
      {Array.from({ length: 12 }, (_, i) => {
        const k = i / 11;
        const u = inicio + (avance - inicio) * k;
        const p = punto(u);
        const n = normal(u);
        const w = Math.sin(t / 9 + i * 1.3) * 12 * ancho;
        const r = (22 + 46 * k) * ancho * (0.88 + 0.12 * Math.sin(t / 6 + i));
        return <circle key={i} cx={p[0] + n[0] * w} cy={p[1] + n[1] * w} r={r} fill={`url(#${id}-b)`} />;
      })}
      {[-1, 0, 1].map((k) => {
        const pts = Array.from({ length: 40 }, (_, i) => {
          const u = inicio + ((avance - inicio) * i) / 39;
          const p = punto(u);
          const n = normal(u);
          const off = k * 26 * ancho + Math.sin(u * 16 - t / 4 + k) * 12 * ancho;
          return `${i ? "L" : "M"} ${(p[0] + n[0] * off).toFixed(1)} ${(p[1] + n[1] * off).toFixed(1)}`;
        }).join(" ");
        return (
          <g key={k}>
            <path d={pts} fill="none" stroke={`rgba(${color},0.35)`} strokeWidth={14 * ancho} strokeLinecap="round" />
            <path d={pts} fill="none" stroke={`rgba(${color},0.95)`} strokeWidth={6 * ancho} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- lupa: muestra `children` agrandado dentro de un círculo (contenido en una caja de 2·radio de lado) ----------
export const Lupa: React.FC<{ x: number; y: number; radio?: number; angulo?: number; borde?: string; fondo?: string; children?: React.ReactNode }> = ({ x, y, radio = 150, angulo = 45, borde = "#C9D3E2", fondo = "rgba(8,16,30,0.9)", children }) => (
  <div style={{ position: "absolute", left: x - radio, top: y - radio, width: radio * 2, height: radio * 2 }}>
    <div style={{ position: "absolute", left: radio - radio * 0.13, top: radio, width: radio * 0.26, height: radio * 2.1, borderRadius: radio * 0.1, background: "linear-gradient(90deg, #6A4A36, #C08A5E 45%, #5A3E2C)", transformOrigin: "50% 0", rotate: `${-angulo}deg`, boxShadow: "0 10px 20px rgba(0,0,0,0.4)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: fondo }}>{children}</div>
    <div style={{ position: "absolute", inset: -radio * 0.09, borderRadius: "50%", border: `${radio * 0.1}px solid ${borde}`, boxShadow: "0 12px 30px rgba(0,0,0,0.5), inset 0 0 0 4px rgba(0,0,0,0.25)" }} />
    <div style={{ position: "absolute", left: radio * 0.22, top: radio * 0.16, width: radio * 0.7, height: radio * 0.34, borderRadius: "50%", background: "linear-gradient(160deg, rgba(255,255,255,0.4), rgba(255,255,255,0))", rotate: "-28deg" }} />
  </div>
);

// ---------- rayo de luz ondulado (fotones que viajan de A a B) ----------
// `avance` 0..1 = hasta dónde llegó el frente; `ondas` = largo de onda en px; el rayo «corre» con el frame.
export const RayoLuz: React.FC<{ desde: P2; hasta: P2; avance?: number; t?: number; color?: string; grosor?: number; onda?: number; amplitud?: number; o?: number; cola?: number }> = ({ desde, hasta, avance = 1, t = 0, color = "130,160,255", grosor = 7, onda = 60, amplitud = 14, o = 1, cola = 1 }) => {
  if (avance <= 0.001 || o <= 0.001) return null;
  const dx = hasta[0] - desde[0];
  const dy = hasta[1] - desde[1];
  const L = Math.hypot(dx, dy) || 1;
  const d: P2 = [dx / L, dy / L];
  const n: P2 = [-d[1], d[0]];
  const a0 = Math.max(0, avance - cola);
  const pts = Array.from({ length: 90 }, (_, i) => {
    const s = (a0 + ((avance - a0) * i) / 89) * L;
    const w = Math.sin(((s - t * 9) / onda) * Math.PI * 2) * amplitud;
    return `${i ? "L" : "M"} ${(desde[0] + d[0] * s + n[0] * w).toFixed(1)} ${(desde[1] + d[1] * s + n[1] * w).toFixed(1)}`;
  }).join(" ");
  const fx = desde[0] + d[0] * avance * L;
  const fy = desde[1] + d[1] * avance * L;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none", opacity: o, mixBlendMode: "screen" }}>
      <line x1={desde[0] + d[0] * a0 * L} y1={desde[1] + d[1] * a0 * L} x2={fx} y2={fy} stroke={`rgba(${color},0.16)`} strokeWidth={grosor * 7} strokeLinecap="round" />
      <path d={pts} fill="none" stroke={`rgba(${color},0.45)`} strokeWidth={grosor * 2.6} strokeLinecap="round" />
      <path d={pts} fill="none" stroke={`rgba(${color},1)`} strokeWidth={grosor} strokeLinecap="round" />
      <path d={pts} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={grosor * 0.35} strokeLinecap="round" />
      {avance < 1 ? <circle cx={fx} cy={fy} r={grosor * 2.2} fill="#FFFFFF" opacity={0.9} /> : null}
    </svg>
  );
};

// ---------- globo de diálogo (o de pensamiento) que apunta a quien habla ----------
// (x, y) = centro del globo; `cola` = punto al que apunta (la boca o la cabeza). Entra con pop en `desde`.
export const Globo: React.FC<{ x: number; y: number; cola: P2; desde: number; hasta?: number; ancho?: number; color?: string; pensamiento?: boolean; children: React.ReactNode }> = ({ x, y, cola, desde, hasta, ancho = 520, color = COLOR.fondoAlto, pensamiento = false, children }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const e = estiloEntrada(f, desde, "pop", 12);
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 8, CURVA.sale);
  const ang = Math.atan2(cola[1] - y, cola[0] - x);
  const base: P2 = [x + Math.cos(ang) * 40, y + Math.sin(ang) * 40];
  const perp: P2 = [-Math.sin(ang) * 26, Math.cos(ang) * 26];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: (e.opacity as number) * sale, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {pensamiento ? (
          [0.35, 0.62, 0.85].map((u, i) => <circle key={i} cx={x + (cola[0] - x) * u} cy={y + (cola[1] - y) * u} r={18 - i * 5} fill={color} stroke="rgba(24,38,18,0.35)" strokeWidth={3} />)
        ) : (
          <path d={`M ${base[0] + perp[0]} ${base[1] + perp[1]} L ${cola[0]} ${cola[1]} L ${base[0] - perp[0]} ${base[1] - perp[1]} Z`} fill={color} />
        )}
      </svg>
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: e.scale, width: ancho, padding: "18px 26px 22px", borderRadius: pensamiento ? 60 : 34, background: color, boxShadow: "0 12px 30px rgba(0,0,0,0.4)", border: "4px solid rgba(24,38,18,0.22)", display: "flex", justifyContent: "center", alignItems: "center", textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, color: COLOR.tinta }}>
        {children}
      </div>
    </div>
  );
};

// ---------- aroma / olor: volutas onduladas que viajan de un punto (botella, comida, flor) a otro (la nariz) ----------
// Recorren una curva de `de` a `a` (con `curva` px de panza hacia arriba). Desde `inicio`, durante `duracion` cuadros.
// Sirve para olores, vapor con dirección y «algo que llega a la nariz». `color` en "r,g,b".
export const Aroma: React.FC<{ de: P2; a: P2; inicio: number; duracion?: number; color?: string; cantidad?: number; grosor?: number; curva?: number; ancho?: number }> = ({ de, a, inicio, duracion = 60, color = "120,220,110", cantidad = 5, grosor = 14, curva = 80, ancho = 26 }) => {
  const f = useCurrentFrame();
  if (f < inicio || f > inicio + duracion + 30) return null;
  const fin = 1 - tramoK(f, inicio + duracion, inicio + duracion + 30);
  const ctrl: P2 = [(de[0] + a[0]) / 2, Math.min(de[1], a[1]) - curva];
  const enCurva = (u: number): P2 => [(1 - u) ** 2 * de[0] + 2 * (1 - u) * u * ctrl[0] + u * u * a[0], (1 - u) ** 2 * de[1] + 2 * (1 - u) * u * ctrl[1] + u * u * a[1]];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      <defs>
        <filter id="aroma-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {Array.from({ length: cantidad }, (_, i) => {
        const cabeza = ((f - inicio) / 34 + i / cantidad) % 1.25;
        const cola = cabeza - 0.32;
        const pts: string[] = [];
        for (let s = 0; s <= 24; s++) {
          const u = limitar(cola + ((cabeza - cola) * s) / 24);
          if (u <= 0 || u >= 1) continue;
          const [px, py] = enCurva(u);
          const lado = Math.sin(u * 14 + i * 2.1 - f / 5) * ancho * (0.4 + 0.6 * u);
          pts.push(`${pts.length ? "L" : "M"} ${(px + lado).toFixed(1)} ${(py + lado * 0.3).toFixed(1)}`);
        }
        if (pts.length < 2) return null;
        const o = fin * limitar(cabeza * 4) * limitar((1.2 - cola) * 2);
        return (
          <g key={i} opacity={o}>
            <path d={pts.join(" ")} stroke={`rgba(${color},0.35)`} strokeWidth={grosor * 2.2} fill="none" strokeLinecap="round" filter="url(#aroma-blur)" />
            <path d={pts.join(" ")} stroke={`rgba(${color},0.85)`} strokeWidth={grosor * 0.55} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- carteles de texto (salieron de «prensado»; sirven en cualquier explicación) ----------
// Placa de dos renglones (título de color + bajada), entra con pop y se va con `hasta`.
export const Placa: React.FC<{ titulo: string; sub?: string; x: number; y: number; desde: number; hasta?: number; color?: string; tam?: number }> = ({ titulo, sub, x, y, desde, hasta, color = COLOR.lima, tam = 44 }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", ...estiloEntrada(f, desde, "pop", 12) }}>
      <div style={{ opacity: sale, padding: "10px 26px 12px", borderRadius: 24, background: COLOR.panelFuerte, border: `5px solid ${color}`, textAlign: "center", boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 24px ${color}44`, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tam, color, letterSpacing: 1, lineHeight: 1.05 }}>{titulo}</div>
        {sub ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: tam * 0.62, color: COLOR.tinta, marginTop: 2 }}>{sub}</div> : null}
      </div>
    </div>
  );
};
// Píldora (una línea, grande). `children` va encima (p. ej. un <Tachado>).
export const Pildora: React.FC<{ texto: string; x: number; y: number; desde: number; hasta?: number; color?: string; tamano?: number; children?: React.ReactNode }> = ({ texto, x, y, desde, hasta, color = COLOR.ambar, tamano = 40, children }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", ...estiloEntrada(f, desde, "pop", 12) }}>
      <div style={{ position: "relative", opacity: sale, padding: `${tamano * 0.24}px ${tamano * 0.62}px`, borderRadius: 999, background: COLOR.panelFuerte, border: `5px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, color, whiteSpace: "nowrap", boxShadow: `0 12px 30px rgba(0,0,0,0.5), 0 0 26px ${color}55` }}>
        {texto}
        {children}
      </div>
    </div>
  );
};

// ---------- centelleo «como por arte de magia»: estrellitas de 4 puntas que titilan alrededor de un punto ----------
export const Centelleo: React.FC<{ x: number; y: number; desde: number; radio?: number; cantidad?: number; color?: string; duracion?: number; tam?: number; semilla?: string }> = ({ x, y, desde, radio = 260, cantidad = 12, color = "#FFFFFF", duracion = 40, tam = 34, semilla = "cent" }) => {
  const f = useCurrentFrame();
  if (f < desde || f > desde + duracion + 20) return null;
  return (
    <svg width={10} height={10} viewBox="-5 -5 10 10" style={{ position: "absolute", left: x - 5, top: y - 5, overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: cantidad }, (_, i) => {
        const t0 = desde + random(`${semilla}t${i}`) * duracion * 0.7;
        const u = limitar((f - t0) / 18);
        if (u <= 0 || u >= 1) return null;
        const a = random(`${semilla}a${i}`) * Math.PI * 2;
        const r = radio * (0.3 + 0.7 * random(`${semilla}r${i}`));
        const s = Math.sin(u * Math.PI) * tam * (0.6 + 0.6 * random(`${semilla}s${i}`));
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.7;
        return (
          <g key={i} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(u * 90).toFixed(1)})`}>
            <path d={`M 0 ${-s} Q ${s * 0.16} ${-s * 0.16} ${s} 0 Q ${s * 0.16} ${s * 0.16} 0 ${s} Q ${-s * 0.16} ${s * 0.16} ${-s} 0 Q ${-s * 0.16} ${-s * 0.16} 0 ${-s} Z`} fill={color} style={{ filter: `drop-shadow(0 0 ${(s * 0.4).toFixed(1)}px ${color})` }} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- ventana «rayos X»: círculo que muestra lo que pasa debajo (hijos con (0,0) en el centro); `e` 0..1 la abre con rebote ----------
export const VentanaRayos: React.FC<{ x: number; y: number; r: number; e: number; color?: string; etiqueta?: string; children: React.ReactNode }> = ({ x, y, r, e, color = COLOR.celeste, etiqueta, children }) => {
  if (e <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, scale: String(0.3 + 0.7 * CURVA.rebote(limitar(e))), opacity: limitar(e * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: "radial-gradient(circle, #13294A 0%, #081426 100%)", border: `8px solid ${color}`, boxShadow: `0 0 40px ${color}88, inset 0 0 40px rgba(0,0,0,0.6)` }}>
        <div style={{ position: "absolute", left: r, top: r }}>{children}</div>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(120,220,255,0.06) 0 3px, transparent 3px 7px)" }} />
      </div>
      {etiqueta ? (
        <div style={{ position: "absolute", left: r, top: -18, translate: "-50% 0", padding: "4px 16px", borderRadius: 999, background: color, color: tintaSobre(color), fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 26, letterSpacing: 2, whiteSpace: "nowrap" }}>{etiqueta}</div>
      ) : null}
    </div>
  );
};

// ---------- alerta roja que late (banner arriba): título y bajada que aparece en `desdeSub` ----------
export const Alerta: React.FC<{ texto: string; sub?: string; desde: number; desdeSub?: number; y?: number }> = ({ texto, sub, desde, desdeSub = 0, y = 268 }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const late = 0.5 + 0.5 * Math.sin((f - desde) / 3.2);
  const s = tramoK(f, desdeSub, desdeSub + 8);
  return (
    <div style={{ position: "absolute", left: 540, top: y, translate: "-50% -50%", ...estiloEntrada(f, desde, "pop", 10) }}>
      <div style={{ padding: "12px 30px 14px", borderRadius: 26, background: "rgba(40,6,10,0.94)", border: `6px solid rgba(255,${Math.round(60 + 60 * late)},${Math.round(60 + 40 * late)},1)`, boxShadow: `0 0 ${20 + 30 * late}px rgba(255,60,60,0.7), 0 14px 30px rgba(0,0,0,0.5)`, textAlign: "center", whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: "#FF5E5B", letterSpacing: 0.5 }}>{texto}</div>
        {sub && s > 0 ? <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 36, color: COLOR.tintaClara, marginTop: 4, opacity: s }}>{sub}</div> : null}
      </div>
    </div>
  );
};
