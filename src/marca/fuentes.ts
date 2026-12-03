// Fuentes locales (Inter, licencia SIL OFL 1.1, subconjunto latino).
// Se empaquetan con el proyecto: el render no depende de internet para la tipografía.
import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender } from "remotion";
import interDisplayBlack from "./fuentes/InterDisplay-Black.woff";
import interDisplayExtraBold from "./fuentes/InterDisplay-ExtraBold.woff";
import interBold from "./fuentes/Inter-Bold.woff";
import interSemiBold from "./fuentes/Inter-SemiBold.woff";
import caveatBold from "./fuentes/Caveat-Bold.woff"; // letra manuscrita (SIL OFL 1.1), para notas escritas a mano

export const FUENTE_TITULO = "Inter Display";
export const FUENTE_TEXTO = "Inter";
export const FUENTE_MANO = "Caveat";

const espera = delayRender("Cargando tipografías del canal");

Promise.all([
  loadFont({ family: FUENTE_TITULO, url: interDisplayBlack, weight: "900" }),
  loadFont({ family: FUENTE_TITULO, url: interDisplayExtraBold, weight: "800" }),
  loadFont({ family: FUENTE_TEXTO, url: interBold, weight: "700" }),
  loadFont({ family: FUENTE_TEXTO, url: interSemiBold, weight: "600" }),
  loadFont({ family: FUENTE_MANO, url: caveatBold, weight: "700" }),
])
  .then(() => continueRender(espera))
  .catch((err) => {
    console.error("No se pudieron cargar las fuentes", err);
    continueRender(espera);
  });
