import React from "react";
import { AbsoluteFill } from "remotion";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Ella } from "./Ella";
import { Cabeza } from "./cara";
import { EXPRESIONES, type NombreExpresion } from "./expresiones";
import { LUZ_NEUTRA, LUZ_NOCHE, paleta } from "./color";
import { VISEMAS, type Visema } from "./boca";

const Fondo:React.FC<{children:React.ReactNode}>=({children})=><AbsoluteFill style={{background:"radial-gradient(ellipse at 35% 32%,#26364C,#142238 60%,#0A1220)",fontFamily:FUENTE_TEXTO,color:"#EEF1ED"}}>{children}</AbsoluteFill>;

export const HojaModeloElla:React.FC=()=> <Fondo>
  <div style={{position:"absolute",left:64,top:62,color:"#B6F23E",fontSize:23,fontWeight:700,letterSpacing:4}}>NUTRIR · SALTA</div>
  <div style={{position:"absolute",left:64,top:113,fontSize:46,fontWeight:700,letterSpacing:-1}}>Ella <span style={{fontWeight:400,color:"#A8B6C8"}}> / hoja de modelo</span></div>
  <div style={{position:"absolute",left:550,top:220}}><Ella ancho={790} vida={0} parpadeoAuto={false} expresion="agotada" postura={-0.18}/></div>
  <div style={{position:"absolute",left:64,bottom:130,fontSize:23,lineHeight:1.65,color:"#ADBBCC",borderTop:"1px solid #4C5A6C",paddingTop:22,right:64}}>Ilustración vectorial original · cuerpo completo<br/>Top deportivo gris · jogging oscuro · postura de reposo</div>
</Fondo>;

type Celda={nombre:string;exp?:NombreExpresion;giro?:number;baja?:number;parpado?:number;visema?:Visema;noche?:boolean;mirada?:[number,number]};
const CELDAS:Celda[]=[
  {nombre:"Neutra",exp:"neutra"},{nombre:"Agotada",exp:"agotada"},{nombre:"Triste",exp:"triste"},{nombre:"Sorprendida",exp:"sorprendida"},
  {nombre:"Preocupada",exp:"preocupada"},{nombre:"Alerta",exp:"alerta"},{nombre:"Mandíbula tensa",exp:"aprieta"},{nombre:"Alivio",exp:"alivio"},
  {nombre:"Giro izquierdo",giro:-.9,mirada:[-.5,0]},{nombre:"Giro derecho",giro:.9,mirada:[.5,0]},{nombre:"Parpadeo",parpado:0},{nombre:"Cabeza baja",baja:.65},
  {nombre:"Visema A",exp:"neutra",visema:"a"},{nombre:"Visema O",exp:"neutra",visema:"o"},{nombre:"Visema E",exp:"neutra",visema:"e"},{nombre:"Luz de noche",noche:true},
];
export const HojaExpresionesElla:React.FC=()=> <Fondo>
  <div style={{position:"absolute",left:64,top:53,fontSize:22,color:"#B6F23E",letterSpacing:4,fontWeight:700}}>NUTRIR · SALTA</div>
  <div style={{position:"absolute",left:64,top:98,fontSize:44,fontWeight:700}}>Ella <span style={{color:"#ACB8C8",fontWeight:400}}> / expresiones, mirada y luz</span></div>
  {CELDAS.map((c,i)=>{
    const exp=EXPRESIONES[c.exp??"agotada"],pal=paleta(c.noche?LUZ_NOCHE:LUZ_NEUTRA);
    return <div key={c.nombre} style={{position:"absolute",left:(i%4)*500+20,top:190+Math.floor(i/4)*485,width:460,height:467,borderTop:"1px solid #43536B"}}>
      <svg width={460} height={408} viewBox="-120 -78 240 285" style={{display:"block"}}>
        <Cabeza id={`hoja-ella-${i}`} pal={pal} giro={c.giro??0} baja={exp.cabezaBaja+(c.baja??0)} exp={exp} boca={c.visema?VISEMAS[c.visema]:exp.boca} parpado={c.parpado??1} mirada={c.mirada??[0,0]} ojosRojos={.35} ojeras={1} pupila={.5} demacrada={1} sudor={0} vaiven={[0,0]}/>
      </svg>
      <div style={{textAlign:"center",fontSize:25,color:"#DDE5EA",paddingTop:7}}>{c.nombre}</div>
    </div>;
  })}
</Fondo>;
