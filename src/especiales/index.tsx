// Escenas animadas a medida. Cada video especial registra sus escenas acá con una clave "video/escena".
import React from "react";
import type { EscenaAnimada } from "../video/tipos";
import { ESCENAS_OJOS_ROJOS } from "./ojos-rojos/escenas";
import { ESCENAS_HAMBRE } from "./hambre/escenas";
import { ESCENAS_CAFE } from "./cafe/escenas";
import { ESCENAS_PARALISIS } from "./paralisis/escenas";
import { ESCENAS_EMISION } from "./emision/escenas";
import { ESCENAS_HUMO } from "./humo/escenas";
import { ESCENAS_MATUTE_1 } from "./matute/ep1";
import { ESCENAS_MATUTE_2 } from "./matute/ep2";
import { ESCENAS_MATUTE_3 } from "./matute/ep3";
import { ESCENAS_MATUTE_4 } from "./matute/ep4";
import { ESCENAS_MATUTE_5 } from "./matute/ep5";
import { ESCENAS_COMPLETA } from "./matute/unificada";
import { ESCENAS_ESTIMULANTES } from "./estimulantes/escenas";
import { ESCENAS_INDICA } from "./indica/escenas";
import { ESCENAS_BROWNIE } from "./brownie/escenas";
import { ESCENAS_KETAMINA } from "./ketamina/escenas";
import { ESCENAS_PALIDA } from "./palida/escenas";
import { ESCENAS_CERVEZA } from "./cerveza/escenas";
import { ESCENAS_CERVEZA2 } from "./cerveza2/escenas";
import { ESCENAS_SERIE333 } from "./serie333/escenas";
import { ESCENAS_PRENSADO } from "./prensado/escenas";
import { ESCENAS_GOTAS } from "./gotas/escenas";
import { ESCENAS_HONGOS } from "./hongos/escenas";
import { ESCENAS_ENERGIZANTE } from "./energizante/escenas";

const REGISTRO: Record<string, React.FC<{ escena: EscenaAnimada }>> = {
  ...ESCENAS_OJOS_ROJOS,
  ...ESCENAS_HAMBRE,
  ...ESCENAS_CAFE,
  ...ESCENAS_PARALISIS,
  ...ESCENAS_EMISION,
  ...ESCENAS_HUMO,
  ...ESCENAS_MATUTE_1,
  ...ESCENAS_MATUTE_2,
  ...ESCENAS_MATUTE_3,
  ...ESCENAS_MATUTE_4,
  ...ESCENAS_MATUTE_5,
  ...ESCENAS_COMPLETA,
  ...ESCENAS_ESTIMULANTES,
  ...ESCENAS_INDICA,
  ...ESCENAS_BROWNIE,
  ...ESCENAS_KETAMINA,
  ...ESCENAS_PALIDA,
  ...ESCENAS_CERVEZA,
  ...ESCENAS_CERVEZA2,
  ...ESCENAS_SERIE333,
  ...ESCENAS_PRENSADO,
  ...ESCENAS_GOTAS,
  ...ESCENAS_HONGOS,
  ...ESCENAS_ENERGIZANTE,
};

export const EscenaEspecial: React.FC<{ escena: EscenaAnimada }> = ({ escena }) => {
  const C = REGISTRO[escena.componente];
  if (!C) {
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#FF5E5B", fontSize: 60, fontWeight: 800 }}>
        falta escena: {escena.componente}
      </div>
    );
  }
  return <C escena={escena} />;
};
