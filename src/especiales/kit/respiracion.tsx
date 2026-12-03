// Vías respiratorias: tráquea con anillos de cartílago, bronquios que se ramifican y los dos pulmones.
// `irritacion` 0..1: las paredes se inflaman (rojo, más gruesas, la luz se achica) y laten. `particulas` 0..1:
// partículas (esporas, humo, polvo) que entran por la tráquea y bajan por los bronquios. `aire` 0..1: flujo de aire limpio.
// (x, y) = centro; `escala` 1 ≈ 600 × 720 px.
import React from "react";
import { random } from "remotion";

type P2 = [number, number];
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mezcla = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * lim(u))).join(",")})`;
};

type Rama = { a: P2; b: P2; g: number };
const ramas = (desde: P2, ang: number, largo: number, grosor: number, nivel: number, lado: number, sem: string): Rama[] => {
  const b: P2 = [desde[0] + Math.sin(ang) * largo, desde[1] + Math.cos(ang) * largo];
  const out: Rama[] = [{ a: desde, b, g: grosor }];
  if (nivel <= 0) return out;
  const abre = 0.42 + 0.12 * random(`${sem}${nivel}`);
  out.push(...ramas(b, ang + abre * lado, largo * 0.72, grosor * 0.7, nivel - 1, lado, `${sem}a`));
  out.push(...ramas(b, ang - abre * 0.9 * lado, largo * 0.68, grosor * 0.66, nivel - 1, lado, `${sem}b`));
  return out;
};
const CARINA: P2 = [0, -110];
const ARBOL: Rama[] = [
  { a: [0, -360], b: CARINA, g: 54 },
  ...ramas(CARINA, (-58 * Math.PI) / 180, 120, 38, 3, 1, "i"),
  ...ramas(CARINA, (58 * Math.PI) / 180, 120, 38, 3, -1, "d"),
];
// recorridos para las partículas: tráquea → bronquio → una rama final
const RECORRIDOS: P2[][] = ARBOL.filter((r, i) => i > 0 && r.g < 14).map((fin) => {
  const camino: P2[] = [fin.b, fin.a];
  let actual = fin.a;
  for (let k = 0; k < 6; k++) {
    const padre = ARBOL.find((r) => Math.hypot(r.b[0] - actual[0], r.b[1] - actual[1]) < 0.5);
    if (!padre) break;
    camino.push(padre.a);
    actual = padre.a;
  }
  return camino.reverse();
});
const enCamino = (pts: P2[], u: number): P2 => {
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = lim(u) * L.reduce((s, x) => s + x, 0);
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i] || i === L.length - 1) {
      const k = L[i] ? d / L[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= L[i];
  }
  return pts[pts.length - 1];
};

const PULMON = (s: number) =>
  `M ${s * 40} -200 C ${s * 120} -250 ${s * 250} -200 ${s * 280} -40 C ${s * 300} 80 ${s * 290} 230 ${s * 230} 290 C ${s * 170} 330 ${s * 70} 320 ${s * 40} 260 C ${s * 70} 140 ${s * 30} 0 ${s * 40} -200 Z`;

export const ViasRespiratorias: React.FC<{ x: number; y: number; escala?: number; irritacion?: number; particulas?: number; colorParticulas?: string; aire?: number; t?: number; o?: number; id?: string }> = ({ x, y, escala = 1, irritacion = 0, particulas = 0, colorParticulas = "#9BB07A", aire = 0, t = 0, o = 1, id = "vr" }) => {
  const late = irritacion * (0.5 + 0.5 * Math.sin(t / 5));
  const tejido = mezcla("#F4A7B0", "#E5484D", irritacion * 0.85);
  const pared = mezcla("#FBD3D8", "#FF6B6B", irritacion);
  const luzVia = mezcla("#7A2E3A", "#4A0E14", irritacion);
  const grueso = 1 + 0.35 * irritacion;
  const angosto = 1 - 0.45 * irritacion;
  return (
    <svg width={640 * escala} height={760 * escala} viewBox="-320 -400 640 760" style={{ position: "absolute", left: x - 320 * escala, top: y - 400 * escala + 20 * escala, overflow: "visible", opacity: o, pointerEvents: "none" }}>
      <defs>
        <radialGradient id={`${id}-p`} cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={mezcla("#FFD3D8", "#FF8A8A", irritacion)} />
          <stop offset="70%" stopColor={tejido} />
          <stop offset="100%" stopColor={mezcla("#B85A68", "#8A1C22", irritacion)} />
        </radialGradient>
        <filter id={`${id}-b`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      {/* pulmones */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={PULMON(s)} fill={`url(#${id}-p)`} opacity={0.88} stroke={mezcla("#B85A68", "#8A1C22", irritacion)} strokeWidth={4} />
          <path d={PULMON(s)} fill="#FF3B3B" opacity={0.28 * late} filter={`url(#${id}-b)`} />
          <path d={`M ${s * 90} -170 C ${s * 160} -190 ${s * 230} -140 ${s * 250} -60`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
        </g>
      ))}
      {/* árbol bronquial: pared + luz */}
      {ARBOL.map((r, i) => (
        <line key={`p${i}`} x1={r.a[0]} y1={r.a[1]} x2={r.b[0]} y2={r.b[1]} stroke={pared} strokeWidth={r.g * grueso + 6} strokeLinecap="round" />
      ))}
      {ARBOL.map((r, i) => (
        <line key={`l${i}`} x1={r.a[0]} y1={r.a[1]} x2={r.b[0]} y2={r.b[1]} stroke={luzVia} strokeWidth={Math.max(2, r.g * 0.55 * angosto)} strokeLinecap="round" />
      ))}
      {/* anillos de cartílago de la tráquea */}
      {Array.from({ length: 8 }, (_, i) => {
        const yy = -350 + i * 30;
        return <path key={i} d={`M ${-30 * grueso} ${yy} Q 0 ${yy + 10} ${30 * grueso} ${yy}`} stroke={mezcla("#FFFFFF", "#FFC2C2", irritacion)} strokeWidth={7} fill="none" opacity={0.85} strokeLinecap="round" />;
      })}
      {/* aire limpio */}
      {aire > 0
        ? RECORRIDOS.map((cam, i) =>
            Array.from({ length: 2 }, (_, k) => {
              const u = (t / 70 + i * 0.13 + k * 0.5) % 1;
              const [px, py] = enCamino(cam, u);
              return <circle key={`a${i}-${k}`} cx={px} cy={py} r={6} fill="#BFE9FF" opacity={aire * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6)} />;
            }),
          )
        : null}
      {/* partículas que entran */}
      {particulas > 0
        ? RECORRIDOS.map((cam, i) =>
            Array.from({ length: 2 }, (_, k) => {
              const u0 = (t / 80 + random(`${id}u${i}${k}`)) % 1;
              const u = Math.min(u0, particulas * 1.2);
              const [px, py] = enCamino([[0, -470], ...cam], u);
              return <circle key={`q${i}-${k}`} cx={px + Math.sin(t / 7 + i) * 3} cy={py} r={7 + 3 * random(`${id}r${i}${k}`)} fill={colorParticulas} stroke="rgba(0,0,0,0.3)" strokeWidth={1.5} opacity={lim(particulas * 3) * Math.min(1, u0 * 8)} />;
            }),
          )
        : null}
      {/* chispazos de irritación en las paredes */}
      {irritacion > 0.05
        ? ARBOL.filter((_, i) => i % 3 === 1).map((r, i) => {
            const m: P2 = [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2];
            const p = (t / 9 + i * 0.37) % 1;
            return <circle key={`c${i}`} cx={m[0]} cy={m[1]} r={8 + 26 * p} fill="none" stroke="#FF3B3B" strokeWidth={4} opacity={irritacion * (1 - p) * 0.8} />;
          })
        : null}
    </svg>
  );
};
