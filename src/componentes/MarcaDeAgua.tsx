// Marca permanente (arriba a la izquierda, dentro de los márgenes seguros): logo de Nutrir + @nutrir.salta.
import React from "react";
import { COLOR, MARCA, rgb } from "../marca/tema";
import { FUENTE_TEXTO } from "../marca/fuentes";
import { LogoNutrir } from "./LogoNutrir";

export const MarcaDeAgua: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 48,
      top: 60,
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "6px 20px 6px 6px",
      borderRadius: 999,
      background: `rgba(${rgb(COLOR.fondo)},0.82)`,
      border: `2px solid rgba(${rgb(COLOR.primario)},0.25)`,
      boxShadow: "0 6px 16px rgba(24,38,18,0.18)",
      opacity: 0.94,
      pointerEvents: "none",
    }}
  >
    <LogoNutrir diametro={74} sombra={false} />
    <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 27, color: COLOR.primario, letterSpacing: 0.2 }}>{MARCA.usuario}</span>
  </div>
);
