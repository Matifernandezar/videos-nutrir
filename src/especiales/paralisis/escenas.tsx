// Escenas del Short "Parálisis del sueño: ¿por qué te despertás y no podés moverte?".
// Reutiliza al protagonista, el cerebro, los rótulos y el cierre de redes de los videos anteriores.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento, useResorte } from "../comun";
import { Persona, brazoHacia, mezclar, type PropsPersona } from "../ojos-rojos/personajes";
import { Titulo, Ubicar, Zoom, lerp } from "../ojos-rojos/escenas";
import { Cerebro } from "../hambre/arte";
import { Redes } from "../cafe/escenas";
import { CamaArriba, CuartoVista, Frazada, Freno, MensajeVisto, NubeSueno, Q, Torax } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const Hijo: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

// Cama vista desde arriba (encuadre fijo para la continuidad).
const CAMA = { x: 170, y: 250, w: 740, h: 1450 };
const P = { x: 540, top: 280, ancho: 600 };
const kP = P.ancho / 600;
const CABEZA: P2 = [P.x, P.top + 190 * kP];
const aPantalla = ([ux, uy]: P2, esc = 1, ox = 0, oy = 0): P2 => [ox + (P.x + ux * kP) * esc, oy + (P.top + (uy + 40) * kP) * esc];
// Frenos: brazos (codo) y piernas (bajo la frazada).
const FRENOS_U: P2[] = [
  [-150, 560],
  [150, 560],
  [-60, 900],
  [60, 900],
];
const REPOSO_D: P2 = [119, 690];
const REPOSO_I: P2 = [-119, 690];

// Dormitorio desde arriba con el personaje acostado. `esc`/`ox`/`oy` lo achican para paneles.
export const Acostado: React.FC<Omit<PropsPersona, "quien" | "ancho"> & { frenos?: number; esc?: number; ox?: number; oy?: number; sombra?: number }> = ({ frenos = 0, esc = 1, ox = 0, oy = 0, sombra = 0, ...p }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: ox, top: oy, width: 1080, height: 1920, transformOrigin: "0 0", scale: String(esc) }}>
      <CamaArriba x={CAMA.x} y={CAMA.y} w={CAMA.w} h={CAMA.h} />
      {/* sombra de "presencia" junto a la cama (lo que percibe; se desvanece al final) */}
      {sombra > 0 ? <div style={{ position: "absolute", left: 930, top: 700, width: 220, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(5,7,13,0.85) 0%, rgba(5,7,13,0) 70%)", opacity: sombra, filter: "blur(10px)" }} /> : null}
      <Ubicar x={P.x} y={P.top}>
        <Hijo ancho={P.ancho} sinPiernas respiracion={false} brazoDerAdelante brazoIzqAdelante {...p} />
      </Ubicar>
      <Frazada x={CAMA.x} y={CAMA.y} w={CAMA.w} desde={P.top + 640 * kP} hasta={CAMA.y + CAMA.h - 20} />
      {FRENOS_U.map((u, i) => {
        const [x, y] = aPantalla(u);
        return <Freno key={i} x={x} y={y} tam={110} activo={frenos} />;
      })}
      {f < 0 ? null : null}
    </div>
  );
};

// ---------- 1. Gancho: despierto e inmóvil; presencia; "te clava el visto" ----------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMover = useMomento("moverte", 0.15);
  const fSentis = useMomento("sentis", 0.3);
  const fGritar = useMomento("gritar", 0.55);
  const fVisto = useMomento("clava", 0.78);
  const { duracion } = useEscena();
  const pov = tramo(f, fSentis - 4, fSentis + 6) * (1 - tramo(f, fGritar - 6, fGritar + 2));
  const silueta = tramo(f, fSentis + 4, fGritar - 4);
  const cerca = lerp(f, fGritar - 6, fGritar + 6, 1, 2.3, Easing.inOut(Easing.cubic));
  const esfuerzo = tramo(f, fMover - 4, fMover + 6);
  const temblor = Math.sin(f * 2.1) * 6 * esfuerzo;
  const visto = useResorte(fVisto + 2, { damping: 11 });
  const indignado = tramo(f, fVisto + 8, fVisto + 16);
  const mirada: P2 = indignado > 0 ? [6 * indignado + Math.sin(f / 9) * 2, -9 * indignado] : [Math.sin(f / 5) * 9, Math.cos(f / 7) * 4];
  const grita = f >= fGritar && f < fVisto ? 0.12 + 0.06 * Math.abs(Math.sin(f / 2)) : 0;
  return (
    <AbsoluteFill style={{ background: Q.noche }}>
      <Zoom origen={CABEZA} escala={cerca} opacidad={1 - pov}>
        <Acostado
          ojosRojos={0}
          parpado={1.1}
          mirada={mirada}
          sudor={esfuerzo}
          cejaIzq={{ y: -12 + 10 * indignado, rot: -12 * (1 - indignado) + 14 * indignado }}
          cejaDer={{ y: -12 + 10 * indignado, rot: 12 * (1 - indignado) - 14 * indignado }}
          boca={{ apertura: grita, curva: -6 + 2 * indignado, ancho: 26 }}
          brazoDer={brazoHacia(1, [REPOSO_D[0] + temblor * 0.6, REPOSO_D[1] - 4 * esfuerzo + temblor * 0.4])}
          brazoIzq={brazoHacia(-1, REPOSO_I)}
        />
        {/* líneas de esfuerzo junto a la mano */}
        {esfuerzo > 0 && f < fSentis ? (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {[0, 1, 2].map((i) => {
              const [hx, hy] = aPantalla(REPOSO_D);
              return <path key={i} d={`M ${hx + 50 + i * 18} ${hy - 60 + i * 30} l 30 -12`} stroke={Q.ambar} strokeWidth={8} strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 3 + i))} />;
            })}
          </svg>
        ) : null}
      </Zoom>
      {pov > 0 ? (
        <AbsoluteFill style={{ opacity: pov }}>
          <CuartoVista claridad={0.6} silueta={silueta} presencia={silueta} />
        </AbsoluteFill>
      ) : null}
      {f >= fVisto ? (
        <div style={{ position: "absolute", left: 540, top: 330, translate: "-50% -100%", rotate: `${-4 * (1 - visto)}deg` }}>
          <MensajeVisto escala={visto} />
        </div>
      ) : null}
      <Titulo texto="¿POR QUÉ NO TE PODÉS *MOVER*?" acento="violeta" tamano={88} hasta={fSentis - 4} portada />
      <Sfx archivo="ambiente" en={0} volumen={0.18} />
      <Sfx archivo="golpe" en={fSentis + 4} volumen={0.18} />
      <Sfx archivo="notificacion" en={fVisto + 2} volumen={0.3} />
      {duracion > 0 ? null : null}
    </AbsoluteFill>
  );
};

// Brazo que corre (soñando): Persona caminando rápido con líneas de velocidad.
export const Corredor: React.FC<{ ancho: number }> = ({ ancho }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3].map((i) => {
          const x = ((i * 130 - f * 14) % 520 + 520) % 520;
          return <line key={i} x1={x} y1={110 + i * 50} x2={x + 70} y2={110 + i * 50} stroke={Q.luna} strokeWidth={6} strokeLinecap="round" opacity={0.6} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: "50%", top: 40 }}>
        <Hijo ancho={ancho} caminando={1} paso={f / 7} ojosRojos={0} boca={{ apertura: 0.2, curva: 10, ancho: 40 }} />
      </div>
    </div>
  );
};

// ---------- 2. Sueño REM: el cerebro frena los músculos ----------
const Rem: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRem = useMomento("rem", 0.15);
  const fViv = useMomento("vividos", 0.28);
  const fFrena = useMomento("frena", 0.42);
  const fEvita = useMomento("evita", 0.78);
  const fSon = useMomento("sonando", 0.9);
  const entra = lerp(f, 0, 14, 2.3, 6, Easing.in(Easing.cubic));
  const cruce = tramo(f, 4, 14);
  const panel = tramo(f, fFrena - 8, fFrena + 6, Easing.inOut(Easing.cubic));
  const frenos = tramo(f, fFrena + 6, fFrena + 16);
  const pulso = 0.5 + 0.5 * Math.sin(f / 5);
  // Posiciones del cerebro y la nube según el momento (grande al inicio, en paneles después).
  const cer = { x: interpolate(panel, [0, 1], [90, 40]), y: interpolate(panel, [0, 1], [620, 300]), w: interpolate(panel, [0, 1], [900, 440]) };
  const nube = { x: interpolate(panel, [0, 1], [300, 590]), y: interpolate(panel, [0, 1], [180, 290]), w: interpolate(panel, [0, 1], [480, 440]), h: interpolate(panel, [0, 1], [400, 330]) };
  const esc = 0.42;
  const ox = 540 - 540 * esc;
  const oy = 720;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #1A2550 0%, #0B1428 75%)" }}>
      {cruce < 1 ? (
        <Zoom origen={CABEZA} escala={entra} opacidad={1 - cruce}>
          <Acostado ojosRojos={0} mirada={[6, -9]} cejaIzq={{ y: -2, rot: 14 }} cejaDer={{ y: -2, rot: -14 }} boca={{ apertura: 0, curva: -4, ancho: 26 }} brazoDer={brazoHacia(1, REPOSO_D)} brazoIzq={brazoHacia(-1, REPOSO_I)} />
        </Zoom>
      ) : null}
      <AbsoluteFill style={{ opacity: cruce }}>
        {/* cuerpo acostado en el panel inferior, con frenos */}
        <div style={{ opacity: panel }}>
          <Acostado ojosRojos={0} parpado={0} esc={esc} ox={ox} oy={oy} frenos={frenos} brazoDer={brazoHacia(1, REPOSO_D)} brazoIzq={brazoHacia(-1, REPOSO_I)} boca={{ apertura: 0, curva: 6, ancho: 30 }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: frenos }}>
            {FRENOS_U.map((u, i) => {
              const [x, y] = aPantalla(u, esc, ox, oy);
              return <path key={i} d={`M ${cer.x + cer.w * 0.5} ${cer.y + cer.w * 0.55} Q ${(cer.x + x) / 2} ${y - 120} ${x} ${y - 40}`} stroke={Q.coral} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-f * 3} fill="none" />;
            })}
          </svg>
        </div>
        {/* cerebro activo */}
        <div style={{ position: "absolute", left: cer.x, top: cer.y }}>
          <Cerebro ancho={cer.w} />
          <div style={{ position: "absolute", left: cer.w * 0.2, top: cer.w * 0.12, width: cer.w * 0.55, height: cer.w * 0.4, borderRadius: "50%", background: `radial-gradient(circle, rgba(182,242,62,${0.25 + 0.2 * pulso}) 0%, rgba(182,242,62,0) 70%)` }} />
        </div>
        {/* nube del sueño: corre en el sueño */}
        <div style={{ position: "absolute", left: nube.x, top: nube.y }}>
          <NubeSueno w={nube.w} h={nube.h} opacidad={tramo(f, fViv - 6, fViv + 6)}>
            <Corredor ancho={nube.h * 0.6} />
          </NubeSueno>
        </div>
      </AbsoluteFill>
      <Rotulo texto="Sueño REM" x={540} y={interpolate(panel, [0, 1], [1360, 250])} aparece={fRem} color={Q.violeta} tamano={56} />
      <Rotulo texto="Freno temporal: normal" x={540} y={1290} aparece={fFrena + 8} color={Q.coral} tamano={40} />
      <Rotulo texto="El cerebro sigue activo" x={260} y={680} aparece={fFrena + 14} color={Q.lima} tamano={32} />
      <Rotulo texto="No actuás el sueño" x={800} y={660} aparece={fEvita} color={Q.violeta} tamano={34} />
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="pop" en={fRem} volumen={0.14} />
      <Sfx archivo="golpe" en={fFrena + 6} volumen={0.12} />
      <Sfx archivo="pop" en={fSon - 10} volumen={0.1} />
    </AbsoluteFill>
  );
};

// Píldora de estado (conciencia / freno).
const Estado: React.FC<{ texto: string; color: string; x: number; y: number; aparece: number; activo: boolean }> = ({ texto, color, x, y, aparece, activo }) => {
  const e = useResorte(aparece);
  const f = useCurrentFrame();
  if (f < aparece) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(0.6 + 0.4 * e), opacity: Math.min(1, e * 1.5), display: "flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 999, background: "rgba(10,18,32,0.92)", border: `5px solid ${color}` }}>
      <div style={{ width: 22, height: 22, borderRadius: "50%", background: activo ? color : "transparent", border: `4px solid ${color}` }} />
      <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 38, color: COLOR.tinta, whiteSpace: "nowrap" }}>{texto}</span>
    </div>
  );
};

// ---------- 3. Recupera la conciencia, pero el freno sigue activo ----------
const Despertar: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRecup = useMomento("recuperas", 0.25);
  const fInhib = useMomento("inhibicion", 0.4);
  const fRecon = useMomento("reconoces", 0.6);
  const fMover = useMomento("mover", 0.85);
  const fHablar = useMomento("hablar", 0.95);
  const claridad = tramo(f, fRecup - 4, fRecup + 14);
  const intenta = tramo(f, fMover - 4, fMover + 4) * (1 - tramo(f, fMover + 24, fMover + 32));
  const temblor = Math.sin(f * 2.3) * 6 * intenta;
  const esc = 0.42;
  const ox = 540 - 540 * esc;
  const oy = 880;
  const entra = tramo(f, 0, 12);
  return (
    <AbsoluteFill style={{ background: Q.noche, opacity: entra }}>
      {/* lo que ve: el cuarto, cada vez más claro */}
      <div style={{ position: "absolute", left: 40, top: 150, width: 1000, height: 700, borderRadius: 36, overflow: "hidden", border: "4px solid rgba(255,255,255,0.15)" }}>
        <div style={{ position: "absolute", left: -40, top: 0 }}>
          <CuartoVista claridad={0.25 + 0.75 * claridad} alto={700} />
        </div>
        <div style={{ position: "absolute", left: 120, top: 120, opacity: tramo(f, fRecon, fRecon + 8) }}>
          <Rotulo texto="Ventana" x={110} y={120} aparece={fRecon} color={Q.luna} tamano={30} />
          <Rotulo texto="Puerta" x={470} y={210} aparece={fRecon + 4} color={Q.luna} tamano={30} />
        </div>
      </div>
      {/* el cuerpo: sigue con el freno */}
      <Acostado
        ojosRojos={0}
        esc={esc}
        ox={ox}
        oy={oy}
        frenos={1}
        parpado={0.2 + 0.95 * claridad}
        mirada={[Math.sin(f / 6) * 8 * claridad, -4]}
        sudor={intenta}
        cejaIzq={{ y: -10 * claridad, rot: -10 * intenta }}
        cejaDer={{ y: -10 * claridad, rot: 10 * intenta }}
        boca={{ apertura: f >= fHablar ? 0.1 + 0.05 * Math.abs(Math.sin(f / 2)) : 0, curva: -6, ancho: 24 }}
        brazoDer={brazoHacia(1, [REPOSO_D[0] + temblor, REPOSO_D[1] - 6 * intenta])}
        brazoIzq={brazoHacia(-1, [REPOSO_I[0] - temblor, REPOSO_I[1] - 6 * intenta])}
      />
      <Estado texto="Conciencia" color={Q.lima} x={300} y={830} aparece={fRecup + 6} activo />
      <Estado texto="Freno muscular" color={Q.coral} x={760} y={830} aparece={fInhib} activo />
      <Sfx archivo="whoosh" en={0} volumen={0.12} />
      <Sfx archivo="pop" en={fRecup + 6} volumen={0.14} />
      <Sfx archivo="pop" en={fInhib} volumen={0.14} />
    </AbsoluteFill>
  );
};

// ---------- 4. Imágenes y sensaciones del sueño mezcladas con el cuarto ----------
const Mezcla: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fImg = useMomento("imagenes", 0.12);
  const fSens = useMomento("sensaciones", 0.25);
  const fFig = useMomento("figuras", 0.6);
  const fPasos = useMomento("pasos", 0.75);
  const fPres = useMomento("presencia", 0.9);
  const capas = tramo(f, fImg - 4, fImg + 16);
  const silueta = tramo(f, fFig - 6, fFig + 6);
  const desarma = tramo(f, fFig + 10, fPasos + 10);
  const pasos = tramo(f, fPasos - 2, fPasos + 26);
  const presencia = tramo(f, fPres - 4, fPres + 8);
  return (
    <AbsoluteFill style={{ background: Q.noche, opacity: tramo(f, 0, 10) }}>
      <CuartoVista claridad={1} capasSueno={capas} silueta={silueta} desarma={desarma} pasos={pasos} presencia={presencia} />
      <Rotulo texto="Sensaciones del sueño" x={540} y={260} aparece={fSens} color={Q.violeta} tamano={50} />
      <Rotulo texto="Figuras" x={790} y={480} aparece={fFig} color={Q.luna} tamano={36} />
      <Rotulo texto="Pasos" x={620} y={1240} aparece={fPasos} color={Q.luna} tamano={36} />
      <Rotulo texto="Presencia" x={300} y={760} aparece={fPres} color={Q.luna} tamano={36} />
      <Sfx archivo="ambiente" en={0} volumen={0.15} />
      {[0, 8, 16, 24].map((d) => (
        <Sfx key={d} archivo="paso" en={fPasos + d} volumen={0.12} />
      ))}
    </AbsoluteFill>
  );
};

// ---------- 5. La respiración continúa ----------
const Respiracion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCont = useMomento("continua", 0.25);
  const fPres = useMomento("presion", 0.7);
  const presion = tramo(f, fPres - 4, fPres + 8);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)", opacity: tramo(f, 0, 10) }}>
      <Torax presion={presion} />
      <Rotulo texto="La respiración continúa" x={540} y={1230} aparece={fCont} color={Q.celeste} tamano={42} />
      <Rotulo texto="Sensación de presión" x={540} y={560} aparece={fPres} color={Q.coral} tamano={40} />
      <Rotulo texto="Diafragma" x={850} y={1060} aparece={fCont + 6} color="#E07A93" tamano={32} />
      <Sfx archivo="respiracion" en={4} volumen={0.22} />
    </AbsoluteFill>
  );
};

// ---------- 6. Desaparece el freno y vuelve el movimiento ----------
const Final: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDesap = useMomento("desaparece", 0.1);
  const fRecup = useMomento("recuperas", 0.35);
  const fMov = useMomento("movimiento", 0.48);
  const fSeg = useMomento("segundos", 0.75);
  const frenos = 1 - tramo(f, fDesap + 4, fDesap + 14);
  const sombra = 1 - tramo(f, fDesap, fDesap + 24);
  const dedos = tramo(f, fRecup, fRecup + 6) * (1 - tramo(f, fMov + 2, fMov + 6));
  const sube = tramo(f, fMov, fMov + 18, Easing.inOut(Easing.cubic));
  const manoD: P2 = mezclar([REPOSO_D[0] + Math.sin(f / 2) * 8 * dedos, REPOSO_D[1]], [230, 160], sube);
  const alivio = tramo(f, fMov + 6, fMov + 18);
  return (
    <AbsoluteFill style={{ background: Q.noche, opacity: tramo(f, 0, 10) }}>
      <Acostado
        ojosRojos={0}
        frenos={frenos}
        sombra={sombra}
        mirada={[8 * sube, -4]}
        cejaIzq={{ y: -8 + 8 * alivio, rot: 0 }}
        cejaDer={{ y: -8 + 8 * alivio, rot: 0 }}
        boca={{ apertura: 0.1 * alivio, curva: -4 + 16 * alivio, ancho: 36 }}
        brazoDer={brazoHacia(1, manoD)}
        brazoIzq={brazoHacia(-1, REPOSO_I)}
      />
      {/* frenos que se sueltan */}
      {f >= fDesap + 4 && f < fDesap + 20
        ? FRENOS_U.map((u, i) => {
            const [x, y] = aPantalla(u);
            const t = (f - fDesap - 4) / 16;
            return <div key={i} style={{ position: "absolute", left: x, top: y, width: 120 + t * 160, height: 120 + t * 160, translate: "-50% -50%", borderRadius: "50%", border: `6px solid ${Q.lima}`, opacity: 1 - t }} />;
          })
        : null}
      <Rotulo texto="Vuelve el movimiento" x={540} y={250} aparece={fMov} color={Q.lima} tamano={46} />
      {f >= fSeg ? (
        <div style={{ position: "absolute", left: 540, top: 1270, translate: "-50% -50%", display: "flex", alignItems: "center", gap: 18, padding: "16px 30px", borderRadius: 999, background: "rgba(10,18,32,0.92)", border: `5px solid ${Q.ambar}`, scale: String(Math.min(1, (f - fSeg) / 8)) }}>
          <svg width={60} height={60} viewBox="-30 -30 60 60">
            <circle r={26} fill="#F4F7FB" />
            <path d={`M 0 0 L 0 -18 M 0 0 L ${Math.sin(f / 4) * 14} ${-Math.cos(f / 4) * 14}`} stroke="#0A1220" strokeWidth={5} strokeLinecap="round" />
          </svg>
          <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: COLOR.tinta, whiteSpace: "nowrap" }}>Segundos o pocos minutos</span>
        </div>
      ) : null}
      <Sfx archivo="ding" en={fDesap + 6} volumen={0.16} />
      <Sfx archivo="whoosh" en={fMov} volumen={0.12} />
    </AbsoluteFill>
  );
};

export const ESCENAS_PARALISIS: Record<string, React.FC<PropsEscena>> = {
  "paralisis/gancho": Gancho,
  "paralisis/rem": Rem,
  "paralisis/despertar": Despertar,
  "paralisis/mezcla": Mezcla,
  "paralisis/respiracion": Respiracion,
  "paralisis/final": Final,
  "paralisis/redes": Redes,
};
