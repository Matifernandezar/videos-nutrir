// Kit de gráficos explicativos: paneles, barras, líneas que se dibujan, contadores y llamadas.
// Mismo lenguaje en todos los videos: fondo profundo con grilla, un color de acento por idea, todo entra animado.
import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, rgb, tintaSobre } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { CURVA, limitar, ruido, tramoK } from "./animacion";

type P2 = [number, number];

// Fondo de los paneles de "pausa" / mecanismo: degradado profundo, grilla de puntos, halo del color de la idea y partículas.
export const FondoPanel: React.FC<{ opacidad?: number; acento?: string; centro?: P2; children?: React.ReactNode }> = ({ opacidad = 1, acento = rgb(COLOR.acento), centro = [540, 760], children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: opacidad }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${centro[0]}px ${centro[1]}px, #24381A 0%, ${COLOR.pausa} 55%, #0F190B 100%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(226,188,126,0.14) 2px, transparent 2.5px)", backgroundSize: "54px 54px", backgroundPosition: `${(f * 0.15) % 54}px ${(f * 0.1) % 54}px`, maskImage: `radial-gradient(circle at ${centro[0]}px ${centro[1]}px, #000 0%, transparent 75%)`, WebkitMaskImage: `radial-gradient(circle at ${centro[0]}px ${centro[1]}px, #000 0%, transparent 75%)` }} />
      <div style={{ position: "absolute", left: centro[0] - 520, top: centro[1] - 520, width: 1040, height: 1040, borderRadius: "50%", background: `radial-gradient(circle, rgba(${acento},${(0.16 + 0.03 * ruido(f, 4, 0.7)).toFixed(3)}) 0%, rgba(${acento},0) 62%)`, mixBlendMode: "screen" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 18 }, (_, i) => {
          const x = random(`fp-x${i}`) * 1080 + ruido(f, i, 0.4) * 30;
          const y = ((random(`fp-y${i}`) * 1920 - f * (0.3 + random(`fp-v${i}`) * 0.5)) % 1920 + 1920) % 1920;
          return <circle key={i} cx={x} cy={y} r={2 + random(`fp-r${i}`) * 3} fill={`rgba(${acento},${(0.12 + 0.2 * Math.max(0, Math.sin(f / 20 + i))).toFixed(3)})`} />;
        })}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

// Entrada "pop": aparece con resorte desde abajo. Devuelve estilos listos para aplicar.
export const usePop = (desde: number, opciones: { distancia?: number; rebote?: number } = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame: frame - desde, fps, config: { damping: opciones.rebote ?? 13, stiffness: 140, mass: 0.7 } });
  return { visible: frame >= desde, e, estilo: { opacity: limitar(e * 1.6), translate: `0px ${(1 - e) * (opciones.distancia ?? 30)}px`, scale: String(0.86 + 0.14 * e) } as React.CSSProperties };
};

// Contador que sube hasta `valor` (con decimales y sufijo opcionales).
export const Contador: React.FC<{ valor: number; desde: number; duracion?: number; decimales?: number; prefijo?: string; sufijo?: string; estilo?: React.CSSProperties }> = ({ valor, desde, duracion = 24, decimales = 0, prefijo = "", sufijo = "", estilo }) => {
  const f = useCurrentFrame();
  const v = valor * tramoK(f, desde, desde + duracion, CURVA.entra);
  return <span style={{ fontVariantNumeric: "tabular-nums", ...estilo }}>{`${prefijo}${v.toFixed(decimales).replace(".", ",")}${sufijo}`}</span>;
};

// Barra horizontal con etiqueta y valor; crece con rebote y deja un brillo en la punta.
export const BarraDato: React.FC<{ etiqueta: string; valor: number; desde: number; color?: string; x: number; y: number; ancho: number; alto?: number; texto?: string; tamano?: number }> = ({ etiqueta, valor, desde, color = COLOR.celeste, x, y, ancho, alto = 36, texto, tamano = 40 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame: f - desde - 4, fps, config: { damping: 15, stiffness: 90, mass: 0.9 } });
  const aparece = tramoK(f, desde, desde + 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: ancho, opacity: aparece, translate: `0px ${(1 - aparece) * 16}px` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tamano, color: COLOR.tintaClara, marginBottom: 10 }}>
        <span>{etiqueta}</span>
        {texto ? <span style={{ color, fontWeight: 900 }}>{texto}</span> : null}
      </div>
      <div style={{ height: alto, borderRadius: alto / 2, background: "rgba(255,255,255,0.1)", boxShadow: "inset 0 2px 6px rgba(0,0,0,0.4)", overflow: "hidden" }}>
        <div style={{ position: "relative", width: `${limitar(valor * e, 0, 1) * 100}%`, height: "100%", borderRadius: alto / 2, background: `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 22px ${color}88` }}>
          <div style={{ position: "absolute", left: 6, right: 6, top: 4, height: alto * 0.28, borderRadius: alto, background: "rgba(255,255,255,0.28)" }} />
        </div>
      </div>
    </div>
  );
};

// Columna vertical (para comparar 2–4 valores). (x, y) = centro de la base.
export const ColumnaDato: React.FC<{ etiqueta: string; valor: number; desde: number; color?: string; x: number; y: number; altoMax: number; ancho?: number; texto?: string }> = ({ etiqueta, valor, desde, color = COLOR.celeste, x, y, altoMax, ancho = 150, texto }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame: f - desde, fps, config: { damping: 13, stiffness: 100, mass: 0.9 } });
  const h = altoMax * valor * e;
  return (
    <>
      <div style={{ position: "absolute", left: x - ancho / 2, top: y - h, width: ancho, height: h, borderRadius: "18px 18px 0 0", background: `linear-gradient(180deg, ${color}, ${color}AA)`, boxShadow: `0 0 30px ${color}55`, opacity: f >= desde ? 1 : 0 }}>
        <div style={{ position: "absolute", left: 10, top: 10, width: ancho * 0.22, bottom: 0, borderRadius: 12, background: "rgba(255,255,255,0.18)" }} />
      </div>
      {texto ? <div style={{ position: "absolute", left: x - 150, width: 300, top: y - h - 62, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color, opacity: tramoK(f, desde + 10, desde + 18) }}>{texto}</div> : null}
      <div style={{ position: "absolute", left: x - 160, width: 320, top: y + 18, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 34, color: COLOR.tintaClara, opacity: tramoK(f, desde - 2, desde + 6), whiteSpace: "nowrap" }}>{etiqueta}</div>
    </>
  );
};

// Trazo SVG que se dibuja (curvas de gráficos, flechas, contornos). Va dentro de un <svg>.
export const Trazo: React.FC<{ d: string; desde: number; duracion?: number; color?: string; grosor?: number; brillo?: boolean; punteado?: boolean }> = ({ d, desde, duracion = 24, color = COLOR.lima, grosor = 8, brillo = true, punteado = false }) => {
  const f = useCurrentFrame();
  const u = tramoK(f, desde, desde + duracion, CURVA.suave);
  if (u <= 0) return null;
  return (
    <>
      {brillo ? <path d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - u} stroke={color} strokeWidth={grosor * 3} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.18} /> : null}
      {punteado ? (
        <path d={d} stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round" strokeDasharray={`${grosor * 0.6} ${grosor * 2.4}`} opacity={u} />
      ) : (
        <path d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - u} stroke={color} strokeWidth={grosor} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </>
  );
};

// Ejes de un gráfico (se dibujan). Va dentro de un <svg>.
export const Ejes: React.FC<{ x0: number; y0: number; x1: number; y1: number; desde: number; etiquetaX?: string; etiquetaY?: string }> = ({ x0, y0, x1, y1, desde, etiquetaX, etiquetaY }) => {
  const f = useCurrentFrame();
  const o = tramoK(f, desde + 8, desde + 16);
  return (
    <>
      <Trazo d={`M ${x0} ${y1} L ${x0} ${y0} L ${x1} ${y0}`} desde={desde} duracion={16} color={COLOR.tintaClaraSuave} grosor={4} brillo={false} />
      {[0.25, 0.5, 0.75].map((u) => (
        <line key={u} x1={x0} x2={x1} y1={y0 + (y1 - y0) * u} y2={y0 + (y1 - y0) * u} stroke="rgba(175,192,216,0.14)" strokeWidth={2} opacity={o} />
      ))}
      {etiquetaX ? <text x={x1} y={y0 + 40} textAnchor="end" fontFamily="Inter" fontWeight={700} fontSize={26} fill={COLOR.tintaClaraSuave} opacity={o}>{etiquetaX}</text> : null}
      {etiquetaY ? <text x={x0} y={y1 - 18} fontFamily="Inter" fontWeight={800} fontSize={30} fill={COLOR.tintaClara} opacity={o}>{etiquetaY}</text> : null}
    </>
  );
};

// Llamada: un punto marcado, una línea que se dibuja y una etiqueta que aparece al final.
export const Llamada: React.FC<{ punto: P2; etiqueta: P2; texto: string; desde: number; color?: string; tamano?: number }> = ({ punto, etiqueta, texto, desde, color = COLOR.celeste, tamano = 34 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame: f - desde - 10, fps, config: { damping: 12, stiffness: 140, mass: 0.7 } });
  if (f < desde) return null;
  const aLaDerecha = etiqueta[0] >= punto[0];
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <circle cx={punto[0]} cy={punto[1]} r={10 + 14 * ((f - desde) % 40) / 40} stroke={color} strokeWidth={4} fill="none" opacity={1 - ((f - desde) % 40) / 40} />
        <circle cx={punto[0]} cy={punto[1]} r={9} fill={color} />
        <Trazo d={`M ${punto[0]} ${punto[1]} L ${etiqueta[0]} ${etiqueta[1]}`} desde={desde} duracion={10} color={color} grosor={4} brillo={false} />
      </svg>
      <div style={{ position: "absolute", left: etiqueta[0], top: etiqueta[1], translate: `${aLaDerecha ? "0%" : "-100%"} -50%`, scale: String(0.7 + 0.3 * e), opacity: limitar(e * 1.5), transformOrigin: aLaDerecha ? "0% 50%" : "100% 50%", padding: `${tamano * 0.24}px ${tamano * 0.5}px`, borderRadius: 16, background: COLOR.panelFuerte, border: `3px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tamano, color: COLOR.tinta, whiteSpace: "nowrap", boxShadow: `0 10px 30px rgba(0,0,0,0.45), 0 0 22px ${color}33` }}>
        {texto}
      </div>
    </>
  );
};

// Anillo de progreso con número al centro (porcentajes, "x de cada 10"). (x, y) = centro.
export const Anillo: React.FC<{ x: number; y: number; radio?: number; valor: number; desde: number; color?: string; texto?: string }> = ({ x, y, radio = 120, valor, desde, color = COLOR.lima, texto }) => {
  const f = useCurrentFrame();
  const u = valor * tramoK(f, desde, desde + 30, CURVA.entra);
  const c = 2 * Math.PI * radio;
  return (
    <div style={{ position: "absolute", left: x - radio - 20, top: y - radio - 20, width: radio * 2 + 40, height: radio * 2 + 40, opacity: tramoK(f, desde - 4, desde + 4) }}>
      <svg width={radio * 2 + 40} height={radio * 2 + 40} viewBox={`${-radio - 20} ${-radio - 20} ${radio * 2 + 40} ${radio * 2 + 40}`} style={{ rotate: "-90deg" }}>
        <circle r={radio} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={22} />
        <circle r={radio} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${c * u} ${c}`} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: radio * 0.5, color: COLOR.tintaClara }}>{texto ?? `${Math.round(u * 100)} %`}</div>
    </div>
  );
};

// Chip / píldora de dato con entrada pop (versión del kit de <Rotulo>).
export const Dato: React.FC<{ texto: string; x: number; y: number; desde: number; hasta?: number; color?: string; tamano?: number; relleno?: boolean }> = ({ texto, x, y, desde, hasta, color = COLOR.lima, tamano = 36, relleno = false }) => {
  const f = useCurrentFrame();
  const pop = usePop(desde);
  if (!pop.visible) return null;
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>
      <div style={{ ...pop.estilo, opacity: Number(pop.estilo.opacity) * sale, padding: `${tamano * 0.26}px ${tamano * 0.6}px`, borderRadius: 999, background: relleno ? color : COLOR.panelFuerte, border: `${Math.max(3, tamano * 0.08)}px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tamano, color: relleno ? tintaSobre(color) : COLOR.tinta, whiteSpace: "nowrap", boxShadow: `0 10px 30px rgba(0,0,0,0.45), 0 0 24px ${color}44` }}>
        {texto}
      </div>
    </div>
  );
};

// ---------- línea de tiempo horizontal con hitos (años, «antes / después», «hoy») ----------
// La línea se dibuja de x0 a x1 según `avance` (0..1). Cada hito aparece en su `desde`: título arriba del nodo y texto
// (puede tener dos renglones con \n) debajo. Los hitos todavía no revelados quedan como un punto hueco.
export type Hito = { u: number; titulo: string; texto?: string; desde: number; color?: string };
export const LineaDeTiempo: React.FC<{ x0: number; x1: number; y: number; avance: number; hitos: Hito[]; color?: string; tamano?: number }> = ({ x0, x1, y, avance, hitos, color = COLOR.celeste, tamano = 46 }) => {
  const f = useCurrentFrame();
  const largo = x1 - x0;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="rgba(175,192,216,0.22)" strokeWidth={6} strokeLinecap="round" strokeDasharray="2 16" />
        <line x1={x0} y1={y} x2={x0 + largo * limitar(avance)} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
        {hitos.map((h, i) => {
          const cx = x0 + largo * h.u;
          const e = tramoK(f, h.desde, h.desde + 9, CURVA.rebote);
          const c = h.color ?? color;
          const late = f >= h.desde ? ((f - h.desde) % 44) / 44 : 0;
          return (
            <g key={i}>
              <circle cx={cx} cy={y} r={11} fill={COLOR.pausa} stroke="rgba(197,207,174,0.5)" strokeWidth={4} />
              {f >= h.desde ? (
                <>
                  <circle cx={cx} cy={y} r={18 + 26 * late} fill="none" stroke={c} strokeWidth={4} opacity={0.7 * (1 - late)} />
                  <circle cx={cx} cy={y} r={20 * e} fill={c} stroke={COLOR.pausa} strokeWidth={5} />
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
      {hitos.map((h, i) => {
        if (f < h.desde) return null;
        const cx = x0 + largo * h.u;
        const e = tramoK(f, h.desde, h.desde + 10, CURVA.rebote);
        const c = h.color ?? color;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: cx, top: y - 34, translate: "-50% -100%", scale: String(0.5 + 0.5 * e), opacity: limitar(e * 1.6), transformOrigin: "50% 100%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, color: c, whiteSpace: "nowrap", textShadow: `0 4px 0 rgba(0,0,0,0.5), 0 0 22px ${c}77` }}>{h.titulo}</div>
            {h.texto ? (
              <div style={{ position: "absolute", left: cx, top: y + 36, translate: "-50% 0%", opacity: tramoK(f, h.desde + 4, h.desde + 12), fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tamano * 0.6, lineHeight: 1.18, color: COLOR.tinta, textAlign: "center", whiteSpace: "pre", padding: "6px 12px", borderRadius: 14, background: COLOR.panelFuerte, border: `3px solid ${c}` }}>{h.texto}</div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

// Medidor de aguja (semicírculo): presión, ritmo, dosis, riesgo… (x, y) = eje de la aguja. `valor` 0..1 (izquierda → derecha).
// `colores` = degradé del arco de izquierda a derecha (2 o 3 colores hex). `tiembla` 0..1 hace vibrar la aguja.
const mezclaHex = (a: string, b: string, u: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * limitar(u))).join(",")})`;
};
export const Medidor: React.FC<{ x: number; y: number; radio?: number; valor: number; o?: number; colores?: string[]; titulo?: string; izquierda?: string; derecha?: string; tiembla?: number; tamano?: number }> = ({ x, y, radio = 160, valor, o = 1, colores = [COLOR.celeste, "#FF5E5B"], titulo, izquierda, derecha, tiembla = 0, tamano = 28 }) => {
  const f = useCurrentFrame();
  const N = 26;
  const v = limitar(valor + tiembla * 0.025 * ruido(f, 5, 9));
  const ang = Math.PI * (1 - v);
  const color = (u: number) => (colores.length === 3 ? (u < 0.5 ? mezclaHex(colores[0], colores[1], u * 2) : mezclaHex(colores[1], colores[2], u * 2 - 1)) : mezclaHex(colores[0], colores[colores.length - 1], u));
  const pt = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(-Math.sin(a) * r).toFixed(1)}`;
  const m = radio + 30;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, pointerEvents: "none" }}>
      <svg width={m * 2} height={m + 50} viewBox={`${-m} ${-m} ${m * 2} ${m + 50}`} style={{ position: "absolute", left: -m, top: -m, overflow: "visible" }}>
        <path d={`M ${pt(Math.PI, radio + 16)} A ${radio + 16} ${radio + 16} 0 0 1 ${pt(0, radio + 16)} L ${pt(0, radio * 0.2)} L ${pt(Math.PI, radio * 0.2)} Z`} fill="rgba(24,38,18,0.92)" stroke="rgba(250,245,232,0.35)" strokeWidth={3} />
        {Array.from({ length: N }, (_, i) => {
          const a0 = Math.PI * (1 - i / N) - 0.012;
          const a1 = Math.PI * (1 - (i + 1) / N) + 0.012;
          return <path key={i} d={`M ${pt(a0, radio)} A ${radio} ${radio} 0 0 1 ${pt(a1, radio)}`} stroke={color((i + 0.5) / N)} strokeWidth={radio * 0.16} fill="none" opacity={0.9} />;
        })}
        {[0, 0.25, 0.5, 0.75, 1].map((u) => (
          <path key={u} d={`M ${pt(Math.PI * (1 - u), radio * 0.8)} L ${pt(Math.PI * (1 - u), radio * 0.7)}`} stroke="rgba(244,247,251,0.6)" strokeWidth={4} strokeLinecap="round" />
        ))}
        <path d={`M ${pt(ang + Math.PI / 2, 9)} L ${pt(ang, radio * 0.86)} L ${pt(ang - Math.PI / 2, 9)} Z`} fill={COLOR.tintaClara} style={{ filter: `drop-shadow(0 0 8px ${color(v)})` }} />
        <circle r={16} fill={COLOR.tintaClara} />
        <circle r={7} fill={COLOR.pausa} />
        {titulo ? <text y={-radio * 0.36} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={tamano} fill={COLOR.tintaClara}>{titulo}</text> : null}
        {izquierda ? <text x={-radio} y={38} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={tamano * 0.86} fill={color(0)}>{izquierda}</text> : null}
        {derecha ? <text x={radio} y={38} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={tamano * 0.86} fill={color(1)}>{derecha}</text> : null}
      </svg>
    </div>
  );
};

// ---------- globo de diálogo (o de pensamiento) con cola hacia quien habla ----------
// (x, y) = centro del globo; `cola` = punto al que apunta (la boca o la cabeza). `pensamiento` cambia la cola por burbujitas.
export const GloboHabla: React.FC<{ x: number; y: number; cola: P2; desde: number; hasta?: number; children: React.ReactNode; color?: string; fondo?: string; tinta?: string; tamano?: number; ancho?: number; pensamiento?: boolean }> = ({ x, y, cola, desde, hasta, children, color = COLOR.lima, fondo = COLOR.fondoAlto, tinta = COLOR.tinta, tamano = 44, ancho, pensamiento = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < desde) return null;
  const e = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 150, mass: 0.7 } });
  const sale = hasta === undefined ? 1 : 1 - tramoK(f, hasta, hasta + 8, CURVA.sale);
  const ang = Math.atan2(cola[1] - y, cola[0] - x);
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  const base: P2 = [x + Math.cos(ang) * 40, y + Math.sin(ang) * 40];
  const punta: P2 = [x + (cola[0] - x) * 0.82, y + (cola[1] - y) * 0.82];
  const tri = `M ${base[0] + nx * 30} ${base[1] + ny * 30} L ${punta[0]} ${punta[1]} L ${base[0] - nx * 30} ${base[1] - ny * 30} Z`;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: limitar(e * 1.6) * sale, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {pensamiento ? (
          [0.55, 0.72, 0.86].map((u, i) => <circle key={i} cx={x + (cola[0] - x) * u} cy={y + (cola[1] - y) * u} r={22 - i * 6} fill={fondo} stroke={color} strokeWidth={4} />)
        ) : (
          <path d={tri} fill={fondo} stroke={color} strokeWidth={6} strokeLinejoin="round" />
        )}
      </svg>
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(0.5 + 0.5 * e), width: ancho, padding: `${tamano * 0.4}px ${tamano * 0.7}px`, borderRadius: tamano * 0.9, background: fondo, border: `6px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, lineHeight: 1.12, color: tinta, textAlign: "center", whiteSpace: ancho ? "normal" : "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.45)" }}>
        {children}
      </div>
      {pensamiento ? null : (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={`M ${base[0] + nx * 22} ${base[1] + ny * 22} L ${x + (cola[0] - x) * 0.5} ${y + (cola[1] - y) * 0.5} L ${base[0] - nx * 22} ${base[1] - ny * 22} Z`} fill={fondo} opacity={Math.hypot(cola[0] - x, cola[1] - y) > 130 ? 1 : 0} />
        </svg>
      )}
    </div>
  );
};
