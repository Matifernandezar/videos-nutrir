import React from "react";
import { AbsoluteFill } from "remotion";
import { CorteOjo, OjoFrente, Particulas, PeliculaLagrimal, Vaso } from "./esquemas";

export const HojaEsquemas: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A1220" }}>
    <div style={{ position: "absolute", left: 40, top: 40 }}><OjoFrente ancho={480} rojo={0.1} /></div>
    <div style={{ position: "absolute", left: 560, top: 40 }}><OjoFrente ancho={480} rojo={1} vasos={2.2} /></div>
    <div style={{ position: "absolute", left: 40, top: 400 }}><CorteOjo ancho={480} separacion={1} brillo={1} /></div>
    <div style={{ position: "absolute", left: 560, top: 400 }}><Vaso ancho={480} alto={300} diametro={1} thc={1} etiquetasTHC={1} /></div>
    <div style={{ position: "absolute", left: 560, top: 720 }}><Vaso ancho={480} alto={300} diametro={1.8} semilla="b" /></div>
    <div style={{ position: "absolute", left: 40, top: 1000 }}><PeliculaLagrimal ancho={480} grosor={1} /></div>
    <div style={{ position: "absolute", left: 560, top: 1080 }}><PeliculaLagrimal ancho={480} grosor={0.25} rojo={0.8} /></div>
    <div style={{ position: "absolute", left: 40, top: 1400, width: 480, height: 400 }}><Particulas ancho={480} alto={400} tipo="polen" /></div>
    <div style={{ position: "absolute", left: 560, top: 1400, width: 480, height: 400 }}><Particulas ancho={480} alto={400} tipo="humo" /></div>
  </AbsoluteFill>
);
