// Kit «micro»: lo que se ve con microscopio o lupa y los estados de la materia que se degrada.
// VistaMicroscopio (círculo con retícula y escala), Tricoma (glándula con cabeza de resina que puede reventar),
// CampoTricomas (superficie vegetal con muchos tricomas), ColoniaMoho (hifas + conidióforos tipo Aspergillus
// que crecen y sueltan esporas), NubeGas (nube densa que se expande), Termometro y Gotas (humedad/condensación).
// Los <g> (Tricoma, CampoTricomas, ColoniaMoho, Gotas) van dentro de un <svg> o de un `Icono` del kit.
import React from "react";
import { random } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";

import { COLOR } from "../../marca/tema";
type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rango = (x: number, a: number, b: number) => lim((x - a) / (b - a));
const suave = (u: number) => u * u * (3 - 2 * u);
const mezclaColor = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * lim(u))).join(",")})`;
};

// ---------- vista de microscopio ----------
// (x, y) = centro; los hijos se dibujan con (0, 0) en el centro del círculo. `luz` = color del fondo iluminado.
export const VistaMicroscopio: React.FC<{ x: number; y: number; radio?: number; o?: number; escala?: string; aumento?: string; luz?: [string, string]; reticula?: boolean; children?: React.ReactNode }> = ({ x, y, radio = 380, o = 1, escala = "50 µm", aumento, luz = ["#E9F6FF", "#7FA6C9"], reticula = true, children }) => (
  <div style={{ position: "absolute", left: x - radio, top: y - radio, width: radio * 2, height: radio * 2, opacity: o, pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: -radio * 0.07, borderRadius: "50%", background: "conic-gradient(from 200deg, #2A3242, #8D99AE, #3A4356, #C7D0DE, #2A3242)", boxShadow: "0 24px 60px rgba(0,0,0,0.6)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", background: `radial-gradient(circle at 45% 40%, ${luz[0]} 0%, ${luz[1]} 100%)` }}>
      <div style={{ position: "absolute", left: radio, top: radio, width: 0, height: 0 }}>{children}</div>
      {reticula ? (
        <svg width={radio * 2} height={radio * 2} style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${radio} ${radio * 0.12} L ${radio} ${radio * 1.88} M ${radio * 0.12} ${radio} L ${radio * 1.88} ${radio}`} stroke="rgba(24,38,18,0.22)" strokeWidth={2} strokeDasharray="10 8" />
          <circle cx={radio} cy={radio} r={radio * 0.5} fill="none" stroke="rgba(24,38,18,0.14)" strokeWidth={2} />
        </svg>
      ) : null}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,0,0,0) 62%, rgba(4,10,22,0.55) 88%, rgba(4,10,22,0.92) 100%)" }} />
      <div style={{ position: "absolute", left: radio * 0.28, top: radio * 0.14, width: radio * 0.8, height: radio * 0.3, borderRadius: "50%", background: "linear-gradient(170deg, rgba(255,255,255,0.28), rgba(255,255,255,0))", rotate: "-24deg" }} />
      {escala ? (
        <div style={{ position: "absolute", left: radio * 1.18, top: radio * 1.6, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ width: radio * 0.32, height: 7, borderRadius: 4, background: COLOR.pausa, boxShadow: "0 0 0 2px rgba(255,255,255,0.6)" }} />
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: Math.max(18, radio * 0.07), color: COLOR.pausa, textShadow: "0 0 6px rgba(255,255,255,0.8)" }}>{escala}</div>
        </div>
      ) : null}
    </div>
    {aumento ? (
      <div style={{ position: "absolute", left: radio * 1.52, top: radio * 0.02, padding: "6px 16px", borderRadius: 999, background: COLOR.panelFuerte, border: `3px solid ${COLOR.secundario}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: Math.max(22, radio * 0.07), color: COLOR.tinta }}>{aumento}</div>
    ) : null}
  </div>
);

// ---------- tricoma glandular ----------
// (0, 0) = base del pie sobre la superficie; la cabeza queda arriba (−alto). `revienta` 0..1: la cabeza se aplasta,
// se parte en pedazos y la resina salpica. `tono` 0..1: resina transparente → ámbar/marrón (oxidada).
// `capsulas`: muestra adentro las bolitas de compuestos (lima = THC, naranja = terpenos). `brillo` = destello.
export const Tricoma: React.FC<{ alto?: number; revienta?: number; tono?: number; capsulas?: boolean; brillo?: number; t?: number; rot?: number; semilla?: string; aplasta?: number }> = ({ alto = 120, revienta = 0, tono = 0, capsulas = true, brillo = 0.5, t = 0, rot = 0, semilla = "tr", aplasta }) => {
  const r = alto * 0.3;
  const squash = aplasta ?? lim(revienta / 0.35);
  const roto = rango(revienta, 0.32, 1);
  const vaiven = Math.sin(t / 22 + random(`${semilla}v`) * 6) * 2;
  const doblez = (random(`${semilla}d`) > 0.5 ? 1 : -1) * 38 * suave(rango(revienta, 0.25, 0.8));
  const altoPie = alto * (1 - 0.45 * squash);
  const cabeza: P2 = [0, -altoPie - r * (1 - 0.35 * squash)];
  const resina = mezclaColor("#FFF6D8", "#B5651D", tono);
  const borde = mezclaColor("#9FB4C8", "#7A4A1E", tono);
  const n = 7;
  return (
    <g transform={`rotate(${rot + vaiven * (1 - squash) + doblez})`}>
      {/* pie multicelular */}
      <path d={`M ${-alto * 0.09} 0 Q ${-alto * 0.07} ${-altoPie * 0.5} ${-alto * 0.05} ${-altoPie} L ${alto * 0.05} ${-altoPie} Q ${alto * 0.07} ${-altoPie * 0.5} ${alto * 0.09} 0 Z`} fill="#D3E9B7" stroke="#8DB46A" strokeWidth={2} opacity={0.95} />
      {[0.33, 0.66].map((u) => (
        <path key={u} d={`M ${-alto * 0.075} ${-altoPie * u} Q 0 ${-altoPie * u + 4} ${alto * 0.075} ${-altoPie * u}`} stroke="#8DB46A" strokeWidth={1.6} fill="none" opacity={0.7} />
      ))}
      {roto <= 0 ? (
        <g transform={`translate(${cabeza[0]} ${cabeza[1]}) scale(${1 + 0.3 * squash} ${1 - 0.4 * squash})`}>
          <circle r={r * 1.5} fill={`rgba(255,250,220,${0.25 * brillo})`} />
          <circle r={r} fill={resina} opacity={0.55} stroke={borde} strokeWidth={2.4} />
          {capsulas
            ? Array.from({ length: n }, (_, i) => {
                const a = random(`${semilla}a${i}`) * Math.PI * 2;
                const d = r * (0.15 + 0.55 * random(`${semilla}d${i}`));
                const cx = Math.cos(a + t / 60) * d;
                const cy = Math.sin(a + t / 60) * d;
                const thc = i % 2 === 0;
                return <circle key={i} cx={cx} cy={cy} r={r * (thc ? 0.2 : 0.15)} fill={thc ? mezclaColor("#B6F23E", "#8A5A1E", tono) : mezclaColor("#FFA94D", "#7A4A1E", tono)} stroke="rgba(0,0,0,0.25)" strokeWidth={1.2} />;
              })
            : null}
          <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.32} ry={r * 0.2} fill="#FFFFFF" opacity={0.8} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.4})`} />
          <circle cx={r * 0.42} cy={r * 0.35} r={r * 0.08} fill="#FFFFFF" opacity={0.6} />
        </g>
      ) : (
        <g transform={`translate(${cabeza[0]} ${cabeza[1]})`}>
          {/* pedazos de la membrana que vuelan */}
          {Array.from({ length: 5 }, (_, i) => {
            const a = -Math.PI / 2 + (i - 2) * 0.9 + (random(`${semilla}p${i}`) - 0.5) * 0.4;
            const d = r * (0.3 + 1.6 * suave(roto));
            const caida = r * 1.4 * roto * roto;
            const a0 = a - 0.5;
            const a1 = a + 0.5;
            const pts = [[0, 0], [Math.cos(a0) * r, Math.sin(a0) * r], [Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05], [Math.cos(a1) * r, Math.sin(a1) * r]];
            return (
              <path key={i} d={`M ${pts.map(([px, py]) => `${(px * 0.6).toFixed(1)} ${(py * 0.6).toFixed(1)}`).join(" L ")} Z`} transform={`translate(${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d + caida).toFixed(1)}) rotate(${(roto * 160 * (i % 2 ? 1 : -1)).toFixed(1)})`} fill={resina} opacity={0.5 * (1 - roto * 0.7)} stroke={borde} strokeWidth={2} />
            );
          })}
          {/* resina y compuestos que salpican y se derraman */}
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI * (0.15 + 0.7 * random(`${semilla}g${i}`)) + Math.PI;
            const v = r * (0.8 + 1.8 * random(`${semilla}w${i}`));
            const px = Math.cos(a) * v * roto;
            const py = Math.sin(a) * v * roto * 0.6 + r * 2.6 * roto * roto;
            const thc = i % 2 === 0;
            return <circle key={i} cx={px} cy={py} r={r * (0.13 + 0.1 * random(`${semilla}s${i}`))} fill={thc ? mezclaColor("#B6F23E", "#8A5A1E", tono) : mezclaColor("#FFA94D", "#7A4A1E", tono)} opacity={0.95 - 0.3 * roto} />;
          })}
          <ellipse cx={0} cy={r * 0.4 + r * 1.2 * roto} rx={r * (0.5 + 0.9 * roto)} ry={r * 0.22} fill={resina} opacity={0.6} />
        </g>
      )}
    </g>
  );
};

// ---------- superficie vegetal con tricomas ----------
// (0, 0) = centro de la línea de superficie; la epidermis (células) va hacia abajo hasta `profundo`.
// `revienta(i)` permite reventarlos de a uno (p. ej. según donde pasa la placa); `aplaste` 0..1 = qué tan abajo llegó la placa.
export const CampoTricomas: React.FC<{ ancho?: number; n?: number; alto?: number; profundo?: number; revienta?: number | ((i: number, x: number) => number); tono?: number; brillo?: number; t?: number; semilla?: string; marchito?: number; hojaColor?: [string, string] }> = ({ ancho = 700, n = 9, alto = 150, profundo = 220, revienta = 0, tono = 0, brillo = 0.5, t = 0, semilla = "ct", marchito = 0, hojaColor = ["#5FB65A", "#2F7A36"] }) => {
  const c0 = mezclaColor(hojaColor[0], "#6B5A2A", marchito);
  const c1 = mezclaColor(hojaColor[1], "#3E3218", marchito);
  const celdas: React.ReactNode[] = [];
  const filas = 3;
  const w = 74;
  for (let fila = 0; fila < filas; fila++) {
    const desfase = fila % 2 ? w / 2 : 0;
    for (let x = -ancho / 2 - w + desfase; x < ancho / 2 + w; x += w) {
      const y0 = 8 + fila * (profundo / filas);
      celdas.push(<rect key={`${fila}-${x}`} x={x + 3} y={y0} width={w - 6} height={profundo / filas - 6} rx={18} fill={fila === 0 ? c0 : c1} opacity={0.9 - fila * 0.15} stroke="rgba(0,0,0,0.18)" strokeWidth={2} />);
    }
  }
  return (
    <g>
      <rect x={-ancho / 2 - 80} y={0} width={ancho + 160} height={profundo + 20} fill={c1} />
      {celdas}
      <path d={`M ${-ancho / 2 - 80} 2 L ${ancho / 2 + 80} 2`} stroke={mezclaColor("#B8E68A", "#8A7A3A", marchito)} strokeWidth={6} />
      {Array.from({ length: n }, (_, i) => {
        const x = -ancho / 2 + (ancho * (i + 0.5)) / n + (random(`${semilla}x${i}`) - 0.5) * (ancho / n) * 0.5;
        const h = alto * (0.75 + 0.4 * random(`${semilla}h${i}`));
        const rv = typeof revienta === "function" ? revienta(i, x) : revienta;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} 4)`}>
            <Tricoma alto={h} revienta={rv} tono={tono} brillo={brillo} t={t} rot={(random(`${semilla}r${i}`) - 0.5) * 16} semilla={`${semilla}${i}`} />
          </g>
        );
      })}
      {/* pelitos no glandulares (puntiagudos) */}
      {Array.from({ length: Math.round(n * 0.7) }, (_, i) => {
        const x = -ancho / 2 + (ancho * (i + 1)) / (n * 0.7 + 1);
        const h = alto * 0.45;
        return <path key={`p${i}`} d={`M ${x - 6} 4 Q ${x + 4} ${-h * 0.5} ${x + 16} ${-h} Q ${x + 6} ${-h * 0.45} ${x + 6} 4 Z`} fill="#E6F2D2" opacity={0.75} />;
      })}
    </g>
  );
};

// ---------- colonia de moho (hifas + conidióforos tipo Aspergillus) ----------
// (0, 0) = centro de la base. `crece` 0..1: hifas → pies → cabezas con cadenas de esporas. `esporas` 0..1: se sueltan y flotan.
export const ColoniaMoho: React.FC<{ ancho?: number; alto?: number; crece: number; esporas?: number; t?: number; color?: string; n?: number; semilla?: string }> = ({ ancho = 400, alto = 220, crece, esporas = 0, t = 0, color = "#7FA36A", n = 5, semilla = "mo" }) => {
  const hifas = rango(crece, 0, 0.45);
  const pies = rango(crece, 0.25, 0.75);
  const cabezas = rango(crece, 0.6, 1);
  return (
    <g>
      {/* red de hifas sobre la superficie */}
      {Array.from({ length: 9 }, (_, i) => {
        const x0 = -ancho / 2 + ancho * random(`${semilla}hx${i}`);
        const largo = ancho * (0.25 + 0.3 * random(`${semilla}hl${i}`)) * hifas;
        const dir = random(`${semilla}hd${i}`) > 0.5 ? 1 : -1;
        const d = `M ${x0.toFixed(1)} 0 q ${(dir * largo * 0.5).toFixed(1)} ${(-14 - 10 * random(`${semilla}hy${i}`)).toFixed(1)} ${(dir * largo).toFixed(1)} ${(-4).toFixed(1)}`;
        return hifas > 0.02 ? <path key={i} d={d} stroke="#E8EEDF" strokeWidth={3} fill="none" opacity={0.85} strokeLinecap="round" /> : null;
      })}
      {Array.from({ length: n }, (_, i) => {
        const x = -ancho / 2 + (ancho * (i + 0.5)) / n + (random(`${semilla}x${i}`) - 0.5) * 30;
        const h = alto * (0.65 + 0.35 * random(`${semilla}h${i}`)) * pies;
        const sway = Math.sin(t / 26 + i * 1.9) * 4;
        const cx = x + sway + 6 * (random(`${semilla}c${i}`) - 0.5);
        const cy = -h;
        const rv = alto * 0.09;
        const cad = 5;
        return pies > 0.01 ? (
          <g key={i}>
            <path d={`M ${x} 0 Q ${x + sway * 0.4} ${-h * 0.5} ${cx} ${cy}`} stroke="#EEF3E6" strokeWidth={4.5} fill="none" strokeLinecap="round" />
            {cabezas > 0 ? (
              <g transform={`translate(${cx} ${cy})`}>
                {Array.from({ length: 11 }, (_, k) => {
                  const a = -Math.PI + (k / 10) * Math.PI;
                  return Array.from({ length: Math.ceil(cad * cabezas) }, (_, j) => {
                    const d = rv + 7 + j * 9.5;
                    return <circle key={`${k}-${j}`} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={4.4} fill={color} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />;
                  });
                })}
                <circle r={rv * cabezas} fill="#F2F6EC" stroke="#B9C7AA" strokeWidth={2} />
              </g>
            ) : null}
          </g>
        ) : null;
      })}
      {/* esporas sueltas que suben y se dispersan */}
      {esporas > 0
        ? Array.from({ length: 26 }, (_, i) => {
            const u = (esporas * 1.6 + random(`${semilla}eu${i}`)) % 1;
            const x0 = -ancho / 2 + ancho * random(`${semilla}ex${i}`);
            const px = x0 + Math.sin(t / 18 + i) * 18 + (random(`${semilla}ed${i}`) - 0.5) * 160 * u;
            const py = -alto * 0.9 - u * alto * 1.6;
            const o = lim(esporas * 4) * Math.min(1, u * 5) * Math.min(1, (1 - u) * 4);
            return <circle key={`e${i}`} cx={px} cy={py} r={4 + 2 * random(`${semilla}er${i}`)} fill={color} opacity={o} />;
          })
        : null}
    </g>
  );
};

// ---------- nube de gas (densa, que se expande y ondula) ----------
// (x, y) = centro; `avance` 0..1 = cuánto se expandió. HTML (va directo en la escena).
export const NubeGas: React.FC<{ x: number; y: number; ancho?: number; alto?: number; avance: number; t?: number; color?: string; o?: number; semilla?: string }> = ({ x, y, ancho = 520, alto = 300, avance, t = 0, color = "255,214,60", o = 1, semilla = "ng" }) => {
  const k = suave(lim(avance));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, opacity: o * Math.min(1, avance * 3), pointerEvents: "none" }}>
      {Array.from({ length: 11 }, (_, i) => {
        const a = random(`${semilla}a${i}`) * Math.PI * 2;
        const d = 0.25 + 0.75 * random(`${semilla}d${i}`);
        const cx = Math.cos(a + t / 90) * (ancho / 2) * d * k;
        const cy = Math.sin(a + t / 90) * (alto / 2) * d * k + Math.sin(t / 20 + i) * 8;
        const r = (ancho * (0.2 + 0.18 * random(`${semilla}r${i}`))) * (0.4 + 0.6 * k) * (1 + 0.06 * Math.sin(t / 14 + i * 2));
        return <div key={i} style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle at 40% 38%, rgba(${color},0.75) 0%, rgba(${color},0.45) 45%, rgba(${color},0) 72%)`, filter: "blur(6px)" }} />;
      })}
    </div>
  );
};

// ---------- termómetro ----------
export const Termometro: React.FC<{ x: number; y: number; alto?: number; valor: number; o?: number; color?: string; titulo?: string }> = ({ x, y, alto = 300, valor, o = 1, color = "#FF5E5B", titulo }) => {
  const w = alto * 0.16;
  const tubo = alto - w * 1.6;
  const nivel = tubo * (0.08 + 0.92 * lim(valor));
  return (
    <div style={{ position: "absolute", left: x - w * 1.2, top: y - alto / 2, width: w * 2.4, height: alto + 40, opacity: o }}>
      <svg width={w * 2.4} height={alto} viewBox={`${-w * 1.2} 0 ${w * 2.4} ${alto}`} style={{ overflow: "visible" }}>
        <rect x={-w / 2} y={0} width={w} height={tubo + w * 0.4} rx={w / 2} fill="#E8EEF6" stroke="#6E7C93" strokeWidth={4} />
        <rect x={-w * 0.22} y={tubo - nivel + w * 0.3} width={w * 0.44} height={nivel} rx={w * 0.22} fill={color} />
        <circle cx={0} cy={alto - w * 0.8} r={w * 0.8} fill={color} stroke="#6E7C93" strokeWidth={4} />
        <circle cx={-w * 0.25} cy={alto - w * 1.05} r={w * 0.22} fill="#FFFFFF" opacity={0.55} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={w * 0.5} x2={w * 0.85} y1={w * 0.6 + (i * tubo) / 6} y2={w * 0.6 + (i * tubo) / 6} stroke={COLOR.tintaClaraSuave} strokeWidth={3} />
        ))}
      </svg>
      {titulo ? <div style={{ textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: Math.max(22, alto * 0.09), color: COLOR.tintaClara, whiteSpace: "nowrap", marginLeft: -60, marginRight: -60 }}>{titulo}</div> : null}
    </div>
  );
};

// ---------- gotas de humedad / condensación sobre una zona ----------
// <g> con (0, 0) arriba a la izquierda de la zona [ancho × alto]. `avance` 0..1: aparecen y algunas resbalan.
export const Gotas: React.FC<{ ancho: number; alto: number; avance: number; t?: number; n?: number; color?: string; semilla?: string }> = ({ ancho, alto, avance, t = 0, n = 18, color = "#8FD8FF", semilla = "go" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const u = rango(avance, (i / n) * 0.6, (i / n) * 0.6 + 0.4);
      if (u <= 0) return null;
      const x = ancho * random(`${semilla}x${i}`);
      const resbala = random(`${semilla}r${i}`) > 0.6 ? ((t / 3 + i * 23) % (alto * 0.5)) * u : 0;
      const y = alto * random(`${semilla}y${i}`) * 0.7 + resbala;
      const r = (5 + 7 * random(`${semilla}s${i}`)) * u;
      return (
        <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
          <path d={`M 0 ${-r * 1.6} Q ${r} ${-r * 0.2} ${r} ${r * 0.3} A ${r} ${r} 0 0 1 ${-r} ${r * 0.3} Q ${-r} ${-r * 0.2} 0 ${-r * 1.6} Z`} fill={color} opacity={0.75} stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} />
          <circle cx={-r * 0.35} cy={0} r={r * 0.25} fill="#FFFFFF" opacity={0.8} />
        </g>
      );
    })}
  </g>
);
