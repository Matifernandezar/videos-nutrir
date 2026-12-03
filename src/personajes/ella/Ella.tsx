import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { parpadeo as parpadear, respirar, ruido, sacada } from "../../especiales/kit/animacion";
import { Cabeza } from "./cara";
import { CuerpoElla } from "./cuerpo";
import { LUZ_NEUTRA, paleta, type Luz } from "./color";
import { resolverExpresion, type Expresion, type NombreExpresion } from "./expresiones";
import { bocaEnClaves, clavesDeHabla, type Boca, type PalabraHablada } from "./boca";
import { limitar, type P2 } from "./trazo";
import { REPOSO_D, REPOSO_I, type Brazo, type ControlMano } from "./rig";

export type EllaProps={
  ancho?:number;
  expresion?:NombreExpresion|Expresion;
  mirada?:P2; // normalizada −1..1; se suma a la expresión
  parpado?:number;
  parpadeoAuto?:boolean;
  giro?:number;
  cabeza?:number;
  cabezaBaja?:number;
  boca?:Partial<Boca>;
  habla?:PalabraHablada[]; // cuadros locales; clavesDeHabla aproxima visemas dentro de cada palabra
  brazoIzq?:Brazo;
  brazoDer?:Brazo;
  manoIzq?:ControlMano;
  manoDer?:ControlMano;
  respiracion?:boolean|number;
  postura?:number; // −1..1 cambio de apoyo lateral
  sentada?:boolean|number;
  caminando?:number;
  paso?:number; // ciclos completos; por defecto se calcula con el tiempo
  capa?:"todo"|"cuerpo"|"piernas";
  luz?:Luz;
  palidez?:number;
  demacrada?:number;
  ojeras?:number;
  ojosRojos?:number;
  marcas?:number;
  pupila?:number;
  sudor?:number;
  vida?:number;
  sombraPiso?:boolean;
};

/** Rig nuevo aislado: no sustituye a Persona ni modifica videos antes de la aprobación. */
export const Ella:React.FC<EllaProps>=({ancho=600,expresion,mirada=[0,0],parpado=1,parpadeoAuto=true,giro=0,cabeza=0,cabezaBaja=0,boca,habla,brazoIzq,brazoDer,manoIzq,manoDer,respiracion=true,postura=0,sentada=false,caminando=0,paso,capa="todo",luz=LUZ_NEUTRA,palidez=0.7,demacrada=1,ojeras=1,ojosRojos=0.35,marcas=0.65,pupila=0.5,sudor=0,vida=1,sombraPiso=true})=>{
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  const f=frame*30/fps,t=frame/fps;
  const id=`ella-${useId().replace(/[^a-zA-Z0-9]/g,"")}`;
  const pal=paleta(luz,limitar(palidez));
  const exp=resolverExpresion(expresion);
  const sentado=typeof sentada==="boolean"?(sentada?1:0):limitar(sentada);
  const cam=limitar(caminando)*(1-sentado),ciclo=paso??t*0.8;
  const fase=ciclo*Math.PI*2;
  const v=limitar(vida),amplitud=respiracion===false?0:typeof respiracion==="number"?limitar(respiracion):1;
  const aire=(respirar(f,112,23)-0.5)*amplitud;
  const sway=Math.sin(fase)*cam;
  const peso=limitar(postura,-1,1);
  const bi=brazoIzq??{hombro:REPOSO_I.hombro-sway*11,codo:REPOSO_I.codo-Math.max(0,-sway)*10};
  const bd=brazoDer??{hombro:REPOSO_D.hombro+sway*11,codo:REPOSO_D.codo-Math.max(0,sway)*10};
  const micro=sacada(f,5);
  const claves=useMemo(()=>clavesDeHabla(habla??[],exp.boca),[habla,exp.boca]);
  const bocaActual=habla?.length?bocaEnClaves(claves,frame,exp.boca):{...exp.boca,...boca};
  const baja=limitar(cabezaBaja+exp.cabezaBaja,-0.5,1);
  const y=Math.cos(fase*2)*2*cam+aire*-1.1;
  return <svg viewBox="-300 -40 600 1100" width={ancho} height={ancho*1100/600} role="img" aria-label="Ella, protagonista adulta de Plato Lógico" style={{display:"block",position:"absolute",left:-ancho/2,top:0,overflow:"visible"}}>
    <defs><filter id={`${id}-piso`} x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="6"/></filter></defs>
    {capa==="todo"&&sombraPiso?<ellipse cx={0} cy={1048-sentado*54} rx={126+sentado*30} ry={11} fill="#030A17" opacity={0.4} filter={`url(#${id}-piso)`}/>:null}
    <g transform={`translate(${sway*3+peso*4} ${y}) rotate(${peso*1.7+sway*.65} 0 570)`}>
      <CuerpoElla id={id} pal={pal} aire={aire} sentada={sentado} caminando={cam} paso={ciclo} brazoIzq={bi} brazoDer={bd} manoIzq={manoIzq} manoDer={manoDer} capa={capa} marcas={limitar(marcas)} demacrada={limitar(demacrada)}/>
      {capa!=="piernas"?<g transform={`translate(${peso*2} ${aire*-.35}) rotate(${cabeza+exp.cabeza+ruido(f,8,.5)*.5*v-sway*.6} 0 202)`}>
        <Cabeza id={`${id}-cabeza`} pal={pal} giro={limitar(giro,-1,1)} baja={baja} exp={exp} boca={bocaActual} parpado={limitar(parpado)*(parpadeoAuto?parpadear(f,5):1)} mirada={[limitar(mirada[0]+micro[0]*.05*v,-1,1),limitar(mirada[1]+micro[1]*.05*v,-1,1)]} ojosRojos={limitar(ojosRojos)} ojeras={limitar(ojeras)} pupila={limitar(pupila)} demacrada={limitar(demacrada)} sudor={limitar(sudor)} vaiven={[Math.sin(t*1.8)*.35*v,ruido(f,3,.6)*.3*v]}/>
      </g>:null}
    </g>
  </svg>;
};
