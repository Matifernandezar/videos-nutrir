import { limitar, lerp, polar, type P2 } from "./trazo";

export type PoseMano = "abierta" | "relajada" | "puño" | "señalar";
export type ControlMano = {
  pose?: PoseMano;
  dedos?: [number, number, number, number, number]; // 0 extendido, 1 flexionado; pulgar → meñique
  muneca?: number;
};
export type Brazo = { hombro: number; codo: number };
export const HOMBRO_Y = 256;
export const HOMBRO_X = 112;
export const LARGO_BRAZO = 174;
export const LARGO_ANTE = 166;
const ang = (v: number) => ((v + 180) % 360 + 360) % 360 - 180;

/** FK única para dibujo, IK y objetos sostenidos. Positivos siguen la convención de SVG. */
export const puntosBrazo = (lado: -1 | 1, b: Brazo): { hombro: P2; codo: P2; mano: P2; rotacion: number } => {
  const hombro: P2 = [HOMBRO_X * lado, HOMBRO_Y];
  const codo = polar(hombro, b.hombro * lado, LARGO_BRAZO);
  const rotacion = (b.hombro + b.codo) * lado;
  return { hombro, codo, mano: polar(codo, rotacion, LARGO_ANTE), rotacion };
};

/** IK propia de Ella; no usar el brazoNatural del personaje viejo (otros anclajes y largos). */
export const brazoHacia = (lado: -1 | 1, objetivo: P2): Brazo => {
  const sx=HOMBRO_X*lado, sy=HOMBRO_Y;
  const dx=objetivo[0]-sx, dy=objetivo[1]-sy;
  const d=limitar(Math.hypot(dx,dy),Math.abs(LARGO_BRAZO-LARGO_ANTE)+0.01,LARGO_BRAZO+LARGO_ANTE-0.01);
  const dir=Math.atan2(-dx,dy);
  const a=Math.acos(limitar((LARGO_BRAZO**2+d**2-LARGO_ANTE**2)/(2*LARGO_BRAZO*d),-1,1));
  const t=dir-lado*a;
  const codo=polar([sx,sy],t*180/Math.PI,LARGO_BRAZO);
  const objetivoAlcanzable: P2=[sx-Math.sin(dir)*d,sy+Math.cos(dir)*d];
  const ante=Math.atan2(-(objetivoAlcanzable[0]-codo[0]),objetivoAlcanzable[1]-codo[1]);
  return {hombro:ang(t*180/Math.PI*lado),codo:ang((ante-t)*180/Math.PI*lado)};
};
export const manoDe = (lado: -1 | 1, brazo: Brazo): P2 => puntosBrazo(lado,brazo).mano;
export const mezclarBrazo = (a: Brazo,b: Brazo,u: number): Brazo => ({
  hombro:a.hombro+ang(b.hombro-a.hombro)*limitar(u),
  codo:a.codo+ang(b.codo-a.codo)*limitar(u),
});
export const REPOSO_I=brazoHacia(-1,[-148,589]);
export const REPOSO_D=brazoHacia(1,[148,589]);
export const mezclarPunto = (a:P2,b:P2,u:number):P2=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
