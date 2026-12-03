// Escenas del Short "¿Por qué el café te manda a cagar tan rápido?".
// Reutiliza al protagonista, la casa, el título y los rótulos de los videos anteriores.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { Insignia } from "../../componentes/Insignia";
import { PersonajeColocado } from "../../escenas/PersonajeColocado";
import { Rotulo, Sfx, tramo, useFinDePalabra, useMomento, useResorte } from "../comun";
import { Persona, brazoHacia, mezclar, type PropsPersona } from "../ojos-rojos/personajes";
import { Casa, Titulo, Ubicar, Zoom, lerp } from "../ojos-rojos/escenas";
import { COLON, ESTOMAGO, IconoRed, InteriorColon, IntestinoGriton, K, PuertaBano, RECTO, RUTA_HORMONAL, RUTA_NERVIOSA, TazaG, Torso, puntoEn } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const Hijo: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

// Encuadre del living (continuidad entre escenas 1 y 2).
const L = { x: 600, top: 560, ancho: 560 };
const k = L.ancho / 600;
const PANZA: P2 = [L.x, L.top + 600 * k];
const MESA = { x: 760, y: 1190 };
// Puntos de la mano en coordenadas del personaje (para mover los brazos con precisión).
const MANO_REPOSO_D: P2 = [119, 690];
const MANO_REPOSO_I: P2 = [-119, 690];
const MANO_PECHO: P2 = [135, 610];
const MANO_PANZA: P2 = [-15, 560];
const MANO_MESA_P: P2 = [246, 579];
const MANO_MESA: P2 = [L.x + MANO_MESA_P[0] * k, L.top + (MANO_MESA_P[1] + 40) * k];
// Camino curvo de la mano entre dos puntos (pasa por adelante del cuerpo).
const camino = (a: P2, b: P2, u: number, comba: P2 = [30, 0]): P2 => {
  const m = mezclar(a, b, u);
  const s = Math.sin(Math.PI * u);
  return [m[0] + comba[0] * s, m[1] + comba[1] * s];
};

const Living: React.FC<{ brilloPuerta?: number; tazaEnMesa?: boolean }> = ({ brilloPuerta = 0, tazaEnMesa = false }) => (
  <>
    <Casa />
    <PuertaBano x={40} y={720} alto={720} brillo={brilloPuerta} />
    {/* mesa */}
    <div style={{ position: "absolute", left: MESA.x, top: MESA.y, width: 260, height: 26, borderRadius: 10, background: "#7A4E34" }} />
    <div style={{ position: "absolute", left: MESA.x + 30, top: MESA.y + 26, width: 20, height: 200, background: "#5A3A28" }} />
    <div style={{ position: "absolute", left: MESA.x + 200, top: MESA.y + 26, width: 20, height: 200, background: "#5A3A28" }} />
    {tazaEnMesa ? (
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${MANO_MESA[0] - 20 * k} ${MANO_MESA[1] - 6 * k}) scale(${k})`}>
          <TazaG nivel={0.75} vapor={0.6} />
        </g>
      </svg>
    ) : null}
  </>
);

// Taza en la mano, dibujada POR DELANTE de la cara (si no, la cabeza la tapa al tomar).
// `inclinacion` 0..1: al llegar a la boca se inclina para que el borde toque los labios.
const TazaEnMano: React.FC<{ mano: P2; inclinacion: number; nivel: number; vapor?: number }> = ({ mano, inclinacion, nivel, vapor = 1 }) => {
  const sx = L.x + mano[0] * k;
  const sy = L.top + (mano[1] + 40) * k;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${sx} ${sy}) scale(${k}) rotate(${-35 * inclinacion})`}>
        <g transform="translate(-20 -6)">
          <TazaG nivel={nivel} vapor={vapor * (1 - inclinacion)} />
        </g>
      </g>
      {/* mano que agarra el asa (por delante de la taza) */}
      <circle cx={sx} cy={sy} r={30 * k} fill="#D9A07A" />
      <circle cx={sx + 8 * k} cy={sy + 6 * k} r={20 * k} fill="#B97F5C" opacity={0.25} />
    </svg>
  );
};

// ---------- 1. La pregunta, con el café en la mano ----------
const Apertura: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  // Sostiene la taza a la altura de la cintura (no toma): disfruta el aroma.
  const mano: P2 = [MANO_PECHO[0], MANO_PECHO[1] + Math.sin(f / 14) * 4];
  const inclina = 0;
  return (
    <AbsoluteFill>
      <Living />
      <Ubicar x={L.x} y={L.top}>
        <Hijo
          ancho={L.ancho}
          ojosRojos={0}
          parpado={0.2 + 0.1 * Math.sin(f / 8)}
          cejaIzq={{ y: -4, rot: 0 }}
          cejaDer={{ y: -4, rot: 0 }}
          boca={{ apertura: 0, curva: 14, ancho: 40 }}
          cabeza={-3}
          brazoDer={brazoHacia(1, mano)}
          brazoDerAdelante
        />
      </Ubicar>
      <TazaEnMano mano={mano} inclinacion={inclina} nivel={0.75} />
      <Titulo texto="¿POR QUÉ EL CAFÉ TE MANDA AL *BAÑO*?" acento="ambar" tamano={88} portada />
    </AbsoluteFill>
  );
};

// ---------- 2. "¡Todos afuera!" ----------
const Grito: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTerm = useMomento("terminaste", 0.15);
  const fInt = useMomento("intestino", 0.4);
  const fGrit = useMomento("gritando", 0.55);
  const fTodos = useMomento("todos", 0.75);
  const fFin = useFinDePalabra("afuera", 0.9);
  const { duracion } = useEscena();
  const susto = tramo(f, fTerm, fTerm + 6, Easing.out(Easing.back(2)));
  const panza = tramo(f, fInt - 4, fInt + 6);
  const mira = tramo(f, fGrit - 6, fGrit + 4);
  const baja = tramo(f, fTerm - 2, fTerm + 10, Easing.inOut(Easing.cubic));
  const deja = tramo(f, fGrit, fGrit + 14, Easing.inOut(Easing.cubic));
  const suelta = f > fGrit + 15;
  const vuelve = tramo(f, fGrit + 16, fGrit + 28, Easing.inOut(Easing.cubic));
  const manoD: P2 = suelta ? camino(MANO_MESA_P, MANO_REPOSO_D, vuelve, [10, 0]) : deja > 0 ? camino(MANO_PECHO, MANO_MESA_P, deja, [20, -30]) : MANO_PECHO;
  const manoI: P2 = camino(MANO_REPOSO_I, MANO_PANZA, panza, [-20, 0]);
  const grito = useResorte(fTodos - 3, { damping: 9, stiffness: 140 });
  const sale = tramo(f, fFin + 10, fFin + 18);
  const intestinoVisible = f >= fTodos - 3 && f < fFin + 18;
  const zoom = lerp(f, duracion - 14, duracion, 1, 1.6, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <Zoom origen={PANZA} escala={zoom}>
        <Living brilloPuerta={mira} tazaEnMesa={suelta} />
        <Ubicar x={L.x} y={L.top}>
          <Hijo
            ancho={L.ancho}
            ojosRojos={0}
            parpado={1 + 0.2 * susto}
            mirada={[-11 * mira, 0]}
            giro={-0.5 * mira}
            cabeza={4 * mira}
            sudor={panza}
            temblor={0.3 * panza * (1 - mira)}
            cejaIzq={{ y: -18 * susto, rot: 8 * susto }}
            cejaDer={{ y: -18 * susto, rot: -8 * susto }}
            boca={{ apertura: 0.3 * susto * (1 - mira) + 0.1, curva: 14 - 22 * susto, ancho: 30 }}
            brazoIzq={brazoHacia(-1, manoI)}
            brazoIzqAdelante={panza > 0.3}
            brazoDer={brazoHacia(1, manoD)}
            brazoDerAdelante
          />
        </Ubicar>
        {suelta ? null : <TazaEnMano mano={manoD} inclinacion={0} nivel={0.75} vapor={1 - 0.4 * baja} />}
      </Zoom>
      {intestinoVisible ? (
        <div style={{ position: "absolute", left: 540, top: 820, translate: "-50% -50%", scale: String(grito * (1 - sale)), rotate: `${(1 - grito) * -20}deg` }}>
          <div style={{ position: "absolute", left: -320, top: -320, width: 640, height: 640, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,197,61,0.35) 0%, rgba(255,197,61,0) 65%)" }} />
          <IntestinoGriton tam={560} grito={grito} />
          <div style={{ position: "absolute", left: "50%", top: -150, translate: "-50% 0", padding: "18px 34px", borderRadius: 30, background: "#F4F7FB", color: "#0A1220", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 70, whiteSpace: "nowrap", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
            ¡TODOS AFUERA!
          </div>
        </div>
      ) : null}
      <Sfx archivo="ruido-panza" en={fInt} volumen={0.35} />
      <Sfx archivo="pop" en={fGrit + 12} volumen={0.15} />
      <Sfx archivo="golpe" en={fTodos - 3} volumen={0.2} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.18} />
    </AbsoluteFill>
  );
};

// Pulsos de señal que viajan por una ruta.
const Pulsos: React.FC<{ ruta: P2[]; color: string; cantidad: number; velocidad: number; opacidad: number; tipo: "nervio" | "hormona"; desde?: number }> = ({ ruta, color, cantidad, velocidad, opacidad, tipo, desde = 0 }) => {
  const f = useCurrentFrame();
  if (opacidad <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M ${ruta.map((p) => p.join(" ")).join(" L ")}`} stroke={color} strokeWidth={tipo === "nervio" ? 6 : 4} strokeDasharray={tipo === "nervio" ? "4 0" : "6 12"} fill="none" opacity={0.45 * opacidad} />
      {Array.from({ length: cantidad }, (_, i) => {
        const u = ((((f - desde) * velocidad) / 100 + i / cantidad) % 1 + 1) % 1;
        const [x, y] = puntoEn(ruta, u);
        return tipo === "nervio" ? (
          <path key={i} d={`M ${x - 12} ${y - 14} L ${x + 4} ${y - 2} L ${x - 4} ${y + 2} L ${x + 12} ${y + 14}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacidad} />
        ) : (
          <circle key={i} cx={x} cy={y} r={11} fill={color} stroke="#F4F7FB" strokeWidth={3} opacity={opacidad} />
        );
      })}
    </svg>
  );
};

// ---------- 3. Entramos al cuerpo: el colon se contrae ----------
const Colon: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAlgunas = useMomento("algunas", 0.1);
  const fContr = useMomento("contracciones", 0.45);
  const fMin = useMomento("minutos", 0.85);
  const entra = lerp(f, 0, 18, 1.6, 4.2, Easing.in(Easing.quad));
  const cruce = tramo(f, 6, 18);
  const torso = lerp(f, 8, 30, 1.7, 1, Easing.out(Easing.cubic));
  const contraccion = tramo(f, fContr, fContr + 10);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)" }}>
      {cruce < 1 ? (
        <Zoom origen={PANZA} escala={entra} opacidad={1 - cruce}>
          <Living tazaEnMesa />
          <Ubicar x={L.x} y={L.top}>
            <Hijo ancho={L.ancho} ojosRojos={0} mirada={[-11, 0]} giro={-0.5} sudor={1} cejaIzq={{ y: -18, rot: 8 }} cejaDer={{ y: -18, rot: -8 }} boca={{ apertura: 0.1, curva: -8, ancho: 30 }} brazoIzq={brazoHacia(-1, MANO_PANZA)} brazoIzqAdelante brazoDer={brazoHacia(1, MANO_REPOSO_D)} />
          </Ubicar>
        </Zoom>
      ) : null}
      <AbsoluteFill style={{ opacity: cruce }}>
        <Zoom origen={[540, 1050]} escala={torso}>
          <Torso colonDestacado={contraccion} contraccion={contraccion} estomagoLleno={0.45} contenidoEstomago="cafe" contenidoColon={1} />
        </Zoom>
        <Rotulo texto="Colon" x={250} y={940} aparece={fContr} color={K.lima} tamano={50} />
        <Rotulo texto="En algunas personas" x={540} y={470} aparece={fAlgunas} color={K.ambar} tamano={40} />
        {f >= fMin ? (
          <div style={{ position: "absolute", left: 860, top: 640, translate: "-50% -50%", scale: String(useResorteLocal(f, fMin)), display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <svg width={130} height={130} viewBox="-60 -60 120 120">
              <circle r={52} fill="#F4F7FB" stroke={K.celeste} strokeWidth={8} />
              <path d={`M 0 0 L 0 -38 M 0 0 L ${Math.sin((f - fMin) / 6) * 26} ${-Math.cos((f - fMin) / 6) * 26}`} stroke="#0A1220" strokeWidth={7} strokeLinecap="round" />
            </svg>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 34, color: COLOR.tinta }}>minutos</div>
          </div>
        ) : null}
      </AbsoluteFill>
      <Sfx archivo="whoosh" en={0} volumen={0.2} />
      <Sfx archivo="ruido-panza" en={fContr} volumen={0.18} />
      <Sfx archivo="pop" en={fMin} volumen={0.12} />
    </AbsoluteFill>
  );
};
const useResorteLocal = (f: number, desde: number) => Math.min(1, Math.max(0, (f - desde) / 8)) ** 0.5;

// ---------- 4. Señales nerviosas y hormonales: reflejo gastrocólico ----------
const Reflejo: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fNerv = useMomento("nerviosas", 0.3);
  const fHorm = useMomento("hormonales", 0.38);
  const fRecibe = useMomento("recibe", 0.5);
  const fActivar = useMomento("activar", 0.7);
  const fRefl = useMomento("reflejo", 0.88);
  const nerv = tramo(f, fNerv - 4, fNerv + 6);
  const horm = tramo(f, fHorm - 4, fHorm + 6);
  const llena = tramo(f, fRecibe, fRecibe + 16);
  const contr = tramo(f, fActivar, fActivar + 8);
  const coord = 0.25 + 0.5 * tramo(f, 0, 20) * (1 - contr) + contr;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)" }}>
      <Torso colonDestacado={0.4 + 0.6 * contr} contraccion={coord * 0.6 + contr * 0.4} estomagoLleno={0.45 + 0.55 * llena} contenidoEstomago={llena > 0.1 ? "comida" : "cafe"} contenidoColon={1} />
      <Pulsos ruta={RUTA_NERVIOSA} color={K.ambar} cantidad={4} velocidad={2.2} opacidad={nerv} tipo="nervio" desde={fNerv} />
      <Pulsos ruta={RUTA_HORMONAL} color={K.violeta} cantidad={5} velocidad={1.3} opacidad={horm} tipo="hormona" desde={fHorm} />
      <Rotulo texto="Estómago" x={ESTOMAGO[0] + 180} y={ESTOMAGO[1] - 110} aparece={4} color="#F28C9A" tamano={40} />
      <Rotulo texto="Colon" x={250} y={940} aparece={0} color={K.lima} tamano={44} />
      <Rotulo texto="Señales nerviosas" x={300} y={640} aparece={fNerv} color={K.ambar} tamano={38} />
      <Rotulo texto="Señales hormonales" x={820} y={1000} aparece={fHorm} color={K.violeta} tamano={36} />
      {/* destello en el colon cuando llegan las señales */}
      {contr > 0 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[RUTA_NERVIOSA[RUTA_NERVIOSA.length - 1], RUTA_HORMONAL[RUTA_HORMONAL.length - 1]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={40 + 30 * ((f / 10 + i / 2) % 1)} fill="none" stroke={i ? K.violeta : K.ambar} strokeWidth={6} opacity={contr * (1 - ((f / 10 + i / 2) % 1))} />
          ))}
        </svg>
      ) : null}
      <Titulo texto="REFLEJO *GASTROCÓLICO*" desde={fRefl} acento="lima" tamano={84} />
      <Sfx archivo="flujo" en={fNerv} volumen={0.1} />
      <Sfx archivo="ruido-panza" en={fActivar} volumen={0.18} />
      <Sfx archivo="ding" en={fRefl} volumen={0.18} />
    </AbsoluteFill>
  );
};

// ---------- 5. Dentro del colon: la contracción empuja hacia el recto ----------
const Recto: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fEmp = useMomento("empujan", 0.12);
  const fRecto = useMomento("recto", 0.25);
  const fHeces = useMomento("heces", 0.35);
  const fEstira = useMomento("estira", 0.65);
  const fGanas = useMomento("ganas", 0.8);
  const entra = lerp(f, 0, 16, 1, 5, Easing.in(Easing.cubic));
  const cruce = tramo(f, 6, 16);
  const onda = tramo(f, fEmp - 6, fEstira, Easing.inOut(Easing.quad));
  const recto = tramo(f, fEstira - 6, fEstira + 20);
  const ganas = tramo(f, fGanas - 2, fGanas + 8);
  const cara = useResorte(fGanas);
  return (
    <AbsoluteFill style={{ background: "#F3DCD6" }}>
      {cruce < 1 ? (
        <Zoom origen={COLON[7]} escala={entra} opacidad={1 - cruce}>
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)" }} />
          <Torso colonDestacado={1} contraccion={1} estomagoLleno={1} contenidoColon={1} />
        </Zoom>
      ) : null}
      <AbsoluteFill style={{ opacity: cruce }}>
        <InteriorColon onda={onda} recto={recto} ganas={ganas} />
        <Rotulo texto="Contracción" x={Math.max(230, Math.min(520, 100 + onda * 480))} y={560} aparece={fEmp} color={K.lima} tamano={42} />
        <Rotulo texto="Recto" x={790} y={560} aparece={fRecto} color={K.colonOscuro} tamano={46} />
        <Rotulo texto="Heces que ya estaban" x={380} y={1120} aparece={fHeces} color={K.cafe} tamano={38} />
        <Rotulo texto="Se estira" x={790} y={1210} aparece={fEstira} color={K.ambar} tamano={40} />
      </AbsoluteFill>
      {/* las ganas: cara del protagonista */}
      {f >= fGanas ? (
        <div style={{ position: "absolute", left: 60, top: 230, width: 300, height: 300, borderRadius: "50%", overflow: "hidden", border: `8px solid ${K.ambar}`, background: "#1A2B4A", scale: String(cara), boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", left: 150, top: -170 }}>
            <Hijo ancho={900} sinPiernas ojosRojos={0} parpado={1.2} sudor={1} temblor={0.4} mirada={[-10, 0]} cejaIzq={{ y: -20, rot: 10 }} cejaDer={{ y: -20, rot: -10 }} boca={{ apertura: 0.2, curva: -12, ancho: 30 }} />
          </div>
        </div>
      ) : null}
      <Rotulo texto="Ganas de ir al baño" x={210} y={640} aparece={fGanas + 4} color={K.ambar} tamano={36} />
      <Sfx archivo="whoosh" en={0} volumen={0.18} />
      <Sfx archivo="flujo" en={fEmp} volumen={0.1} />
      <Sfx archivo="glup" en={fGanas} volumen={0.25} />
    </AbsoluteFill>
  );
};

// Ondas que representan actividad del colon.
const Actividad: React.FC<{ ancho: number; amplitud: number; color: string }> = ({ ancho, amplitud, color }) => {
  const f = useCurrentFrame();
  const pts = Array.from({ length: 50 }, (_, i) => {
    const x = (i / 49) * ancho;
    return `${x.toFixed(1)},${(50 + Math.sin(i / 3.5 - f / 4) * 36 * amplitud).toFixed(1)}`;
  });
  return (
    <svg width={ancho} height={100} style={{ display: "block" }}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

// ---------- 6. El descafeinado también ----------
const Descafeinado: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDesc = useMomento("descafeinado", 0.3);
  const fEstim = useMomento("estimular", 0.5);
  const fCafeina = useMomento("cafeina", 0.75);
  const entraA = useResorte(2);
  const entraB = useResorte(fDesc - 2);
  const act = tramo(f, fEstim, fEstim + 10);
  const parte = tramo(f, fCafeina, fCafeina + 12);
  const Columna: React.FC<{ x: number; rotulo: string; entra: number; amp: number }> = ({ x, rotulo, entra, amp }) => (
    <div style={{ position: "absolute", left: x, top: 470, width: 400, translate: "-50% 0", opacity: Math.min(1, entra * 1.5), scale: String(0.7 + 0.3 * entra), display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <svg width={300} height={300} viewBox="-150 -170 300 300" style={{ overflow: "visible" }}>
        <g transform="translate(40 30) scale(2)">
          <TazaG nivel={0.8} vapor={0.8} rotulo={rotulo === "Descafeinado" ? "DESCAF" : undefined} />
        </g>
      </svg>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 46, color: COLOR.tinta }}>{rotulo}</div>
      <div style={{ opacity: act, padding: "10px 16px", borderRadius: 20, background: "rgba(255,255,255,0.06)", border: "3px solid rgba(255,255,255,0.12)" }}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 28, color: COLOR.tintaSuave, textAlign: "center" }}>actividad del colon</div>
        <Actividad ancho={320} amplitud={amp * act} color={K.lima} />
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #12233C 0%, #0A1220 75%)" }}>
      <Columna x={290} rotulo="Café" entra={entraA} amp={1} />
      <Columna x={790} rotulo="Descafeinado" entra={entraB} amp={0.8} />
      {/* la cafeína es solo una parte del efecto */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1150, opacity: parte }}>
        <div style={{ display: "flex", height: 54, borderRadius: 27, overflow: "hidden", border: "3px solid rgba(255,255,255,0.2)" }}>
          <div style={{ flex: 77, background: K.ambar, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: "#0A1220" }}>otros componentes</div>
          <div style={{ flex: 23 * parte + 0.01, background: K.coral, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: "#0A1220", whiteSpace: "nowrap", overflow: "hidden" }}>cafeína</div>
        </div>
        <div style={{ marginTop: 12, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: COLOR.tintaSuave }}>Esquema: la respuesta varía entre personas</div>
      </div>
      <Titulo texto="¿Y EL *DESCAFEINADO*?" desde={0} acento="ambar" />
      <Sfx archivo="pop" en={2} volumen={0.14} />
      <Sfx archivo="pop" en={fDesc - 2} volumen={0.14} />
      <Sfx archivo="pop" en={fCafeina} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 7. Comidas anteriores vs el café recién tomado ----------
const RUTA_CAFE: P2[] = [
  [600, 830],
  [470, 900],
  [640, 940],
  [520, 980],
  [420, 1010],
  [640, 1060],
  [520, 1100],
  [430, 1130],
  [600, 1170],
  [400, 1190],
];
const Anteriores: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRapido = useMomento("rapido", 0.2);
  const fMueve = useMomento("mueve", 0.32);
  const fAnt = useMomento("anteriores", 0.5);
  const fEsperar = useMomento("esperar", 0.62);
  const fRecorra = useMomento("recorra", 0.8);
  const avance = tramo(f, fMueve, fRecorra + 20, Easing.inOut(Easing.quad));
  const ruta = tramo(f, fEsperar - 4, fEsperar + 8);
  const gota = puntoEn(RUTA_CAFE, 0.08 * tramo(f, fEsperar, fRecorra + 20));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)" }}>
      <Torso colonDestacado={0.5} contraccion={tramo(f, fMueve - 6, fMueve + 6)} estomagoLleno={0.8} contenidoEstomago="cafe" contenidoColon={1} avanceContenido={avance} recto={0.3 + 0.5 * avance} />
      <Pulsos ruta={RUTA_NERVIOSA} color={K.ambar} cantidad={4} velocidad={2.4} opacidad={tramo(f, fRapido - 4, fRapido + 6)} tipo="nervio" />
      {/* recorrido largo del café: apenas empieza */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: ruta }}>
        <path d={`M ${RUTA_CAFE.map((p) => p.join(" ")).join(" L ")}`} stroke={K.cafeClaro} strokeWidth={6} strokeDasharray="10 12" fill="none" />
        <circle cx={gota[0]} cy={gota[1]} r={16} fill={K.cafeClaro} stroke="#F4F7FB" strokeWidth={4} />
      </svg>
      <Rotulo texto="Café recién tomado" x={ESTOMAGO[0] + 150} y={ESTOMAGO[1] - 130} aparece={2} color={K.cafeClaro} tamano={38} />
      <Rotulo texto="Comidas anteriores" x={850} y={1180} aparece={fAnt} color={K.ambar} tamano={40} />
      <Rotulo texto="El café recién empieza su recorrido" x={540} y={1330} aparece={fEsperar} color={K.cafeClaro} tamano={34} />
      <Rotulo texto="Las señales llegan antes" x={300} y={600} aparece={fRapido} color={K.ambar} tamano={36} />
      {/* recto */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={RECTO[0]} cy={RECTO[1]} r={70 + 10 * Math.sin(f / 6)} fill="none" stroke={K.ambar} strokeWidth={5} opacity={avance * 0.6} />
      </svg>
      <Sfx archivo="ruido-panza" en={fMueve} volumen={0.15} />
      <Sfx archivo="pop" en={fAnt} volumen={0.14} />
    </AbsoluteFill>
  );
};

// ---------- 8. Cierre de Plato Lógico: redes ----------
export const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="SEGUINOS PARA DESCUBRIR LA CIENCIA DETRÁS DE LO *COTIDIANO*" />;

export const RedesBase: React.FC<{ titulo: string }> = ({ titulo }) => {
  const f = useCurrentFrame();
  const redes: { red: "facebook" | "instagram" | "youtube"; nombre: string; usuario: string }[] = [
    { red: "facebook", nombre: "Facebook", usuario: "plato logico" },
    { red: "instagram", nombre: "Instagram", usuario: "plato.logico" },
    { red: "youtube", nombre: "YouTube", usuario: "@platologico" },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #1A2E4E 0%, #0A1220 75%)", opacity: tramo(f, 0, 8) }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <Insignia tamano={40} />
        <TextoDestacado texto={titulo} tamano={64} acento="lima" anchoMax={900} />
      </div>
      <div style={{ position: "absolute", left: 110, width: 760, top: 610, display: "flex", flexDirection: "column", gap: 26 }}>
        {redes.map((r, i) => {
          const e = Math.min(1, Math.max(0, (f - 6 - i * 5) / 10));
          return (
            <div key={r.red} style={{ display: "flex", alignItems: "center", gap: 28, padding: "18px 28px", borderRadius: 30, background: "rgba(10,18,32,0.92)", border: "3px solid rgba(255,255,255,0.16)", opacity: e, translate: `${(1 - e) * -60}px 0px` }}>
              <IconoRed red={r.red} tam={92} />
              <div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave }}>{r.nombre}</div>
                <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 54, color: COLOR.tinta }}>{r.usuario}</div>
              </div>
            </div>
          );
        })}
      </div>
      <PersonajeColocado conf={{ pose: "saluda", expresion: "feliz", lado: "derecha" }} defecto={{}} escala={0.62} base={1560} hablando />
      <Sfx archivo="ding" en={4} volumen={0.15} />
    </AbsoluteFill>
  );
};

export const ESCENAS_CAFE: Record<string, React.FC<PropsEscena>> = {
  "cafe/apertura": Apertura,
  "cafe/grito": Grito,
  "cafe/colon": Colon,
  "cafe/reflejo": Reflejo,
  "cafe/recto": Recto,
  "cafe/descafeinado": Descafeinado,
  "cafe/anteriores": Anteriores,
  "cafe/redes": Redes,
};
