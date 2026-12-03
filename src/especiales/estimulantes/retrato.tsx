// Ficha del personaje (Referencias → Personaje-Ella): cómo se ve la protagonista antes de usarla en el video.
import React from "react";
import { AbsoluteFill } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Persona, brazoNatural } from "../ojos-rojos/personajes";
import { LivingFondo } from "../matute/arte2";
import { Acabado } from "../kit";

export const ASPECTO_ELLA = {
  quien: "ella" as const,
  prenda: "deportivo" as const,
  peinado: "rodete" as const,
  demacrado: 1,
  ojeras: 1,
  ojosRojos: 0.45,
  marcas: 0.9,
  palidez: 0.7,
  ropa: { base: "#7D838E", sombra: "#5C626C", luz: "#9AA0AA" },
};

export const RetratoElla: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1220" }}>
    <LivingFondo perchero={false} lampara={0.7} />
    <div style={{ position: "absolute", left: 540, top: 380 }}>
      <Persona {...ASPECTO_ELLA} ancho={600} mirada={[0, 6]} parpado={0.78} cejaIzq={{ y: 6, rot: 8 }} cejaDer={{ y: 6, rot: -8 }} boca={{ apertura: 0, curva: -6, ancho: 34 }} vida={0.3} brazoDer={brazoNatural(1, [185, 688])} brazoIzq={brazoNatural(-1, [-185, 688])} brazoDerAdelante brazoIzqAdelante />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: "#F4F7FB" }}>Protagonista · propuesta</div>
    <Acabado />
  </AbsoluteFill>
);
