// Placa final de Nutrir (4–6 s): logo grande, llamada a seguir y las redes de config/canal.json.
// `RedesBase` queda como alias para escenas viejas.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import canal from "../../../config/canal.json";
import { COLOR, rgb } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { LogoNutrir } from "../../componentes/LogoNutrir";
import { PersonajeColocado } from "../../escenas/PersonajeColocado";
import { Sfx, tramo } from "../comun";
import { IconoRed } from "../cafe/arte";
import { CURVA, tramoK } from "../kit/animacion";
import { PolvoDorado } from "../kit/pausa";

type Red = { red: string; nombre: string; usuario: string };
const REDES = (canal.redes ?? []) as Red[];
const RED_CON_ICONO = (r: string): r is "facebook" | "instagram" | "youtube" => r === "facebook" || r === "instagram" || r === "youtube";

export const CierreRedes: React.FC<{ titulo?: string; personaje?: boolean }> = ({ titulo = "SEGUINOS PARA COMER *MEJOR* CADA DÍA", personaje = false }) => {
  const f = useCurrentFrame();
  const logo = tramoK(f, 2, 18, CURVA.rebote);
  return (
    <AbsoluteFill style={{ opacity: tramo(f, 0, 8) }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${COLOR.fondoAlto} 0%, ${COLOR.fondo} 55%, ${COLOR.fondoMatiz} 100%)` }} />
      <PolvoDorado cantidad={26} o={0.55} semilla="cierre" />
      <div style={{ position: "absolute", left: 80, right: 80, top: 190, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <div style={{ scale: String(0.6 + 0.4 * logo), opacity: Math.min(1, logo * 1.4) }}>
          <LogoNutrir diametro={430} />
        </div>
        <TextoDestacado texto={titulo} tamano={62} acento="ambar" color={COLOR.primario} anchoMax={900} desde={10} />
      </div>
      <div style={{ position: "absolute", left: 110, width: 760, top: 1010, display: "flex", flexDirection: "column", gap: 24 }}>
        {REDES.map((r, i) => {
          const e = tramoK(f, 16 + i * 5, 28 + i * 5, CURVA.sale);
          return (
            <div key={r.red} style={{ display: "flex", alignItems: "center", gap: 28, padding: "18px 28px", borderRadius: 30, background: COLOR.panelFuerte, border: `4px solid rgba(${rgb(COLOR.secundario)},0.55)`, boxShadow: "0 12px 28px rgba(24,38,18,0.16)", opacity: e, translate: `${(1 - e) * -60}px 0px` }}>
              {RED_CON_ICONO(r.red) ? <IconoRed red={r.red} tam={92} /> : null}
              <div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave }}>{r.nombre}</div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 56, color: COLOR.tinta }}>{r.usuario}</div>
              </div>
            </div>
          );
        })}
      </div>
      {personaje ? <PersonajeColocado conf={{ pose: "saluda", expresion: "feliz", lado: "derecha" }} defecto={{}} escala={0.62} base={1560} hablando /> : null}
      <Sfx archivo="ding" en={4} volumen={0.15} />
    </AbsoluteFill>
  );
};

export const RedesBase = CierreRedes;
