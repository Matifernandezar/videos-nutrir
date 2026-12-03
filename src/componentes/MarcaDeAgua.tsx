// Marca del canal visible durante todo el video (arriba a la izquierda, dentro de los márgenes seguros).
import React from "react";
import { FUENTE_TEXTO } from "../marca/fuentes";
import { Insignia } from "./Insignia";

export const MarcaDeAgua: React.FC = () => (
  <div style={{ position: "absolute", left: 44, top: 58, display: "flex", alignItems: "center", gap: 12, padding: "8px 16px 8px 10px", borderRadius: 999, background: "rgba(10,18,32,0.55)", opacity: 0.85, pointerEvents: "none" }}>
    <div style={{ scale: "0.82", transformOrigin: "0 50%" }}>
      <Insignia tamano={26} />
    </div>
    <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color: "#F4F7FB", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>@platologico</span>
  </div>
);
