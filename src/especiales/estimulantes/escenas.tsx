// «No es adelgazar: el cuerpo se consume a sí mismo» — por qué los estimulantes (cocaína, cristal) dejan a la gente tan delgada.
// Patrón del canal: estado del personaje → pausa (escena congelada, esquema sobre fondo azul) → regreso con la consecuencia.
// Criterio editorial: nunca se muestran sustancias ni parafernalia; todo se cuenta con el estado del personaje y esquemas.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { Aparecer, CerebroDetallado, CorazonLatido, Corredor, Destello, Electro, Estallido, Ondas, Penumbra, Sacudida, Tachado, Tanque, Trazo } from "../kit";
import { M, MarcoPausa, TazaLogo } from "../matute/arte";
import { LivingFondo } from "../matute/arte2";
import { Chip, Panel } from "../matute/ep2";
import { SillonAtras, SillonFrente } from "../matute/arte2";
import { Ella, PISO, POSE_REPOSO, brazoHacia, mezclarPose, pose, type Pose, type PropsElla } from "../../personajes/ella/figura";
import { EXPRESIONES, mezclarExpresion } from "../../personajes/ella/expresiones";
import { LUZ_NOCHE } from "../../personajes/ella/color";
import { BR, Etiqueta2, enCerebro } from "../matute/ep3";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// Personaje demostrativo: «Ella» (mujer adulta, no es Matute), muy delgada, con ojeras. Rig nuevo de src/personajes/ella.
const PIE = { x: 400 };
const PISO_PX = 1489; // piso del living en pantalla
const KE = 0.76; // escala de Ella en estas escenas
const SENTADA = 262; // cuánto baja la pelvis al sentarse (unidades de Ella)
const enPie = (u: number, v: number, x = PIE.x): P2 => [x + u * KE, PISO_PX - (PISO - v) * KE];
const enSillon = (u: number, v: number): P2 => [440 + u * KE, PISO_PX - (PISO - v - SENTADA) * KE];
const parpadear = (t: number, abierto = 1) => {
  const k = ((t % 96) + 96) % 96;
  return abierto * (k < 3 ? 1 - k / 3 : k < 7 ? (k - 3) / 4 : 1);
};
const EllaEscena: React.FC<{ x: number; t: number } & Omit<PropsElla, "id"> & { id?: string }> = ({ x, t, id = "ella", ...resto }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <g transform={`translate(${x} ${PISO_PX - PISO * KE}) scale(${KE})`}>
      <Ella id={id} respira={Math.sin(t / 13)} ojeras={1} ojosRojos={0.4} delgadez={1} {...resto} />
    </g>
  </svg>
);
const CORAZON_S = enSillon(30, 345);

const Dramatizacion: React.FC = () => (
  <div style={{ position: "absolute", left: 44, top: 1570, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave, background: "rgba(10,18,32,0.7)", padding: "6px 14px", borderRadius: 10 }}>Dramatización</div>
);

// Subtítulo chico debajo del título de una pausa.
const Bajada: React.FC<{ texto: string; o: number; y?: number }> = ({ texto, o, y = 300 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 36, color: COLOR.tintaSuave, opacity: o }}>{texto}</div>
);

// ---------- mesa del living con el plato intacto y la taza del canal ----------
const MESA = { x0: 690, x1: 1050, y: 1190 };
const Mesa: React.FC<{ vapor?: number }> = ({ vapor = 0.5 }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <ellipse cx={(MESA.x0 + MESA.x1) / 2} cy={1440} rx={200} ry={26} fill="rgba(0,0,0,0.35)" />
      <rect x={MESA.x0 + 30} y={MESA.y + 20} width={22} height={240} rx={8} fill="#4A3020" />
      <rect x={MESA.x1 - 52} y={MESA.y + 20} width={22} height={240} rx={8} fill="#4A3020" />
      <rect x={MESA.x0} y={MESA.y} width={MESA.x1 - MESA.x0} height={34} rx={12} fill="#8A5A3C" />
      <rect x={MESA.x0 + 8} y={MESA.y + 4} width={MESA.x1 - MESA.x0 - 16} height={8} rx={4} fill="rgba(255,255,255,0.16)" />
      {/* plato servido, sin tocar: arroz, verduras y una porción de carne */}
      <ellipse cx={905} cy={MESA.y - 4} rx={118} ry={30} fill="#E6ECF4" />
      <ellipse cx={905} cy={MESA.y - 8} rx={92} ry={20} fill="#F7FAFD" />
      <ellipse cx={870} cy={MESA.y - 20} rx={46} ry={18} fill="#F2E6C8" />
      <ellipse cx={936} cy={MESA.y - 22} rx={36} ry={16} fill="#8A4A32" />
      <circle cx={900} cy={MESA.y - 30} r={11} fill="#3FAA5A" />
      <circle cx={918} cy={MESA.y - 34} r={9} fill="#2F8F4A" />
      <circle cx={958} cy={MESA.y - 34} r={8} fill="#E0643A" />
      {/* cubiertos prolijos al costado (nadie los usó) */}
      <rect x={1004} y={MESA.y - 10} width={36} height={6} rx={3} fill="#C9D3E2" />
      <rect x={1004} y={MESA.y - 22} width={36} height={6} rx={3} fill="#C9D3E2" />
    </svg>
    <div style={{ position: "absolute", left: 708, top: MESA.y - 92 }}>
      <TazaLogo tam={96} vapor={vapor} nivel={0.8} />
    </div>
  </>
);

// Persona de pie en el living, demacrada, mirando el plato.
const PersonaGancho: React.FC<{ t: number; giro?: number }> = ({ t, giro = 0.45 }) => (
  <EllaEscena x={PIE.x} t={t} expresion="agotada" parpado={parpadear(t, 0.92)} mirada={[0.6, 0.35]} pose={pose({ torso: 1.5, cadera: [5, 2], hombros: -3, cabeza: { giro, baja: 0.18, incl: 3 } })} />
);
const LivingGancho: React.FC<{ t: number }> = ({ t }) => (
  <>
    <LivingFondo perchero={false} />
    <Mesa />
    <PersonaGancho t={t} />
  </>
);

// Placa del mito: aparece con rebote y se tacha con una cruz roja hecha a mano.
const PlacaMito: React.FC<{ f: number; desde: number; cruz: number }> = ({ f, desde, cruz }) => {
  const o = tramo(f, desde, desde + 8);
  const pop = Easing.out(Easing.back(2))(o);
  return (
    <div style={{ position: "absolute", left: 540, top: 300, translate: "-50% -50%", opacity: Math.min(1, o * 1.5), scale: String(0.6 + 0.4 * pop), textAlign: "center" }}>
      <div style={{ display: "inline-block", padding: "8px 22px", borderRadius: 999, background: M.coral, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: "#0A1220" }}>MITO COMÚN</div>
      <div style={{ position: "relative", marginTop: 16, padding: "18px 36px", borderRadius: 26, background: "rgba(10,18,32,0.92)", border: "5px solid rgba(244,247,251,0.25)", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 56, color: COLOR.tinta, whiteSpace: "nowrap" }}>
        “¿Solo quitan el hambre?”
        <div style={{ position: "absolute", left: 10, top: 6 }}>
          <Tachado desde={cruz} ancho={620} alto={80} grosor={14} />
        </div>
      </div>
    </div>
  );
};

// ---------- 1. Gancho: demacrado frente al plato intacto; el mito del hambre se tacha ----------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDelgada = useMomento("delgada", 0.5);
  const fNo = useMomento("no", 0.6);
  const fHambre = useMomento("hambre", 0.92);
  const zoom = interpolate(f, [0, 90], [1.12, 1], { extrapolateRight: "clamp", easing: ease });
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fHambre + 6]} fuerza={16}>
        <Zoom origen={[PIE.x, 760]} escala={zoom}>
          <LivingGancho t={f} />
        </Zoom>
        <PlacaMito f={f} desde={fNo - 2} cruz={fHambre + 2} />
      </Sacudida>
      <Estallido x={540} y={340} desde={fHambre + 6} color={M.coral} radio={170} />
      {/* señal de la ropa que le queda grande (sin imágenes morbosas) */}
      <Etiqueta2 x={790} y={860} t1="Muy delgada" t2="clavículas y pómulos marcados" punto={enPie(52, 248)} desde={fDelgada} color={M.ambar} />
      <Dramatizacion />
      <Sfx archivo="tictac" en={0} volumen={0.12} />
      <Sfx archivo="pop" en={fDelgada} volumen={0.15} />
      <Sfx archivo="pop" en={fNo - 2} volumen={0.18} />
      <Sfx archivo="golpe" en={fHambre + 4} volumen={0.22} />
    </AbsoluteFill>
  );
};

// ---------- 2. Primera pausa: el cerebro en modo alarma; la señal de hambre queda ignorada ----------
const PERRO: P2 = [230, 1130];
const Perro: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const ladra = Math.max(0, Math.sin(f / 4));
  return (
    <g opacity={o} transform={`translate(${PERRO[0]} ${PERRO[1]})`}>
      <circle cx={0} cy={0} r={118} fill="rgba(255,94,91,0.12)" stroke={M.coral} strokeWidth={5} />
      <g fill="#F4F7FB" transform={`translate(-14 18) rotate(${ladra * -3})`}>
        <rect x={-58} y={-22} width={104} height={44} rx={22} />
        <rect x={-52} y={10} width={14} height={44} rx={7} />
        <rect x={-28} y={10} width={14} height={42} rx={7} />
        <rect x={18} y={10} width={14} height={44} rx={7} />
        <rect x={34} y={8} width={14} height={42} rx={7} />
        <path d="M -56 -8 Q -82 -30 -76 -50" stroke="#F4F7FB" strokeWidth={10} fill="none" strokeLinecap="round" />
        <g transform={`translate(52 -26) rotate(${-10 - ladra * 8})`}>
          <ellipse cx={14} cy={-6} rx={30} ry={24} />
          <ellipse cx={42} cy={2 + ladra * 6} rx={18} ry={10} />
          <path d="M 2 -24 L -6 -52 L 18 -30 Z" />
          <circle cx={20} cy={-12} r={4} fill="#0A1220" />
        </g>
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${68 + i * 14} ${-34 - i * 10} q 10 12 0 26`} stroke={M.coral} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ladra * (1 - i * 0.25)} />
      ))}
    </g>
  );
};
const ESTOMAGO: P2 = [760, 1140];
const Estomago: React.FC<{ f: number; o: number; ruido: number }> = ({ f, o, ruido }) => {
  const tiembla = Math.sin(f * 2.4) * 4 * ruido;
  return (
    <g opacity={o} transform={`translate(${ESTOMAGO[0] + tiembla} ${ESTOMAGO[1]})`}>
      <path d="M -40 -96 Q -46 -56 -78 -40 Q -126 -10 -100 52 Q -70 108 6 92 Q 92 76 100 6 Q 104 -40 64 -40 Q 24 -40 16 -70 L 12 -96 Z" fill="#E88F9C" stroke="#B85A6A" strokeWidth={6} />
      <path d="M -60 20 Q -20 50 40 30" stroke="#B85A6A" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${120 + i * 18} ${-30 - i * 6} q 12 30 0 60`} stroke={M.ambar} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ruido * (0.4 + 0.6 * Math.max(0, Math.sin(f / 3 - i)))} />
      ))}
    </g>
  );
};

const PoseGancho: React.FC = () => <LivingGancho t={0} />;

const Alarma: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fAlarma = useMomento("alarma", 0.12);
  const fPerro = useMomento("perro", 0.3);
  const fApetito = useMomento("apetito", 0.55);
  const fEstomago = useMomento("estomago", 0.68);
  const fIgnora = useMomento("ignora", 0.86);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  const alerta = tramo(f, fAlarma - 4, fAlarma + 8);
  // la señal sube del estómago al cerebro y se corta a mitad de camino
  const [hx, hy] = enCerebro(520, 610);
  const corte: P2 = [lerp(ESTOMAGO[0], hx, 0.55), lerp(ESTOMAGO[1] - 100, hy, 0.55)];
  const ruido = tramo(f, fEstomago - 2, fEstomago + 6) * (1 - tramo(f, fIgnora + 30, fIgnora + 50));
  return (
    <AbsoluteFill>
      <Zoom origen={[PIE.x, 700]} escala={1 + 1.5 * panel}>
        <PoseGancho />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="SISTEMA EN ALARMA" x={540} y={236} aparece={4} color={M.coral} tamano={56} />
        <Bajada texto="respuesta de huida o pelea" o={tramo(f, 10, 20)} />
        <div style={{ position: "absolute", left: BR.x, top: BR.y, opacity: tramo(f, 6, 16), scale: String(0.9 + 0.1 * tramo(f, 6, 18, Easing.out(Easing.back(1.6)))) }}>
          <CerebroDetallado ancho={640} alarma={alerta} actividad={0.4 + 0.6 * alerta} resaltar={[{ zona: "hipotalamo", color: "#FFC53D", fuerza: tramo(f, fApetito - 6, fApetito + 6) }]} />
        </div>
        <Ondas x={BR.x + 320} y={BR.y + 230} desde={fAlarma} hasta={fApetito} color="255,94,91" radio={380} periodo={22} />
        <Chip texto="Dopamina ↑" x={230} y={430} o={tramo(f, fAlarma + 4, fAlarma + 12)} borde={M.violeta} tam={28} />
        <Chip texto="Noradrenalina ↑" x={300} y={900} o={tramo(f, fAlarma + 10, fAlarma + 18)} borde={M.coral} tam={28} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Perro f={f} o={tramo(f, fPerro - 4, fPerro + 6)} />
          <Estomago f={f} o={tramo(f, fApetito - 6, fApetito + 4)} ruido={ruido} />
          <Trazo d={`M ${ESTOMAGO[0]} ${ESTOMAGO[1] - 100} L ${corte[0]} ${corte[1]}`} desde={fIgnora - 14} duracion={14} color={M.ambar} grosor={7} punteado />
          <g opacity={tramo(f, fIgnora, fIgnora + 6)} transform={`translate(${corte[0]} ${corte[1]})`}>
            <circle r={30} fill="#0A1220" stroke={M.coral} strokeWidth={6} />
            <path d="M -13 -13 L 13 13 M 13 -13 L -13 13" stroke={M.coral} strokeWidth={8} strokeLinecap="round" />
          </g>
        </svg>
        <Chip texto="Alarma sin peligro real" x={PERRO[0]} y={1300} o={tramo(f, fPerro + 6, fPerro + 14)} borde={M.coral} tam={26} />
        <Chip texto="Apetito apagado" x={ESTOMAGO[0]} y={1300} o={tramo(f, fApetito, fApetito + 8) * (1 - tramo(f, fIgnora, fIgnora + 6))} borde={M.ambar} tam={28} />
        <Estallido x={corte[0]} y={corte[1]} desde={fIgnora + 2} color={M.coral} radio={90} />
        <Chip texto="Señal de hambre: ignorada ✕" x={745} y={1300} o={tramo(f, fIgnora + 4, fIgnora + 12)} borde={M.coral} tam={30} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="sirena" en={fAlarma} volumen={0.08} duracion={40} />
      <Sfx archivo="interruptor" en={fApetito + 2} volumen={0.3} />
      <Sfx archivo="ruido-panza" en={fEstomago} volumen={0.3} />
      <Sfx archivo="metal" en={fIgnora + 2} volumen={0.18} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 3. Correr sentado: días sin comer ni dormir, el corazón a toda velocidad ----------
const POSE_SENTADA: Pose = pose({ pieD: [20, 0], pieI: [-20, 0], cadera: [0, SENTADA], hombros: 6, torso: 0, brazoD: brazoHacia(1, [66, 694], { muneca: 14, cierre: 0.35 }), brazoI: brazoHacia(-1, [-66, 694], { muneca: 14, cierre: 0.35 }) });
// el sillón de la serie está pensado para Matute: se agranda para la altura de Ella
const SILLON_GRANDE: React.CSSProperties = { transform: "scale(1.3)", transformOrigin: "440px 1380px" };
const PersonaSillon: React.FC<{ t: number }> = ({ t }) => {
  const tiembla = Math.sin(t * 1.9) * 1.2;
  const p: Pose = { ...POSE_SENTADA, cadera: [tiembla, SENTADA], cabeza: { giro: Math.sin(t / 40) * 0.25, baja: 0, incl: Math.sin(t / 27) * 1.5 } };
  const comun = { x: 440, t, pose: p, expresion: "alerta" as const, pupila: 0.95, sudor: 0.5, parpado: parpadear(t, 1.1), mirada: [Math.sin(t / 9) * 0.35, 0] as P2 };
  return (
    <>
      <AbsoluteFill style={SILLON_GRANDE}>
        <SillonAtras />
      </AbsoluteFill>
      <EllaEscena id="ella-a" {...comun} partes="arriba" />
      <AbsoluteFill style={SILLON_GRANDE}>
        <SillonFrente taza={false} />
      </AbsoluteFill>
      <EllaEscena id="ella-p" {...comun} partes="piernas" />
    </>
  );
};

const Sillon: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fHoras = useMomento("horas", 0.12);
  const fDias = useMomento("dias", 0.3);
  const fMientras = useMomento("mientras", 0.5);
  const fCorazon = useMomento("corazon", 0.56);
  const fMaraton = useMomento("maraton", 0.8);
  const fSilla = useMomento("silla", 0.95);
  const u = tramo(f, fDias - 12, fMientras, Easing.linear);
  const dia = (1 - Math.cos(u * Math.PI * 4)) / 2; // noche → día → noche → día → noche
  const cor = tramo(f, fCorazon - 4, fCorazon + 6);
  const zoom = 1 + 0.12 * tramo(f, fMientras, fSilla, ease);
  const latidos = Array.from({ length: 12 }, (_, i) => fCorazon + i * 8).filter((x) => x < fSilla + 30);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={[440, 900]} escala={zoom}>
        <LivingFondo dia={dia} perchero={false} />
        <PersonaSillon t={f} />
        <Ondas x={CORAZON_S[0]} y={CORAZON_S[1]} desde={fCorazon} color="255,94,91" radio={150} periodo={16} cantidad={2} grosor={5} />
        <CorazonLatido x={CORAZON_S[0]} y={CORAZON_S[1]} o={cor} />
      </Zoom>
      <Chip texto="Día 1" x={250} y={300} o={tramo(f, fDias - 12, fDias - 4)} borde={M.violeta} tam={34} />
      <Chip texto="→ Día 2" x={540} y={300} o={tramo(f, lerp(fDias - 12, fMientras, 0.5) - 4, lerp(fDias - 12, fMientras, 0.5) + 4)} borde={M.violeta} tam={34} />
      <Chip texto="→ Día 3" x={830} y={300} o={tramo(f, fMientras - 6, fMientras + 2)} borde={M.violeta} tam={34} />
      <Chip texto="Alarma: horas y horas" x={540} y={390} o={tramo(f, fHoras, fHoras + 8) * (1 - tramo(f, fDias - 14, fDias - 6))} borde={M.coral} tam={34} />
      <Chip texto="Corazón acelerado ↑↑" x={810} y={760} o={tramo(f, fCorazon + 4, fCorazon + 12)} borde={M.coral} tam={32} />
      <Electro x={660} y={800} o={tramo(f, fCorazon + 8, fCorazon + 16)} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: tramo(f, fCorazon + 8, fCorazon + 16) }}>
        <line x1={720} y1={915} x2={CORAZON_S[0] + 40} y2={CORAZON_S[1] - 10} stroke={M.coral} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />
      </svg>
      <Corredor x={900} y={1130} o={tramo(f, fMaraton - 4, fMaraton + 6) * 0.9} />
      <Chip texto="Gasta como si corriera" x={830} y={1310} o={tramo(f, fMaraton + 2, fMaraton + 10)} borde={M.celeste} tam={28} />
      <Dramatizacion />
      <Sfx archivo="tictac" en={fDias - 12} volumen={0.16} duracion={fMientras - fDias + 12} />
      {latidos.map((x, i) => (
        <Sfx key={i} archivo="latido" en={x} volumen={0.22} duracion={8} />
      ))}
      <Sfx archivo="whoosh" en={fMaraton - 2} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 4. Segunda pausa: la paradoja del estudio de Cambridge ----------
const PoseSillon: React.FC = () => (
  <>
    <LivingFondo perchero={false} />
    <PersonaSillon t={0} />
  </>
);
const BASE = 1110;
const ALTO_MAX = 360;
const Columna: React.FC<{ x: number; valor: number; f: number; desde: number; color: string; texto?: string; etiqueta: string }> = ({ x, valor, f, desde, color, texto, etiqueta }) => {
  const e = tramo(f, desde, desde + 18, Easing.out(Easing.cubic));
  const h = ALTO_MAX * valor * e;
  return (
    <>
      <div style={{ position: "absolute", left: x - 60, top: BASE - h, width: 120, height: h, borderRadius: "16px 16px 4px 4px", background: color, boxShadow: `0 0 26px ${color}66` }} />
      {texto ? <div style={{ position: "absolute", left: x, top: BASE - h - 44, translate: "-50% 0", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 34, color: COLOR.tinta, opacity: tramo(f, desde + 12, desde + 20), whiteSpace: "nowrap" }}>{texto}</div> : null}
      <div title={etiqueta} style={{ position: "absolute", left: x - 80, top: BASE, width: 160, height: 4, borderRadius: 2, background: "rgba(175,192,216,0.5)", opacity: tramo(f, desde, desde + 8) }} />
    </>
  );
};
const Grupo: React.FC<{ x: number; titulo: string; o: number }> = ({ x, titulo, o }) => (
  <div style={{ position: "absolute", left: x, top: 610, translate: "-50% 0", width: 420, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 32, color: COLOR.tinta, opacity: o, lineHeight: 1.15 }}>{titulo}</div>
);
const GRIS = "#8796AE";

const Cambridge: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCamb = useMomento("cambridge", 0.1);
  const fComian = useMomento("comian", 0.3);
  const fCorporal = useMomento("corporal", 0.5);
  const fComo = useMomento("como", 0.6);
  const fLeptina = useMomento("leptina", 0.72);
  const fAlmacena = useMomento("almacena", 0.95);
  const panel = tramo(f, 2, 14, ease);
  return (
    <AbsoluteFill>
      <Zoom origen={[440, 800]} escala={1 + 1.5 * panel}>
        <PoseSillon />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="ESTUDIO DE CAMBRIDGE" x={540} y={236} aparece={Math.min(fCamb, 8)} color={M.lima} tamano={54} />
        <Bajada texto="desequilibrio metabólico" o={tramo(f, 12, 22)} />
        <div style={{ position: "absolute", left: 540, top: 400, translate: "-50% 0", width: 900, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 26, lineHeight: 1.3, color: COLOR.tintaSuave, opacity: tramo(f, fCamb + 4, fCamb + 14) }}>
          Ersche y otros, 2013 · 35 hombres con dependencia de cocaína
          <br />comparados con 30 hombres que no consumían
        </div>
        <div style={{ position: "absolute", left: 540, top: 520, translate: "-50% 0", display: "flex", gap: 28, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color: COLOR.tinta, opacity: tramo(f, fComian - 6, fComian + 2) }}>
          <span><span style={{ display: "inline-block", width: 22, height: 22, borderRadius: 6, background: GRIS, marginRight: 10, verticalAlign: -3 }} />Sin consumo</span>
          <span><span style={{ display: "inline-block", width: 22, height: 22, borderRadius: 6, background: M.coral, marginRight: 10, verticalAlign: -3 }} />Con cocaína</span>
        </div>
        <Grupo x={290} titulo="Grasas e hidratos que comían" o={tramo(f, fComian - 4, fComian + 4)} />
        <Columna x={210} valor={0.55} f={f} desde={fComian} color={GRIS} etiqueta="Sin consumo" />
        <Columna x={370} valor={0.85} f={f} desde={fComian + 8} color={M.coral} texto="↑ más" etiqueta="Con cocaína" />
        <Grupo x={790} titulo="Grasa corporal (kg)" o={tramo(f, fCorporal - 10, fCorporal - 2)} />
        <Columna x={710} valor={1} f={f} desde={fCorporal - 6} color={GRIS} texto="20,3" etiqueta="Sin consumo" />
        <Columna x={870} valor={15.1 / 20.3} f={f} desde={fCorporal + 2} color={M.coral} texto="15,1 ↓" etiqueta="Con cocaína" />
        <div style={{ position: "absolute", left: 540, top: 640, width: 4, height: 480, background: "rgba(175,192,216,0.25)", opacity: tramo(f, fComian, fComian + 8) }} />
        <Chip texto="Comen más calorías ↑" x={290} y={1180} o={tramo(f, fComian + 20, fComian + 28)} borde={M.coral} tam={26} />
        <Chip texto="Guardan menos grasa ↓" x={790} y={1180} o={tramo(f, fCorporal + 18, fCorporal + 26)} borde={M.coral} tam={26} />
        <div style={{ position: "absolute", left: 540, top: 900, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 130, color: M.ambar, opacity: tramo(f, fComo, fComo + 6) * (1 - tramo(f, fLeptina - 6, fLeptina)), scale: String(0.8 + 0.2 * tramo(f, fComo, fComo + 8)) }}>?</div>
        <Estallido x={870} y={BASE - ALTO_MAX * (15.1 / 20.3) - 30} desde={fCorporal + 14} color={M.coral} radio={80} />
        <div style={{ position: "absolute", left: 540, top: 1285, translate: "-50% -50%", padding: "14px 30px", borderRadius: 999, background: "rgba(10,18,32,0.94)", border: `5px solid ${M.lima}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 32, color: COLOR.tinta, whiteSpace: "nowrap", opacity: tramo(f, fLeptina, fLeptina + 8) }}>
          Altera el almacenamiento de energía y la leptina
        </div>
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="pop" en={fComian + 8} volumen={0.15} />
      <Sfx archivo="pop" en={fCorporal + 2} volumen={0.15} />
      <Sfx archivo="extraneza" en={fComo} volumen={0.15} />
      <Sfx archivo="ding" en={fLeptina} volumen={0.12} />
      <Sfx archivo="golpeblando" en={fAlmacena} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 5. Tercera pausa: se agota la reserva de grasa y el cuerpo sigue acelerado ----------
const Reserva: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fAgotan = useMomento("agotan", 0.25);
  const fAcelerado = useMomento("acelerado", 0.45);
  const fMuscular = useMomento("muscular", 0.78);
  const panel = 1 - tramo(f, duracion - 14, duracion - 2, ease);
  const grasa = lerp(0.55, 0, tramo(f, 0, fAgotan + 12, ease));
  const musculo = lerp(0.9, 0.55, tramo(f, fMuscular - 4, duracion - 10, ease));
  const pct = Math.round(grasa / 0.55 * 100);
  return (
    <AbsoluteFill>
      <Zoom origen={[440, 800]} escala={1 + 1.5 * panel}>
        <PoseSillon />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="SE AGOTA LA RESERVA" x={540} y={236} aparece={0} color={M.ambar} tamano={54} />
        <Bajada texto="el cuerpo sigue acelerado al máximo" o={tramo(f, fAcelerado - 4, fAcelerado + 6)} />
        <Tanque x={290} nivel={grasa} color="#FFC53D" titulo="Reserva de grasa" estado={pct <= 0 ? "Agotada 0 %" : `${pct} %`} colorEstado={M.ambar} oEstado={1} />
        <Tanque x={790} nivel={musculo} color="#E8707E" titulo="Tejido muscular" estado="Consumiéndose ⚠" colorEstado={M.coral} oEstado={tramo(f, fMuscular, fMuscular + 8)} fibras />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Trazo d="M 450 900 L 630 900" desde={fMuscular - 6} duracion={12} color={M.coral} grosor={10} />
          <path d="M 616 876 L 646 900 L 616 924" stroke={M.coral} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={tramo(f, fMuscular + 4, fMuscular + 8)} />
        </svg>
        <Estallido x={290} y={1200} desde={fAgotan + 12} color={M.ambar} radio={110} />
        <CorazonLatido x={540} y={780} o={tramo(f, fAcelerado - 4, fAcelerado + 6)} tam={64} />
      </Panel>
      <Sfx archivo="flujo" en={2} volumen={0.1} />
      {Array.from({ length: 6 }, (_, i) => fAcelerado + i * 8).map((x, i) => (
        <Sfx key={i} archivo="latido" en={x} volumen={0.18} duracion={8} />
      ))}
      <Sfx archivo="pulso" en={fMuscular} volumen={0.22} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 6. Regreso: el desgaste completo (mandíbula, piel, corazón) ----------
const PIE_D = { x: 440 };
const PielInset: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <div style={{ position: "absolute", left: 650, top: 1000, width: 360, height: 220, opacity: o, pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 6, top: -38, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: M.ambar }}>SU ANTEBRAZO</div>
    <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "#0E1626", border: `8px solid ${M.ambar}`, overflow: "hidden" }}>
      <svg width={344} height={204} viewBox="0 0 344 204">
        <rect x={20} y={60} width={290} height={90} rx={42} fill="#D9A07A" />
        <rect x={50} y={70} width={240} height={12} rx={6} fill="#E8B48E" opacity={0.7} />
        {[[90, 100], [150, 120], [210, 96], [250, 126]].map(([x, y], i) => (
          <path key={i} d={`M ${x - 10} ${y - 6} l 20 12`} stroke="#B5524E" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
        ))}
        {/* picazón: ondas sobre la piel */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${70 + i * 80} 50 q 10 -14 20 0 q 10 14 20 0`} stroke={M.ambar} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 3 + i)} />
        ))}
      </svg>
    </div>
  </div>
);

const Desgaste: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDelgadez = useMomento("delgadez", 0.1);
  const fDientes = useMomento("dientes", 0.3);
  const fMandibula = useMomento("mandibula", 0.48);
  const fPiel = useMomento("piel", 0.62);
  const fCorazon = useMomento("corazon", 0.9);
  const aprieta = tramo(f, fMandibula - 4, fMandibula + 4) * (1 - tramo(f, fPiel + 10, fPiel + 20));
  const zoom = interpolate(f, [0, 40], [1.25, 1.08], { extrapolateRight: "clamp", easing: ease });
  const corazon = enPie(30, 325, PIE_D.x);
  // se frota el antebrazo derecho con la mano izquierda (manos frente a la cintura, no cruzadas sobre el pecho)
  const frota = tramo(f, fPiel - 6, fPiel + 4) * (1 - tramo(f, fCorazon - 10, fCorazon));
  const vaiven = Math.sin(f / 2.6) * 14 * frota;
  const poseFrota = pose({ hombros: 4, brazoD: brazoHacia(1, [20, 610], { muneca: 10, cierre: 0.5 }), brazoI: brazoHacia(-1, [36 + vaiven, 566], { muneca: 20, cierre: 0.2 }), cabeza: { giro: 0.3, baja: 0.35, incl: 2 } });
  const poseD = mezclarPose(pose({ cabeza: { giro: 0.1, baja: 0.1, incl: 0 } }), poseFrota, frota);
  const expD = mezclarExpresion(EXPRESIONES.preocupada, EXPRESIONES.aprieta, aprieta);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={[PIE_D.x, 800]} escala={zoom}>
        <LivingFondo perchero={false} />
        <Mesa vapor={0} />
        <EllaEscena x={PIE_D.x} t={f} pose={poseD} expresion={expD} parpado={parpadear(f)} mirada={[0.2 * (1 - frota), 0.3 + 0.4 * frota]} />
      </Zoom>
      <Chip texto="Extrema delgadez" x={540} y={300} o={tramo(f, fDelgadez - 2, fDelgadez + 6)} borde={M.ambar} tam={34} />
      <Etiqueta2 x={790} y={620} t1="Tensión mandibular y boca seca" t2="dañan los dientes" punto={[enPie(8, 152, PIE_D.x)[0], enPie(8, 152, PIE_D.x)[1]]} desde={fDientes} color={M.celeste} />
      <PielInset f={f} o={tramo(f, fPiel, fPiel + 8)} />
      <Chip texto="Alucinaciones en la piel" x={830} y={1280} o={tramo(f, fPiel + 6, fPiel + 14)} borde={M.ambar} tam={28} />
      <Etiqueta2 x={250} y={1120} t1="Desgaste cardíaco" t2="corazón al límite" punto={[corazon[0], corazon[1] + 20]} desde={fCorazon} color={M.coral} />
      <CorazonLatido x={corazon[0]} y={corazon[1] + 20} o={tramo(f, fCorazon, fCorazon + 6) * 0.9} tam={56} />
      <Dramatizacion />
      <Sfx archivo="pop" en={fDelgadez} volumen={0.14} />
      <Sfx archivo="vidrio" en={fDientes + 2} volumen={0.1} />
      <Sfx archivo="roce" en={fPiel} volumen={0.3} />
      <Sfx archivo="roce" en={fPiel + 14} volumen={0.25} />
      <Sfx archivo="latido" en={fCorazon} volumen={0.22} />
      <Sfx archivo="latido" en={fCorazon + 10} volumen={0.22} />
    </AbsoluteFill>
  );
};

// ---------- 7. Conclusión: no es adelgazar, es autoconsumo ----------
const Conclusion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAdentro = useMomento("adentro", 0.85);
  const fConsumiendo = useMomento("consumiendo", 0.7);
  const zoom = 1.08 + 0.1 * tramo(f, 0, fAdentro + 20, ease);
  const placa = tramo(f, 6, 16);
  const segunda = tramo(f, fConsumiendo - 4, fConsumiendo + 6);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={[PIE_D.x, 760]} escala={zoom}>
        <LivingFondo perchero={false} lampara={0.6} />
        <Mesa vapor={0} />
        <EllaEscena x={PIE_D.x} t={f} luz={LUZ_NOCHE} pose={mezclarPose(POSE_REPOSO, pose({ hombros: -5, torso: 1, cabeza: { giro: 0, baja: 0.45, incl: 3 } }), tramo(f, 0, 40, ease))} expresion="triste" parpado={parpadear(f, 0.85)} mirada={[0, 0.5]} />
      </Zoom>
      <Penumbra fuerza={0.55 * tramo(f, 0, 30)} foco={[PIE_D.x, 760]} />
      <Destello en={fConsumiendo - 2} color="255,94,91" fuerza={0.35} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 230, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: placa }}>
        <div style={{ padding: "14px 34px", borderRadius: 26, background: "rgba(10,18,32,0.9)", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 64, color: COLOR.tintaSuave, textDecoration: segunda > 0.5 ? "line-through" : "none", textDecorationColor: M.coral, textDecorationThickness: 8 }}>NO ES ADELGAZAR</div>
        <Aparecer desde={fConsumiendo - 4} tipo="pop" duracion={12}>
          <div style={{ position: "relative", height: 130, width: 960 }}>
            <Sacudida golpes={[fConsumiendo + 4]} fuerza={10}>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <TextoDestacado texto="ES *AUTOCONSUMO*" tamano={96} acento="coral" anchoMax={960} />
              </div>
            </Sacudida>
          </div>
        </Aparecer>
      </div>
      <Sfx archivo="pulso" en={fConsumiendo - 2} volumen={0.3} />
      <Sfx archivo="latido" en={fAdentro} volumen={0.18} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="MANDALE ESTE VIDEO A ESE *AMIGO* QUE NO LO SABÍA" />;

export const ESCENAS_ESTIMULANTES: Record<string, React.FC<PropsEscena>> = {
  "estimulantes/gancho": Gancho,
  "estimulantes/alarma": Alarma,
  "estimulantes/sillon": Sillon,
  "estimulantes/cambridge": Cambridge,
  "estimulantes/reserva": Reserva,
  "estimulantes/desgaste": Desgaste,
  "estimulantes/conclusion": Conclusion,
  "estimulantes/redes": Redes,
};
