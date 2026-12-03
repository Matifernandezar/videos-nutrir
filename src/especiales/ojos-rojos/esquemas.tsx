// Esquemas del ojo para el video "ojos rojos": ojo de frente, corte lateral con la conjuntiva,
// vaso sanguíneo con flujo (y moléculas de THC), partículas de humo, polen y película lagrimal.
// Son representaciones didácticas simplificadas, no dibujos anatómicos a escala.
import React from "react";
import { random, useCurrentFrame } from "remotion";

const PIEL = "#D9A07A";
const PIEL_SOMBRA = "#B97F5C";

// Vasos de la conjuntiva sobre el blanco del ojo (coordenadas del ojo de frente, viewBox 1000×640).
const VASOS: { d: string; grosor: number }[] = [
  { d: "M 70 330 C 130 320 170 300 220 310 C 250 316 270 300 300 290", grosor: 1 },
  { d: "M 160 316 C 180 280 200 262 236 250", grosor: 0.7 },
  { d: "M 80 380 C 140 386 190 404 250 396 C 270 394 290 404 308 410", grosor: 0.9 },
  { d: "M 196 398 C 214 428 240 442 270 446", grosor: 0.6 },
  { d: "M 120 250 C 170 262 200 240 246 222", grosor: 0.6 },
  { d: "M 930 320 C 870 314 830 296 780 306 C 750 312 730 296 700 288", grosor: 1 },
  { d: "M 840 310 C 820 276 800 260 764 248", grosor: 0.7 },
  { d: "M 920 382 C 860 388 810 404 750 396 C 730 394 710 404 692 410", grosor: 0.9 },
  { d: "M 804 398 C 786 428 760 442 730 446", grosor: 0.6 },
  { d: "M 880 252 C 830 262 800 240 754 222", grosor: 0.6 },
];

export const OjoFrente: React.FC<{
  ancho: number;
  rojo?: number; // 0..1 tinte y visibilidad de los vasos
  vasos?: number; // 1 = normal, 2.4 = dilatados
  pelicula?: number; // 0..1 película lagrimal visible (brillo azulado)
  apertura?: number; // 0..1
  parpadea?: boolean;
  flujo?: number; // 0..1 muestra la sangre circulando dentro de los vasos
}> = ({ ancho, rojo = 0, vasos = 1, pelicula = 0, apertura = 1, parpadea = true, flujo = 0 }) => {
  const frame = useCurrentFrame();
  const ciclo = frame % 110;
  const parpadeo = !parpadea ? 1 : ciclo < 5 ? Math.abs(ciclo - 2.5) / 2.5 : 1;
  const ab = Math.min(apertura, parpadeo);
  const alto = 640;
  const sup = 320 - 230 * ab; // borde del párpado superior en el centro
  const inf = 320 + 210 * Math.max(0.15, ab);
  const blanco = `rgb(255, ${Math.round(248 - 60 * rojo)}, ${Math.round(244 - 66 * rojo)})`;
  const contorno = `M 40 320 Q 500 ${sup - 120} 960 320 Q 500 ${inf + 110} 40 320 Z`;
  return (
    <svg viewBox={`0 0 1000 ${alto}`} width={ancho} height={(ancho * alto) / 1000} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <clipPath id="ojo-frente-clip">
          <path d={contorno} />
        </clipPath>
        <radialGradient id="ojo-iris" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7A4A2A" />
          <stop offset="70%" stopColor="#4A2C1A" />
          <stop offset="100%" stopColor="#2A170C" />
        </radialGradient>
        <radialGradient id="ojo-sombra" cx="50%" cy="50%" r="60%">
          <stop offset="60%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(80,20,20,0.35)" />
        </radialGradient>
      </defs>
      {/* piel alrededor */}
      <rect x={-200} y={-200} width={1400} height={1040} fill={PIEL} />
      <path d={`M 20 320 Q 500 ${sup - 160} 980 320`} stroke={PIEL_SOMBRA} strokeWidth={30} fill="none" opacity={0.5} />
      <g clipPath="url(#ojo-frente-clip)">
        <rect x={0} y={0} width={1000} height={alto} fill={blanco} />
        {/* vasos de la conjuntiva: se ensanchan y enrojecen, pero quedan intactos (no hay sangrado) */}
        <g fill="none" strokeLinecap="round">
          {VASOS.map((v, i) => (
            <path key={i} d={v.d} stroke="#C8262E" strokeWidth={v.grosor * 4.5 * vasos} opacity={0.25 + 0.75 * rojo} />
          ))}
          {flujo > 0
            ? VASOS.map((v, i) => (
                <path key={`f${i}`} d={v.d} stroke="#FF9AA0" strokeWidth={v.grosor * 2 * vasos} strokeDasharray="10 30" strokeDashoffset={-frame * 2.5} opacity={flujo * (0.3 + 0.6 * rojo)} />
              ))
            : null}
        </g>
        <rect x={0} y={0} width={1000} height={alto} fill="url(#ojo-sombra)" />
        <circle cx={500} cy={330} r={150} fill="url(#ojo-iris)" />
        {Array.from({ length: 36 }, (_, i) => (
          <line
            key={i}
            x1={500 + Math.cos((i / 36) * Math.PI * 2) * 70}
            y1={330 + Math.sin((i / 36) * Math.PI * 2) * 70}
            x2={500 + Math.cos((i / 36) * Math.PI * 2) * 145}
            y2={330 + Math.sin((i / 36) * Math.PI * 2) * 145}
            stroke="#9A6438"
            strokeWidth={3}
            opacity={0.35}
          />
        ))}
        <circle cx={500} cy={330} r={62} fill="#0E0805" />
        <ellipse cx={550} cy={278} rx={34} ry={24} fill="#FFFFFF" opacity={0.85} />
        <circle cx={448} cy={384} r={10} fill="#FFFFFF" opacity={0.5} />
        {/* película lagrimal: brillo húmedo sobre la superficie */}
        <path d={`M 80 300 Q 500 ${sup - 60} 920 300`} stroke="#BFF3FF" strokeWidth={14} fill="none" opacity={0.25 + 0.5 * pelicula} />
      </g>
      <path d={contorno} fill="none" stroke="#3A2218" strokeWidth={10} />
      {/* pestañas */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = 170 + i * 82;
        const t = (x - 40) / 920;
        const y = 320 + (sup - 120 - 320) * 2 * t * (1 - t) * 1.0;
        return <line key={i} x1={x} y1={y} x2={x + (x - 500) * 0.06} y2={y - 46} stroke="#2A1A14" strokeWidth={8} strokeLinecap="round" />;
      })}
    </svg>
  );
};

// Corte lateral del ojo (mirando a la derecha) con la conjuntiva como capa transparente sobre el blanco.
// `separacion` (0..1) despega la capa para mostrarla (representación didáctica).
export const CorteOjo: React.FC<{ ancho: number; separacion?: number; brillo?: number; vasos?: number }> = ({
  ancho,
  separacion = 0,
  brillo = 0,
  vasos = 1,
}) => {
  const frame = useCurrentFrame();
  const R = 230;
  const C = 320;
  const pulso = 0.6 + 0.4 * Math.sin(frame / 6);
  const arco = (r: number, a0: number, a1: number) => {
    const p = (a: number) => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const rc = R + 12 + separacion * 38; // la capa se aleja del blanco
  const capas = [arco(rc, -27, -88), arco(rc, 27, 88)];
  const puntosVaso = [-40, -56, -72, 40, 56, 72].map((a) => [C + rc * Math.cos((a * Math.PI) / 180), C + rc * Math.sin((a * Math.PI) / 180)]);
  return (
    <svg viewBox="0 0 760 640" width={ancho} height={(ancho * 640) / 760} style={{ overflow: "visible", display: "block" }}>
      {/* globo ocular: el blanco (esclerótica) */}
      <circle cx={C} cy={C} r={R} fill="#F7F1EE" stroke="#D9CFCB" strokeWidth={6} />
      <circle cx={C} cy={C} r={R - 32} fill="#1B2438" />
      <circle cx={C} cy={C} r={R - 32} fill="none" stroke="#C0465A" strokeWidth={9} opacity={0.55} />
      {/* nervio óptico */}
      <path d={`M ${C - R + 6} 296 L ${C - R - 70} 288 L ${C - R - 70} 352 L ${C - R + 6} 344 Z`} fill="#E9C28F" />
      {/* cristalino, iris y córnea (al frente, a la derecha) */}
      <ellipse cx={C + R - 62} cy={C} rx={34} ry={84} fill="#9FD7F0" opacity={0.85} />
      <rect x={C + R - 28} y={C - 100} width={16} height={66} rx={8} fill="#6B4024" />
      <rect x={C + R - 28} y={C + 34} width={16} height={66} rx={8} fill="#6B4024" />
      <path d={`M ${C + R * Math.cos(-0.47)} ${C + R * Math.sin(-0.47)} Q ${C + R + 110} ${C} ${C + R * Math.cos(0.47)} ${C + R * Math.sin(0.47)}`} fill="rgba(160,225,255,0.22)" stroke="#9BE6FF" strokeWidth={8} />
      {/* conjuntiva: membrana transparente sobre el blanco (no cubre la córnea) */}
      {capas.map((d, i) => (
        <g key={i}>
          <path d={d} stroke={`rgba(77,212,236,${0.3 + 0.45 * brillo * pulso})`} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d={d} stroke="#E6FBFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.95} />
        </g>
      ))}
      {/* vasos pequeños dentro de la conjuntiva */}
      {puntosVaso.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={6.5 * vasos} fill="#D8343A" stroke="#FFB3B8" strokeWidth={2} />
      ))}
    </svg>
  );
};

// Vaso sanguíneo visto de costado: paredes, glóbulos rojos que fluyen y (opcional) moléculas de THC.
// `diametro`: 1 normal, 1.8 dilatado. `velocidad` multiplica el flujo. `thc` 0..1 cuántas se ven.
export const Vaso: React.FC<{
  ancho: number;
  alto: number;
  diametro?: number;
  velocidad?: number;
  thc?: number;
  semilla?: string;
  etiquetasTHC?: number; // 0..1 opacidad del rótulo sobre las moléculas grandes
  escalaMolecula?: number;
}> = ({ ancho, alto, diametro = 1, velocidad = 1, thc = 0, semilla = "vaso", etiquetasTHC = 0, escalaMolecula = 1 }) => {
  const frame = useCurrentFrame();
  const cy = alto / 2;
  const radio = alto * 0.2 * diametro;
  const pared = Math.max(10, alto * 0.035);
  const ondula = (x: number) => Math.sin(x / ancho * Math.PI * 2 + 0.6) * alto * 0.04;
  const puntos = (signo: 1 | -1) =>
    Array.from({ length: 25 }, (_, i) => {
      const x = -40 + (i / 24) * (ancho + 80);
      return `${x.toFixed(1)} ${(cy + ondula(x) + signo * radio).toFixed(1)}`;
    });
  const borde = (signo: 1 | -1) => `M ${puntos(signo).join(" L ")}`;
  const cuerpo = `M ${puntos(-1).join(" L ")} L ${[...puntos(1)].reverse().join(" L ")} Z`;
  // Partículas: posición x por flujo continuo; profundidad = tamaño, opacidad y velocidad.
  const glob = Array.from({ length: 34 }, (_, i) => {
    const prof = random(`${semilla}-p-${i}`); // 0 lejos .. 1 cerca
    const v = (2.2 + prof * 2) * velocidad;
    const x = ((random(`${semilla}-x-${i}`) * (ancho + 200) + frame * v * 3) % (ancho + 200)) - 100;
    const y = cy + ondula(x) + (random(`${semilla}-y-${i}`) * 2 - 1) * radio * 0.72;
    return { x, y, prof, giro: frame * (1 + prof) * 2 + i * 40, i };
  });
  const moleculas = Array.from({ length: 9 }, (_, i) => {
    const prof = 0.35 + random(`${semilla}-mp-${i}`) * 0.65;
    const v = (2.4 + prof * 1.8) * velocidad;
    const x = ((random(`${semilla}-mx-${i}`) * (ancho + 260) + frame * v * 3) % (ancho + 260)) - 130;
    const y = cy + ondula(x) + (random(`${semilla}-my-${i}`) * 2 - 1) * radio * 0.6;
    return { x, y, prof, i, visible: i < Math.round(thc * 9) };
  });
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width={ancho} height={alto} style={{ overflow: "hidden", display: "block" }}>
      <defs>
        <linearGradient id={`${semilla}-luz`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7A1520" />
          <stop offset="50%" stopColor="#B3202C" />
          <stop offset="100%" stopColor="#6A1019" />
        </linearGradient>
      </defs>
      {/* tejido alrededor (blanco del ojo visto muy de cerca) */}
      <rect x={0} y={0} width={ancho} height={alto} fill="#F3DCD6" />
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={random(`${semilla}-t-${i}`) * ancho} cy={random(`${semilla}-ty-${i}`) * alto} r={30 + random(`${semilla}-tr-${i}`) * 70} fill="#EBCBC4" opacity={0.6} />
      ))}
      <path d={cuerpo} fill={`url(#${semilla}-luz)`} />
      {/* glóbulos rojos, de lejos a cerca */}
      {[...glob].sort((a, b) => a.prof - b.prof).map((g) => {
        const r = radio * (0.12 + g.prof * 0.13);
        return (
          <g key={g.i} transform={`translate(${g.x} ${g.y}) rotate(${g.giro})`} opacity={0.55 + g.prof * 0.45}>
            <ellipse cx={0} cy={0} rx={r} ry={r * 0.62} fill="#E0313D" />
            <ellipse cx={0} cy={0} rx={r * 0.5} ry={r * 0.28} fill="#A81824" />
          </g>
        );
      })}
      {/* moléculas de THC (esquema: anillos unidos) */}
      {moleculas.filter((m) => m.visible).map((m) => {
        const t = radio * (0.2 + m.prof * 0.14) * escalaMolecula;
        const hex = (cx: number) =>
          Array.from({ length: 6 }, (_, k) => `${(cx + Math.cos((k * Math.PI) / 3) * t).toFixed(1)},${(Math.sin((k * Math.PI) / 3) * t).toFixed(1)}`).join(" ");
        return (
          <g key={`m${m.i}`} transform={`translate(${m.x} ${m.y}) rotate(${Math.sin(frame / 14 + m.i) * 18})`} opacity={0.6 + m.prof * 0.4}>
            <polygon points={hex(-t * 1.7)} fill="rgba(182,242,62,0.25)" stroke="#B6F23E" strokeWidth={Math.max(3, t * 0.2)} />
            <polygon points={hex(0)} fill="rgba(182,242,62,0.25)" stroke="#B6F23E" strokeWidth={Math.max(3, t * 0.2)} />
            <polyline points={`${t},0 ${t * 2},${-t * 0.5} ${t * 2.8},0 ${t * 3.6},${-t * 0.5}`} fill="none" stroke="#B6F23E" strokeWidth={Math.max(3, t * 0.2)} strokeLinecap="round" />
            {m.prof > 0.88 ? (
              <text x={-t * 0.4} y={-t * 1.5} fontSize={t * 0.95} fontWeight={800} fill="#F4F7FB" textAnchor="middle" opacity={etiquetasTHC} fontFamily="Inter">
                THC
              </text>
            ) : null}
          </g>
        );
      })}
      {/* paredes del vaso (intactas) */}
      <path d={borde(-1)} stroke="#F08A92" strokeWidth={pared} fill="none" />
      <path d={borde(1)} stroke="#F08A92" strokeWidth={pared} fill="none" />
      <path d={borde(-1)} stroke="#FFFFFF" strokeWidth={pared * 0.25} fill="none" opacity={0.5} transform={`translate(0 ${-pared * 0.2})`} />
    </svg>
  );
};

// Partículas que flotan (humo gris o polen) cerca de la superficie del ojo.
export const Particulas: React.FC<{
  ancho: number;
  alto: number;
  tipo: "humo" | "polen";
  cantidad?: number;
  avance?: number; // 0..1 cuánto se acercaron a la superficie (abajo)
  semilla?: string;
}> = ({ ancho, alto, tipo, cantidad = 18, avance = 1, semilla = "part" }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width={ancho} height={alto} style={{ overflow: "visible", position: "absolute", left: 0, top: 0 }}>
      <defs>
        <filter id={`${semilla}-difuso`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
      </defs>
      {Array.from({ length: cantidad }, (_, i) => {
        const r0 = random(`${semilla}-${i}`);
        const x = random(`${semilla}-x-${i}`) * ancho + Math.sin(frame / 20 + i) * 18;
        const yFinal = alto * (0.55 + 0.4 * random(`${semilla}-y-${i}`));
        const y = -60 + (yFinal + 60) * Math.min(1, Math.max(0, avance * 1.3 - r0 * 0.3));
        const tam = tipo === "humo" ? 30 + r0 * 46 : 16 + r0 * 16;
        if (tipo === "humo") {
          return <circle key={i} cx={x} cy={y} r={tam} fill="#AEB8C6" opacity={0.16 + r0 * 0.22} filter={`url(#${semilla}-difuso)`} />;
        }
        const puntas = 12;
        const pts = Array.from({ length: puntas * 2 }, (_, k) => {
          const rr = k % 2 === 0 ? tam : tam * 0.7;
          const a = (k / (puntas * 2)) * Math.PI * 2 + frame / 30;
          return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
        }).join(" ");
        return (
          <g key={i}>
            <polygon points={pts} fill="#FFC53D" />
            <circle cx={x} cy={y} r={tam * 0.45} fill="#E59A1E" />
          </g>
        );
      })}
    </svg>
  );
};

// Corte de la superficie: capa de película lagrimal (azul) sobre la superficie del ojo.
// `grosor` 1 normal, 0.25 reducida (sequedad).
export const PeliculaLagrimal: React.FC<{ ancho: number; grosor: number; rojo?: number }> = ({ ancho, grosor, rojo = 0 }) => {
  const frame = useCurrentFrame();
  const alto = ancho * 0.62;
  const sup = alto * 0.58; // superficie del ojo
  const h = 70 * grosor;
  const onda = (x: number) => Math.sin(x / 60 + frame / 12) * 4 * grosor;
  const pts = Array.from({ length: 21 }, (_, i) => {
    const x = (i / 20) * ancho;
    return `${x.toFixed(1)},${(sup - h + onda(x)).toFixed(1)}`;
  });
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} width={ancho} height={alto} style={{ overflow: "hidden", display: "block", borderRadius: 28 }}>
      <rect x={0} y={0} width={ancho} height={alto} fill="#16233A" />
      <polygon points={`0,${sup} ${pts.join(" ")} ${ancho},${sup}`} fill="#4DD4EC" opacity={0.75} />
      <rect x={0} y={sup} width={ancho} height={alto - sup} fill={`rgb(255, ${Math.round(236 - 50 * rojo)}, ${Math.round(232 - 56 * rojo)})`} />
      {[0.2, 0.5, 0.8].map((fx, i) => (
        <ellipse key={i} cx={ancho * fx} cy={sup + 40} rx={46 * (1 + rojo * 0.5)} ry={12 * (1 + rojo * 0.5)} fill="#D8343A" opacity={0.35 + rojo * 0.5} />
      ))}
    </svg>
  );
};
