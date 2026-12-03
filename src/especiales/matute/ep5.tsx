// "Matute: once días sin dormir" — Episodio 5 (final): Once días despierto (día once y recuperación).
// Patrón de la serie: acción de Matute → pausa (la acción queda congelada, la cámara entra al mecanismo,
// la voz sigue) → se vuelve al mismo momento y se ve la consecuencia.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento, useResorte } from "../comun";
import { Persona, brazoNatural, mezclarBrazo } from "../ojos-rojos/personajes";
import { Ubicar, Zoom } from "../ojos-rojos/escenas";
import { Cerebro } from "../hambre/arte";
import { RedesBase } from "../cafe/escenas";
import { ColumnaDato } from "../kit";
import { CalleNY, Censurado, M, MarcoPausa, Tacho } from "./arte";
import { LivingFondo } from "./arte2";
import { Depto, Frente, MatuteEscribe } from "./ep1";
import { Actividad, Chip, MatuteSillon, Panel, S, Tarjeta } from "./ep2";
import { BR, enCerebro } from "./ep3";

type PropsEscena = { escena: EscenaAnimada };
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- Nueva York: Matute (con censura) peleando con el tacho ----------
const NY = { x: 690, top: 500, ancho: 540 };
const TACHO = { x: 770, y: 1155, tam: 300 }; // apoyado en la vereda (base ≈ y 1470, donde pisa Matute)
const poseBoxeo = (f: number, fuerza = 1) => {
  const bob = Math.sin(f / 6) * 10;
  const ciclo = 26;
  const fase = (f + ciclo) % ciclo;
  const golpe = fase < 4 ? Easing.out(Easing.cubic)(fase / 4) : fase < 12 ? 1 - Easing.inOut(Easing.quad)((fase - 4) / 8) : 0;
  const tocaDer = Math.floor((f + ciclo) / ciclo) % 2 === 0;
  const guardiaD = brazoNatural(1, [95, 300 + bob * 0.5]);
  const guardiaI = brazoNatural(-1, [-95, 300 + bob * 0.5]);
  const bD = mezclarBrazo(guardiaD, brazoNatural(1, [239, 690]), (tocaDer ? golpe : 0) * fuerza);
  const bI = mezclarBrazo(guardiaI, brazoNatural(-1, [-215, 250]), (tocaDer ? 0 : golpe) * 0.9 * fuerza); // gancho hacia afuera (no cruza el pecho)
  return { bD, bI, salto: Math.abs(Math.sin(f / 6)) * 14, grita: 0.25 + 0.4 * Math.abs(Math.sin(f / 3)) };
};
const POSE_GOLPE = { bD: brazoNatural(1, [239, 690]), bI: brazoNatural(-1, [-95, 300]), salto: 0, grita: 0.5 };

// Manta térmica sobre los hombros (se dibuja en las coordenadas del personaje).
const Manta: React.FC<{ ancho: number; u: number }> = ({ ancho, u }) => (
  <svg viewBox="-300 -40 600 1100" width={ancho} height={(ancho * 1100) / 600} style={{ position: "absolute", left: -ancho / 2, top: 0, overflow: "visible", opacity: Math.min(1, u * 2), translate: `0px ${-260 * (1 - u)}px`, pointerEvents: "none" }}>
    <defs>
      <linearGradient id="manta-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F2E3A8" />
        <stop offset="50%" stopColor="#CDBE82" />
        <stop offset="100%" stopColor="#E8DDB4" />
      </linearGradient>
    </defs>
    <path d="M -64 292 Q -210 300 -214 392 L -226 640 Q -120 668 0 660 Q 120 668 226 640 L 214 392 Q 210 300 64 292 Q 0 330 -64 292 Z" fill="url(#manta-g)" />
    <path d="M -170 360 L -120 440 L -170 520 L -130 600 M 170 360 L 120 440 L 170 520 L 130 600 M -60 380 L -20 450 L -70 540 L -30 640 M 60 380 L 20 450 L 70 540 L 30 640 M -200 470 L -90 480 M 200 470 L 90 480" stroke="rgba(120,100,50,0.5)" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -226 640 Q -120 668 0 660 Q 120 668 226 640" stroke="#A8944C" strokeWidth={8} fill="none" />
    <path d="M -214 392 Q -120 380 -64 292" stroke="rgba(255,255,255,0.5)" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const MatuteNY: React.FC<{ f: number; pose: ReturnType<typeof poseBoxeo>; aturdido?: number; manta?: number }> = ({ f, pose, aturdido = 0, manta = 0 }) => {
  const k = NY.ancho / 600;
  return (
    <Ubicar x={NY.x} y={NY.top - pose.salto}>
      <Persona
        quien="hijo"
        ancho={NY.ancho}
        desnudo
        ojosRojos={0.95}
        ojeras={1}
        parpado={aturdido > 0 ? 0.55 + 0.45 * Math.abs(Math.sin(f / 3)) : 1.15}
        mirada={aturdido > 0 ? [Math.sin(f / 4) * 10, 6] : [14, 10]}
        giro={aturdido > 0 ? 0 : 0.3}
        cejaIzq={{ y: 10 * (1 - aturdido), rot: 16 * (1 - aturdido) }}
        cejaDer={{ y: 10 * (1 - aturdido), rot: -16 * (1 - aturdido) }}
        boca={{ apertura: aturdido > 0 ? 0.3 : pose.grita, curva: aturdido > 0 ? -4 : -10, ancho: 36 }}
        brazoDer={pose.bD}
        brazoIzq={pose.bI}
        brazoDerAdelante
        brazoIzqAdelante
        temblor={aturdido * 0.5}
      />
      <Censurado k={k} />
      {manta > 0 ? <Manta ancho={NY.ancho} u={manta} /> : null}
    </Ubicar>
  );
};

// Sombra amenazante: lo que Matute cree ver en su living en vez del tacho.
const SombraAmenaza: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <g transform={`translate(950 1450) scale(1.1) rotate(${Math.sin(f / 12) * 1.5} 0 0)`} filter="drop-shadow(0 0 8px rgba(120,170,255,0.5))">
      <ellipse cx={0} cy={6} rx={110} ry={16} fill="rgba(0,0,0,0.5)" />
      <path d="M -70 0 L -86 -380 Q -88 -470 -40 -500 L 40 -500 Q 88 -470 86 -380 L 70 0 Z" fill="#05070D" />
      <circle cx={0} cy={-560} r={58} fill="#05070D" />
      <path d="M -86 -420 L -170 -300 L -150 -280 L -80 -360 Z M 86 -420 L 170 -300 L 150 -280 L 80 -360 Z" fill="#05070D" />
      <circle cx={-20} cy={-566} r={8} fill="#EAF1FF" opacity={f % 40 < 4 ? 0.2 : 1} />
      <circle cx={20} cy={-566} r={8} fill="#EAF1FF" opacity={f % 40 < 4 ? 0.2 : 1} />
    </g>
  </svg>
);

// Un peatón que pasa por la vereda (lo que ve cualquiera).
const Peaton: React.FC<{ x: number }> = ({ x }) => {
  const f = useCurrentFrame();
  const paso = Math.sin(f / 4) * 14;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g transform={`translate(${x} 1425) scale(0.9)`} opacity={0.95}>
        <rect x={-14 + paso} y={0} width={20} height={110} rx={9} fill="#1B2A44" />
        <rect x={-6 - paso} y={0} width={20} height={110} rx={9} fill="#22314F" />
        <rect x={-30} y={-130} width={60} height={140} rx={24} fill="#3A4766" />
        <circle cx={0} cy={-170} r={26} fill="#C98B64" />
        <path d="M -26 -176 Q 0 -216 26 -176 Q 0 -190 -26 -176 Z" fill="#2B1D16" />
      </g>
    </svg>
  );
};

// Capas de la "doble realidad": la calle (lo que pasa) y el living (lo que cree ver).
const Mundo: React.FC<{ f: number; suenio: number; peaton?: number }> = ({ f, suenio, peaton }) => {
  const parpadea = suenio * (0.6 + 0.4 * (Math.sin(f * 0.9) > -0.25 ? 1 : 0));
  return (
    <>
      <CalleNY />
      {peaton !== undefined ? <Peaton x={peaton} /> : null}
      <div style={{ position: "absolute", left: TACHO.x, top: TACHO.y, opacity: 1 - parpadea * 0.9 }}>
        <Tacho tam={TACHO.tam} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: parpadea }}>
        <LivingFondo />
        <AbsoluteFill style={{ background: "rgba(5,8,18,0.35)" }} />
        <SombraAmenaza f={f} />
      </div>
    </>
  );
};

// Un sonido por cada golpe (cada 26 cuadros, alternando mano derecha = tapa metálica / mano izquierda = sorda).
const Golpes: React.FC<{ hasta: number }> = ({ hasta }) => (
  <>
    {Array.from({ length: Math.floor(hasta / 26) }, (_, i) => {
      const f = (i + 1) * 26;
      const derecha = Math.floor((f + 26) / 26) % 2 === 0;
      return <Sfx key={i} archivo={derecha ? "metal" : "golpeblando"} en={f} volumen={derecha ? 0.18 : 0.2} />;
    })}
  </>
);

// ---------- 1. Enganche del gran final: día 11 en Nueva York ----------
const Adelanto: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fMatute = useMomento("matute", 0.02);
  const fIntruso = useMomento("intruso", 0.78);
  const fDepto = useMomento("departamento", 0.9);
  const zoom = interpolate(f, [0, 40], [1.12, 1], { extrapolateRight: "clamp", easing: ease });
  const pose = poseBoxeo(f);
  const tarjeta = useResorte(10, { damping: 13 });
  const suenio = tramo(f, fIntruso, fIntruso + 10);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={[NY.x, 900]} escala={zoom}>
        <Mundo f={f} suenio={suenio * (f > fDepto ? 1 : 0.7)} />
        <MatuteNY f={f} pose={pose} />
      </Zoom>
      <Rotulo texto="Matute" x={540} y={190} aparece={fMatute + 4} color={M.lima} tamano={48} />
      <Chip texto="Día 11 · Dramatización" x={540} y={275} o={tramo(f, 4, 12)} borde={M.coral} tam={32} />
      <Chip texto="Realidad" x={150} y={200} o={tramo(f, 12, 20) * (1 - suenio)} borde={M.celeste} tam={26} />
      <Chip texto="Lo que cree ver" x={190} y={200} o={suenio} borde={M.violeta} tam={26} />
      {f >= 10 ? <Tarjeta arriba="PARTE CINCO (FINAL)" abajo="Once días despierto" e={tarjeta * (1 - tramo(f, 96, 108))} y={420} /> : null}
      <div style={{ position: "absolute", left: 44, top: 1570, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave, background: "rgba(10,18,32,0.7)", padding: "6px 14px", borderRadius: 10 }}>Dramatización</div>
      <Sfx archivo="ciudad" en={0} volumen={0.12} />
      <Golpes hasta={duracion} />
      <Sfx archivo="pulso" en={fIntruso} volumen={0.25} />
    </AbsoluteFill>
  );
};

// ---------- 2. Doble realidad: lo que ve cualquiera vs. lo que cree ver Matute ----------
const DobleRealidad: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fCualq = useMomento("cualquiera", 0.02);
  const fCabeza = useMomento("cabeza", 0.5);
  const fSombra = useMomento("sombra", 0.9);
  const suenio = tramo(f, fCabeza - 6, fCabeza + 8);
  const pose = poseBoxeo(f);
  const peaton = lerp(1200, -140, tramo(f, fCualq, fCabeza - 10));
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Mundo f={f} suenio={suenio} peaton={peaton} />
      <MatuteNY f={f} pose={pose} />
      <Chip texto="Realidad" x={170} y={300} o={tramo(f, 2, 10) * (1 - suenio)} borde={M.celeste} tam={28} />
      <Chip texto="Lo que cree ver" x={220} y={300} o={suenio} borde={M.violeta} tam={28} />
      <Chip texto="Una lata en la vereda" x={540} y={1500} o={tramo(f, fCualq + 6, fCualq + 16) * (1 - suenio)} borde={M.celeste} tam={30} />
      <Chip texto="Un intruso en su living" x={540} y={1500} o={suenio * tramo(f, fCabeza, fCabeza + 8)} borde={M.coral} tam={30} />
      <Golpes hasta={duracion} />
      <Sfx archivo="extraneza" en={fCabeza} volumen={0.22} />
      <Sfx archivo="pulso" en={fSombra} volumen={0.18} />
    </AbsoluteFill>
  );
};

// ---------- 3. Primera pausa: colapso perceptivo ----------
const Alerta: React.FC<{ texto: string; x: number; y: number; desde: number; color: string; punto: [number, number] }> = ({ texto, x, y, desde, color, punto }) => {
  const f = useCurrentFrame();
  const o = tramo(f, desde, desde + 8);
  const pulso = 0.5 + 0.5 * Math.sin((f - desde) / 3);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: o }}>
        <line x1={x} y1={y} x2={punto[0]} y2={punto[1]} stroke={color} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", opacity: o, padding: "10px 26px", borderRadius: 999, background: "rgba(10,18,32,0.94)", border: `5px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 32, color: COLOR.tinta, whiteSpace: "nowrap", boxShadow: `0 0 ${20 + 26 * pulso}px ${color}` }}>
        ⚠ {texto}
      </div>
    </>
  );
};

const Colapso: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fAluc = useMomento("alucinaciones", 0.3);
  const fParan = useMomento("paranoia", 0.5);
  const fProyecta = useMomento("proyecta", 0.8);
  const fDistingue = useMomento("distingue", 0.93);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  const tapa = tramo(f, fProyecta - 10, fDistingue);
  const mezcla = 0.35 + 0.53 * tapa;
  const c = enCerebro(500, 400);
  return (
    <AbsoluteFill>
      <Zoom origen={[NY.x + 100, 900]} escala={1 + 0.9 * panel}>
        <Mundo f={0} suenio={0.7} />
        <MatuteNY f={0} pose={POSE_GOLPE} />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="COLAPSO PERCEPTIVO" x={540} y={240} aparece={4} color={M.coral} tamano={46} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 296, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 34, color: COLOR.tintaSuave, opacity: tramo(f, 10, 20) }}>delirio por falta de sueño</div>
        <div style={{ position: "absolute", left: BR.x, top: BR.y, opacity: tramo(f, 6, 16) }}>
          <Cerebro ancho={640} />
        </div>
        <Actividad x={BR.x} y={BR.y} ancho={640} intensidad={0.8} />
        <Alerta texto="Alucinaciones" x={250} y={470} desde={fAluc} color={M.coral} punto={[c[0] - 90, c[1] - 40]} />
        <Alerta texto="Paranoia" x={840} y={470} desde={fParan} color={M.ambar} punto={[c[0] + 90, c[1] - 40]} />
        <Alerta texto="Desorientación" x={540} y={950} desde={fDistingue - 6} color={M.violeta} punto={[c[0], c[1] + 80]} />
        {/* barra: el sueño proyectado tapa casi por completo al entorno real */}
        <Chip texto="Sueño proyectado" x={330} y={1080} o={tramo(f, fProyecta - 14, fProyecta - 6)} borde={M.violeta} tam={26} />
        <Chip texto="Entorno real" x={840} y={1080} o={tramo(f, fProyecta - 14, fProyecta - 6)} borde={M.celeste} tam={26} />
        <div style={{ position: "absolute", left: 110, top: 1115, width: 860, height: 58, borderRadius: 29, background: M.celeste, overflow: "hidden", opacity: tramo(f, fProyecta - 14, fProyecta - 6), boxShadow: `0 0 24px ${M.celeste}66` }}>
          <div style={{ width: `${mezcla * 100}%`, height: "100%", background: `linear-gradient(90deg, ${M.violeta}, #9B6CFF)`, borderRadius: 29 }} />
        </div>
        <Chip texto="estado agudo y reversible al volver a dormir" x={540} y={1240} o={tramo(f, fDistingue, fDistingue + 8)} borde={M.lima} tam={28} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="pulso" en={fAluc} volumen={0.2} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 4. Vuelve al mismo momento: el golpe metálico, las luces y la manta ----------
const Frenado: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fGolpe = useMomento("golpe", 0.04);
  const fLuces = useMomento("luces", 0.3);
  const fManta = useMomento("envuelven", 0.58);
  const fLlevan = useMomento("llevan", 0.78);
  const pose = f < fGolpe + 4 ? poseBoxeo(f) : POSE_GOLPE;
  const aturde = tramo(f, fGolpe + 4, fGolpe + 14);
  const flash = tramo(f, fLuces - 4, fLuces + 2);
  const rojo = flash * (Math.floor(f / 6) % 2 === 0 ? 1 : 0.15);
  const azul = flash * (Math.floor(f / 6) % 2 === 1 ? 1 : 0.15);
  const manta = tramo(f, fManta, fManta + 14, Easing.out(Easing.cubic));
  const sueno = tramo(f, fLlevan, duracion - 4);
  const sacudida = f >= fGolpe + 2 && f < fGolpe + 12 ? Math.sin(f * 2.2) * 8 : 0;
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <div style={{ position: "absolute", inset: 0, translate: `${sacudida}px 0` }}>
        <Mundo f={f} suenio={0} />
        <MatuteNY f={f} pose={pose} aturdido={aturde} manta={manta} />
      </div>
      {/* destellos de emergencia azul y rojo sobre la vereda */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 0% 55%, rgba(255,60,60,0.55) 0%, rgba(255,60,60,0) 55%)", opacity: rojo, mixBlendMode: "screen", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 100% 55%, rgba(60,120,255,0.55) 0%, rgba(60,120,255,0) 55%)", opacity: azul, mixBlendMode: "screen", pointerEvents: "none" }} />
      {f >= fGolpe && f < fGolpe + 16 ? (
        <div style={{ position: "absolute", left: 760, top: 1000, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 62, color: M.ambar, rotate: "-10deg", opacity: 1 - tramo(f, fGolpe + 6, fGolpe + 16) }}>¡CLANG!</div>
      ) : null}
      <AbsoluteFill style={{ background: "#03060C", opacity: 0.75 * sueno, pointerEvents: "none" }} />
      <Sfx archivo="metal" en={fGolpe + 2} volumen={0.45} />
      <Sfx archivo="sirena" en={fLuces} volumen={0.18} />
      <Sfx archivo="roce" en={fManta} volumen={0.3} />
    </AbsoluteFill>
  );
};

// ---------- 5. El despertar: 15 horas después, el perchero es solo un perchero ----------
const MantaSofa: React.FC<{ u: number }> = ({ u }) => (
  <Ubicar x={S.x} y={S.top}>
    <Manta ancho={S.ancho} u={u} />
  </Ubicar>
);

const Despertar: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAbre = useMomento("abre", 0.3);
  const fPercha = useMomento("perchero", 0.55);
  const fAlcanza = useMomento("alcanza", 0.8);
  const dia = tramo(f, fAbre - 6, fAbre + 14);
  const abre = tramo(f, fAbre, fAbre + 10);
  const mira = tramo(f, fPercha - 4, fPercha + 6);
  const alivio = tramo(f, fPercha + 6, fPercha + 18);
  return (
    <AbsoluteFill>
      <LivingFondo dia={0.15 + 0.85 * dia} />
      <MatuteSillon
        tablet={false}
        g={{ parpado: abre, mira: [18 * mira, 4], boca: { apertura: 0, curva: 4 + 16 * alivio, ancho: 34 + 14 * alivio }, cabezaBaja: 0.5 * (1 - abre) }}
        ojosRojos={0.7 * (1 - abre)}
        extra={{ ojeras: 1 - 0.75 * abre }}
      />
      <MantaSofa u={1} />
      {/* z z z mientras duerme */}
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 600 + i * 40, top: 640 - ((f * 1.2 + i * 30) % 90), fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44 + i * 10, color: COLOR.tinta, opacity: (1 - abre) * tramo(f, 4, 14) * (1 - ((f * 1.2 + i * 30) % 90) / 90) }}>z</div>
      ))}
      <Chip texto="Recuperación · 15 h de sueño" x={540} y={290} o={tramo(f, 2, 10)} borde={M.lima} tam={34} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1560, display: "flex", justifyContent: "center", opacity: tramo(f, fAlcanza - 2, fAlcanza + 8) }}>
        <div style={{ padding: "16px 30px", borderRadius: 30, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.ambar}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: COLOR.tinta, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
          ¿Alcanza con dormir una sola vez para recuperar todo?
        </div>
      </div>
      <Sfx archivo="pajaros" en={fAbre - 6} volumen={0.18} />
      <Sfx archivo="whoosh" en={fAbre} volumen={0.1} />
    </AbsoluteFill>
  );
};

const PoseDespierto: React.FC = () => (
  <>
    <LivingFondo dia={1} />
    <MatuteSillon tablet={false} g={{ parpado: 1, mira: [18, 4], boca: { apertura: 0, curva: 20, ancho: 48 } }} ojosRojos={0} extra={{ ojeras: 0.25 }} />
    <MantaSofa u={1} />
  </>
);

// ---------- 6. Segunda pausa: rebote de sueño profundo y REM, deuda acumulada ----------
const Recuperacion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fRecupera = useMomento("recupera", 0.05);
  const fPriori = useMomento("prioriza", 0.25);
  const fRem = useMomento("rem", 0.42);
  const fDelirio = useMomento("delirio", 0.66);
  const fAtencion = useMomento("atencion", 0.8);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  return (
    <AbsoluteFill>
      <Zoom origen={[440, 700]} escala={1 + 1.3 * panel}>
        <PoseDespierto />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="SUEÑO DE RECUPERACIÓN" x={540} y={240} aparece={4} color={M.turquesa} tamano={44} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 296, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 34, color: COLOR.tintaSuave, opacity: tramo(f, 10, 20) }}>no se devuelve hora por hora</div>
        <div style={{ position: "absolute", left: 320, top: 380, opacity: tramo(f, 6, 16) }}>
          <Cerebro ancho={440} />
        </div>
        <Actividad x={320} y={380} ancho={440} intensidad={0.7} />
        <Chip texto="264 h despierto → ≈ 15 h de sueño" x={540} y={775} o={tramo(f, fRecupera, fRecupera + 10)} borde={M.celeste} tam={26} />
        <Chip texto="Prioridad del cerebro" x={540} y={840} o={tramo(f, fPriori - 4, fPriori + 6)} borde={M.lima} tam={28} />
        <ColumnaDato etiqueta="Sueño profundo ↑" valor={1} desde={fPriori} color={M.violeta} x={300} y={1160} altoMax={250} ancho={170} />
        <ColumnaDato etiqueta="Sueño REM ↑" valor={0.85} desde={fRem} color={M.celeste} x={780} y={1160} altoMax={250} ancho={170} />
        <Chip texto="Alucinaciones: desaparecen ✓" x={540} y={1265} o={tramo(f, fDelirio, fDelirio + 8)} borde={M.turquesa} tam={30} />
        <Chip texto="Atención al 100 %: tarda varios días ⏳" x={540} y={1335} o={tramo(f, fAtencion, fAtencion + 8)} borde={M.ambar} tam={30} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="ding" en={fDelirio} volumen={0.12} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 7. Cierre circular: el escritorio de la Parte 1, 00:00, y esta vez se va a dormir ----------
const Escritorio7: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fDoce = useMomento("doce", 0.2);
  const fCafe = useMomento("cafe", 0.45);
  const fCierra = useMomento("cierra", 0.68);
  const fDuerme = useMomento("duerme", 0.9);
  const llegaHora = tramo(f, fDoce, fDoce + 8);
  const reloj = f < fDoce ? "23:59" : "00:00";
  const miraTaza = tramo(f, fCafe - 4, fCafe + 6) * (1 - tramo(f, fCierra - 14, fCierra - 4));
  const niega = tramo(f, fCafe + 14, fCafe + 24) * (1 - tramo(f, fCierra - 6, fCierra));
  const cierre = tramo(f, fCierra - 2, fCierra + 10, Easing.in(Easing.quad));
  const oscuro = tramo(f, fDuerme - 2, Math.min(duracion - 2, fDuerme + 16));
  const brazoReposo = brazoNatural(1, [150, 560]);
  return (
    <AbsoluteFill>
      <Depto
        pantalla={
          <div style={{ padding: 16, fontFamily: FUENTE_TEXTO, color: M.tinta, opacity: 1 - cierre }}>
            <div style={{ fontSize: 30, fontWeight: 800, opacity: 0.85 }}>{reloj}</div>
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} style={{ marginTop: 10, height: 12, width: `${40 + ((i * 37 + Math.floor(f / 6)) % 50)}%`, borderRadius: 6, background: i % 2 ? M.celeste : M.lima, opacity: 0.7 }} />
            ))}
          </div>
        }
      />
      <MatuteEscribe
        t={f}
        mira={[-14 * miraTaza + 9 * (1 - miraTaza), 2 + 6 * miraTaza]}
        ojosRojos={0}
        ojeras={0.2}
        sonrisa={miraTaza}
        giro={0.45 * Math.sin(f / 5) * niega}
        escribe={f < fCierra - 6 ? 0.4 : 0}
        brazoD={f > fCierra ? brazoReposo : undefined}
        parpado={1 - 0.45 * oscuro}
      />
      <Frente cierre={cierre} />
      <div style={{ position: "absolute", left: 622, top: 700, padding: "10px 18px", borderRadius: 16, background: "rgba(10,18,32,0.92)", border: `4px solid ${M.violeta}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: COLOR.tinta, opacity: llegaHora * (1 - cierre), scale: String(0.8 + 0.2 * llegaHora) }}>
        🌙 00:00 · Hora de dormir
      </div>
      <AbsoluteFill style={{ background: "#03060C", opacity: 0.88 * oscuro, pointerEvents: "none" }} />
      <Sfx archivo="notificacion" en={fDoce} volumen={0.25} />
      <Sfx archivo="tictac" en={Math.max(0, fDoce - 40)} volumen={0.12} />
      <Sfx archivo="clic" en={fCierra + 8} volumen={0.4} />
      <Sfx archivo="interruptor" en={fDuerme} volumen={0.25} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="¿CUÁL FUE TU *RÉCORD* SIN DORMIR? CONTANOS Y SEGUINOS" />;

export const ESCENAS_MATUTE_5: Record<string, React.FC<PropsEscena>> = {
  "matute5/adelanto": Adelanto,
  "matute5/doble": DobleRealidad,
  "matute5/colapso": Colapso,
  "matute5/frenado": Frenado,
  "matute5/despertar": Despertar,
  "matute5/recuperacion": Recuperacion,
  "matute5/escritorio": Escritorio7,
  "matute5/redes": Redes,
};
