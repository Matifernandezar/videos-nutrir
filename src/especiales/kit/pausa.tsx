// Fondo de las pausas científicas de Nutrir: verde bosque nocturno con partículas doradas suaves.
// Reemplaza al fondo azul espacial (`Estrellas`), que sigue disponible para otros usos.
import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { COLOR, DERIVADO, rgb } from "../../marca/tema";
import { FondoPanel } from "./graficos";

type P2 = [number, number];

// Partículas doradas que suben despacio, titilan y derivan (polen / polvo de luz). Va arriba del fondo.
export const PolvoDorado: React.FC<{ cantidad?: number; o?: number; semilla?: string; ancho?: number; alto?: number }> = ({ cantidad = 46, o = 1, semilla = "oro", ancho = 1080, alto = 1920 }) => {
  const f = useCurrentFrame();
  const oro = rgb(COLOR.acento);
  const miel = rgb(DERIVADO.miel);
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <svg width={ancho} height={alto} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id={`${semilla}-g`}>
            <stop offset="0%" stopColor={`rgb(${miel})`} stopOpacity={1} />
            <stop offset="45%" stopColor={`rgb(${oro})`} stopOpacity={0.55} />
            <stop offset="100%" stopColor={`rgb(${oro})`} stopOpacity={0} />
          </radialGradient>
        </defs>
        {Array.from({ length: cantidad }, (_, i) => {
          const vel = 0.25 + random(`${semilla}v${i}`) * 0.6;
          const y = (((random(`${semilla}y${i}`) * alto - f * vel) % alto) + alto) % alto;
          const x = random(`${semilla}x${i}`) * ancho + Math.sin(f / (40 + random(`${semilla}d${i}`) * 50) + i) * 18;
          const r = 2 + random(`${semilla}r${i}`) * 5;
          const brillo = 0.25 + 0.75 * Math.abs(Math.sin(f / (16 + random(`${semilla}t${i}`) * 28) + i * 1.3));
          return <circle key={i} cx={x} cy={y} r={r * 2.6} fill={`url(#${semilla}-g)`} opacity={brillo * 0.8} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Fondo completo de pausa: degradé verde noche + grilla de puntos + halo ocre + polvo dorado.
export const FondoPausa: React.FC<{ opacidad?: number; centro?: P2; polvo?: number; children?: React.ReactNode }> = ({ opacidad = 1, centro = [540, 760], polvo = 1, children }) => (
  <FondoPanel opacidad={opacidad} centro={centro} acento={rgb(COLOR.acento)}>
    {polvo > 0 ? <PolvoDorado o={polvo} /> : null}
    {children}
  </FondoPanel>
);
