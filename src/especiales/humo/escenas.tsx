// Escenas del Short "¿Podés quedar fumado sin fumar?" (humo ambiental de cannabis; estudio de Johns Hopkins).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento, useResorte } from "../comun";
import { Persona, brazoHacia, mezclar, type PropsPersona } from "../ojos-rojos/personajes";
import { Casa, SimboloTHC, Titulo, Ubicar, Zoom, lerp } from "../ojos-rojos/escenas";
import { Torax } from "../paralisis/arte";
import { Redes } from "../cafe/escenas";
import { Camara, H, Humo, Muestra, PulmonesFiesta, Sentado, TareaSimbolos } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const Hijo: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

const J = { x: 540, top: 560, ancho: 520 };
const kJ = J.ancho / 600;
const PECHO: P2 = [J.x, J.top + (470 + 40) * kJ];
const REPOSO_D: P2 = [119, 690];
const REPOSO_I: P2 = [-119, 690];

const Nota: React.FC<{ texto: string; y?: number; opacidad?: number }> = ({ texto, y = 1370, opacidad = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: COLOR.tintaSuave, opacity: opacidad }}>{texto}</div>
);

// ---------- 1. La juntada: no fuma, pero respira el humo ----------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fVos = useMomento("vos", 0.3);
  const fPero = useMomento("pero", 0.6);
  const fPulm = useMomento("pulmones", 0.7);
  const manos = tramo(f, fVos - 2, fVos + 8) * (1 - tramo(f, fPero - 4, fPero + 4));
  const miraAire = tramo(f, fPero - 2, fPero + 8);
  const fiesta = useResorte(fPulm + 2, { damping: 11 });
  const habla = f < fVos - 4 ? 0.25 * Math.abs(Math.sin(f / 3)) : 0;
  const manoD = mezclar(REPOSO_D, [95, 520], manos);
  const manoI = mezclar(REPOSO_I, [-95, 520], manos);
  return (
    <AbsoluteFill>
      <Casa />
      {/* guirnalda de luces */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 0 470 Q 540 560 1080 470" stroke="#4A6286" strokeWidth={3} fill="none" />
        {Array.from({ length: 12 }, (_, i) => {
          const x = 45 + i * 90;
          const y = 470 + Math.sin((x / 1080) * Math.PI) * 88;
          return <circle key={i} cx={x} cy={y + 14} r={10} fill={[H.ambar, H.lima, H.celeste, H.coral][i % 4]} opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />;
        })}
      </svg>
      <Ubicar x={J.x} y={J.top}>
        <Hijo
          ancho={J.ancho}
          ojosRojos={0}
          mirada={miraAire > 0 ? [Math.sin(f / 7) * 10 * miraAire, -6 * miraAire] : [0, 9 * manos]}
          cabeza={miraAire * Math.sin(f / 10) * 4}
          cejaIzq={{ y: -16 * miraAire - 6 * manos, rot: 6 * miraAire }}
          cejaDer={{ y: -16 * miraAire - 6 * manos, rot: -6 * miraAire }}
          boca={{ apertura: habla + 0.3 * miraAire, curva: 10 - 14 * miraAire, ancho: 34 }}
          brazoDer={brazoHacia(1, manoD)}
          brazoIzq={brazoHacia(-1, manoI)}
          brazoDerAdelante={manos > 0.3}
          brazoIzqAdelante={manos > 0.3}
        />
      </Ubicar>
      {/* humo de otros que llega hasta él */}
      <div style={{ position: "absolute", left: 0, top: 500, width: 1080, height: 900 }}>
        <Humo ancho={1080} alto={900} densidad={0.55 + 0.35 * tramo(f, 0, 60)} semilla="junta" deriva={Math.sin(f / 40) * 40} />
      </div>
      {/* amigos sentados que fuman (adelante, a los costados) */}
      <div style={{ position: "absolute", left: 30, top: 1170 }}><Sentado tam={250} color="#E07A93" fuma /></div>
      <div style={{ position: "absolute", left: 800, top: 1180 }}><Sentado tam={240} color="#4DD4EC" fuma espejo piel="#D9A07A" /></div>
      {/* sofá */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, height: 140, background: "#4A3A6A", borderRadius: "40px 40px 0 0" }} />
      {f >= fPulm ? (
        <div style={{ position: "absolute", left: PECHO[0] + 230, top: PECHO[1] - 40, translate: "-50% -50%", scale: String(fiesta) }}>
          <PulmonesFiesta tam={260} />
        </div>
      ) : null}
      <Titulo texto="¿PODÉS QUEDAR *FUMADO* SIN FUMAR?" acento="lima" tamano={86} hasta={fVos - 4} portada />
      <Sfx archivo="murmullo" en={0} volumen={0.15} />
      <Sfx archivo="pop" en={fPulm + 2} volumen={0.22} />
    </AbsoluteFill>
  );
};

// ---------- 2. El humo contiene THC: pulmones → sangre ----------
const Thc: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fThc = useMomento("te hache", 0.3);
  const fPsico = useMomento("psicoactivo", 0.75);
  const entra = lerp(f, 0, 16, 1.8, 1, Easing.out(Easing.cubic));
  const thc = tramo(f, fThc - 4, fThc + 10);
  const sangre = tramo(f, fThc + 14, fPsico + 10);
  const ALV: P2 = [820, 1000];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)", opacity: tramo(f, 0, 8) }}>
      <Zoom origen={[540, 820]} escala={entra}>
        <Torax presion={0} />
        {/* humo que entra por la tráquea con símbolos de THC */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 6 }, (_, i) => {
            const u = ((f / 60 + i / 6) % 1 + 1) % 1;
            const x = 540 + Math.sin(i * 2 + f / 10) * 10 + (u > 0.6 ? (i % 2 ? 1 : -1) * (u - 0.6) * 260 : 0);
            const y = 330 + u * 520;
            return i < 3 ? <circle key={i} cx={x} cy={y} r={16} fill={H.humo} opacity={0.5} /> : <SimboloTHC key={i} x={x} y={y} tam={16} opacidad={thc} rotulo={i === 3 && thc > 0.5} />;
          })}
        </svg>
      </Zoom>
      {/* alvéolo ampliado: el THC pasa a la sangre */}
      <div style={{ position: "absolute", left: ALV[0], top: ALV[1], translate: "-50% -50%", width: 360, height: 360, borderRadius: "50%", overflow: "hidden", background: "#2A1F3A", border: `6px solid ${H.lima}`, opacity: tramo(f, fThc + 6, fThc + 16) }}>
        <svg width={360} height={360} viewBox="0 0 360 360">
          <circle cx={150} cy={160} r={110} fill="#F6C3CC" stroke="#E07A93" strokeWidth={6} />
          <path d="M 0 300 Q 180 250 360 300 L 360 360 L 0 360 Z" fill="#B3202C" />
          {Array.from({ length: 6 }, (_, i) => {
            const u = ((f / 45 + i / 6) % 1 + 1) % 1;
            return <circle key={i} cx={((u * 400 + i * 60) % 400) - 20} cy={320 + Math.sin(i) * 12} r={10} fill="#E0313D" />;
          })}
          {[0, 1, 2].map((i) => {
            const u = Math.min(1, Math.max(0, sangre * 1.4 - i * 0.2));
            return <SimboloTHC key={i} x={120 + i * 40} y={150 + u * 160} tam={14} />;
          })}
        </svg>
      </div>
      <Rotulo texto="Humo ambiental" x={300} y={360} aparece={4} color={H.humo} tamano={38} />
      <Rotulo texto="Pasa a la sangre" x={ALV[0] - 40} y={ALV[1] + 225} aparece={fThc + 14} color={H.coral} tamano={36} />
      <Rotulo texto="THC: principal responsable del efecto psicoactivo" x={540} y={1330} aparece={fPsico} color={H.lima} tamano={30} />
      <Sfx archivo="whoosh" en={0} volumen={0.15} />
      <Sfx archivo="pop" en={fThc} volumen={0.14} />
    </AbsoluteFill>
  );
};

// ---------- 3. Recreación del estudio de Johns Hopkins ----------
const Estudio: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fHora = useMomento("hora", 0.3);
  const fSeis = useMomento("seis", 0.45);
  const fNo = useMomento("no fumadores", 0.6);
  const fVent = useMomento("ventilacion", 0.8);
  const crono = tramo(f, fHora, fHora + 60);
  const cronoTxt = `${String(Math.floor(crono * 60)).padStart(2, "0")}:00`;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #12233C 0%, #0A1220 75%)", opacity: tramo(f, 0, 10) }}>
      {/* sala de la recreación con los participantes alternados */}
      <div style={{ position: "absolute", left: 60, top: 380, width: 960, height: 520, borderRadius: 30, background: "#16233A", border: "5px solid #2A3F66" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 100, background: "#0F1A2D", borderRadius: "0 0 26px 26px" }} />
        {Array.from({ length: 12 }, (_, i) => {
          const fumador = i % 2 === 0;
          const fila = i < 6 ? 0 : 1;
          const col = i % 6;
          const aparece = fumador ? tramo(f, fSeis - 4 + col * 2, fSeis + 4 + col * 2) : tramo(f, fNo - 4 + col * 2, fNo + 4 + col * 2);
          return (
            <div key={i} style={{ position: "absolute", left: 40 + col * 150 + fila * 70, top: 70 + fila * 200, opacity: aparece, scale: String(0.7 + 0.3 * aparece) }}>
              <Sentado tam={120} color={fumador ? "#7A6A9A" : H.turquesa} fuma={fumador} piel={i % 3 ? "#C98B64" : "#E2B08A"} />
            </div>
          );
        })}
      </div>
      {/* leyenda */}
      <div style={{ position: "absolute", left: 60, top: 930, display: "flex", gap: 24, opacity: tramo(f, fNo, fNo + 8) }}>
        {[
          { t: "6 fumadores", c: "#7A6A9A" },
          { t: "6 no fumadores", c: H.turquesa },
        ].map((l) => (
          <div key={l.t} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 20px", borderRadius: 999, background: "rgba(10,18,32,0.9)", border: `4px solid ${l.c}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 32, color: COLOR.tinta }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: l.c }} />
            {l.t}
          </div>
        ))}
      </div>
      {/* cronómetro de una hora */}
      <div style={{ position: "absolute", left: 870, top: 958, translate: "-50% -50%", display: "flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 20, background: "rgba(10,18,32,0.92)", border: `4px solid ${H.ambar}`, opacity: tramo(f, fHora - 4, fHora + 4) }}>
        <svg width={50} height={50} viewBox="-25 -25 50 50">
          <circle r={21} fill="none" stroke={H.ambar} strokeWidth={4} />
          <path d={`M 0 0 L ${Math.sin(crono * Math.PI * 2) * 15} ${-Math.cos(crono * Math.PI * 2) * 15}`} stroke={H.tinta} strokeWidth={4} strokeLinecap="round" />
        </svg>
        <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: COLOR.tinta }}>{cronoTxt} min</span>
      </div>
      {/* dos condiciones, cada una con su propio grupo de no fumadores */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1040, display: "flex", gap: 24, opacity: tramo(f, fVent - 2, fVent + 8) }}>
        {[
          { t: "Sesión sin ventilación", c: H.coral, g: "Grupo A de no fumadores" },
          { t: "Sesión con ventilación", c: H.celeste, g: "Grupo B de no fumadores" },
        ].map((s) => (
          <div key={s.t} style={{ flex: 1, padding: "16px 18px", borderRadius: 22, background: "rgba(10,18,32,0.92)", border: `4px solid ${s.c}` }}>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 32, color: COLOR.tinta }}>{s.t}</div>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 26, color: COLOR.tintaSuave }}>{s.g}</div>
          </div>
        ))}
      </div>
      <Titulo texto="JOHNS *HOPKINS*" desde={2} acento="ambar" tamano={80} />
      <Nota texto="Recreación del estudio" y={1220} />
      <Sfx archivo="tictac" en={fHora} volumen={0.15} />
      <Sfx archivo="pop" en={fVent} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 4. Sin ventilación: absorción, cansancio y errores ----------
const SinVent: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAbs = useMomento("absorbieron", 0.25);
  const fCans = useMomento("cansados", 0.45);
  const fAlerta = useMomento("alerta", 0.55);
  const fSimb = useMomento("simbolos", 0.72);
  const fErr = useMomento("errores", 0.92);
  const split = 1 - tramo(f, fAbs + 10, fAbs + 22);
  const cansado = tramo(f, fCans - 4, fAlerta + 10);
  const tarea = tramo(f, fSimb - 4, fSimb + 6);
  const errores = tramo(f, fErr - 10, fErr + 4);
  return (
    <AbsoluteFill style={{ background: H.fondo, opacity: tramo(f, 0, 8) }}>
      {/* pantalla dividida: sin ventilación / con ventilación */}
      <div style={{ opacity: split }}>
        <div style={{ position: "absolute", left: 40, top: 360 }}>
          <Camara ancho={480} alto={720} ventila={false} humo={0.6 + 0.4 * tramo(f, 0, 60)} semilla="sv" />
        </div>
        <div style={{ position: "absolute", left: 560, top: 360 }}>
          <Camara ancho={480} alto={720} ventila humo={0.22} semilla="cv" />
        </div>
        <Rotulo texto="Sin ventilación" x={280} y={320} aparece={0} color={H.coral} tamano={38} />
        <Rotulo texto="Con ventilación" x={800} y={320} aparece={0} color={H.celeste} tamano={38} />
        <Nota texto="La ventilación saca el aire al exterior y entra aire nuevo" y={1120} />
      </div>
      {/* un no fumador de la sesión sin ventilación: absorbe, se cansa */}
      <div style={{ opacity: 1 - split }}>
        <div style={{ position: "absolute", left: 0, top: 300, width: 1080, height: 900 }}>
          <Humo ancho={1080} alto={900} densidad={0.9} semilla="sv2" thc={1} />
        </div>
        <Ubicar x={540} y={380}>
          <Hijo ancho={560} sinPiernas ojosRojos={0.3} parpado={1 - 0.45 * cansado} mirada={[0, 4 * cansado]} cabeza={6 * cansado * Math.sin(f / 20)} cejaIzq={{ y: 6 * cansado, rot: -4 }} cejaDer={{ y: 6 * cansado, rot: 4 }} boca={{ apertura: cansado * 0.4 * Math.max(0, Math.sin(f / 14)), curva: -2, ancho: 30 }} brazoDer={brazoHacia(1, REPOSO_D)} brazoIzq={brazoHacia(-1, REPOSO_I)} />
        </Ubicar>
        <Rotulo texto="Absorbieron THC" x={280} y={360} aparece={fAbs + 12} color={H.lima} tamano={36} />
        <Rotulo texto="Más cansados" x={840} y={600} aparece={fCans} color={H.ambar} tamano={36} />
        <Rotulo texto="Menos alerta" x={840} y={680} aparece={fAlerta} color={H.ambar} tamano={36} />
      </div>
      {tarea > 0 ? (
        <div style={{ position: "absolute", left: 540, top: 1080, translate: "-50% -50%", opacity: tarea }}>
          <TareaSimbolos errores={errores} aparece={tarea} />
          <div style={{ marginTop: 12, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 32, color: H.coral, opacity: errores }}>Más proporción de errores</div>
        </div>
      ) : null}
      <Titulo texto="SIN *RENOVAR* EL AIRE" desde={2} hasta={fAbs + 10} acento="coral" tamano={76} />
      <Sfx archivo="ventilador" en={2} volumen={0.1} />
      <Sfx archivo="pop" en={fCans} volumen={0.12} />
      <Sfx archivo="pop" en={fErr} volumen={0.14} />
    </AbsoluteFill>
  );
};

// ---------- 5. Orina: una muestra positiva con el umbral laboral ----------
const Orina: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPos = useMomento("positivo", 0.4);
  const fUmbral = useMomento("umbral", 0.6);
  const resultados: ("positivo" | "negativo")[] = ["negativo", "negativo", "positivo", "negativo", "negativo", "negativo"];
  const muestra = tramo(f, fPos - 6, fPos + 2);
  const linea = tramo(f, fUmbral - 4, fUmbral + 8);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #12233C 0%, #0A1220 75%)", opacity: tramo(f, 0, 8) }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 420, display: "flex", justifyContent: "space-between" }}>
        {resultados.map((r, i) => (
          <Muestra key={i} resultado={muestra > 0.5 ? (r === "positivo" ? "positivo" : "pendiente") : "pendiente"} destacada={r === "positivo" && muestra > 0.5} />
        ))}
      </div>
      {/* gráfico: concentración de cada muestra vs. umbral */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: linea }}>
        <rect x={100} y={720} width={880} height={420} rx={20} fill="rgba(10,18,32,0.9)" stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
        {[0.25, 0.4, 1.12, 0.32, 0.5, 0.2].map((v, i) => {
          const h = 300 * v * linea;
          const x = 160 + i * 135;
          return <rect key={i} x={x} y={1100 - h} width={70} height={h} rx={10} fill={v > 1 ? H.coral : H.turquesa} />;
        })}
        <line x1={120} y1={1100 - 300} x2={960} y2={1100 - 300} stroke={H.ambar} strokeWidth={5} strokeDasharray="16 10" />
        <text x={960} y={1100 - 314} textAnchor="end" fontFamily={FUENTE_TEXTO} fontWeight={800} fontSize={30} fill={H.ambar}>umbral laboral (EE. UU.)</text>
      </svg>
      <Rotulo texto="Una muestra" x={540} y={380} aparece={fPos} color={H.coral} tamano={36} />
      <Rotulo texto="Depende del umbral del análisis" x={540} y={1210} aparece={fUmbral + 6} color={H.ambar} tamano={36} />
      <Nota texto="Esquema ilustrativo, no a escala" y={1275} opacidad={linea} />
      <Sfx archivo="pop" en={fPos} volumen={0.18} />
    </AbsoluteFill>
  );
};

// ---------- 6. Con ventilación: mucha menos exposición ----------
const ConVent: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fBajo = useMomento("bajo", 0.35);
  const fNo = useMomento("no aparecieron", 0.55);
  const fOrina = useMomento("orina", 0.92);
  const baja = tramo(f, fBajo - 6, fBajo + 14);
  return (
    <AbsoluteFill style={{ background: H.fondo, opacity: tramo(f, 0, 8) }}>
      <div style={{ position: "absolute", left: 140, top: 340 }}>
        <Camara ancho={800} alto={560} ventila humo={0.75 - 0.5 * baja} semilla="cv2" thc={1} />
      </div>
      {/* exposición: barra que baja mucho (pero no a cero) */}
      <div style={{ position: "absolute", left: 140, top: 940, width: 800, opacity: tramo(f, fBajo - 6, fBajo + 2) }}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 32, color: COLOR.tinta, marginBottom: 8 }}>Exposición</div>
        <div style={{ height: 34, borderRadius: 17, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <div style={{ width: `${Math.round(interpolate(baja, [0, 1], [90, 18]))}%`, height: "100%", borderRadius: 17, background: H.celeste }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 1070, display: "flex", gap: 18, opacity: tramo(f, fNo - 2, fNo + 8) }}>
        {["Sin cansancio extra", "Sin más errores"].map((t) => (
          <div key={t} style={{ flex: 1, padding: "12px 14px", borderRadius: 18, background: "rgba(10,18,32,0.92)", border: `4px solid ${H.turquesa}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 28, color: COLOR.tinta, textAlign: "center" }}>{t}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 1170, display: "flex", justifyContent: "space-between", opacity: tramo(f, fOrina - 4, fOrina + 6), scale: "0.75" }}>
        {Array.from({ length: 6 }, (_, i) => (
          <Muestra key={i} resultado="negativo" />
        ))}
      </div>
      <Titulo texto="CON *VENTILACIÓN*" desde={2} acento="celeste" tamano={84} />
      <Sfx archivo="ventilador" en={0} volumen={0.14} />
      <Sfx archivo="viento" en={fBajo} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 7. Las condiciones importan: concentración, tiempo y renovación del aire ----------
const Condiciones: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fExt = useMomento("extrema", 0.2);
  const fCerr = useMomento("cerrado", 0.55);
  const fConc = useMomento("concentracion", 0.7);
  const fTiempo = useMomento("tiempo", 0.85);
  const tarjetas = [
    { t: "Concentración de humo", c: H.humo, a: fConc, icono: "humo" },
    { t: "Tiempo", c: H.ambar, a: fTiempo, icono: "reloj" },
    { t: "Renovación del aire", c: H.celeste, a: fCerr, icono: "aire" },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #12233C 0%, #0A1220 75%)", opacity: tramo(f, 0, 8) }}>
      {/* sala cerrada con humo acumulado */}
      <div style={{ position: "absolute", left: 240, top: 330, opacity: tramo(f, fExt - 6, fExt + 6) }}>
        <Camara ancho={600} alto={380} ventila={false} humo={0.9} semilla="ext" />
      </div>
      <Rotulo texto="Exposición extrema" x={540} y={300} aparece={fExt} color={H.coral} tamano={40} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 790, display: "flex", flexDirection: "column", gap: 22 }}>
        {tarjetas.map((c) => {
          const e = tramo(f, c.a - 4, c.a + 6);
          return (
            <div key={c.t} style={{ display: "flex", alignItems: "center", gap: 24, padding: "18px 26px", borderRadius: 26, background: "rgba(10,18,32,0.92)", border: `5px solid ${c.c}`, opacity: e, translate: `${(1 - e) * -60}px 0px` }}>
              <svg width={70} height={70} viewBox="-35 -35 70 70">
                {c.icono === "humo" ? (
                  <g fill={H.humo}>
                    <circle cx={-12} cy={6} r={14} />
                    <circle cx={6} cy={-6} r={16} />
                    <circle cx={16} cy={10} r={12} />
                  </g>
                ) : c.icono === "reloj" ? (
                  <g>
                    <circle r={28} fill="none" stroke={H.ambar} strokeWidth={6} />
                    <path d={`M 0 0 L 0 -18 M 0 0 L ${Math.sin(f / 6) * 14} ${-Math.cos(f / 6) * 14}`} stroke={H.tinta} strokeWidth={5} strokeLinecap="round" />
                  </g>
                ) : (
                  <g transform={`rotate(${f * 12})`}>
                    <path d="M 0 0 L 0 -26 Q 12 -14 0 0 Z M 0 0 L 22 13 Q 6 18 0 0 Z M 0 0 L -22 13 Q -18 -2 0 0 Z" fill={H.celeste} />
                  </g>
                )}
              </svg>
              <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: COLOR.tinta }}>{c.t}</span>
            </div>
          );
        })}
      </div>
      <Sfx archivo="pop" en={fCerr} volumen={0.12} />
      <Sfx archivo="pop" en={fConc} volumen={0.12} />
      <Sfx archivo="pop" en={fTiempo} volumen={0.12} />
    </AbsoluteFill>
  );
};

export const ESCENAS_HUMO: Record<string, React.FC<PropsEscena>> = {
  "humo/gancho": Gancho,
  "humo/thc": Thc,
  "humo/estudio": Estudio,
  "humo/sinvent": SinVent,
  "humo/orina": Orina,
  "humo/convent": ConVent,
  "humo/condiciones": Condiciones,
  "humo/redes": Redes,
};

