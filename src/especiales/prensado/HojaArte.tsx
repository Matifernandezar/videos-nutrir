// Hoja de prueba del arte de «Prensado vs. flor» y de las piezas nuevas del kit (Referencias → Prensado-Arte).
// `cuadro` cambia el estado de las animaciones (0 = quieto; ver 0, 40, 80).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BalanzaPlatos, CampoTricomas, ColoniaMoho, FlorCannabis, Icono, MoleculaBolas, NubeGas, PrensaHidraulica, Termometro, Tricoma, VistaMicroscopio, ViasRespiratorias } from "../kit";
import { BloquePrensadoG, EstanteSecado, THC_ATOMOS, THC_ENLACES, enlacesOxidacion, Semilla, TalloTrozo } from "./arte";

export const HojaArtePrensado: React.FC = () => {
  const f = useCurrentFrame();
  const u = Math.min(1, f / 60);
  return (
    <AbsoluteFill style={{ background: "#0C1628" }}>
      <Icono x={200} y={300}>
        <BloquePrensadoG ancho={300} alto={160} moho={u} humedad={u} t={f} />
      </Icono>
      <FlorCannabis x={560} y={200} tam={240} />
      <Icono x={830} y={260}>
        <Semilla tam={40} />
        <g transform="translate(0 60)">
          <TalloTrozo largo={160} />
        </g>
      </Icono>
      <VistaMicroscopio x={250} y={640} radio={220} aumento="×100">
        <svg width={1} height={1} style={{ overflow: "visible", position: "absolute" }}>
          <g transform="translate(0 60) scale(0.6)">
            <CampoTricomas ancho={700} revienta={(i) => (i % 2 ? u : 0)} t={f} />
          </g>
        </svg>
      </VistaMicroscopio>
      <Icono x={600} y={700}>
        <Tricoma alto={140} t={f} />
        <g transform="translate(160 0)">
          <Tricoma alto={140} revienta={u} tono={u} t={f} />
        </g>
      </Icono>
      <Icono x={920} y={760}>
        <ColoniaMoho ancho={240} alto={160} crece={u} esporas={u} t={f} />
      </Icono>
      <NubeGas x={860} y={480} avance={u} t={f} ancho={300} alto={200} />
      <Termometro x={980} y={1000} alto={220} valor={u} />
      <PrensaHidraulica x={300} y={1500} ancho={420} alto={560} bajada={u} hasta={1500 - 80} presion={u} t={f} />
      <BalanzaPlatos x={760} y={1150} ancho={420} altoPie={420} inclinacion={u * 2 - 1} etiquetas={["Calidad", "Volumen"]} />
      <ViasRespiratorias x={780} y={1660} escala={0.45} irritacion={u} particulas={u} t={f} />
      <MoleculaBolas atomos={THC_ATOMOS} enlaces={THC_ENLACES} x={240} y={1100} escala={0.5} id="hm" enlaceO={enlacesOxidacion(u)} opacidad={{ h6a: 1 - u, h7: 1 - u, h8: 1 - u, h10a: 1 - u }} />
      <EstanteSecado x={540} y={1880} ancho={480} pisos={1} t={f} />
    </AbsoluteFill>
  );
};
