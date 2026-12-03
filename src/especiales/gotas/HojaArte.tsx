// Hoja de prueba de las piezas del kit de ojos y gotas (Referencias → Gotas-Arte). Ver cuadros 0, 30, 60.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BanoFondo, Cepo, CorteOjoDetallado, CurvaRebote, GotaCristal, Gotero, Lavatorio, MoleculaBolas, NAFAZOLINA_ATOMOS, NAFAZOLINA_ENLACES, OjoPrimerPlano, Salpicadura, TETRAHIDROZOLINA_ATOMOS, TETRAHIDROZOLINA_ENLACES, VasoMuscular, VidrioEspejo, tinteImidazolina } from "../kit";

export const HojaArteGotas: React.FC = () => {
  const f = useCurrentFrame();
  const u = Math.min(1, f / 60);
  const pagina = f < 90 ? 0 : 1;
  if (pagina === 1) {
    return (
      <AbsoluteFill>
        <BanoFondo />
        <Lavatorio y={1500} />
        <Gotero x={760} y={1420} tipo="descongestivo" tam={0.5} etiqueta={["OJOS", "BLANCOS"]} id="hg3" />
        <Gotero x={860} y={1420} tipo="lagrimas" tam={0.5} etiqueta={["LÁGRIMAS"]} id="hg4" />
        <VidrioEspejo vapor={0.4} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#0C1628" }}>
      <div style={{ position: "absolute", left: 40, top: 40 }}>
        <OjoPrimerPlano ancho={1000} id="h-ojo" rojez={1} rojezNueva={0} barrido={u} impacto={{ p: [520, 300], u }} pelicula={u} />
      </div>
      <CorteOjoDetallado x={300} y={1050} escala={0.45} id="h-corte" dilata={1 - u} aprieta={u} resaltar={1} />
      <VasoMuscular x={760} y={1000} largo={520} radio={70} aprieta={u} activos={u} ocupados={u} id="h-vaso" />
      <MoleculaBolas atomos={TETRAHIDROZOLINA_ATOMOS} enlaces={TETRAHIDROZOLINA_ENLACES} x={260} y={1500} escala={0.6} id="h-m1" tinte={tinteImidazolina("#4D8BEC")} />
      <MoleculaBolas atomos={NAFAZOLINA_ATOMOS} enlaces={NAFAZOLINA_ENLACES} x={700} y={1500} escala={0.6} id="h-m2" />
      <Gotero x={980} y={1450} tipo="descongestivo" tam={0.6} etiqueta={["OJOS", "BLANCOS"]} rayos={u} id="h-g1" />
      <GotaCristal x={540} y={1300} r={60} estira={0.3} id="h-gota" />
      <Salpicadura x={540} y={1400} u={0.35} />
      <CurvaRebote x={60} y={1640} ancho={960} alto={260} avance={u} />
      <Cepo x={900} y={1250} ancho={260} cierre={u} />
    </AbsoluteFill>
  );
};
