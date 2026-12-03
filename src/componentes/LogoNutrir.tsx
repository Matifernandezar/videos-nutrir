// Logo circular de Nutrir (PNG con fondo transparente, 720 × 720). Se importa con el bundler, así funciona
// en todos los videos aunque cada uno use su propia carpeta pública.
import React from "react";
import { Img } from "remotion";
import logo from "../marca/logo-nutrir.png";

export const LogoNutrir: React.FC<{ diametro: number; sombra?: boolean; style?: React.CSSProperties }> = ({ diametro, sombra = true, style }) => (
  <Img
    src={logo}
    width={diametro}
    height={diametro}
    style={{ display: "block", borderRadius: "50%", flexShrink: 0, filter: sombra ? "drop-shadow(0 8px 18px rgba(24,38,18,0.28))" : undefined, ...style }}
  />
);
