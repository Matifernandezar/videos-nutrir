import React from "react";
import { Composition, Folder } from "remotion";
import "./marca/fuentes";
import { VideoNutricion, calcularMetadatos } from "./video/VideoNutricion";
import { PruebaRender } from "./pruebas/PruebaRender";
import { HojaDePoses } from "./personajes/HojaDePoses";
import { CatalogoIlustraciones } from "./ilustraciones/CatalogoIlustraciones";
import { VIDEO_DEMO } from "./demo/videoDemo";
import { HojaPersonajes } from "./especiales/ojos-rojos/HojaPersonajes";
import { HojaEsquemas } from "./especiales/ojos-rojos/HojaEsquemas";
import { DemoKit } from "./especiales/kit/DemoKit";
import { PruebaCuerpo } from "./personajes/ella/PruebaCuerpo";
import { RetratoElla } from "./especiales/estimulantes/retrato";
import { PruebaCara } from "./personajes/ella/PruebaCara";
import { HojaExpresionesElla, HojaModeloElla } from "./personajes/ella/HojaModelo";
import { HojaArtePrensado } from "./especiales/prensado/HojaArte";
import { HojaArteGotas } from "./especiales/gotas/HojaArte";
import { DURACION_HOJA_MARCA, HojaMarca } from "./especiales/nutrir/HojaMarca";

// VideoNutricion recibe cada video con --props=producciones/<carpeta>/.build/props.json
// (lo hacen los scripts `npm run studio` y `npm run render`). Sin props muestra la demo.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="VideoNutricion"
        component={VideoNutricion}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1650}
        defaultProps={VIDEO_DEMO}
        calculateMetadata={calcularMetadatos}
      />
      <Composition id="PruebaRender" component={PruebaRender} width={1080} height={1920} fps={30} durationInFrames={90} />
      <Composition id="Nutrir-Marca" component={HojaMarca} width={1080} height={1920} fps={30} durationInFrames={DURACION_HOJA_MARCA} />
      <Folder name="Referencias">
        <Composition id="Lupe-Poses" component={HojaDePoses} width={1080} height={1920} fps={30} durationInFrames={120} />
        <Composition id="Personajes-Hoja" component={HojaPersonajes} width={1080} height={1920} fps={30} durationInFrames={60} />
        <Composition id="Ojo-Esquemas" component={HojaEsquemas} width={1080} height={1920} fps={30} durationInFrames={60} />
        <Composition id="Kit-Demo" component={DemoKit} width={1080} height={1920} fps={30} durationInFrames={510} />
        <Composition id="Personaje-Ella" component={HojaModeloElla} width={1080} height={1920} fps={30} durationInFrames={60} />
        <Composition id="Ella-Anterior" component={RetratoElla} width={1080} height={1920} fps={30} durationInFrames={60} />
        <Composition id="Ella-Expresiones" component={HojaExpresionesElla} width={2000} height={2200} fps={30} durationInFrames={60} />
        <Composition id="Ella-Cara" component={PruebaCara} width={1080} height={1080} fps={30} durationInFrames={30} defaultProps={{}} />
        <Composition id="Ella-Cuerpo" component={PruebaCuerpo} width={1080} height={1920} fps={30} durationInFrames={330} defaultProps={{}} />
        <Composition id="Prensado-Arte" component={HojaArtePrensado} width={1080} height={1920} fps={30} durationInFrames={90} />
        <Composition id="Gotas-Arte" component={HojaArteGotas} width={1080} height={1920} fps={30} durationInFrames={120} />
        <Composition id="Catalogo-Ilustraciones" component={CatalogoIlustraciones} width={1080} height={1920} fps={30} durationInFrames={120} />
      </Folder>
    </>
  );
};
