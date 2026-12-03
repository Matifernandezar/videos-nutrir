import React from "react";
import { COLOR, MARCA } from "../marca/tema";
import { FUENTE_TEXTO } from "../marca/fuentes";
import { LogoNutrir } from "./LogoNutrir";

// Insignia de la marca: el logo circular de Nutrir (trae el nombre, «Productos Naturales» y «Salta»).
// `tamano` mantiene la escala de antes (≈ alto de letra): el logo mide 2,4 × tamano de diámetro.
export const Insignia: React.FC<{ tamano?: number; conUsuario?: boolean }> = ({ tamano = 40, conUsuario = false }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: tamano * 0.25 }}>
    <LogoNutrir diametro={tamano * 2.4} />
    {conUsuario && MARCA.usuario ? (
      <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: tamano * 0.6, color: COLOR.tintaSuave }}>{MARCA.usuario}</span>
    ) : null}
  </div>
);
