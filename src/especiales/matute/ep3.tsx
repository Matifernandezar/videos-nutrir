// "Matute: once días sin dormir" — Episodio 3: ¿Eso se movió? (tercera noche y cuarto día).
// Patrón de la serie: acción de Matute → pausa (la acción queda congelada, la cámara entra al mecanismo,
// la voz sigue) → se vuelve al mismo momento y se ve la consecuencia.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento, useResorte } from "../comun";
import { Persona, brazoNatural, mezclarBrazo, type Brazo, type PropsPersona } from "../ojos-rojos/personajes";
import { Ubicar, Zoom } from "../ojos-rojos/escenas";
import { Cerebro } from "../hambre/arte";
import { RedesBase } from "../cafe/escenas";
import { Resplandor, Trazo } from "../kit";
import { CalleNY, Censurado, M, MarcoPausa, Rebobinado, Tacho } from "./arte";
import { LivingFondo, LivingFrente, Pantalla, Perchero, SillonAtras, SillonFrente, TabletDorso } from "./arte2";
import { Actividad, CABEZA_S, Chip, MANO_TABLET, MatuteDePie, MatuteSillon, Panel, REPOSO_D, S, TABLET, Tarjeta } from "./ep2";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const Matute: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- poses y puntos fijos del encuadre del sillón ----------
const SOST_I = brazoNatural(-1, [-MANO_TABLET, TABLET[1] - S.top - 40]);
const SOST_D = brazoNatural(1, [MANO_TABLET, TABLET[1] - S.top - 40]);
const LAMPARA_I = brazoNatural(-1, [-400, 330]); // la mano llega al pie de la lámpara de pie (a la izquierda)
export const REL_D = brazoNatural(1, [150, 600]);
export const REL_I = brazoNatural(-1, [-150, 600]);
export const CRUZ_D = brazoNatural(1, [-70, 470]); // brazos cruzados sobre el pecho
export const CRUZ_I = brazoNatural(-1, [70, 480]);
const TABLET_SOFA: [number, number, number] = [700, 1215, -18]; // la tablet queda tirada contra el almohadón derecho
export const GRITA = { apertura: 0.38, curva: -16, ancho: 46 }; // dientes apretados

// Oscuridad del living con la lámpara apagada.
export const Oscuro: React.FC<{ o: number }> = ({ o }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 440px 380px, rgba(6,10,22,0.55) 0%, rgba(3,6,12,0.92) 48%)", opacity: o, pointerEvents: "none" }} />
);

// Notificación del trabajo en la pantalla de Matute.
const NotifMensaje: React.FC<{ vibra?: number; alerta?: number }> = ({ vibra = 0, alerta = 0 }) => (
  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0E1626" }}>
    <div style={{ translate: `${vibra}px 0`, width: "88%", padding: "14px 20px", borderRadius: 16, background: "#F4F7FB", fontFamily: FUENTE_TEXTO, boxShadow: `0 0 0 ${6 * alerta}px rgba(255,94,91,${0.8 * alerta})` }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: "#5B3FD6", letterSpacing: 1 }}>🔔 TRABAJO · ahora</div>
      <div style={{ fontSize: 31, fontWeight: 900, color: "#0A1220", marginTop: 4 }}>¿Pudiste ver el archivo?</div>
    </div>
  </div>
);

// Abrigo + bufanda + sombrero hechos un bollito.
const BultoDibujo: React.FC = () => (
  <g>
    <ellipse cx={0} cy={6} rx={58} ry={44} fill="#5C4A3A" />
    <path d="M -40 -10 Q 0 -40 40 -8 L 30 24 Q 0 36 -30 24 Z" fill="#6E5A47" />
    <path d="M -12 -28 Q 6 -4 -2 28" stroke="#B65C4A" strokeWidth={14} fill="none" strokeLinecap="round" />
    <ellipse cx={26} cy={-30} rx={34} ry={9} fill="#22283A" />
    <path d="M 6 -30 Q 8 -60 26 -62 Q 44 -60 46 -30 Z" fill="#2A3148" />
  </g>
);
export const BultoSofa: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={160} height={160} viewBox="-80 -80 160 160" style={{ position: "absolute", left: x - 80, top: y - 80, overflow: "visible" }}>
    <ellipse cx={0} cy={44} rx={70} ry={12} fill="rgba(0,0,0,0.28)" />
    <BultoDibujo />
  </svg>
);

// Silueta del perchero (para el esquema de la ilusión): `difusa` = desenfoque; `cara` = contorno de rostro/amenaza superpuesto.
const SiluetaPerchero: React.FC<{ ancho: number; id: string; difusa?: number; cara?: number }> = ({ ancho, id, difusa = 0, cara = 0 }) => (
  <svg width={ancho} height={ancho * 1.6} viewBox="0 0 200 320" style={{ overflow: "visible" }}>
    <defs>
      <filter id={`dif-${id}`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={difusa} />
      </filter>
    </defs>
    <g filter={difusa > 0 ? `url(#dif-${id})` : undefined}>
      <path d="M 55 308 L 100 276 L 145 308" stroke="#6B4A38" strokeWidth={9} fill="none" strokeLinecap="round" />
      <rect x={95} y={90} width={10} height={190} rx={5} fill="#6B4A38" />
      <path d="M 62 104 Q 36 118 32 176 L 26 276 Q 66 288 100 284 Q 134 288 174 276 L 168 176 Q 164 118 138 104 Q 120 116 100 116 Q 80 116 62 104 Z" fill="#5C4A3A" />
      <path d="M 70 106 Q 100 130 130 106 L 124 170 L 110 170 L 112 128 Q 100 136 88 128 L 90 170 L 76 170 Z" fill="#B65C4A" />
      <ellipse cx={100} cy={84} rx={52} ry={10} fill="#22283A" />
      <path d="M 66 84 Q 68 40 100 38 Q 132 40 134 84 Z" fill="#2A3148" />
    </g>
    {cara > 0 ? (
      <g opacity={cara}>
        <ellipse cx={100} cy={100} rx={36} ry={24} fill="none" stroke="#FF5E5B" strokeWidth={4} strokeDasharray="8 6" />
        <circle cx={87} cy={96} r={5.5} fill="#F4F7FB" />
        <circle cx={113} cy={96} r={5.5} fill="#F4F7FB" />
        <path d="M 82 110 L 91 116 L 100 108 L 109 116 L 118 110" stroke="#FF5E5B" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
  </svg>
);

// Cerebro de perfil: coordenadas de las regiones en pantalla.
export const BR = { x: 230, y: 400, k: 0.64 };
export const enCerebro = (u: number, v: number): P2 => [BR.x + u * BR.k, BR.y + v * BR.k];
const CORTEZA_VISUAL = enCerebro(800, 350);
export const PREFRONTAL = enCerebro(300, 270);
export const AMIGDALA = enCerebro(470, 500);

// Etiqueta de dos líneas (nombre + función) con línea hacia la zona del cerebro.
export const Etiqueta2: React.FC<{ x: number; y: number; t1: string; t2: string; punto: P2; desde: number; color: string }> = ({ x, y, t1, t2, punto, desde, color }) => {
  const f = useCurrentFrame();
  const o = tramo(f, desde, desde + 8);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: o }}>
        <line x1={x} y1={y} x2={punto[0]} y2={punto[1]} stroke={color} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />
        <circle cx={punto[0]} cy={punto[1]} r={8} fill={color} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", opacity: o, padding: "10px 26px", borderRadius: 18, background: "rgba(10,18,32,0.92)", border: `4px solid ${color}`, textAlign: "center", fontFamily: FUENTE_TEXTO, whiteSpace: "nowrap" }}>
        <div style={{ fontWeight: 900, fontSize: 32, color: COLOR.tinta }}>{t1}</div>
        <div style={{ fontWeight: 700, fontSize: 26, color }}>{t2}</div>
      </div>
    </>
  );
};

// ---------- 1. Enganche: Nueva York, día 11 (dramatización) → corta al departamento a oscuras, tercera noche ----------
const Adelanto: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMatute = useMomento("matute", 0.02);
  const fTacho = useMomento("tacho", 0.5);
  const fReg = useMomento("antes", 0.62);
  const fNoche = useMomento("noche", 0.78);
  const zoom = interpolate(f, [0, 40], [1.15, 1], { extrapolateRight: "clamp", easing: ease });
  const rebob = tramo(f, fReg - 2, fReg + 6) * (1 - tramo(f, fReg + 14, fReg + 20));
  const living = tramo(f, fReg + 12, fReg + 18);
  const salto = Math.abs(Math.sin(f / 6)) * 14;
  const grita = 0.25 + 0.4 * Math.abs(Math.sin(f / 3));
  const pina = f > fTacho + 6 && f < fTacho + 28 ? Math.sin(((f - fTacho - 6) / 22) * Math.PI) : 0;
  const P0 = { x: 470, top: 500, ancho: 540 };
  const k = P0.ancho / 600;
  const bob = Math.sin(f / 6) * 10;
  const ciclo = 26;
  const fase = (f + ciclo) % ciclo;
  const golpe = fase < 4 ? Easing.out(Easing.cubic)(fase / 4) : fase < 12 ? 1 - Easing.inOut(Easing.quad)((fase - 4) / 8) : 0;
  const tocaDer = Math.floor((f + ciclo) / ciclo) % 2 === 0;
  const golpeD = Math.max(tocaDer ? golpe : 0, pina);
  const golpeI = tocaDer ? 0 : golpe;
  const bD = mezclarBrazo(brazoNatural(1, [55, 405 + bob]), brazoNatural(1, pina > 0 ? [470, 380] : [450, 340]), golpeD);
  const bI = mezclarBrazo(brazoNatural(-1, [-50, 420 + bob]), brazoNatural(-1, [240, 350]), golpeI * 0.9);
  const zRebob = interpolate(rebob, [0, 1], [1, 1.6]);
  const tarjeta = useResorte(fNoche - 4, { damping: 13 });
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <AbsoluteFill style={{ opacity: 1 - living }}>
        <Zoom origen={[P0.x, 900]} escala={zoom * zRebob}>
          <CalleNY />
          <div style={{ position: "absolute", left: 800, top: 1180 }}>
            <Tacho tam={200} />
          </div>
          <Ubicar x={P0.x} y={P0.top - salto}>
            <Matute ancho={P0.ancho} desnudo ojosRojos={0.9} parpado={1.15} mirada={[10, 0]} giro={0.3} cejaIzq={{ y: 10, rot: 16 }} cejaDer={{ y: 10, rot: -16 }} boca={{ apertura: grita, curva: -10, ancho: 36 }} brazoDer={bD} brazoIzq={bI} brazoDerAdelante brazoIzqAdelante />
            {/* censura: la entrepierna queda tapada en todos los movimientos */}
            <Censurado k={k} />
          </Ubicar>
        </Zoom>
        <AbsoluteFill style={{ opacity: 1 - rebob }}>
          <Rotulo texto="Matute" x={540} y={190} aparece={fMatute + 4} color={M.lima} tamano={48} />
          <Chip texto="Día 11 · Dramatización" x={540} y={275} o={tramo(f, 6, 14) * (1 - tramo(f, fReg - 2, fReg + 4))} borde={M.coral} tam={32} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 44, top: 1570, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave, background: "rgba(10,18,32,0.7)", padding: "6px 14px", borderRadius: 10 }}>Dramatización</div>
      </AbsoluteFill>
      {/* destino del corte: el departamento a oscuras, tercera noche */}
      <AbsoluteFill style={{ opacity: living }}>
        <LivingFondo lampara={0} />
        <MatuteSillon g={{ parpado: 0.9, mira: [0, 8] }} ojosRojos={0.5} extra={{ ojeras: 0.6 }} />
        <LivingFrente />
        <Oscuro o={0.8} />
      </AbsoluteFill>
      <Rebobinado fuerza={rebob} texto="◀◀ TERCERA NOCHE" />
      {f >= fNoche - 4 ? <Tarjeta arriba="PARTE TRES" abajo="¿Eso se movió?" e={tarjeta} /> : null}
      <Chip texto="Noche 3" x={540} y={275} o={tramo(f, fNoche + 34, fNoche + 42)} borde={M.violeta} tam={32} />
      <Sfx archivo="ciudad" en={0} volumen={0.12} />
      <Sfx archivo="golpe" en={fTacho + 6} volumen={0.2} />
      <Sfx archivo="rebobinar" en={fReg - 2} volumen={0.25} />
      <Sfx archivo="pulso" en={fNoche - 4} volumen={0.25} />
    </AbsoluteFill>
  );
};

// ---------- 2. Apaga la luz: el perchero parece una silueta con ojos; prende la lámpara y es solo el perchero ----------
const Rincon: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fApaga = useMomento("apaga", 0.04);
  const fRincon = useMomento("rincon", 0.22);
  const fSilueta = useMomento("silueta", 0.4);
  const fMueve = useMomento("mueve", 0.56);
  const fPrende = useMomento("prende", 0.74);
  const tOff = fApaga + 6;
  const tOn = fPrende + 4;
  const oscuro = tramo(f, tOff, tOff + 3) * (1 - tramo(f, tOn, tOn + 2));
  const luz = oscuro > 0.5 ? 0 : 1;
  // el brazo izquierdo suelta la tablet y llega al pie de la lámpara (dos veces: apagar y prender)
  const alcance = Math.max(tramo(f, fApaga - 6, fApaga + 4) * (1 - tramo(f, fApaga + 10, fApaga + 22)), tramo(f, fPrende - 8, fPrende + 4) * (1 - tramo(f, fPrende + 8, fPrende + 22)));
  const susto = tramo(f, fRincon, fRincon + 8) * (1 - 0.7 * tramo(f, tOn + 6, tOn + 24));
  const sway = Math.sin((f - fMueve) / 9) * 1.8 * tramo(f, fMueve - 4, fMueve + 8);
  const ojos = tramo(f, fSilueta, fSilueta + 4) * (f % 48 < 5 ? 0.15 : 1);
  const empuje = 1 + 0.2 * tramo(f, fRincon, tOn) * (1 - tramo(f, tOn + 4, tOn + 22));
  return (
    <AbsoluteFill style={{ background: "#03060C" }}>
      <Zoom origen={[900, 980]} escala={empuje}>
        <LivingFondo lampara={luz} perchero={oscuro > 0.5 ? false : {}} />
        <MatuteSillon
          g={{ parpado: 1 + 0.3 * susto, sorpresa: susto, mira: [14 * susto, 4] }}
          ojosRojos={0.5}
          brazoI={mezclarBrazo(SOST_I, LAMPARA_I, ease(alcance))}
          soltarI={alcance > 0.25}
          extra={{ ojeras: 0.7 }}
        />
        <LivingFrente />
        <Oscuro o={oscuro * 0.9} />
        {/* el perchero, a contraluz, parece una figura con ojos que se mueve */}
        <div style={{ position: "absolute", inset: 0, opacity: oscuro, transformOrigin: "950px 1388px", rotate: `${sway}deg` }}>
          <div style={{ position: "absolute", inset: 0, filter: "brightness(0.16) drop-shadow(0 0 5px rgba(120,170,255,0.7))" }}>
            <PerchSilueta />
          </div>
          <div style={{ position: "absolute", left: 934, top: 862, width: 11, height: 11, borderRadius: 6, background: "#EAF1FF", boxShadow: "0 0 16px 6px rgba(200,220,255,0.75)", opacity: ojos }} />
          <div style={{ position: "absolute", left: 960, top: 862, width: 11, height: 11, borderRadius: 6, background: "#EAF1FF", boxShadow: "0 0 16px 6px rgba(200,220,255,0.75)", opacity: ojos }} />
        </div>
      </Zoom>
      <Sfx archivo="interruptor" en={tOff} volumen={0.3} />
      <Sfx archivo="pulso" en={fRincon} volumen={0.3} />
      <Sfx archivo="interruptor" en={tOn} volumen={0.3} />
    </AbsoluteFill>
  );
};
const PerchSilueta: React.FC = () => <Perchero x={950} />;

// Pose congelada: justo después de prender la lámpara (perchero quieto, Matute todavía asustado).
const PoseLuzPrendida: React.FC = () => (
  <>
    <LivingFondo />
    <MatuteSillon g={{ parpado: 1.15, sorpresa: 0.6, mira: [14, 4] }} ojosRojos={0.5} extra={{ ojeras: 0.7 }} />
    <LivingFrente />
  </>
);

// ---------- 3. Primera pausa: la ilusión visual ----------
const Ilusion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fIlusion = useMomento("ilusion", 0.1);
  const fLuz = useMomento("luz", 0.4);
  const fRellena = useMomento("rellena", 0.62);
  const fDistorsiona = useMomento("distorsiona", 0.88);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  const parpadeoCortex = 0.35 + 0.3 * Math.abs(Math.sin(f / 3.1)) * (f > fLuz ? 1 : 0.6);
  return (
    <AbsoluteFill>
      <Zoom origen={CABEZA_S} escala={1 + 2.4 * panel}>
        <PoseLuzPrendida />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="ILUSIÓN VISUAL" x={540} y={240} aparece={fIlusion} color={M.celeste} tamano={52} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 296, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 34, color: COLOR.tintaSuave, opacity: tramo(f, fIlusion + 6, fIlusion + 16) }}>objeto real distorsionado</div>
        <div style={{ position: "absolute", left: BR.x, top: BR.y }}>
          <Cerebro ancho={640} />
        </div>
        <Actividad x={BR.x} y={BR.y} ancho={640} intensidad={0.7} />
        {/* corteza visual fatigada: titila débil */}
        <div style={{ position: "absolute", left: CORTEZA_VISUAL[0], top: CORTEZA_VISUAL[1], width: 130, height: 96, translate: "-50% -50%", borderRadius: "50%", background: "radial-gradient(circle, rgba(77,212,236,0.7) 0%, rgba(77,212,236,0) 70%)", opacity: parpadeoCortex * tramo(f, fLuz - 6, fLuz + 4) }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* señal débil e incompleta hacia la corteza visual */}
          <Trazo d={`M 575 395 C 700 390 790 470 ${CORTEZA_VISUAL[0]} ${CORTEZA_VISUAL[1] - 34}`} desde={fLuz} duracion={22} color={M.celeste} grosor={6} punteado />
        </svg>
        <Chip texto="Poca luz · señal incompleta" x={330} y={395} o={tramo(f, fLuz - 4, fLuz + 6)} borde={M.celeste} tam={28} />
        <Etiqueta2 x={700} y={965} t1="Corteza visual" t2="fatigada" punto={[CORTEZA_VISUAL[0], CORTEZA_VISUAL[1] + 30]} desde={fLuz + 8} color={M.celeste} />
        {/* esquema inferior: silueta difusa → el cerebro superpone un rostro / amenaza */}
        <div style={{ position: "absolute", left: 140, top: 1010, opacity: tramo(f, fLuz + 14, fLuz + 24) }}>
          <SiluetaPerchero ancho={190} id="a" difusa={5} />
        </div>
        <div style={{ position: "absolute", left: 750, top: 1010, opacity: tramo(f, fLuz + 14, fLuz + 24) }}>
          <SiluetaPerchero ancho={190} id="b" difusa={2} cara={tramo(f, fRellena, fRellena + 12)} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Trazo d="M 380 1170 L 700 1170 M 670 1146 L 704 1170 L 670 1194" desde={fRellena - 6} duracion={14} color={M.ambar} grosor={7} brillo={false} />
        </svg>
        <Chip texto="Silueta difusa" x={235} y={1342} o={tramo(f, fLuz + 18, fLuz + 28)} borde={M.celeste} tam={26} />
        <Chip texto="Rellena con una amenaza ⚠" x={780} y={1342} o={tramo(f, fRellena + 4, fRellena + 14)} borde={M.coral} tam={26} />
        <Chip texto="distorsiona lo que ya está ahí" x={540} y={1100} o={tramo(f, fDistorsiona, fDistorsiona + 8)} borde={M.ambar} tam={26} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="pulso" en={fRellena} volumen={0.15} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 4. Vuelve al mismo momento: saca el abrigo del perchero, lo deja hecho un bollito y mira el perchero vacío ----------
const Abrigo: React.FC<PropsEscena> = () => {
  const t = useCurrentFrame();
  const fSaca = Math.max(24, useMomento("saca", 0.08));
  const fDejar = Math.max(fSaca + 24, useMomento("dejar", 0.5));
  const fRelaja = Math.max(fDejar + 20, useMomento("relajarse", 0.82));
  const sube = tramo(t, 0, 8, ease);
  const ida = tramo(t, 6, fSaca, ease);
  const vuelta = tramo(t, fSaca + 14, fDejar + 4, ease);
  const agarra = tramo(t, fSaca, fSaca + 8);
  const sienta = tramo(t, fRelaja - 16, fRelaja - 6);
  const x = vuelta > 0 ? lerp(720, 590, vuelta) : lerp(440, 720, ida);
  const camina = (ida > 0 && ida < 1) || (vuelta > 0 && vuelta < 1) ? 1 : 0;
  const tieneBulto = t >= fSaca + 10 && t < fDejar + 6;
  const bultoEnSofa = t >= fDejar + 8;
  const REACH = brazoNatural(1, [185, 470]);
  const CARGA = brazoNatural(1, [150, 560]);
  const hold = mezclarBrazo(mezclarBrazo(REPOSO_D, REACH, ease(agarra)), CARGA, tramo(t, fSaca + 10, fSaca + 18));
  const bD: Brazo | undefined = t < fSaca ? undefined : t < fDejar + 4 ? hold : mezclarBrazo(CARGA, REPOSO_D, tramo(t, fDejar + 4, fDejar + 14));
  const sentado = sube < 0.5 || sienta > 0.5;
  const mira = camina ? (vuelta > 0 ? -10 : 10) : 0;
  const abrigoPuesto = t < fSaca + 10;
  return (
    <AbsoluteFill>
      <LivingFondo perchero={{ abrigo: abrigoPuesto, sombrero: abrigoPuesto }} />
      {sentado ? (
        <MatuteSillon
          tablet={sienta < 0.5}
          dy={-70 * sube * (1 - sienta)}
          g={sienta > 0.5 ? { parpado: 0.75, ceno: 0.5, mira: [26, 4] } : { parpado: 0.9, mira: [0, 8] }}
          ojosRojos={0.6}
          extra={{ ojeras: 0.7, giro: sienta > 0.5 ? 0.5 : 0 }}
        />
      ) : (
        <>
          <SillonAtras />
          <SillonFrente />
        </>
      )}
      {sienta > 0.5 || sube >= 0.5 ? <TabletDorso x={560} y={1232} ancho={170} rot={-6} /> : null}
      {bultoEnSofa ? <BultoSofa x={715} y={1195} /> : null}
      {!sentado ? (
        <div style={{ position: "absolute", inset: 0 }}>
          <MatuteDePie
            x={x}
            top={lerp(530, 470, (sube - 0.5) * 2)}
            t={t}
            camina={camina}
            giro={camina ? (vuelta > 0 ? -0.5 : 0.5) : 0.3}
            g={{ parpado: 0.85, mira: [mira, 2], ceno: 0.3 }}
            brazoD={bD}
            extra={{ ojeras: 0.7, objetoDer: tieneBulto ? <BultoDibujo /> : undefined }}
          />
        </div>
      ) : null}
      <LivingFrente />
      <Sfx archivo="golpeblando" en={fDejar + 8} volumen={0.25} />
    </AbsoluteFill>
  );
};

// ---------- 5. Cuarto día: el mensaje común, la reacción desmedida ----------
const Dia4: React.FC<PropsEscena> = () => {
  const t = useCurrentFrame();
  const { duracion } = useEscena();
  const fCuarto = useMomento("cuarto", 0.03);
  const fMensaje = useMomento("mensaje", 0.2);
  const fAtaca = useMomento("atacando", 0.42);
  const fEnfu = useMomento("enfurece", 0.52);
  const fRev = useMomento("revolea", 0.62);
  const fAlguna = useMomento("alguna", 0.8);
  const dia = tramo(t, fCuarto - 4, fCuarto + 12);
  const rabia = tramo(t, fAtaca, fEnfu + 6);
  const wind = tramo(t, fEnfu + 2, fRev);
  const tr = fRev + 6; // instante en que suelta el aparato
  const u = Math.min(1, Math.max(0, (t - tr) / 14));
  const WIND = brazoNatural(1, [340, 330]);
  const THROW = brazoNatural(1, [300, 520]);
  const th = mezclarBrazo(mezclarBrazo(SOST_D, WIND, ease(wind)), THROW, tramo(t, tr - 4, tr + 4));
  const bD: Brazo | undefined = t >= fEnfu + 2 ? mezclarBrazo(th, REL_D, tramo(t, tr + 10, tr + 26)) : undefined;
  const bI: Brazo | undefined = t >= tr + 2 ? mezclarBrazo(SOST_I, REL_I, tramo(t, tr + 2, tr + 20)) : undefined;
  const volando = t >= tr && u < 1;
  const tabPos: [number, number, number] | undefined = t < tr ? undefined : volando ? [lerp(TABLET[0], TABLET_SOFA[0], u), lerp(TABLET[1], TABLET_SOFA[1], u) - Math.sin(Math.PI * u) * 170, -380 * u + 0] : TABLET_SOFA;
  const mensaje = tramo(t, fMensaje - 2, fMensaje + 6) * (1 - tramo(t, tr, tr + 8));
  const vibra = t > fMensaje && t < fMensaje + 14 ? Math.sin(t * 2.6) * 7 : 0;
  const zoomCara = tramo(t, fAlguna - 6, duracion - 4, ease);
  return (
    <AbsoluteFill>
      <Zoom origen={CABEZA_S} escala={1 + 0.22 * zoomCara}>
        <LivingFondo dia={dia} perchero={{ abrigo: false, sombrero: false }} />
        {t < tr ? (
          <Pantalla hasta={[TABLET[0] + 60, TABLET[1] - 90]} opacidad={mensaje}>
            <NotifMensaje vibra={vibra} alerta={rabia} />
          </Pantalla>
        ) : null}
        <MatuteSillon
          g={{ parpado: 0.85 - 0.1 * rabia, ceno: rabia, mira: [0, 8], boca: rabia > 0.05 ? { apertura: GRITA.apertura * rabia, curva: -16 * rabia, ancho: 36 + 10 * rabia } : undefined }}
          ojosRojos={0.75}
          brazoD={bD}
          brazoI={bI}
          soltarD={t >= fEnfu + 8}
          soltarI={t >= tr}
          tabletPos={tabPos}
          extra={{ ojeras: 1, temblor: 0.5 * rabia * (t < tr ? 1 : 0.5) }}
        />
        <LivingFrente />
      </Zoom>
      <Chip texto="Día 4" x={760} y={300} o={tramo(t, fCuarto, fCuarto + 8)} borde={M.ambar} tam={36} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 1560, display: "flex", justifyContent: "center", opacity: tramo(t, fAlguna - 2, fAlguna + 8) }}>
        <div style={{ padding: "16px 34px", borderRadius: 30, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.coral}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 42, color: COLOR.tinta, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
          ¿Alguna vez contestaste mal solo por sueño?
        </div>
      </div>
      <Sfx archivo="pajaros" en={fCuarto} volumen={0.15} />
      <Sfx archivo="vibracion" en={fMensaje} volumen={0.3} />
      <Sfx archivo="golpeblando" en={tr + 14} volumen={0.3} />
    </AbsoluteFill>
  );
};

// Pose congelada: enojado, tablet tirada contra el almohadón.
const PoseEnojado: React.FC = () => (
  <>
    <LivingFondo dia={1} perchero={{ abrigo: false, sombrero: false }} />
    <MatuteSillon
      g={{ parpado: 0.75, ceno: 1, mira: [0, 8], boca: GRITA }}
      ojosRojos={0.75}
      brazoD={REL_D}
      brazoI={REL_I}
      soltarD
      soltarI
      tabletPos={TABLET_SOFA}
      extra={{ ojeras: 1, temblor: 0.3 }}
    />
    <LivingFrente />
  </>
);

// ---------- 6. Segunda pausa: la amígdala se dispara y el freno prefrontal se debilita ----------
const Amigdala: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fAmig = useMomento("amigdala", 0.04);
  const fAmenazas = useMomento("amenazas", 0.14);
  const fReac = useMomento("reacciona", 0.3);
  const fCorteza = useMomento("corteza", 0.5);
  const fFreno = useMomento("freno", 0.62);
  const fNeutro = useMomento("neutro", 0.84);
  const fHostil = useMomento("hostil", 0.94);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  const latido = 0.65 + 0.35 * Math.sin(f / 3.4);
  const fuerza = 0.35 + 0.65 * tramo(f, fAmenazas, fReac + 10);
  const pierde = tramo(f, fCorteza + 4, fFreno + 10);
  const [ax, ay] = AMIGDALA;
  const [px, py] = PREFRONTAL;
  return (
    <AbsoluteFill>
      <Zoom origen={CABEZA_S} escala={1 + 2.4 * panel}>
        <PoseEnojado />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="Amígdala y corteza prefrontal" x={540} y={250} aparece={fAmig} color={M.coral} tamano={44} />
        <div style={{ position: "absolute", left: BR.x, top: BR.y }}>
          <Cerebro ancho={640} atenuar={0.3} />
        </div>
        <Actividad x={BR.x} y={BR.y} ancho={640} intensidad={0.55} />
        {/* corteza prefrontal: señal débil, titila */}
        <div style={{ position: "absolute", left: px, top: py, width: 150, height: 120, translate: "-50% -50%", borderRadius: "50%", background: "radial-gradient(circle, rgba(77,212,236,0.85) 0%, rgba(77,212,236,0) 70%)", opacity: (0.95 - 0.6 * pierde) * tramo(f, fCorteza - 4, fCorteza + 6) * (0.75 + 0.25 * Math.abs(Math.sin(f / 5))) }} />
        {/* amígdala: late en rojo / naranja intenso */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((i) => {
            const ciclo = (f * 1.5 + i * 22) % 66;
            return <circle key={i} cx={ax} cy={ay} r={26 + ciclo * 0.9} fill="none" stroke={M.coral} strokeWidth={4} opacity={Math.max(0, (1 - ciclo / 66) * 0.7 * fuerza) * tramo(f, fAmig, fAmig + 8)} />;
          })}
          <ellipse cx={ax} cy={ay} rx={30 + 8 * latido * fuerza} ry={24 + 6 * latido * fuerza} fill="#FF7A3D" opacity={tramo(f, fAmig, fAmig + 8)} />
          <ellipse cx={ax} cy={ay} rx={16} ry={13} fill="#FFD27A" opacity={tramo(f, fAmig, fAmig + 8) * latido} />
          {/* línea punteada interrumpida entre el freno y la alarma */}
          <path d={`M ${px + 20} ${py + 24} C ${px + 50} ${py + 70} ${ax - 36} ${ay - 70} ${ax - 14} ${ay - 22}`} stroke={M.celeste} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" fill="none" opacity={(1 - 0.75 * pierde) * tramo(f, fCorteza, fCorteza + 8)} />
        </svg>
        <div style={{ position: "absolute", left: (px + ax) / 2 + 14, top: (py + ay) / 2 - 6, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 58, color: M.coral, opacity: tramo(f, fFreno, fFreno + 8) }}>✕</div>
        <Etiqueta2 x={320} y={392} t1="Corteza prefrontal" t2="(freno racional)" punto={[px, py - 36]} desde={fCorteza} color={M.celeste} />
        <Etiqueta2 x={540} y={985} t1="Amígdala" t2="(alarma emocional)" punto={[ax, ay + 28]} desde={fAmig + 4} color={M.coral} />
        {/* indicador inferior: mensaje neutro → freno débil → lectura de ataque */}
        <div style={{ position: "absolute", left: 70, top: 1125, width: 380, padding: "14px 20px", borderRadius: 16, background: "#F4F7FB", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, color: "#0A1220", opacity: tramo(f, fNeutro - 4, fNeutro + 6) }}>¿Pudiste ver el archivo?</div>
        <Chip texto="Mensaje neutro" x={260} y={1092} o={tramo(f, fNeutro - 4, fNeutro + 6)} borde={M.celeste} tam={24} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={570} cy={1182} r={46} fill="rgba(10,18,32,0.8)" stroke={M.ambar} strokeWidth={5} strokeDasharray="8 8" opacity={tramo(f, fFreno, fFreno + 8)} />
          <Trazo d="M 456 1182 L 516 1182" desde={fNeutro} duracion={8} color={M.celeste} grosor={6} brillo={false} />
          <Trazo d="M 620 1182 L 690 1182 M 666 1162 L 692 1182 L 666 1202" desde={fHostil - 6} duracion={12} color={M.coral} grosor={6} brillo={false} />
        </svg>
        <div style={{ position: "absolute", left: 570, top: 1182, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 21, color: M.ambar, textAlign: "center", lineHeight: 1.1, opacity: tramo(f, fFreno + 2, fFreno + 10) }}>freno<br />débil</div>
        <Chip texto="Lectura: ataque ✕" x={850} y={1182} o={tramo(f, fHostil - 4, fHostil + 6)} borde={M.coral} tam={30} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="pulso" en={fAmenazas} volumen={0.2} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 7. Consecuencia: vuelve a agarrar el aparato, mira el mensaje y cruza los brazos, convencido ----------
const Pantalla7: React.FC<PropsEscena> = () => {
  const t = useCurrentFrame();
  const fVuelve = useMomento("vuelve", 0.05);
  const fPantalla = useMomento("pantalla", 0.35);
  const fConvencido = useMomento("convencido", 0.55);
  const fContra = useMomento("contra", 0.9);
  const reach = tramo(t, 0, 10) * (1 - tramo(t, 14, 26));
  const trae = tramo(t, 10, 24, ease); // la tablet vuelve a sus manos
  const baja = tramo(t, fConvencido - 6, fConvencido + 6, ease); // la deja y cruza los brazos
  const cruz = tramo(t, fConvencido, fConvencido + 12, ease);
  const mira = tramo(t, fPantalla - 4, fPantalla + 4);
  const sosp = tramo(t, fConvencido - 2, fContra);
  const bD = mezclarBrazo(mezclarBrazo(SOST_D, brazoNatural(1, [260, 560]), ease(reach)), CRUZ_D, cruz);
  const bI = mezclarBrazo(SOST_I, CRUZ_I, cruz);
  const tabPos: [number, number, number] = t < 10 ? TABLET_SOFA : t < 24 ? [lerp(TABLET_SOFA[0], TABLET[0], trae), lerp(TABLET_SOFA[1], TABLET[1], trae), lerp(TABLET_SOFA[2], 0, trae)] : [lerp(TABLET[0], 600, baja), lerp(TABLET[1], 1225, baja), lerp(0, -6, baja)];
  const sujeta = t >= 24 && baja < 0.3;
  return (
    <AbsoluteFill>
      <LivingFondo dia={1} perchero={{ abrigo: false, sombrero: false }} />
      {mira > 0 && baja < 0.6 ? (
        <Pantalla hasta={[TABLET[0] + 60, TABLET[1] - 90]} opacidad={mira * (1 - baja)}>
          <NotifMensaje alerta={0.5 * mira} />
        </Pantalla>
      ) : null}
      <MatuteSillon
        g={{ parpado: 0.8, ceno: 0.4 + 0.6 * sosp, mira: [-14 * sosp, 6 - 4 * sosp], boca: { apertura: 0, curva: -8 * sosp, ancho: 34 } }}
        ojosRojos={0.75}
        brazoD={bD}
        brazoI={bI}
        soltarD={!sujeta}
        soltarI={!sujeta}
        tabletPos={tabPos}
        extra={{ ojeras: 1, giro: 0.35 * sosp }}
      />
      <LivingFrente />
      <Sfx archivo="golpeblando" en={fVuelve + 14} volumen={0.1} />
      <Sfx archivo="pulso" en={fConvencido} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 8. Puente a la Parte 4: noche, luz prendida, alguien lo llama desde la cocina ----------
const Cocina8: React.FC<PropsEscena> = () => {
  const t = useCurrentFrame();
  const { duracion } = useEscena();
  const fNoche = useMomento("noche", 0.03);
  const fLuz = useMomento("luz", 0.2);
  const fCocina = useMomento("cocina", 0.5);
  const fLlama = useMomento("llama", 0.82);
  const dia = 1 - tramo(t, fNoche - 4, fNoche + 12);
  const gira = tramo(t, fLlama - 4, fLlama + 4);
  const ondas = tramo(t, fCocina, fCocina + 8);
  const fTarjeta = duracion - 46;
  const tarjeta = useResorte(fTarjeta, { damping: 13 });
  const pulsoLuz = 0.2 + 0.1 * Math.sin(t / 6);
  const bD = mezclarBrazo(CRUZ_D, REL_D, tramo(t, fLlama - 4, fLlama + 10));
  const bI = mezclarBrazo(CRUZ_I, REL_I, tramo(t, fLlama - 4, fLlama + 10));
  return (
    <AbsoluteFill>
      <LivingFondo dia={dia} perchero={{ abrigo: false, sombrero: false }} />
      <Resplandor x={36} y={800} radio={640} fuerza={pulsoLuz * tramo(t, fLuz - 4, fLuz + 8) * (1 - dia * 0.5)} />
      <MatuteSillon
        tablet={false}
        g={{ parpado: 1 + 0.2 * gira, sorpresa: 0.8 * gira, mira: [-30 * gira, 2], ceno: 0.3 * (1 - gira) }}
        ojosRojos={0.8}
        brazoD={bD}
        brazoI={bI}
        extra={{ ojeras: 1, giro: -0.6 * gira }}
      />
      <TabletDorso x={600} y={1225} rot={-6} />
      <LivingFrente />
      {/* ondas del zumbido que vienen del pasillo hacia la cocina (izquierda) y un globo difuso */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[0, 1, 2, 3].map((i) => {
          const c = ((t - fCocina) * 1.2 + i * 30) % 120;
          return <path key={i} d={`M ${c * 2.2} ${900 - c * 1.6} Q ${c * 2.2 + 40} 900 ${c * 2.2} ${900 + c * 1.6}`} stroke="rgba(182,242,62,0.95)" strokeWidth={9} fill="none" strokeLinecap="round" opacity={Math.max(0, 1 - c / 120) * 0.95 * ondas} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 14, top: 640, padding: "14px 26px", borderRadius: 34, background: "rgba(244,247,251,0.82)", filter: "blur(1.6px)", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 42, color: "#0A1220", opacity: tramo(t, fLlama, fLlama + 8) * (0.7 + 0.3 * Math.sin(t / 4)) }}>
        ¿Matute…?
      </div>
      {t >= fTarjeta ? <Tarjeta arriba="PARTE CUATRO" abajo="¿Quién dijo eso?" e={tarjeta} y={330} /> : null}
      <Sfx archivo="zumbido" en={fCocina} volumen={0.14} />
      <Sfx archivo="zumbido" en={fCocina + 118} volumen={0.14} />
      <Sfx archivo="pulso" en={fLlama} volumen={0.3} />
      <Sfx archivo="golpe" en={fTarjeta} volumen={0.15} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="SEGUINOS PARA NO PERDERTE LA *PARTE 4*" />;

export const ESCENAS_MATUTE_3: Record<string, React.FC<PropsEscena>> = {
  "matute3/adelanto": Adelanto,
  "matute3/rincon": Rincon,
  "matute3/ilusion": Ilusion,
  "matute3/abrigo": Abrigo,
  "matute3/dia4": Dia4,
  "matute3/amigdala": Amigdala,
  "matute3/pantalla": Pantalla7,
  "matute3/cocina": Cocina8,
  "matute3/redes": Redes,
};
