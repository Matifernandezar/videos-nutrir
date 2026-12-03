import React from "react";
import type { Paleta } from "./color";
import { capsula, lerp, limitar, mezclaP, normalDe, pincel, pt, suave, sumar, type P2 } from "./trazo";
import { puntosBrazo, type Brazo, type ControlMano } from "./rig";
import { ManoElla } from "./manos";

export type PropsCuerpo={
  id:string;pal:Paleta;aire:number;sentada:number;caminando:number;paso:number;
  brazoIzq:Brazo;brazoDer:Brazo;manoIzq?:ControlMano;manoDer?:ControlMano;
  capa:"todo"|"cuerpo"|"piernas";marcas:number;demacrada:number;
};

const PIEL="M -19 178 Q -17 212 -27 226 C -49 236 -87 231 -110 246 Q -127 257 -122 283 Q -119 305 -101 322 C -94 356 -91 404 -77 440 Q -66 487 -80 528 L -94 578 Q 0 602 94 578 L 80 528 Q 66 487 77 440 C 91 404 94 356 101 322 Q 119 305 122 283 Q 127 257 110 246 C 87 231 49 236 27 226 Q 17 212 19 178 Z";
const TOP="M -76 239 L -61 241 C -58 284 -56 314 -44 338 Q -27 359 0 363 Q 27 359 44 338 C 56 314 58 284 61 241 L 76 239 C 85 278 95 301 109 320 C 130 348 128 380 109 397 Q 100 409 97 422 Q 0 437 -97 422 Q -100 409 -109 397 C -128 380 -130 348 -109 320 C -95 301 -85 278 -76 239 Z";
const addNormal=(p:P2,n:P2,r:number):P2=>[p[0]+n[0]*r,p[1]+n[1]*r];

const BrazoElla:React.FC<{p:PropsCuerpo;lado:-1|1}>=({p,lado})=>{
  const {pal,id}=p;const {hombro,codo,mano,rotacion}=puntosBrazo(lado,lado===-1?p.brazoIzq:p.brazoDer);
  const raiz:P2=[hombro[0]-lado*4,hombro[1]-7];
  const superior=capsula(raiz,codo,19,11.8,[1.8,-1.3],[0.5,0]);
  const ante=capsula(codo,mano,11.8,7.8,[3,0.6],[1,-0.3]);
  const n1=normalDe(raiz,codo),n2=normalDe(codo,mano);
  const aid=`${id}-brazo-${lado}`;
  return <g strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <clipPath id={aid}><path d={superior}/><path d={ante}/></clipPath>
      <mask id={`${aid}-borde`} maskUnits="userSpaceOnUse" x="-600" y="-300" width="1200" height="1500"><path d="M -600 -300 H 600 V 1200 H -600 Z" fill="white"/><path d={capsula(raiz,mezclaP(raiz,codo,0.08),23,21)} fill="black"/></mask>
    </defs>
    <g fill="none" stroke={pal.piel.linea} strokeWidth={2.3} mask={`url(#${aid}-borde)`}><path d={superior}/><path d={ante}/></g>
    <path d={superior} fill={`url(#${id}-piel)`}/><path d={ante} fill={`url(#${id}-piel)`}/>
    <g clipPath={`url(#${aid})`}>
      <path d={pincel([addNormal(mezclaP(raiz,codo,0.07),n1,-13),addNormal(mezclaP(raiz,codo,0.52),n1,-9),addNormal(codo,n1,-7),addNormal(mezclaP(codo,mano,0.5),n2,-7),addNormal(mano,n2,-5)],10)} fill={pal.piel.honda} opacity={0.18*pal.sombraFuerza} filter={`url(#${id}-suave)`}/>
      <path d={pincel([addNormal(mezclaP(raiz,codo,0.14),n1,11),addNormal(mezclaP(raiz,codo,0.5),n1,10),addNormal(mezclaP(raiz,codo,0.82),n1,6)],2.6)} fill={pal.piel.luz} opacity={0.55}/>
      <path d={pincel([addNormal(codo,n2,-5),sumar(codo,[2,3]),addNormal(codo,n2,5)],0.9)} fill={pal.piel.honda} opacity={0.5}/>
      <path d={pincel([addNormal(mezclaP(codo,mano,0.7),n2,2),addNormal(mano,n2,1)],0.8)} fill={pal.piel.sombra} opacity={0.55}/>
      <g transform={`translate(${pt(codo)}) rotate(${rotacion})`} opacity={p.marcas*0.5}>
        <path d={pincel([[-2,55],[2,53],[4,54]],1.4)} fill={pal.piel.rubor}/>
        <path d={pincel([[3,104],[-1,106],[-2,107]],1.2)} fill={pal.piel.honda}/>
        <ellipse cx={-3} cy={128} rx={1.1} ry={1.8} fill={pal.piel.rubor}/>
      </g>
      <path d={pincel([addNormal(mezclaP(raiz,codo,0.15),n1,-16),addNormal(codo,n1,-10),addNormal(mano,n2,-6)],1.3)} fill={pal.borde} opacity={pal.bordeFuerza*0.45}/>
    </g>
    <g transform={`translate(${pt(mano)}) rotate(${rotacion})`}><ManoElla pal={pal} id={`${aid}-mano`} lado={lado} control={lado===-1?p.manoIzq:p.manoDer}/></g>
  </g>;
};

const PiernasElla:React.FC<{p:PropsCuerpo}>=({p})=>{
  const {id,pal,sentada,caminando:cam,paso}=p;
  const pierna=(lado:-1|1)=>{
    const s=Math.sin(paso*Math.PI*2+(lado===1?0:Math.PI)),levanta=Math.max(0,s)*cam*(1-sentada);
    const hip:P2=[lado*49,590];
    const rodilla:P2=[lerp(lado*(54+s*6*cam),lado*97,sentada),lerp(812-levanta*14,723,sentada)];
    const tobillo:P2=[lerp(lado*56+s*12*cam,lado*101,sentada),lerp(1017-levanta*44,963,sentada)];
    const muslo=capsula(hip,rodilla,37,28,[4,1],[2,-1]);
    const pantorrilla=capsula(rodilla,tobillo,28,19,[3,1],[3,0]);
    const pid=`${id}-pierna-${lado}`;
    return <g key={lado} strokeLinecap="round" strokeLinejoin="round">
      <defs><clipPath id={pid}><path d={muslo}/><path d={pantorrilla}/></clipPath></defs>
      <g fill="none" stroke={pal.pantalon.linea} strokeWidth={2.5}><path d={muslo}/><path d={pantorrilla}/></g>
      <g fill={`url(#${id}-pantalon)`}><path d={muslo}/><path d={pantorrilla}/></g>
      <g clipPath={`url(#${pid})`}>
        <path d={pincel([[hip[0]-14,hip[1]+10],[rodilla[0]-10,rodilla[1]-14],[tobillo[0]-11,tobillo[1]-12]],9)} fill={pal.pantalon.luz} opacity={0.3}/>
        <path d={pincel([[hip[0]+22,hip[1]+20],[rodilla[0]+18,rodilla[1]],[tobillo[0]+13,tobillo[1]-15]],6)} fill={pal.pantalon.honda} opacity={0.38}/>
        <path d={pincel([[rodilla[0]-23,rodilla[1]-7],[rodilla[0],rodilla[1]+1],[rodilla[0]+21,rodilla[1]-3]],1.5)} fill={pal.pantalon.honda} opacity={0.7}/>
        <path d={pincel([[rodilla[0]-12,rodilla[1]+13],[rodilla[0]+10,rodilla[1]+9],[rodilla[0]+22,rodilla[1]+13]],1)} fill={pal.pantalon.luz} opacity={0.5}/>
        <path d={pincel([[tobillo[0]-18,tobillo[1]-25],[tobillo[0]-1,tobillo[1]-20],[tobillo[0]+17,tobillo[1]-24]],1.6)} fill={pal.pantalon.honda} opacity={0.65}/>
      </g>
      <g transform={`translate(${pt(tobillo)}) rotate(${-levanta*5*lado})`}>
        <path d="M -19 -7 Q 0 -4 19 -7 L 19 5 Q 0 10 -19 5 Z" fill={pal.pantalon.sombra}/>
        <path d={`M -19 5 Q -24 12 -23 25 L ${lado===1?39:29} 26 Q ${lado===1?44:37} 18 ${lado===1?29:22} 14 L 13 0 Q -4 -5 -13 2 Z`} fill={pal.zapa.base} stroke={pal.zapa.linea} strokeWidth={1.6}/>
        <path d={`M -23 24 Q 8 27 ${lado===1?39:29} 24 L ${lado===1?39:29} 29 Q 5 34 -24 29 Z`} fill={pal.zapa.suela} stroke={pal.zapa.suelaOsc} strokeWidth={1}/>
        <path d={pincel([[-18,8],[-16,19],[-7,21]],1.5)} fill={pal.zapa.sombra}/>
        <path d="M -5 3 l 15 3 M -6 8 l 15 3 M -7 13 l 15 3" stroke={pal.zapa.sombra} strokeWidth={1.5} fill="none"/>
        <path d="M 17 17 l 9 2" stroke={pal.zapa.acento} strokeWidth={1.8}/>
      </g>
    </g>;
  };
  return <>{pierna(-1)}{pierna(1)}</>;
};

export const CuerpoElla:React.FC<PropsCuerpo>=(p)=>{
  const {id,pal,aire,capa}=p;
  return <g strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={`${id}-piel`} gradientUnits="userSpaceOnUse" x1="-133" y1="200" x2="142" y2="480"><stop stopColor={pal.piel.luz}/><stop offset=".4" stopColor={pal.piel.base}/><stop offset="1" stopColor={pal.piel.sombra}/></linearGradient>
      <linearGradient id={`${id}-cuello`} x2=".2" y2="1"><stop stopColor={pal.piel.honda}/><stop offset=".65" stopColor={pal.piel.media}/><stop offset="1" stopColor={pal.piel.base}/></linearGradient>
      <linearGradient id={`${id}-top`} x2="1" y2=".4"><stop stopColor={pal.top.luz}/><stop offset=".38" stopColor={pal.top.base}/><stop offset="1" stopColor={pal.top.sombra}/></linearGradient>
      <linearGradient id={`${id}-pantalon`} gradientUnits="userSpaceOnUse" x1="-100" y1="550" x2="110" y2="670"><stop stopColor={pal.pantalon.luz}/><stop offset=".4" stopColor={pal.pantalon.base}/><stop offset="1" stopColor={pal.pantalon.sombra}/></linearGradient>
      <radialGradient id={`${id}-tela`} cx="32%" cy="20%" r="85%"><stop stopColor={pal.top.luz} stopOpacity=".6"/><stop offset=".55" stopColor={pal.top.base} stopOpacity="0"/><stop offset="1" stopColor={pal.top.honda} stopOpacity=".55"/></radialGradient>
      <pattern id={`${id}-tejido`} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M 0 1 l 2 1 M 4 4 l 1 .5" stroke={pal.top.luz} strokeWidth=".6" opacity=".2"/></pattern>
      <filter id={`${id}-suave`} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.5"/></filter>
      <clipPath id={`${id}-torso`}><path d={PIEL}/></clipPath><clipPath id={`${id}-top-clip`}><path d={TOP}/></clipPath>
    </defs>
    {capa!=="cuerpo"?<PiernasElla p={p}/>:null}
    {capa!=="piernas"?<>
      <path d={PIEL} fill={`url(#${id}-piel)`} stroke={pal.piel.linea} strokeWidth={1.7}/>
      <g clipPath={`url(#${id}-torso)`}>
        <path d="M -23 178 Q -20 209 -29 225 Q 0 247 29 225 Q 20 209 23 178 Z" fill={`url(#${id}-cuello)`}/>
        <path d={pincel([[-17,196],[-14,215],[-7,230]],2)} fill={pal.piel.luz} opacity={0.45}/><path d={pincel([[17,196],[14,215],[7,230]],1.4)} fill={pal.piel.luz} opacity={0.3}/>
        <path d={pincel([[-13,239],[-45,250],[-91,246]],4)} fill={pal.piel.honda} opacity={0.35} filter={`url(#${id}-suave)`}/>
        <path d={pincel([[13,239],[45,250],[91,246]],4)} fill={pal.piel.honda} opacity={0.35} filter={`url(#${id}-suave)`}/>
        <path d={pincel([[-15,237],[-48,246],[-91,243]],2)} fill={pal.piel.luz} opacity={0.8}/><path d={pincel([[15,237],[48,246],[91,243]],2)} fill={pal.piel.luz} opacity={0.55}/>
        <path d={pincel([[-10,241],[0,245],[10,241]],1.2)} fill={pal.piel.honda} opacity={0.5}/>
        <path d={suave([[-97,297],[-61,291],[-24,311],[-5,340],[-5,363],[-45,350],[-79,328]],true)} fill={pal.piel.luz} opacity={0.14} filter={`url(#${id}-suave)`}/>
        <path d={pincel([[-3,318],[-8,343],[-4,359]],2.8)} fill={pal.piel.sombra} opacity={0.45} filter={`url(#${id}-suave)`}/><path d={pincel([[3,318],[8,343],[4,359]],2)} fill={pal.piel.sombra} opacity={0.3}/>
        {([-1,1] as const).map(l=><g key={l} opacity={0.35+limitar(p.demacrada)*0.25}>
          {[0,1,2].map(i=><g key={i}><path d={pincel([[l*(76-i*3),427+i*16],[l*52,438+i*16],[l*(30+i*2),432+i*16]],3)} fill={pal.piel.sombra} opacity={0.65} filter={`url(#${id}-suave)`}/><path d={pincel([[l*(72-i*3),426+i*16],[l*51,434+i*16],[l*(32+i*2),431+i*16]],1)} fill={pal.piel.luz} opacity={0.7}/></g>)}
          <path d={pincel([[l*74,447],[l*64,488],[l*78,528]],6)} fill={pal.piel.honda} opacity={0.3} filter={`url(#${id}-suave)`}/>
        </g>)}
        <path d={pincel([[0,443],[-2,470],[0,488]],1.2)} fill={pal.piel.sombra} opacity={0.3}/>
        <path d="M -3 511 Q 0 516 3 511 Q 0 508 -3 511" fill={pal.piel.honda} opacity={0.6}/>
        <path d={pincel([[-64,532],[-44,542],[-22,558]],2)} fill={pal.piel.sombra} opacity={0.4}/><path d={pincel([[64,532],[44,542],[22,558]],2)} fill={pal.piel.sombra} opacity={0.4}/>
        <path d={pincel([[113,260],[105,330],[82,427],[76,490],[89,546]],2)} fill={pal.borde} opacity={pal.bordeFuerza*0.55}/>
      </g>
      <g transform={`translate(0 ${-aire*.8})`}>
        <path d={TOP} fill={`url(#${id}-top)`} stroke={pal.top.linea} strokeWidth={2}/>
        <g clipPath={`url(#${id}-top-clip)`}>
          <path d={TOP} fill={`url(#${id}-tejido)`}/>
          <path d="M -122 322 C -83 303 -32 325 -2 350 Q 8 387 -11 406 Q -88 424 -120 378 Z" fill={`url(#${id}-tela)`}/><path d="M 3 350 Q 59 312 117 333 L 127 381 Q 87 422 11 406 Q -3 380 3 350 Z" fill={`url(#${id}-tela)`}/>
          <path d={pincel([[-111,389],[-64,410],[-12,397]],4)} fill={pal.top.honda} opacity={0.35} filter={`url(#${id}-suave)`}/><path d={pincel([[111,389],[64,410],[12,397]],4)} fill={pal.top.honda} opacity={0.35} filter={`url(#${id}-suave)`}/>
          <path d="M -102 409 Q 0 426 102 409 L 102 433 L -102 433 Z" fill={pal.top.honda}/>
          <path d="M -96 413 Q 0 429 96 413 M -94 422 Q 0 437 94 422" stroke={pal.top.luz} strokeWidth={0.7} strokeDasharray="2 3" fill="none" opacity={0.65}/>
          <path d={pincel([[-100,348],[-108,375],[-101,392]],1.4)} fill={pal.top.luz} opacity={0.4}/>
        </g>
        <path d="M -61 241 C -58 284 -56 314 -44 338 Q -27 359 0 363 Q 27 359 44 338 C 56 314 58 284 61 241" stroke={pal.top.ribete} strokeWidth={4} fill="none"/>
        <path d="M -64 242 C -61 284 -59 314 -46 340 Q -28 362 0 366 Q 28 362 46 340 C 59 314 61 284 64 242" stroke={pal.top.luz} strokeWidth={0.65} strokeDasharray="2 3" fill="none" opacity={0.65}/>
      </g>
    </>:null}
    {/* La cintura une las dos piernas sin una línea transversal que parezca un short. */}
    <path d="M -90 562 Q 0 575 90 562 L 94 600 Q 91 621 80 632 L 24 631 Q 9 615 0 613 Q -9 615 -24 631 L -80 632 Q -91 621 -94 600 Z" fill={`url(#${id}-pantalon)`}/>
    <path d="M -90 563 Q 0 576 90 563 L 92 575 Q 0 589 -92 575 Z" fill={pal.pantalon.sombra}/>
    <path d="M -70 580 Q -67 602 -83 614 M 70 580 Q 67 602 83 614 M 1 585 L 0 607" stroke={pal.pantalon.honda} strokeWidth={1.3} fill="none"/>
    <path d="M -67 582 Q -65 599 -78 610 M 67 582 Q 65 599 78 610" stroke={pal.pantalon.luz} strokeWidth={1} fill="none" opacity={0.5}/>
    <path d="M -5 579 Q -7 602 -15 614 M 5 579 Q 9 603 17 610" stroke={pal.pantalon.cordon} strokeWidth={1.8} fill="none"/>
    {capa!=="piernas"?<><BrazoElla p={p} lado={-1}/><BrazoElla p={p} lado={1}/></>:null}
  </g>;
};
