// «Tu cerebro con índica vs. sativa: ¿qué cambia adentro?» (Plato Lógico).
// Estructura: acción cotidiana de Matute (living partido en dos) → pausa con el mecanismo (fondo azul) → regreso con la consecuencia.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Mano, brazoNatural, mezclar, mezclarBrazo } from "../ojos-rojos/personajes";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { Alfombra, Aparecer, CerebroDetallado, CuadroPared, CURVA, Dato, Estallido, Estela, Llamada, Ondas, Pared, Piso, Sacudida, SombraPiso, TextoPorPalabras, Trazo, arco, luzDelDia, tramoK } from "../kit";
import { M, MarcoPausa } from "../matute/arte";
import { LivingFondo, SillonAtras, SillonFrente } from "../matute/arte2";
import { Chip, Kp, MatuteDePie, MatuteSillon, Panel } from "../matute/ep2";
import { BarraAnimo, Biblioteca, CAJA, CajaLibros, Escoba, EtiquetaCarton, FichaMolecula, Limon, MembranaCB1, MemoriaTrabajo, Molecula, Pedal, PolvoEscoba, Rayo, SinapsisGaba, TONO, TrenDisparos, Velocimetro, Volante, casillero } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// =====================================================================================
// El living partido en dos: «modo sillón» (izquierda) y «modo activo» (derecha)
// =====================================================================================
const ESC = 0.72; // cada mitad muestra el living a esta escala (el piso queda en y = 1380)
const TECHO = 386; // por encima va la franja del título
const Mitad: React.FC<{ lado: 0 | 1; ox: number; children: React.ReactNode }> = ({ lado, ox, children }) => (
  <div style={{ position: "absolute", left: lado * 540, top: TECHO, width: 540, height: 1920 - TECHO, overflow: "hidden", background: "#3A2A36" }}>
    <div style={{ position: "absolute", left: ox, top: -TECHO, width: 1080, height: 1920, transformOrigin: "0px 1380px", scale: String(ESC) }}>{children}</div>
  </div>
);

// --- izquierda: hundido en el sillón, mirando el techo ---
const MundoSillon: React.FC<{ f: number }> = ({ f }) => {
  const hunde = 22 + 10 * tramo(f, 0, 120) + Math.sin(f / 26) * 3;
  return (
    <>
      <LivingFondo dia={1} perchero={false} />
      <MatuteSillon
        tablet={false}
        dy={hunde}
        ojosRojos={0.55}
        g={{ parpado: 0.5 + 0.06 * Math.sin(f / 30), mira: [Math.sin(f / 50) * 3, -13], boca: { apertura: 0.1, curva: 5, ancho: 30 } }}
        brazoD={brazoNatural(1, [262, 520])}
        brazoI={brazoNatural(-1, [-262, 520])}
        extra={{ cabeza: Math.sin(f / 40) * 1.5 }}
      />
    </>
  );
};

// --- derecha: ordenando libros a toda velocidad ---
const AX = 300;
const ATOP = 375;
const CICLO = 14;
const aPersonaje = (p: P2, x: number, top: number): P2 => [(p[0] - x) / Kp, (p[1] - top) / Kp - 40];
const COLORES_LIBRO = ["#4DD4EC", "#FFC53D", "#FF7A66", "#9B8AFB", "#2FBF9B", "#F4F7FB", "#FF5E5B", "#B6F23E"];
const MundoActivo: React.FC<{ f: number }> = ({ f }) => {
  const luz = luzDelDia(1);
  const n = Math.floor(f / CICLO);
  const u = (f % CICLO) / CICLO;
  const ida = u < 0.5 ? ease(u / 0.5) : 1 - ease((u - 0.5) / 0.5);
  const mano = arco(CAJA, casillero(n % 16), ida, 46);
  const colocados = Math.min(16, n + (u >= 0.5 ? 1 : 0));
  const top = ATOP - Math.abs(Math.sin((f * Math.PI) / CICLO)) * 8;
  return (
    <>
      <Pared y={1380} colores={luz.pared} zocalo="#566C92" />
      <Piso y={1380} tipo="madera" colores={["#6A4A52", "#3A2A36"]} />
      <CuadroPared x={22} y={300} ancho={170} alto={130} />
      <Alfombra x={330} y={1456} ancho={700} alto={150} color="#3E6C7A" borde="#6FA6B5" />
      <Biblioteca libros={colocados} />
      <SombraPiso x={AX} y={1394} ancho={300} />
      <MatuteDePie
        x={AX}
        top={top}
        t={f}
        giro={0.32}
        g={{ parpado: 1.15, sorpresa: 0.45, mira: [12, -6 + 12 * (1 - ida)], boca: { apertura: 0.22, curva: 15, ancho: 44 } }}
        brazoD={brazoNatural(1, aPersonaje(mano, AX, top))}
        brazoI={brazoNatural(-1, [-178, 640 + 26 * Math.sin((f * 2 * Math.PI) / CICLO)])}
        extra={{
          ojosRojos: 0.4,
          objetoDer:
            u < 0.5 ? (
              <g>
                <rect x={-13} y={-74} width={26} height={104} rx={4} fill={COLORES_LIBRO[(n * 3) % 8]} />
                <rect x={-13} y={-58} width={26} height={8} fill="rgba(0,0,0,0.25)" />
              </g>
            ) : undefined,
        }}
      />
      <CajaLibros quedan={5 - (n % 5)} />
      <AbsoluteFill style={{ background: luz.velo, pointerEvents: "none" }} />
    </>
  );
};

const TituloDoble: React.FC<{ desde: number }> = ({ desde }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 176, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
    <TextoPorPalabras texto="MISMA PLANTA" desde={desde} tamano={70} fuente={FUENTE_TEXTO} />
    <TextoPorPalabras texto="*CEREBRO* *DISTINTO*" desde={desde + 8} tamano={84} fuente={FUENTE_TEXTO} />
  </div>
);

const MundoDoble: React.FC<{ f: number; titulo?: number }> = ({ f, titulo = -100 }) => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 12%, #1E3458 0%, #0A1220 62%)" }} />
    <Mitad lado={0} ox={-30}>
      <MundoSillon f={f} />
    </Mitad>
    <Mitad lado={1} ox={-10}>
      <MundoActivo f={f} />
    </Mitad>
    {/* divisor */}
    <div style={{ position: "absolute", left: 534, top: TECHO, width: 12, height: 1920 - TECHO, background: "#0A1220" }} />
    <div style={{ position: "absolute", left: 538, top: TECHO, width: 4, height: 1920 - TECHO, background: M.lima, boxShadow: `0 0 18px ${M.lima}` }} />
    <div style={{ position: "absolute", left: 0, top: TECHO - 6, width: 1080, height: 12, background: "#0A1220" }} />
    <TituloDoble desde={titulo} />
  </>
);
const F_CONGELADO = 187; // cuadro de la acción que queda «en pausa» detrás del panel

// Globo con el cerebro de cada mitad (calmo vs. chispeante).
const GloboCerebro: React.FC<{ x: number; y: number; desde: number; color: string; actividad: number; id: string; cola: P2 }> = ({ x, y, desde, color, actividad, id, cola }) => (
  <>
    <Aparecer desde={desde} x={lerp(x, cola[0], 0.72)} y={lerp(y, cola[1], 0.72)} tipo="pop" duracion={8}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: "rgba(10,18,32,0.92)", border: `4px solid ${color}` }} />
    </Aparecer>
    <Aparecer desde={desde + 3} x={x} y={y} tipo="pop" estallido={color}>
      <div style={{ width: 184, height: 184, borderRadius: 92, background: "rgba(10,18,32,0.92)", border: `6px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 30px ${color}66` }}>
        <div style={{ filter: actividad < 0.3 ? "saturate(0.6) brightness(0.85)" : undefined }}>
          <CerebroDetallado ancho={150} actividad={actividad} id={id} />
        </div>
      </div>
    </Aparecer>
  </>
);

// ---------- 1. Gancho: dos versiones de Matute ----------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCerebro = useMomento("cerebro", 0.22);
  const fPegado = useMomento("pegado", 0.52);
  const fActiva = useMomento("activa", 0.84);
  const zoom = lerp(1.08, 1, tramoK(f, 0, 30, CURVA.entra));
  const n = Math.floor(f / CICLO);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={[540, 960]} escala={zoom}>
        <MundoDoble f={f} titulo={6} />
      </Zoom>
      {/* energía del lado activo */}
      {[0, 1, 2].map((i) => (
        <Rayo key={i} x={[610, 735, 1010][i]} y={[880, 690, 860][i]} tam={[46, 40, 52][i]} rot={[-14, 10, 16][i]} o={tramo(f, 20, 28) * (Math.sin(f / 2.4 + i * 2.1) > 0.1 ? 1 : 0.15)} />
      ))}
      {/* «peso» del lado sillón */}
      {[0, 1, 2].map((i) => {
        const u = (((f + i * 22) % 66) + 66) % 66 / 66;
        return (
          <svg key={i} width={70} height={50} viewBox="-35 -25 70 50" style={{ position: "absolute", left: [28, 452, 240][i], top: 1010 + u * 110 - (i === 2 ? 330 : 0), opacity: Math.sin(u * Math.PI) * 0.75 * tramo(f, 20, 28) * (i === 2 ? 0 : 1) }}>
            <path d="M -24 -10 L 0 12 L 24 -10" stroke={M.violeta} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      })}
      <GloboCerebro x={428} y={770} desde={fCerebro} color={M.violeta} actividad={0.12} id="gl-i" cola={[300, 900]} />
      <GloboCerebro x={900} y={610} desde={fCerebro + 5} color={M.ambar} actividad={1} id="gl-s" cola={[790, 760]} />
      <Dato texto="Modo sillón 🛋️" x={270} y={452} desde={fPegado - 2} color={M.violeta} tamano={38} />
      <Dato texto="Modo activo ⚡" x={810} y={452} desde={fActiva - 2} color={M.ambar} tamano={38} />
      <Estallido x={270} y={452} desde={fPegado + 3} color={M.violeta} radio={150} />
      <Estallido x={810} y={452} desde={fActiva + 3} color={M.ambar} radio={150} />
      <Sfx archivo="whoosh" en={2} volumen={0.14} />
      {Array.from({ length: 16 }, (_, i) => (i <= n + 1 ? <Sfx key={i} archivo="golpeblando" en={i * CICLO + 7} volumen={0.07} duracion={8} /> : null))}
      <Sfx archivo="pulso" en={fCerebro} volumen={0.18} />
      <Sfx archivo="pop" en={fPegado} volumen={0.25} />
      <Sfx archivo="pop" en={fActiva} volumen={0.25} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1: el motor común (THC → CB1 + dopamina) y el volante (terpenos)
// =====================================================================================
const cerebroEn = (b: { x: number; y: number; k: number }) => (u: number, v: number): P2 => [b.x + u * b.k, b.y + v * b.k];
const B1 = { x: 220, y: 400, k: 0.64 };
const en1 = cerebroEn(B1);
const PUNTOS_CB1: P2[] = [en1(250, 350), en1(600, 230), en1(520, 470), en1(760, 580), en1(400, 270)];
const ORIGEN_THC: P2[] = [[-90, 520], [1170, 380], [-90, 980], [1170, 900], [540, 150]];
const NUCLEO = en1(430, 440);

const PuntoCB1: React.FC<{ p: P2; desde: number }> = ({ p, desde }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const late = 0.5 + 0.5 * Math.sin((f - desde) / 4);
  return (
    <svg width={90} height={90} viewBox="-45 -45 90 90" style={{ position: "absolute", left: p[0] - 45, top: p[1] - 45, overflow: "visible", scale: String(tramoK(f, desde, desde + 8, CURVA.rebote)) }}>
      <circle r={26 + 8 * late} fill="none" stroke={M.lima} strokeWidth={4} opacity={0.7 - 0.4 * late} />
      <circle r={17} fill="rgba(10,18,32,0.9)" stroke={M.lima} strokeWidth={5} />
      <circle r={7} fill={M.lima} />
    </svg>
  );
};

const Motor: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDos = useMomento("dos", 0.2);
  const fThc = useMomento("hache", 0.36);
  const fCb1 = useMomento("receptores", 0.55);
  const fDopa = useMomento("dopamina", 0.78);
  const fMotor = useMomento("motor", 0.92);
  const panel = tramo(f, 2, 14, ease);
  const oDos = tramo(f, fDos - 8, fDos + 2);
  return (
    <AbsoluteFill>
      <Zoom origen={[540, 900]} escala={1 + 0.9 * panel}>
        <MundoDoble f={F_CONGELADO} />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Sacudida golpes={[fCb1 + 6, fMotor]} fuerza={10}>
          <Rotulo texto="LA BASE ES LA MISMA" x={540} y={250} aparece={5} color={M.lima} tamano={46} />
          <div style={{ position: "absolute", left: B1.x, top: B1.y, opacity: tramo(f, 6, 16) }}>
            <CerebroDetallado ancho={640} actividad={0.25 + 0.6 * tramo(f, fDopa, fDopa + 10)} id="cm" />
          </div>
          {/* las dos etiquetas comerciales llegan al mismo cerebro */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <Trazo d={`M 200 382 Q 250 440 ${en1(330, 200)[0]} ${en1(330, 200)[1]}`} desde={fDos - 2} duracion={12} color={M.violeta} grosor={6} punteado />
            <Trazo d={`M 880 382 Q 830 440 ${en1(680, 190)[0]} ${en1(680, 190)[1]}`} desde={fDos + 2} duracion={12} color={M.ambar} grosor={6} punteado />
            <Trazo d={`M ${PUNTOS_CB1[2][0]} ${PUNTOS_CB1[2][1] + 30} L 540 990`} desde={fCb1 - 6} duracion={10} color={M.lima} grosor={5} punteado />
          </svg>
          <Chip texto="«Índica»" x={200} y={345} o={oDos} borde={M.violeta} tam={36} />
          <Chip texto="«Sativa»" x={880} y={345} o={tramo(f, fDos - 4, fDos + 6)} borde={M.ambar} tam={36} />
          {/* THC que llega y se engancha a los receptores */}
          {PUNTOS_CB1.map((p, i) => (
            <React.Fragment key={i}>
              <PuntoCB1 p={p} desde={fThc + 14 + i * 5} />
              {f < fThc + 30 + i * 5 ? (
                <Estela desde={ORIGEN_THC[i]} hasta={p} inicio={fThc + i * 5} duracion={15} color={M.lima} tam={12} altura={70}>
                  <Molecula tipo="thc" tam={96} />
                </Estela>
              ) : null}
              <Estallido x={p[0]} y={p[1]} desde={fThc + 14 + i * 5} color={M.lima} radio={70} cantidad={8} semilla={`cb${i}`} />
            </React.Fragment>
          ))}
          {/* membrana con receptores CB1 */}
          <Aparecer desde={fCb1 - 6} x={540} y={1130} tipo="sube" duracion={12}>
            <MembranaCB1
              ancho={860}
              f={f}
              llegada={[0, 1, 2].map((i) => tramoK(f, fCb1 + i * 7, fCb1 + 10 + i * 7, CURVA.entra))}
              activo={[0, 1, 2].map((i) => tramo(f, fCb1 + 9 + i * 7, fCb1 + 16 + i * 7))}
              dopamina={tramo(f, fDopa, fDopa + 8)}
            />
          </Aparecer>
          {/* dopamina: el circuito de recompensa se enciende */}
          <Ondas x={NUCLEO[0]} y={NUCLEO[1]} desde={fDopa} color="255,159,67" radio={170} periodo={26} />
          <Estallido x={NUCLEO[0]} y={NUCLEO[1]} desde={fDopa} color={TONO.dopamina} radio={190} cantidad={16} />
          <Dato texto="Dopamina ↑" x={830} y={950} desde={fDopa + 2} color={TONO.dopamina} tamano={38} />
          <Dato texto="Motor común: THC → CB1 + Dopamina" x={540} y={1330} desde={fMotor - 2} color={M.lima} tamano={36} />
          <Estallido x={540} y={1330} desde={fMotor + 3} color={M.lima} radio={260} cantidad={18} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="pop" en={fThc + 14} volumen={0.2} />
      <Sfx archivo="motor" en={fCb1 + 6} volumen={0.3} />
      <Sfx archivo="chispa" en={fDopa} volumen={0.25} />
      <Sfx archivo="ding" en={fMotor} volumen={0.14} />
    </AbsoluteFill>
  );
};

const VolanteEscena: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fVolante = useMomento("volante", 0.22);
  const fMol = useMomento("moleculas", 0.42);
  const fNeuro = useMomento("neurotransmisores", 0.8);
  const giro = 34 * Math.sin((f - fMol) / 9) * tramo(f, fMol, fMol + 10);
  const haciaIzq = giro < -8 ? 1 : 0;
  const haciaDer = giro > 8 ? 1 : 0;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <MarcoPausa opacidad={1} />
        <Rotulo texto="LO QUE CAMBIA: EL VOLANTE" x={540} y={250} aparece={3} color={M.ambar} tamano={46} />
        <div style={{ position: "absolute", left: B1.x, top: B1.y }}>
          <CerebroDetallado
            ancho={640}
            actividad={0.5}
            id="cv"
            resaltar={[
              { zona: "temporal", color: TONO.gaba, fuerza: tramo(f, fNeuro - 4, fNeuro + 8) },
              { zona: "frontal", color: TONO.serotonina, fuerza: tramo(f, fNeuro + 2, fNeuro + 14) },
              { zona: "parietal", color: TONO.dopamina, fuerza: tramo(f, fNeuro + 8, fNeuro + 20) },
            ]}
          />
        </div>
        {PUNTOS_CB1.map((p, i) => (
          <PuntoCB1 key={i} p={p} desde={-20} />
        ))}
        <Aparecer desde={fVolante - 6} x={540} y={1110} tipo="gira" duracion={14} estallido={M.ambar}>
          <Volante tam={280} giro={giro} />
        </Aparecer>
        <Aparecer desde={fMol - 2} x={170} y={1010} tipo="desliza">
          <div style={{ scale: String(1 + 0.06 * haciaIzq) }}>
            <FichaMolecula tipo="mirceno" nombre="Mirceno" ancho={220} />
          </div>
        </Aparecer>
        <Aparecer desde={fMol + 4} x={170} y={1210} tipo="desliza">
          <div style={{ scale: String(1 + 0.06 * haciaIzq) }}>
            <FichaMolecula tipo="linalol" nombre="Linalol" ancho={220} />
          </div>
        </Aparecer>
        <Aparecer desde={fMol + 10} x={910} y={1110} tipo="pop">
          <div style={{ scale: String(1 + 0.06 * haciaDer) }}>
            <FichaMolecula tipo="limoneno" nombre="Limoneno" ancho={220} />
          </div>
        </Aparecer>
        <Dato texto="Terpenos → modulan los neurotransmisores" x={540} y={1345} desde={fNeuro - 2} color={M.ambar} tamano={32} />
      </Panel>
      <Sfx archivo="pop" en={fVolante - 2} volumen={0.22} />
      <Sfx archivo="clic" en={fMol} volumen={0.2} />
      <Sfx archivo="ding" en={fNeuro} volumen={0.12} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// «Modo índica»: mirceno + linalol → canales GABA-A → disparo lento
// =====================================================================================
const Freno: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMirc = useMomento("mirceno", 0.2);
  const fLina = useMomento("linalol", 0.26);
  const fGaba = useMomento("gaba", 0.38);
  const fFreno = useMomento("freno", 0.46);
  const fVel = useMomento("velocidad", 0.6);
  const fMusc = useMomento("musculos", 0.76);
  const fPes = useMomento("pesadez", 0.9);
  const apertura = 0.12 + 0.88 * tramoK(f, fGaba - 2, fGaba + 14, CURVA.rebote);
  const baja = tramoK(f, fVel, fVel + 44, CURVA.pesada);
  const ritmo = lerp(0.92, 0.14, baja);
  const lento = ritmo < 0.5;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <MarcoPausa opacidad={1} />
        <Sacudida golpes={[fFreno]} fuerza={12}>
          <Rotulo texto="«MODO ÍNDICA»: EL FRENO" x={540} y={250} aparece={3} color={M.violeta} tamano={46} />
          {/* de qué parte del cerebro es el zoom */}
          <div style={{ position: "absolute", left: 50, top: 330, opacity: tramo(f, 4, 12) }}>
            <CerebroDetallado ancho={230} id="cf" />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={128} cy={420} r={26} fill="none" stroke={M.lima} strokeWidth={5} opacity={tramo(f, 8, 14)} />
            <Trazo d="M 148 438 L 300 560" desde={10} duracion={10} color={M.lima} grosor={5} punteado />
            <Trazo d="M 110 444 L 190 760" desde={12} duracion={10} color={M.lima} grosor={5} punteado />
          </svg>
          <div style={{ position: "absolute", left: 60, top: 522, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color: COLOR.tintaSuave, opacity: tramo(f, 12, 20) }}>zoom: una sinapsis</div>
          {/* la sinapsis */}
          <div style={{ position: "absolute", left: 190, top: 530, opacity: tramo(f, 8, 18) }}>
            <SinapsisGaba ancho={700} f={f} gaba={0.45 + 0.55 * tramo(f, fGaba - 6, fGaba + 6)} terpeno={tramo(f, fLina + 8, fLina + 34, Easing.linear)} apertura={apertura} />
          </div>
          <Aparecer desde={fMirc - 3} x={600} y={410} tipo="baja" hasta={fGaba + 30}>
            <FichaMolecula tipo="mirceno" nombre="Mirceno" ancho={200} />
          </Aparecer>
          <Aparecer desde={fLina - 3} x={850} y={410} tipo="baja" hasta={fGaba + 30}>
            <FichaMolecula tipo="linalol" nombre="Linalol" ancho={200} />
          </Aparecer>
          <Ondas x={540} y={890} desde={fFreno} hasta={fFreno + 50} color="63,224,143" radio={330} periodo={24} />
          <Dato texto="GABA (Freno neuronal)" x={540} y={1010} desde={fGaba + 2} color={TONO.gaba} tamano={36} />
          <Estallido x={540} y={1010} desde={fGaba + 7} color={TONO.gaba} radio={230} cantidad={16} />
          <Llamada punto={[696, 880]} etiqueta={[790, 770]} texto="Canal abierto" desde={fFreno + 6} color={TONO.gaba} tamano={28} />
          {/* velocidad de disparo */}
          <Aparecer desde={fVel - 10} x={250} y={1170} tipo="sube">
            <Velocimetro ancho={330} valor={ritmo} f={f} />
          </Aparecer>
          <Aparecer desde={fVel - 6} x={730} y={1150} tipo="sube">
            <TrenDisparos ancho={500} alto={130} ritmo={ritmo} f={f} color={lento ? TONO.gaba : M.coral} />
          </Aparecer>
          <div style={{ position: "absolute", left: 480, width: 500, top: 1226, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 34, color: lento ? TONO.gaba : M.coral, opacity: tramo(f, fVel - 2, fVel + 6) }}>{lento ? "Disparo lento ↓" : "Alerta alta"}</div>
          <Dato texto="Disparo lento ↓ → Relajación física 🛋️" x={540} y={1338} desde={fMusc} color={M.violeta} tamano={33} />
          <Estallido x={540} y={1338} desde={fMusc + 5} color={M.violeta} radio={260} cantidad={16} />
        </Sacudida>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(40,20,90,0) 30%, rgba(30,14,70,0.55) 100%)", opacity: tramo(f, fPes - 6, fPes + 14), pointerEvents: "none" }} />
      </Panel>
      <Sfx archivo="pop" en={fMirc - 2} volumen={0.2} />
      <Sfx archivo="pop" en={fLina - 2} volumen={0.2} />
      <Sfx archivo="clic" en={fLina + 34} volumen={0.22} />
      <Sfx archivo="freno" en={fFreno} volumen={0.4} />
      <Sfx archivo="zumbido" en={fVel} volumen={0.1} duracion={44} />
      <Sfx archivo="ding" en={fMusc} volumen={0.12} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// «Modo sativa»: limoneno → serotonina + dopamina; la memoria sigue afectada
// =====================================================================================
const B2 = { x: 190, y: 360, k: 0.7 };
const en2 = cerebroEn(B2);
type Curva = [P2, P2, P2];
const RUTA_SERO_1: Curva = [en2(640, 640), en2(520, 380), en2(330, 260)];
const RUTA_SERO_2: Curva = [en2(640, 640), en2(720, 400), en2(620, 210)];
const RUTA_DOPA: Curva = [en2(590, 575), en2(440, 570), en2(260, 380)];
const enCurva = ([a, b, c]: Curva, t: number): P2 => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
const Ruta: React.FC<{ c: Curva; desde: number; color: string; pulsos?: boolean; fuerza?: number }> = ({ c, desde, color, pulsos = true, fuerza = 1 }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  return (
    <g opacity={fuerza}>
      <Trazo d={`M ${c[0][0]} ${c[0][1]} Q ${c[1][0]} ${c[1][1]} ${c[2][0]} ${c[2][1]}`} desde={desde} duracion={18} color={color} grosor={10} />
      {pulsos && f > desde + 14
        ? [0, 1, 2].map((i) => {
            const t = ((((f - desde) / 30 + i / 3) % 1) + 1) % 1;
            const [x, y] = enCurva(c, t);
            return (
              <g key={i} opacity={Math.sin(t * Math.PI)}>
                <circle cx={x} cy={y} r={15} fill={color} opacity={0.35} />
                <circle cx={x} cy={y} r={8} fill="#FFFFFF" />
              </g>
            );
          })
        : null}
      <circle cx={c[2][0]} cy={c[2][1]} r={13} fill={color} opacity={tramoK(f, desde + 14, desde + 20)} />
    </g>
  );
};

const FichaLimoneno: React.FC<{ desde: number }> = ({ desde }) => (
  <>
    <Aparecer desde={desde} x={185} y={425} tipo="pop" estallido={TONO.limoneno}>
      <FichaMolecula tipo="limoneno" nombre="Limoneno" ancho={200} />
    </Aparecer>
    <Aparecer desde={desde + 4} x={92} y={338} tipo="gira">
      <Limon tam={96} rot={-12} />
    </Aparecer>
  </>
);

const Animo: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCit = useMomento("citricos", 0.12);
  const fLim = useMomento("limoneno", 0.22);
  const fSero = useMomento("serotonina", 0.4);
  const fDopa = useMomento("dopamina", 0.47);
  const fFreno = useMomento("freno", 0.6);
  const fAten = useMomento("atencion", 0.78);
  const fAnimo = useMomento("animo", 0.9);
  const destinos: P2[] = [RUTA_SERO_1[0], RUTA_DOPA[0], en2(330, 300)];
  const suelta = tramoK(f, fFreno - 4, fFreno + 12, CURVA.rebote);
  const atento = tramo(f, fAten - 6, fAten + 8);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <MarcoPausa opacidad={1} />
        <Rotulo texto="«MODO SATIVA»: EL ÁNIMO" x={540} y={250} aparece={3} color={M.ambar} tamano={46} />
        <div style={{ position: "absolute", left: B2.x, top: B2.y, opacity: tramo(f, 2, 10) }}>
          <CerebroDetallado
            ancho={700}
            actividad={0.3 + 0.7 * tramo(f, fSero, fAnimo)}
            id="ca"
            resaltar={[
              { zona: "prefrontal", color: M.lima, fuerza: atento },
              { zona: "parietal", color: M.lima, fuerza: atento },
            ]}
          />
        </div>
        <FichaLimoneno desde={fCit - 2} />
        {destinos.map((d, i) =>
          f < fLim + 34 + i * 5 ? (
            <Estela key={i} desde={[230, 400]} hasta={d} inicio={fLim + i * 5} duracion={18} color={TONO.limoneno} tam={10} altura={90}>
              <Molecula tipo="limoneno" tam={46} />
            </Estela>
          ) : null,
        )}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <Ruta c={RUTA_SERO_1} desde={fSero - 4} color={TONO.serotonina} />
          <Ruta c={RUTA_SERO_2} desde={fSero + 2} color={TONO.serotonina} />
          <Ruta c={RUTA_DOPA} desde={fDopa - 2} color={TONO.dopamina} />
        </svg>
        <Llamada punto={RUTA_SERO_2[2]} etiqueta={[690, 410]} texto="Serotonina ↑" desde={fSero + 6} color={TONO.serotonina} tamano={34} />
        <Llamada punto={RUTA_DOPA[2]} etiqueta={[330, 612]} texto="Dopamina ↑" desde={fDopa + 4} color={TONO.dopamina} tamano={34} />
        {/* el freno GABA queda sin apretar */}
        <Aparecer desde={fFreno - 12} x={230} y={1105} tipo="sube">
          <Pedal tam={240} apretado={0.85 * (1 - suelta)} />
        </Aparecer>
        <Dato texto="Freno GABA: menos apretado" x={270} y={1262} desde={fFreno + 4} color={TONO.gaba} tamano={26} />
        <Dato texto="Zonas de atención activas" x={600} y={1010} desde={fAten} color={M.lima} tamano={28} />
        <Aparecer desde={fAnimo - 12} x={870} y={1120} tipo="sube">
          <BarraAnimo alto={250} valor={0.3 + 0.7 * tramoK(f, fAnimo - 4, fAnimo + 20, CURVA.rebote)} f={f} />
        </Aparecer>
        <div style={{ position: "absolute", left: 770, width: 200, top: 1250, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 28, color: TONO.serotonina, opacity: tramo(f, fAnimo - 8, fAnimo) }}>ÁNIMO ↑</div>
        <Dato texto="Más alerta y ánimo ⚡" x={540} y={1340} desde={fAnimo + 4} color={M.ambar} tamano={38} />
        <Estallido x={540} y={1340} desde={fAnimo + 9} color={M.ambar} radio={240} cantidad={16} />
      </Panel>
      <Sfx archivo="pop" en={fCit - 2} volumen={0.22} />
      <Sfx archivo="chispa" en={fSero - 2} volumen={0.22} />
      <Sfx archivo="chispa" en={fDopa} volumen={0.22} />
      <Sfx archivo="clic" en={fFreno} volumen={0.2} />
      <Sfx archivo="ding" en={fAnimo + 4} volumen={0.14} />
    </AbsoluteFill>
  );
};

const HIPOCAMPO = en2(535, 500);
const Memoria: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fEns = useMomento("ensayos", 0.1);
  const fNing = useMomento("ningun", 0.36);
  const fMem = useMomento("memoria", 0.7);
  const barrido = tramo(f, fNing - 2, fNing + 40, Easing.linear);
  const k = B2.k;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <MarcoPausa opacidad={1} />
        <Rotulo texto="ESO SÍ: LA MEMORIA" x={540} y={250} aparece={2} color={M.coral} tamano={46} />
        <div style={{ position: "absolute", left: B2.x, top: B2.y }}>
          <CerebroDetallado ancho={700} actividad={0.6} id="cmm" />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <Ruta c={RUTA_SERO_1} desde={-40} color={TONO.serotonina} fuerza={0.45} />
          <Ruta c={RUTA_SERO_2} desde={-40} color={TONO.serotonina} fuerza={0.45} />
          <Ruta c={RUTA_DOPA} desde={-40} color={TONO.dopamina} fuerza={0.45} />
          {/* hipocampo (forma de caballito de mar, dentro del lóbulo temporal) */}
          <g transform={`translate(${B2.x} ${B2.y}) scale(${k})`} opacity={tramo(f, 4, 12)}>
            <path d="M 468 512 C 486 462 566 452 596 492 C 616 522 588 552 556 540 C 536 532 536 508 554 506" stroke="#0A1220" strokeWidth={34} fill="none" strokeLinecap="round" />
            <path d="M 468 512 C 486 462 566 452 596 492 C 616 522 588 552 556 540 C 536 532 536 508 554 506" stroke={M.coral} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.75 + 0.25 * Math.sin(f / 4)} />
          </g>
        </svg>
        <Ondas x={HIPOCAMPO[0]} y={HIPOCAMPO[1]} desde={6} color="255,94,91" radio={150} periodo={28} />
        <Llamada punto={[HIPOCAMPO[0] + 30, HIPOCAMPO[1] + 26]} etiqueta={[650, 950]} texto="Hipocampo" desde={8} color={M.coral} tamano={34} />
        <FichaLimoneno desde={-30} />
        <Dato texto="Ensayo controlado en humanos" x={370} y={1030} desde={fEns} color={M.celeste} tamano={30} />
        {/* memoria de trabajo con THC: se pierden datos, y el terpeno no los devuelve */}
        <Aparecer desde={8} x={115} y={1165} tipo="pop">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <Molecula tipo="thc" tam={130} />
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 30, color: TONO.thc }}>THC</div>
          </div>
        </Aparecer>
        <Aparecer desde={10} x={620} y={1170} tipo="sube">
          <MemoriaTrabajo ancho={720} perdida={tramo(f, 20, 52)} f={f} barrido={f >= fNing - 2 && f <= fNing + 40 ? barrido : -1} />
        </Aparecer>
        {f >= fNing - 2 && f <= fNing + 46 ? (
          <div style={{ position: "absolute", left: lerp(240, 1000, barrido), top: 1075, translate: "-50% -50%", display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.sin(Math.min(1, barrido) * Math.PI) * 1.6 }}>
            <Molecula tipo="pineno" tam={64} rot={f * 5} />
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 24, color: TONO.pineno, background: "rgba(10,18,32,0.85)", padding: "2px 10px", borderRadius: 10, marginTop: 4 }}>terpeno</div>
          </div>
        ) : null}
        <Dato texto="Memoria de corto plazo: sigue afectada por THC ⚠" x={540} y={1340} desde={fMem + 4} color={M.coral} tamano={30} />
        <Estallido x={540} y={1340} desde={fMem + 9} color={M.coral} radio={260} cantidad={16} />
      </Panel>
      <Sfx archivo="pulso" en={6} volumen={0.2} />
      <Sfx archivo="susurro" en={fNing} volumen={0.16} duracion={40} />
      <Sfx archivo="notificacion" en={fMem + 4} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// La expectativa: leer «sativa» ya predispone a la corteza
// =====================================================================================
const PREFRONTAL = en2(235, 360);
const OCCIPITAL = en2(800, 400);
const RUTA_LECTURA: Curva = [OCCIPITAL, en2(520, 120), PREFRONTAL];

const Expectativa: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fExp = useMomento("expectativa", 0.3);
  const fLees = useMomento("lees", 0.42);
  const fSat = useMomento("sativa", 0.48);
  const fCort = useMomento("corteza", 0.65);
  const fDesp = useMomento("despierta", 0.85);
  const fAntes = useMomento("antes", 0.92);
  const sale = tramo(f, duracion - 14, duracion - 2, ease);
  const enciende = tramo(f, fCort - 4, fCort + 10);
  const haz = tramo(f, fCort + 8, fCort + 20);
  return (
    <AbsoluteFill>
      <Zoom origen={[600, 800]} escala={1 + 0.9 * (1 - sale)}>
        <MundoEscoba f={0} fRasca={9999} />
      </Zoom>
      <MarcoPausa opacidad={1 - sale} />
      <Panel o={1 - sale}>
        <Rotulo texto="UN DETALLE EXTRA" x={540} y={250} aparece={2} color={M.lima} tamano={46} />
        <Dato texto="La expectativa" x={540} y={345} desde={fExp} color={M.lima} tamano={46} relleno />
        <Estallido x={540} y={345} desde={fExp + 5} color={M.lima} radio={230} cantidad={16} />
        <div style={{ position: "absolute", left: B2.x, top: B2.y }}>
          <CerebroDetallado ancho={700} actividad={0.25 + 0.75 * tramo(f, fDesp - 6, fDesp + 10)} id="ce" resaltar={[{ zona: "prefrontal", color: M.lima, fuerza: enciende }, { zona: "occipital", color: M.celeste, fuerza: tramo(f, fSat + 4, fSat + 14) * (1 - 0.5 * enciende) }]} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <defs>
            <linearGradient id="haz-exp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={M.lima} stopOpacity={0.55} />
              <stop offset="100%" stopColor={M.lima} stopOpacity={0.05} />
            </linearGradient>
          </defs>
          {/* la etiqueta se lee (corteza visual) y la información llega al frente */}
          <Trazo d={`M 800 1010 Q 900 820 ${OCCIPITAL[0]} ${OCCIPITAL[1]}`} desde={fSat} duracion={12} color={M.celeste} grosor={6} punteado />
          <Ruta c={RUTA_LECTURA} desde={fSat + 10} color={M.lima} />
          {/* la corteza prefrontal proyecta la expectativa */}
          <polygon points={`${PREFRONTAL[0]},${PREFRONTAL[1]} ${lerp(PREFRONTAL[0], 80, haz)},${lerp(PREFRONTAL[1], 1000, haz)} ${lerp(PREFRONTAL[0], 470, haz)},${lerp(PREFRONTAL[1], 1000, haz)}`} fill="url(#haz-exp)" opacity={haz * (0.75 + 0.25 * Math.sin(f / 5))} />
          <Trazo d="M 275 1088 L 275 1128" desde={fDesp - 6} duracion={8} color={M.lima} grosor={8} />
        </svg>
        <Ondas x={PREFRONTAL[0]} y={PREFRONTAL[1]} desde={fCort} color="182,242,62" radio={150} periodo={26} />
        <Llamada punto={PREFRONTAL} etiqueta={[390, 482]} texto="Corteza prefrontal" desde={fCort} color={M.lima} tamano={32} />
        <Aparecer desde={fLees - 4} x={850} y={1110} tipo="baja" estallido={M.ambar}>
          <EtiquetaCarton texto="SATIVA" ancho={300} rot={7 * Math.sin((f - fLees) / 11) * Math.exp(-Math.max(0, f - fLees) / 90)} brillo={tramo(f, fSat - 2, fSat + 6) * (0.6 + 0.4 * Math.sin(f / 5))} />
        </Aparecer>
        <Dato texto="«Dice Sativa»" x={275} y={1045} desde={fCort + 16} color={M.lima} tamano={42} relleno />
        <Estallido x={275} y={1045} desde={fCort + 21} color={M.lima} radio={190} />
        <Dato texto="Efecto expectativa ✓" x={300} y={1178} desde={fDesp} color={M.lima} tamano={36} />
        <Dato texto="Más despierto… antes de empezar" x={540} y={1340} desde={fAntes} color={M.ambar} tamano={34} />
      </Panel>
      <Sfx archivo="pop" en={fExp} volumen={0.25} />
      <Sfx archivo="roce" en={fLees - 4} volumen={0.2} />
      <Sfx archivo="chispa" en={fCort} volumen={0.22} />
      <Sfx archivo="ding" en={fDesp} volumen={0.14} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Regreso al living: barre con entusiasmo… y se olvida qué iba a limpiar
// =====================================================================================
const EX = 610;
const ETOP = 375;
const F_BARRE = 28; // empieza a barrer
const F_FRENA = 78; // se frena
const RASCA = brazoNatural(1, [196, 150]);
const TagEnMano: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`scale(${k})`}>
    <path d="M 0 6 L 0 44" stroke="#E8DCC0" strokeWidth={4} strokeLinecap="round" />
    <g transform="translate(-76 42)">
      <rect width={152} height={72} rx={12} fill="#D9B77E" stroke="#8C6A38" strokeWidth={4} />
      <rect width={152} height={22} rx={10} fill="rgba(255,255,255,0.16)" />
      <text x={76} y={50} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#3A2A12">SATIVA</text>
    </g>
  </g>
);

const MundoEscoba: React.FC<{ f: number; fRasca: number }> = ({ f, fRasca }) => {
  const agarra = ease(tramo(f, 14, F_BARRE)); // 0 = lee la etiqueta, 1 = dos manos en la escoba
  const amplitud = tramo(f, 18, 32) * (1 - tramo(f, F_FRENA - 8, F_FRENA + 6));
  const s = Math.sin((f - F_BARRE) / 2.6) * amplitud;
  const quieto = tramo(f, F_FRENA, F_FRENA + 10);
  const rasca = ease(tramo(f, fRasca, fRasca + 10));
  const top = ETOP - Math.abs(s) * 7;
  // escoba en coordenadas del personaje: parada al costado → cruzada para barrer
  const A = mezclar([222, 200], [-84 - 22 * s, 352], agarra);
  const B = mezclar([222, 1042], [318 + 112 * s, 1042], agarra);
  const enPalo = (y: number): P2 => [A[0] + ((B[0] - A[0]) * (y - A[1])) / (B[1] - A[1]), y];
  const manoD = enPalo(lerp(560, 650, agarra));
  const manoIPalo = enPalo(432);
  const manoI = mezclar([-168, 318], manoIPalo, agarra);
  const pant = (p: P2): P2 => [EX + p[0] * Kp, top + (p[1] + 40) * Kp];
  const miraEscoba = quieto * (1 - rasca);
  return (
    <>
      <LivingFondo dia={1} perchero={false} />
      <SillonAtras />
      <SillonFrente taza={false} />
      <SombraPiso x={EX} y={1396} ancho={300} />
      <MatuteDePie
        x={EX}
        top={top}
        t={f}
        giro={-0.3 * (1 - agarra) + 0.35 * miraEscoba}
        g={{
          parpado: 1.1,
          sorpresa: 0.3 * (1 - agarra) + 0.55 * quieto,
          ceno: 0.25 * miraEscoba,
          mira: [lerp(-13, 9 * s, agarra) * (1 - quieto) + 13 * miraEscoba, lerp(-2, 9, agarra) * (1 - rasca) - 2 * rasca],
          boca: quieto > 0.5 ? { apertura: 0.14, curva: -3 + 9 * rasca, ancho: 30 + 10 * rasca } : { apertura: 0.24, curva: 16, ancho: 46 },
        }}
        brazoD={mezclarBrazo(brazoNatural(1, manoD), RASCA, rasca)}
        brazoI={brazoNatural(-1, manoI)}
        extra={{ ojosRojos: 0.4, objetoIzq: <TagEnMano k={lerp(1.45, 0.8, agarra)} /> }}
      />
      <Escoba punta={pant(A)} cabezal={pant(B)} />
      {agarra > 0.6 ? (
        <div style={{ position: "absolute", left: pant(manoIPalo)[0], top: pant(manoIPalo)[1], translate: "-50% -50%" }}>
          <Mano lado={-1} tam={58} rot={-30} />
        </div>
      ) : null}
      {rasca < 0.3 ? (
        <div style={{ position: "absolute", left: pant(manoD)[0], top: pant(manoD)[1], translate: "-50% -50%" }}>
          <Mano lado={1} tam={58} rot={30} />
        </div>
      ) : null}
      <PolvoEscoba x={pant(B)[0]} y={pant(B)[1]} f={f} fuerza={amplitud} />
    </>
  );
};

const EscobaEscena: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRasca = Math.max(F_FRENA + 26, useMomento("mandaselo", 0.55) + 2);
  const fDuda = F_FRENA + 10;
  return (
    <AbsoluteFill>
      <MundoEscoba f={f} fRasca={fRasca} />
      <Dato texto="Lee «Sativa» y arranca ⚡" x={540} y={300} desde={8} hasta={fDuda - 4} color={M.ambar} tamano={38} />
      <Aparecer desde={fDuda} x={EX + 185} y={440} tipo="pop" estallido={M.ambar}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 170, lineHeight: 1, color: M.ambar, textShadow: "0 8px 0 #7A4E00, 0 0 30px rgba(255,197,61,0.6)", rotate: `${8 + 4 * Math.sin(f / 6)}deg` }}>?</div>
      </Aparecer>
      <Dato texto="Memoria de trabajo: pausa ❚❚" x={540} y={300} desde={fDuda + 8} color={M.coral} tamano={40} />
      <Estallido x={540} y={300} desde={fDuda + 13} color={M.coral} radio={240} cantidad={16} />
      <Sfx archivo="roce" en={12} volumen={0.2} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} archivo="susurro" en={F_BARRE + 4 + Math.round(i * 8.17)} volumen={0.22} duracion={8} />
      ))}
      <Sfx archivo="duda" en={fDuda} volumen={0.35} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />;

export const ESCENAS_INDICA: Record<string, React.FC<PropsEscena>> = {
  "indica/gancho": Gancho,
  "indica/motor": Motor,
  "indica/volante": VolanteEscena,
  "indica/freno": Freno,
  "indica/animo": Animo,
  "indica/memoria": Memoria,
  "indica/expectativa": Expectativa,
  "indica/escoba": EscobaEscena,
  "indica/redes": Redes,
};
