// Placa final con las redes del canal (4–6 s).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { Insignia } from "../../componentes/Insignia";
import { PersonajeColocado } from "../../escenas/PersonajeColocado";
import { Sfx, tramo } from "../comun";
import { IconoRed } from "../cafe/arte";

export const RedesBase: React.FC<{ titulo: string }> = ({ titulo }) => {
  const f = useCurrentFrame();
  const redes: { red: "facebook" | "instagram" | "youtube"; nombre: string; usuario: string }[] = [
    { red: "facebook", nombre: "Facebook", usuario: "plato logico" },
    { red: "instagram", nombre: "Instagram", usuario: "plato.logico" },
    { red: "youtube", nombre: "YouTube", usuario: "@platologico" },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #1A2E4E 0%, #0A1220 75%)", opacity: tramo(f, 0, 8) }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <Insignia tamano={40} />
        <TextoDestacado texto={titulo} tamano={64} acento="lima" anchoMax={900} />
      </div>
      <div style={{ position: "absolute", left: 110, width: 760, top: 610, display: "flex", flexDirection: "column", gap: 26 }}>
        {redes.map((r, i) => {
          const e = Math.min(1, Math.max(0, (f - 6 - i * 5) / 10));
          return (
            <div key={r.red} style={{ display: "flex", alignItems: "center", gap: 28, padding: "18px 28px", borderRadius: 30, background: "rgba(10,18,32,0.92)", border: "3px solid rgba(255,255,255,0.16)", opacity: e, translate: `${(1 - e) * -60}px 0px` }}>
              <IconoRed red={r.red} tam={92} />
              <div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave }}>{r.nombre}</div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 54, color: COLOR.tinta }}>{r.usuario}</div>
              </div>
            </div>
          );
        })}
      </div>
      <PersonajeColocado conf={{ pose: "saluda", expresion: "feliz", lado: "derecha" }} defecto={{}} escala={0.62} base={1560} hablando />
      <Sfx archivo="ding" en={4} volumen={0.15} />
    </AbsoluteFill>
  );
};
