// Prueba interna de la cabeza de «Ella»: primer plano o grilla de expresiones y giros (para revisar el dibujo).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cabeza } from "./cara";
import { LUZ_NEUTRA, LUZ_NOCHE, paleta } from "./color";
import { EXPRESIONES, type NombreExpresion } from "./expresiones";
import { VISEMAS, type Visema } from "./boca";

type Celda = { expresion?: NombreExpresion; giro?: number; baja?: number; parpado?: number; visema?: Visema; mirada?: [number, number]; noche?: boolean; pupila?: number };
const GRILLA: Celda[] = [
  { expresion: "agotada" },
  { expresion: "neutra" },
  { expresion: "triste" },
  { expresion: "sorprendida" },
  { expresion: "preocupada" },
  { expresion: "alerta", pupila: 0.95 },
  { expresion: "agotada", giro: -0.9, mirada: [-0.5, 0] },
  { expresion: "agotada", giro: 0.9, mirada: [0.5, 0] },
  { expresion: "aprieta" },
  { expresion: "agotada", parpado: 0 },
  { expresion: "agotada", baja: 0.7, mirada: [0, 0.6] },
  { expresion: "alivio" },
  { expresion: "neutra", visema: "a" },
  { expresion: "neutra", visema: "o" },
  { expresion: "neutra", visema: "e" },
  { expresion: "agotada", noche: true },
];

const Una: React.FC<Celda & { id: string; lado: number }> = ({ id, lado, expresion = "agotada", giro = 0, baja = 0, parpado = 1, visema, mirada = [0, 0], noche = false, pupila = 0.5 }) => {
  const pal = paleta(noche ? LUZ_NOCHE : LUZ_NEUTRA);
  const exp = EXPRESIONES[expresion];
  return (
    <svg width={lado} height={lado} viewBox="-125 -80 250 290" style={{ background: noche ? "#101B33" : "#1B2740" }}>
      <Cabeza id={id} pal={pal} giro={giro} baja={baja + exp.cabezaBaja} exp={exp} boca={visema ? VISEMAS[visema] : exp.boca} parpado={parpado} mirada={mirada} ojosRojos={0.45} ojeras={1} pupila={pupila} demacrada={1} sudor={0} vaiven={[0, 0]} />
    </svg>
  );
};

export const PruebaCara: React.FC<{ grilla?: boolean } & Celda> = ({ grilla = false, ...celda }) => (
  <AbsoluteFill style={{ background: "#0A1220" }}>
    {grilla ? (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 270px)" }}>
        {GRILLA.map((c, i) => (
          <Una key={i} id={`g${i}`} lado={270} {...c} />
        ))}
      </div>
    ) : (
      <Una id="pc" lado={1080} {...celda} />
    )}
  </AbsoluteFill>
);
