import React from "react";
import type { Paleta } from "./color";
import type { ControlMano } from "./rig";
import { limitar, pincel, polar, suave, tubo, type P2 } from "./trazo";

const FLEX={
  abierta:[0.1,0.02,0,0.06,0.12],relajada:[0.32,0.26,0.34,0.42,0.52],
  puño:[0.85,0.95,1,1,1],señalar:[0.65,0,0.95,1,1],
};
export const ManoElla:React.FC<{pal:Paleta;id:string;lado:-1|1;control?:ControlMano}>=({pal,id,lado,control={}})=>{
  const fs=control.dedos??FLEX[control.pose??"relajada"];
  const siluetas:string[]=[], detalles:React.ReactNode[]=[];
  const dedo=(i:number,x:number,y:number,largo:number,ancho:number,angulo:number)=>{
    const flex=limitar(fs[i]);
    const a:P2=[x,y],b=polar(a,angulo+flex*24,largo*0.48);
    const c=polar(b,angulo+flex*94,largo*(0.52-flex*0.26));
    siluetas.push(tubo([a,b,c],[ancho,ancho*0.87,ancho*0.65],10));
    detalles.push(<g key={i}><path d={pincel([[b[0]-ancho*0.6,b[1]],[b[0],b[1]+1.2],[b[0]+ancho*0.5,b[1]]],0.7)} fill={pal.piel.honda} opacity={0.4}/>{flex<0.65?<path d={suave([[c[0]-ancho*0.35,c[1]-5],[c[0]+ancho*0.4,c[1]-5],[c[0]+ancho*0.35,c[1]-2],[c[0]-ancho*0.3,c[1]-2]],true)} fill={pal.piel.luz} opacity={0.48}/>:null}</g>);
  };
  dedo(4,-12,26,25,3.7,13);dedo(3,-4,30,32,4,3);dedo(2,4,29,36,4.2,-5);dedo(1,12,25,32,4.1,-16);
  const palma=suave([[-7,-8],[-10,3],[-15,17],[-14,31],[-5,37],[8,35],[16,25],[14,10],[8,-8]],true);
  dedo(0,13,12,24,4.8,-61);
  return <g transform={`rotate(${control.muneca??0}) scale(${-lado} 1)`} strokeLinejoin="round" strokeLinecap="round">
    <defs><linearGradient id={id} x2="1" y2=".25"><stop stopColor={pal.piel.luz}/><stop offset=".44" stopColor={pal.piel.base}/><stop offset="1" stopColor={pal.piel.sombra}/></linearGradient></defs>
    {/* Primero todas las líneas, después todos los rellenos: las uniones internas desaparecen. */}
    {[...siluetas,palma].map((d,i)=><path key={`c${i}`} d={d} fill="none" stroke={pal.piel.linea} strokeWidth={1.6}/>)}
    {siluetas.slice(0,4).map((d,i)=><path key={i} d={d} fill={`url(#${id})`}/>)}
    <path d={palma} fill={`url(#${id})`}/><path d={siluetas[4]} fill={`url(#${id})`}/>
    {detalles}
    <path d={pincel([[9,11],[4,20],[5,29]],0.9)} fill={pal.piel.sombra} opacity={0.5}/>
    <path d={pincel([[-10,25],[-3,27],[3,25]],0.7)} fill={pal.piel.honda} opacity={0.35}/>
    <path d={pincel([[-5,-1],[-6,9],[-9,17]],1.1)} fill={pal.piel.luz} opacity={0.5}/>
  </g>;
};
