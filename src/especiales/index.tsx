// Escenas animadas a medida. Cada video registra sus escenas acá con una clave "video/escena":
//   import { ESCENAS_TEMA } from "./tema/escenas";  →  ...ESCENAS_TEMA en REGISTRO.
// Piezas reutilizables: kit (`./kit`), personajes y escenarios (`./base/*`), arte de la marca (`./nutrir/arte`).
import React from "react";
import type { EscenaAnimada } from "../video/tipos";

const REGISTRO: Record<string, React.FC<{ escena: EscenaAnimada }>> = {};

export const EscenaEspecial: React.FC<{ escena: EscenaAnimada }> = ({ escena }) => {
  const C = REGISTRO[escena.componente];
  if (!C) {
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#B5523B", fontSize: 60, fontWeight: 800 }}>
        falta escena: {escena.componente}
      </div>
    );
  }
  return <C escena={escena} />;
};
