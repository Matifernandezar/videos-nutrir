// "Matute: once días sin dormir" — Episodio 1: Un ratito más.
// Patrón de la serie: acción de Matute → pausa (se congela la acción, la cámara entra al mecanismo,
// la voz sigue) → se vuelve al mismo momento y la acción continúa.
import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { Rotulo, Sfx, tramo, useModoUnificado, useMomento, useResorte } from "../comun";
import { Mano, Persona, brazoNatural, mezclar, mezclarBrazo, type Brazo, type PropsPersona } from "../ojos-rojos/personajes";
import { FondoPanel, VentanaKit } from "../kit";
import { Casa, Ubicar, Zoom } from "../ojos-rojos/escenas";
import { Cerebro } from "../hambre/arte";
import { RedesBase } from "../cafe/escenas";
import { CalleNY, Censurado, Escritorio, M, MarcoPausa, NotebookEspaldas, Poster, Rebobinado, Tacho, TazaLogo, Vaso } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const Matute: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

// Tiempo de la acción con una pausa: hasta `congela` corre, queda quieto hasta `sigue` y después continúa.
const tiempoAccion = (f: number, congela: number, sigue: number) => (f < congela ? f : f < sigue ? congela : congela + (f - sigue));

// ---------- departamento con escritorio (encuadre fijo de la serie) ----------
const D = { x: 380, top: 520, ancho: 640 };
const kD = D.ancho / 600;
const CABEZA_D: P2 = [D.x, D.top + 190 * kD];
const aU = (sx: number, sy: number): P2 => [(sx - D.x) / kD, (sy - D.top) / kD - 40];
const TECLA_D = aU(450, 1150);
const TECLA_I = aU(310, 1152);
const VASO0: P2 = [640, 1150];

export const Depto: React.FC<{ amanecer?: number; pantalla?: React.ReactNode; tazaEnEscritorio?: boolean }> = ({ amanecer = 0, pantalla, tazaEnEscritorio = true }) => (
  <>
    <Escritorio pantalla={pantalla} brillo={1 - 0.5 * amanecer} />
    <AbsoluteFill style={{ background: "rgba(255,190,120,0.18)", opacity: amanecer }} />
    <Poster x={56} y={420} />
    <VentanaKit x={800} y={250} ancho={200} alto={260} dia={amanecer} />
    {tazaEnEscritorio ? (
      <div style={{ position: "absolute", left: 24, top: 1080 }}>
        <TazaLogo tam={130} vapor={0} nivel={0.3} />
      </div>
    ) : null}
  </>
);

// Lo que queda delante de Matute: el monitor (de espaldas) y, si hay, el vaso.
export const Frente: React.FC<{ amanecer?: number; vaso?: React.ReactNode; cierre?: number }> = ({ amanecer = 0, vaso, cierre = 0 }) => (
  <>
    {/* frente del escritorio: tapa el cuerpo por debajo de la mesa (Matute está sentado detrás) */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1200, height: 40, background: "#7A4E34" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1240, height: 700, background: "#5A3A28" }} />
    <AbsoluteFill style={{ background: "rgba(255,190,120,0.18)", opacity: amanecer, clipPath: "inset(1200px 0 0 0)" }} />
    <NotebookEspaldas brillo={1 - 0.5 * amanecer} cierre={cierre} />
    {vaso}
  </>
);

// Matute sentado frente a la computadora (escribe; parámetros de gesto opcionales).
// Pose de escribir (manos detrás de la tapa de la notebook).
export const poseTecleo = (lado: 1 | -1, t: number, escribe = 1): Brazo => {
  const tecleo = escribe * Math.sin(t / 2.2 + (lado === 1 ? 0 : 1.7)) * 9;
  const base = lado === 1 ? TECLA_D : TECLA_I;
  return brazoNatural(lado, [base[0] + tecleo * lado, base[1] - Math.abs(tecleo) * 0.6]);
};
// Dedo índice levantado (se dibuja en la mano y queda derecho aunque el brazo gire).
const BRAZO_BOCA = brazoNatural(-1, [-34, 300]);
const Dedo: React.FC<{ o: number }> = ({ o }) => <rect x={-9} y={-78} width={18} height={56} rx={9} fill={M.piel} opacity={o} />;

export const MatuteEscribe: React.FC<{ t: number; bostezo?: number; mira?: P2; ojosRojos?: number; parpado?: number; manoD?: P2; manoI?: P2; brazoD?: Brazo; brazoI?: Brazo; dedo?: number; manoBoca?: number; sonrisa?: number; cejas?: number; escribe?: number; desp?: P2; ojeras?: number; giro?: number }> = ({
  t,
  bostezo = 0,
  mira = [9, 2],
  ojosRojos = 0,
  parpado = 1,
  manoD,
  manoI,
  brazoD,
  brazoI,
  dedo = 0,
  manoBoca = 0,
  sonrisa = 0,
  cejas = 0,
  escribe = 1,
  desp = [0, 0],
  ojeras = 0,
  giro = 0,
}) => {
  const bD = brazoD ?? (manoD ? brazoNatural(1, manoD) : poseTecleo(1, t, escribe));
  // mano a la boca al bostezar: el brazo va hacia el mentón y la mano se dibuja delante de la cara
  const bI0 = brazoI ?? (manoI ? brazoNatural(-1, manoI) : poseTecleo(-1, t, escribe));
  const bI = manoBoca > 0 ? mezclarBrazo(bI0, BRAZO_BOCA, Easing.inOut(Easing.cubic)(manoBoca)) : bI0;
  return (
    <Ubicar x={D.x + desp[0]} y={D.top + desp[1]}>
      <Matute
        ancho={D.ancho}
        sinPiernas
        ojosRojos={ojosRojos}
        ojeras={ojeras}
        giro={giro}
        parpado={Math.min(parpado, 1 - 0.65 * bostezo)}
        mirada={mira}
        cabeza={-6 * bostezo}
        cejaIzq={{ y: -10 * bostezo - 8 * cejas, rot: 4 * bostezo }}
        cejaDer={{ y: -10 * bostezo - 8 * cejas, rot: -4 * bostezo }}
        boca={{ apertura: 0.95 * bostezo, curva: 4 + 12 * sonrisa - 6 * bostezo, ancho: 34 + 6 * bostezo }}
        brazoDer={bD}
        brazoIzq={bI}
        objetoDer={dedo > 0 ? <Dedo o={dedo} /> : undefined}
        brazoDerAdelante
        brazoIzqAdelante
      />
      {manoBoca > 0.75 ? (
        <div style={{ position: "absolute", left: -28 * kD, top: (266 + 40) * kD, translate: "-50% -50%", opacity: tramo(manoBoca, 0.75, 0.9) }}>
          <Mano lado={-1} tam={70 * kD} rot={168} />
        </div>
      ) : null}
    </Ubicar>
  );
};

// ---------- 1. Adelanto: Nueva York, día 11 (dramatización) ----------
const Adelanto: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMatute = useMomento("matute", 0.02);
  const fOnce = useMomento("once", 0.12);
  const fPero = useMomento("pero", 0.42);
  const fTacho = useMomento("tacho", 0.72);
  const fVolvamos = useMomento("regresemos", 0.86);
  const { duracion } = useEscena();
  const revela = tramo(f, fPero - 2, fPero + 16, Easing.inOut(Easing.cubic));
  const zoom = interpolate(revela, [0, 1], [1.35, 1]);
  const rebob = tramo(f, fVolvamos - 2, fVolvamos + 6);
  const salto = Math.abs(Math.sin(f / 6)) * 14;
  const grita = 0.25 + 0.4 * Math.abs(Math.sin(f / 3));
  const pina = f > fTacho + 18 && f < fTacho + 40 ? Math.sin(((f - fTacho - 18) / 22) * Math.PI) : 0;
  const P0 = { x: 470, top: 500, ancho: 540 };
  const k = P0.ancho / 600;
  // Guardia de boxeo (puños a la altura del pecho, codos abajo) + golpes rápidos alternados hacia el tacho.
  const bob = Math.sin(f / 6) * 10;
  const ciclo = 26;
  const fase = (f + ciclo) % ciclo;
  const golpe = fase < 4 ? Easing.out(Easing.cubic)(fase / 4) : fase < 12 ? 1 - Easing.inOut(Easing.quad)((fase - 4) / 8) : 0;
  const tocaDer = Math.floor((f + ciclo) / ciclo) % 2 === 0;
  const golpeD = Math.max(tocaDer ? golpe : 0, pina);
  const golpeI = tocaDer ? 0 : golpe;
  // se interpola en ángulos (no en posición de la mano) para que el codo no "salte" a mitad del golpe
  const bD = mezclarBrazo(brazoNatural(1, [55, 405 + bob]), brazoNatural(1, pina > 0 ? [470, 380] : [450, 340]), golpeD);
  const bI = mezclarBrazo(brazoNatural(-1, [-50, 420 + bob]), brazoNatural(-1, [240, 350]), golpeI * 0.9);
  // Durante el rebobinado: todo se acelera hacia atrás (zoom y color).
  const zRebob = interpolate(rebob, [0, 1], [1, 1.6]);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={[P0.x, 900]} escala={zoom * zRebob}>
        <AbsoluteFill style={{ opacity: 1 - revela }}>
          <Casa />
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: revela }}>
          <CalleNY />
          <div style={{ position: "absolute", left: 800, top: 1180 }}>
            <Tacho tam={200} />
          </div>
        </AbsoluteFill>
        <Ubicar x={P0.x} y={P0.top - salto}>
          <Matute
            ancho={P0.ancho}
            desnudo
            ojosRojos={0.9}
            parpado={1.15}
            mirada={[10, 0]}
            giro={0.3}
            cejaIzq={{ y: 10, rot: 16 }}
            cejaDer={{ y: 10, rot: -16 }}
            boca={{ apertura: grita, curva: -10, ancho: 36 }}
            brazoDer={bD}
            brazoIzq={bI}
            brazoDerAdelante
            brazoIzqAdelante
          />
          {/* censura: torso descubierto; la entrepierna, tapada en todos los movimientos */}
          <Censurado k={k} />
        </Ubicar>
      </Zoom>
      <AbsoluteFill style={{ opacity: 1 - rebob }}>
        <Rotulo texto="Matute" x={540} y={190} aparece={fMatute + 4} color={M.lima} tamano={48} />
        <Rotulo texto="11 días sin dormir" x={540} y={270} aparece={fOnce} color={M.coral} tamano={38} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 44, top: 1570, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave, background: "rgba(10,18,32,0.7)", padding: "6px 14px", borderRadius: 10 }}>Dramatización</div>
      <AbsoluteFill style={{ background: "#9FD7F0", opacity: tramo(f, duracion - 8, duracion) * 0.6, mixBlendMode: "screen" }} />
      <Rebobinado fuerza={rebob} />
      <Sfx archivo="ciudad" en={fPero} volumen={0.15} />
      <Sfx archivo="rebobinar" en={fVolvamos - 2} volumen={0.25} />
    </AbsoluteFill>
  );
};

// ---------- 2. Primera noche: "un ratito más" ----------
const Noche: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fHora = useMomento("hora", 0.3);
  const fDecide = useMomento("decide", 0.6);
  const fRatito = useMomento("ratito", 0.8);
  const { duracion } = useEscena();
  const llegaHora = tramo(f, fHora - 4, fHora + 4);
  const bost1 = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - fHora - 8) / 30)) * Math.PI));
  const dedo = tramo(f, fRatito - 8, fRatito + 4, Easing.inOut(Easing.cubic)) * (1 - tramo(f, fRatito + 18, fRatito + 28, Easing.inOut(Easing.cubic)));
  const bost2 = tramo(f, duracion - 14, duracion, Easing.out(Easing.quad)); // bostezo que se congela en la escena siguiente
  const reloj = interpolate(f, [0, fRatito, duracion], [23.9, 24.1, 25.6]);
  const hh = Math.floor(reloj % 24);
  const mm = Math.floor((reloj % 1) * 60);
  return (
    <AbsoluteFill>
      <Depto
        pantalla={
          <div style={{ padding: 16, fontFamily: FUENTE_TEXTO, color: M.tinta }}>
            <div style={{ fontSize: 30, fontWeight: 800, opacity: 0.85 }}>{`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`}</div>
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} style={{ marginTop: 10, height: 12, width: `${40 + ((i * 37 + Math.floor(f / 6)) % 50)}%`, borderRadius: 6, background: i % 2 ? M.celeste : M.lima, opacity: 0.7 }} />
            ))}
          </div>
        }
      />
      <MatuteEscribe t={f} bostezo={Math.max(bost1, bost2)} mira={llegaHora > 0 && f < fDecide ? [10, -6] : [9, 2]} brazoD={mezclarBrazo(poseTecleo(1, f), brazoNatural(1, [250, 235]), dedo)} dedo={dedo} manoBoca={Math.max(bost1, bost2)} sonrisa={dedo} escribe={bost1 > 0.2 || bost2 > 0.2 ? 0 : 1} />
      <Frente />
      {/* aviso de "hora de dormir" */}
      <div style={{ position: "absolute", left: 622, top: 700, padding: "10px 18px", borderRadius: 16, background: "rgba(10,18,32,0.92)", border: `4px solid ${M.violeta}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: M.tinta, opacity: llegaHora * (1 - tramo(f, fRatito + 6, fRatito + 14)), scale: String(0.8 + 0.2 * llegaHora) }}>
        🌙 00:00 · Hora de dormir
      </div>
      <Rotulo texto="Un ratito más" x={300} y={420} aparece={fRatito} color={M.ambar} tamano={40} />
      <div style={{ position: "absolute", left: 640, top: 300, padding: "6px 16px", borderRadius: 999, background: "rgba(10,18,32,0.8)", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: M.tinta, opacity: tramo(f, 0, 8) }}>Día 1</div>
      <Sfx archivo="notificacion" en={fHora} volumen={0.25} />
      <Sfx archivo="teclado" en={4} volumen={0.15} />
      <Sfx archivo="tictac" en={fRatito + 14} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- 3. Pausa: adenosina y presión de sueño ----------
const Adenosina: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAden = useMomento("adenosina", 0.25);
  const fPresion = useMomento("presion", 0.5);
  const fCuanto = useMomento("cuanto", 0.65);
  const fDesc = useMomento("descansar", 0.9);
  const { duracion } = useEscena();
  const fSigue = Math.min(duracion - 22, fDesc + 12);
  const t = tiempoAccion(f, 2, fSigue);
  const entra = tramo(f, 4, 18, Easing.inOut(Easing.cubic));
  const sale = tramo(f, fSigue - 12, fSigue, Easing.inOut(Easing.cubic));
  const panel = entra * (1 - sale);
  const acumula = tramo(f, fAden - 6, fDesc + 6);
  // al seguir: termina el bostezo y se levanta hacia la izquierda (va a hacerse un café)
  const levanta = tramo(t, 2 + 6, 2 + 22, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Freeze frame={Math.round(t)}>
        <Zoom origen={CABEZA_D} escala={1 + 2.6 * panel}>
          <Depto />
          <MatuteEscribe
            t={t}
            bostezo={1 - levanta}
            escribe={0}
            desp={[-420 * levanta, -60 * levanta + Math.abs(Math.sin(t / 3.2)) * -12 * levanta]}
            manoBoca={1 - levanta}
            brazoI={levanta > 0 ? mezclarBrazo(BRAZO_BOCA, brazoNatural(-1, [-175, 660 + 45 * Math.sin(t / 3.2)]), levanta) : undefined}
            brazoD={mezclarBrazo(poseTecleo(1, t, 0), brazoNatural(1, [175, 660 - 45 * Math.sin(t / 3.2)]), levanta)}
          />
          <Frente />
        </Zoom>
      </Freeze>
      <MarcoPausa opacidad={panel} />
      {/* el mecanismo: cerebro con adenosina que se acumula */}
      <FondoPanel opacidad={panel} centro={[540, 760]}>
        <div style={{ position: "absolute", left: 90, top: 330 }}>
          <Cerebro ancho={900} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 40 }, (_, i) => {
            if (i >= Math.round(acumula * 40)) return null;
            const x = 260 + ((i * 97) % 560) + Math.sin(f / 15 + i) * 8;
            const y = 430 + ((i * 53) % 330) + Math.cos(f / 13 + i) * 8;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={15} fill={M.turquesa} stroke="#E6FFF7" strokeWidth={3} />
                <text x={x} y={y + 6} textAnchor="middle" fontSize={16} fontWeight={900} fill="#0A1220" fontFamily="Inter">A</text>
              </g>
            );
          })}
        </svg>
        {/* presión de sueño: medidor que sube */}
        <div style={{ position: "absolute", left: 90, right: 90, top: 1040, opacity: tramo(f, fPresion - 4, fPresion + 6) }}>
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: M.tinta, marginBottom: 10 }}>Presión de sueño</div>
          <div style={{ height: 38, borderRadius: 19, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <div style={{ width: `${20 + 70 * acumula}%`, height: "100%", borderRadius: 19, background: `linear-gradient(90deg, ${M.turquesa}, ${M.violeta})` }} />
          </div>
        </div>
        {/* cuanto más tiempo despierto, más presión */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: tramo(f, fCuanto - 4, fCuanto + 6) }}>
          <line x1={140} y1={1320} x2={940} y2={1320} stroke="#AFC0D8" strokeWidth={4} />
          <line x1={140} y1={1320} x2={140} y2={1150} stroke="#AFC0D8" strokeWidth={4} />
          <path d={`M 140 1310 Q 500 ${1300 - 40} ${140 + 800 * tramo(f, fCuanto, fDesc)} ${1310 - 150 * tramo(f, fCuanto, fDesc)}`} stroke={M.violeta} strokeWidth={8} fill="none" strokeLinecap="round" />
          <text x={940} y={1352} textAnchor="end" fontFamily="Inter" fontWeight={700} fontSize={26} fill="#AFC0D8">horas despierto →</text>
        </svg>
        <Rotulo texto="Adenosina" x={540} y={300} aparece={fAden} color={M.turquesa} tamano={48} />
      </FondoPanel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="pop" en={fAden} volumen={0.12} />
      <Sfx archivo="whoosh" en={fSigue - 12} volumen={0.12} />
    </AbsoluteFill>
  );
};


// Cocina (inserto breve): la cafetera llena la taza del canal.
const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const llena = tramo(t, 6, 34);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1C3352 0%, #14263F 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={i * 90} y1={300} x2={i * 90} y2={1180} stroke="#24406A" strokeWidth={4} />)}
        {Array.from({ length: 10 }, (_, i) => <line key={`h${i}`} x1={0} y1={300 + i * 90} x2={1080} y2={300 + i * 90} stroke="#24406A" strokeWidth={4} />)}
        <rect x={0} y={1180} width={1080} height={60} fill="#7A4E34" />
        <rect x={0} y={1240} width={1080} height={700} fill="#5A3A28" />
        {/* cafetera */}
        <rect x={360} y={600} width={360} height={110} rx={24} fill="#2A3550" />
        <rect x={380} y={700} width={60} height={480} fill="#2A3550" />
        <rect x={360} y={1150} width={360} height={36} rx={10} fill="#2A3550" />
        <rect x={560} y={706} width={40} height={30} rx={8} fill="#1C2538" />
        <circle cx={660} cy={655} r={14} fill="#B6F23E" />
        {/* chorro */}
        <rect x={572} y={736} width={16} height={Math.max(0, 260 * (1 - tramo(t, 30, 38)))} fill="#6B3A22" opacity={llena > 0 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", left: 580, top: 1070, translate: "-50% -50%" }}>
        <TazaLogo tam={230} vapor={tramo(t, 24, 34)} nivel={0.1 + 0.7 * llena} />
      </div>
    </AbsoluteFill>
  );
};

// Batería sobre la cabeza: "cree que remontó".
const Bateria: React.FC<{ x: number; y: number; carga: number; visible: number }> = ({ x, y, carga, visible }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", opacity: visible, scale: String(0.8 + 0.2 * visible) }}>
    <div style={{ position: "relative", width: 150, height: 74, borderRadius: 14, border: "7px solid #F4F7FB", padding: 6, boxSizing: "border-box", background: "rgba(10,18,32,0.85)" }}>
      <div style={{ width: `${12 + 88 * carga}%`, height: "100%", borderRadius: 6, background: carga > 0.95 ? M.lima : M.ambar }} />
      <div style={{ position: "absolute", right: -18, top: 20, width: 11, height: 26, borderRadius: 4, background: "#F4F7FB" }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", fontSize: 38 }}>⚡</div>
    </div>
  </div>
);

// ---------- 4. Café: cree que remontó; pausa: receptores ----------
const Cafe: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPrepara = useMomento("prepara", 0);
  const fRemonto = useMomento("remonto", 0.2);
  const fCafeina = useMomento("cafeina", 0.35);
  const fBloq = useMomento("bloquea", 0.45);
  const fReduce = useMomento("reduce", 0.65);
  const fNo = useMomento("no reemplaza", 0.85);
  const { duracion } = useEscena();
  const fSigue = Math.min(duracion - 18, fNo + 26);
  const t = tiempoAccion(f, fCafeina - 2, fSigue);
  // Acción: (1) en la cocina se sirve un café; (2) en el escritorio, con la taza en las dos manos, toma un sorbo;
  // (3) "remontó": ojos bien abiertos y una batería que se carga; (4) tras la pausa deja la taza y sigue.
  const fY = useMomento("y", 0);
  const finCocina = Math.max(fPrepara + 24, fY - 2);
  const enCocina = t < finCocina;
  const tt = t - finCocina; // tiempo desde que vuelve al escritorio
  const sube = tramo(tt, 4, 14, Easing.inOut(Easing.cubic)) * (1 - tramo(tt, 30, 40, Easing.inOut(Easing.cubic)));
  const despierto = tramo(t, fRemonto - 4, fRemonto + 6);
  const bateria = tramo(t, fRemonto - 2, fRemonto + 16);
  const tRes = fCafeina - 2; // momento (en t) en que se reanuda la acción (t queda congelado ahí durante la pausa)
  const deja = tramo(t, tRes + 1, tRes + 11, Easing.inOut(Easing.cubic));
  // taza (centro en pantalla): pecho → boca → escritorio (a la izquierda de la notebook)
  const tazaPecho: P2 = [380, 935];
  const tazaBoca: P2 = [380, 820];
  const tazaMesa: P2 = [90, 1135];
  const tz = mezclar(mezclar(tazaPecho, tazaBoca, sube), tazaMesa, deja);
  const sep = 74 * (1 - deja);
  const manoD: P2 = deja < 1 ? aU(tz[0] + sep, tz[1] + 10) : TECLA_D;
  const manoI: P2 = deja < 1 ? aU(tz[0] - sep, tz[1] + 10) : TECLA_I;
  const panel = tramo(f, fCafeina, fCafeina + 12) * (1 - tramo(f, fSigue - 12, fSigue));
  const bloqueo = tramo(f, fBloq, fBloq + 14);
  const senal = 0.82 - 0.5 * tramo(f, fReduce - 4, fReduce + 10);
  const sitios: P2[] = [
    [270, 980],
    [450, 980],
    [630, 980],
    [810, 980],
  ];
  return (
    <AbsoluteFill>
      <Freeze frame={Math.round(t)}>
        <Zoom origen={CABEZA_D} escala={1 + 2.4 * panel}>
          {enCocina ? (
            <Cocina t={t} />
          ) : (
            <>
              <Depto tazaEnEscritorio={false} />
              <MatuteEscribe t={t} escribe={deja} manoD={deja < 1 ? manoD : undefined} manoI={deja < 1 ? manoI : undefined} mira={despierto > 0 ? [9, 2] : [0, 4]} parpado={sube > 0.5 ? 0.15 : 0.75 + 0.45 * despierto} cejas={despierto} sonrisa={Math.max(despierto, sube * 0.6)} />
              <Frente />
              {/* taza sostenida con las dos manos (por delante de la cara al tomar) */}
              <div style={{ position: "absolute", left: tz[0], top: tz[1], translate: "-50% -50%", rotate: `${-8 * sube}deg` }}>
                <div style={{ position: "relative" }}>
                  <TazaLogo tam={deja > 0.5 ? 130 : 150} vapor={1 - sube} nivel={0.6} />
                  {deja < 0.8 ? (
                    <>
                      <div style={{ position: "absolute", left: 2, top: "62%", translate: "-50% -50%" }}>
                        <Mano lado={-1} tam={54} rot={-80} />
                      </div>
                      <div style={{ position: "absolute", left: "82%", top: "62%", translate: "-50% -50%" }}>
                        <Mano lado={1} tam={54} rot={80} />
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
              <Bateria x={CABEZA_D[0] + 250} y={CABEZA_D[1] - 190} carga={bateria} visible={despierto * (1 - deja)} />
            </>
          )}
        </Zoom>
      </Freeze>
      <MarcoPausa opacidad={panel} />
      {/* mecanismo: receptores de adenosina; la cafeína ocupa sitios */}
      <FondoPanel opacidad={panel} centro={[540, 760]}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={1000} width={1080} height={140} fill="#1E5A5E" />
          <rect x={0} y={990} width={1080} height={20} fill={M.turquesa} />
          {sitios.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x={-14} y={-6} width={28} height={60} rx={10} fill={M.violeta} />
              <path d="M -44 -50 Q -40 6 0 6 Q 40 6 44 -50" stroke={M.violeta} strokeWidth={16} fill="none" strokeLinecap="round" />
            </g>
          ))}
          {/* adenosina (redonda, turquesa): flota; antes del bloqueo ocupa sitios */}
          {Array.from({ length: 12 }, (_, i) => {
            const enSitio = i < 3 && bloqueo < 0.5;
            const x = enSitio ? sitios[i][0] : 160 + ((i * 131) % 760) + Math.sin(f / 14 + i) * 20;
            const y = enSitio ? 935 : 540 + ((i * 71) % 300) + Math.cos(f / 12 + i) * 16;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={20} fill={M.turquesa} stroke="#E6FFF7" strokeWidth={4} />
                <text x={x} y={y + 7} textAnchor="middle" fontSize={20} fontWeight={900} fill="#0A1220" fontFamily="Inter">A</text>
              </g>
            );
          })}
          {/* cafeína (hexágono ámbar): ocupa los sitios */}
          {sitios.map(([sx], i) => {
            const u = tramo(f, fBloq + i * 3, fBloq + 12 + i * 3);
            const x = interpolate(u, [0, 1], [sx + 60 - i * 40, sx]);
            const y = interpolate(u, [0, 1], [430, 935]);
            const pts = Array.from({ length: 6 }, (_, k2) => `${(x + Math.cos((k2 * Math.PI) / 3) * 26).toFixed(1)},${(y + Math.sin((k2 * Math.PI) / 3) * 26).toFixed(1)}`).join(" ");
            return <polygon key={`c${i}`} points={pts} fill="rgba(255,197,61,0.45)" stroke={M.ambar} strokeWidth={5} opacity={tramo(f, fCafeina, fCafeina + 8)} />;
          })}
        </svg>
        {/* señal vs. necesidad */}
        <div style={{ position: "absolute", left: 90, right: 90, top: 1170, display: "flex", flexDirection: "column", gap: 16, opacity: tramo(f, fReduce - 6, fReduce + 4) }}>
          {[
            { t: "Señal de somnolencia (temporal)", v: senal, c: M.violeta },
            { t: "Necesidad de dormir", v: 0.85, c: M.turquesa },
          ].map((b) => (
            <div key={b.t}>
              <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: M.tinta, marginBottom: 6 }}>{b.t}</div>
              <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                <div style={{ width: `${Math.round(b.v * 100)}%`, height: "100%", borderRadius: 13, background: b.c }} />
              </div>
            </div>
          ))}
        </div>
        <Rotulo texto="Cafeína" x={760} y={380} aparece={fCafeina + 4} color={M.ambar} tamano={44} />
        <Rotulo texto="Receptores de adenosina" x={540} y={1110} aparece={fBloq} color={M.violeta} tamano={36} />
        <Rotulo texto="No reemplaza el sueño" x={540} y={240} aparece={fNo} color={M.coral} tamano={42} />
      </FondoPanel>
      <Sfx archivo="sorbo" en={finCocina + 14} volumen={0.25} />
      <Sfx archivo="pop" en={fRemonto} volumen={0.12} />
      <Sfx archivo="whoosh" en={fCafeina} volumen={0.15} />
      <Sfx archivo="pop" en={fBloq + 8} volumen={0.12} />
      <Sfx archivo="whoosh" en={fSigue - 12} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 5. Amanece: 24 horas despierto; relee; se le cae un vaso ----------
const ALCANZA_VASO = aU(VASO0[0] + 30, VASO0[1] + 30);
const caidaVaso = (u: number): { x: number; y: number; rot: number } => ({ x: VASO0[0] + 60 * u, y: VASO0[1] + 470 * u * u, rot: 140 * u });
const Manana: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fHoras = useMomento("veinticuatro", 0.25);
  const fRelee = useMomento("relee", 0.45);
  const fCae = useMomento("cae", 0.85);
  const { duracion } = useEscena();
  const amanecer = tramo(f, 0, 30);
  // el vaso se empieza a caer y queda congelado a mitad de camino (sigue en la pausa)
  const cae = 0.45 * tramo(f, fCae - 8, duracion, Easing.in(Easing.quad));
  const v = caidaVaso(cae);
  const tarde = tramo(f, fCae + 6, duracion);
  const lectura = ((f - fRelee) / 24) % 1;
  const vuelve = f > fRelee ? lectura : 0;
  return (
    <AbsoluteFill>
      <Depto
        amanecer={amanecer}
        pantalla={
          <div style={{ padding: 18, fontFamily: FUENTE_TEXTO, color: M.tinta, position: "relative" }}>
            <div style={{ padding: "12px 14px", borderRadius: 14, background: "#2A3F66", fontSize: 34, fontWeight: 800 }}>¿Mañana venís a la reunión?</div>
            <div style={{ position: "absolute", left: 32 + vuelve * 330, top: 112, width: 10, height: 10, borderRadius: 5, background: M.ambar, opacity: f > fRelee ? 1 : 0 }} />
            <div style={{ marginTop: 22, fontSize: 40, fontWeight: 900, color: M.ambar, opacity: f > fRelee + 20 ? 1 : 0 }}>↺</div>
          </div>
        }
      />
      <MatuteEscribe t={f} ojosRojos={0.35} parpado={0.85} mira={f > fRelee ? [9 + 4 * Math.sin(f / 4), 4] : [9, 2]} escribe={f < fCae - 6 ? 0.6 : 0} brazoD={mezclarBrazo(poseTecleo(1, f, f < fCae - 6 ? 0.6 : 0), brazoNatural(1, ALCANZA_VASO), Easing.inOut(Easing.cubic)(tarde))} />
      <Frente
        amanecer={amanecer}
        vaso={
          <div style={{ position: "absolute", left: v.x, top: v.y, translate: "-50% -50%" }}>
            <Vaso rotacion={v.rot} />
          </div>
        }
      />
      <Rotulo texto="24 horas despierto" x={560} y={290} aparece={fHoras} color={M.ambar} tamano={40} />
      <Sfx archivo="pajaros" en={6} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- 6. Pausa: rendimiento en coordinación (24 h despierto vs. alcoholemia de 0,1 %) ----------
const Coordinacion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPrueba = useMomento("prueba", 0.08);
  const fHoras = useMomento("veinticuatro", 0.4);
  const fAlc = useMomento("alcoholemia", 0.75);
  const { duracion } = useEscena();
  const fSigue = Math.min(duracion - 34, Math.round(duracion * 0.86));
  const panel = tramo(f, 2, 14) * (1 - tramo(f, fSigue - 10, fSigue));
  const tras = Math.max(0, f - fSigue);
  const cae = 0.45 + 0.55 * tramo(tras, 0, 8, Easing.in(Easing.quad));
  const roto = tramo(tras, 8, 16);
  const v = caidaVaso(Math.min(1, cae));
  const hombros = tramo(tras, 14, 24, Easing.inOut(Easing.cubic)) * (1 - tramo(tras, 32, 40, Easing.inOut(Easing.cubic)));
  const vuelve = tramo(tras, 34, 46, Easing.inOut(Easing.cubic));
  const barras = [
    { t: "Descansado", v: 1, c: M.turquesa, a: fPrueba + 6 },
    { t: "24 h despierto", v: 0.72, c: M.violeta, a: fHoras },
    { t: "Alcoholemia 0,1 %", v: 0.72, c: M.ambar, a: fAlc },
  ];
  return (
    <AbsoluteFill>
      <Freeze frame={Math.round(f < fSigue ? 0 : tras)}>
        <Depto amanecer={1} />
        <MatuteEscribe t={tras} ojosRojos={0.35} parpado={0.85} mira={tras > 6 ? [4, 9] : [9, 2]} escribe={tras > 36 ? 0.6 : 0} brazoD={mezclarBrazo(mezclarBrazo(brazoNatural(1, ALCANZA_VASO), brazoNatural(1, [255, 395]), hombros), poseTecleo(1, tras, 0.6), vuelve)}
          brazoI={mezclarBrazo(mezclarBrazo(poseTecleo(-1, tras, 0), brazoNatural(-1, [-255, 395]), hombros), poseTecleo(-1, tras, 0.6), vuelve)}
          cejas={hombros}
        />
        <Frente
          amanecer={1}
          vaso={
            <div style={{ position: "absolute", left: v.x, top: Math.min(v.y, 1560), translate: "-50% -50%" }}>
              <Vaso rotacion={roto > 0 ? 0 : v.rot} roto={roto} />
            </div>
          }
        />
      </Freeze>
      <MarcoPausa opacidad={panel} />
      <FondoPanel opacidad={panel} centro={[540, 760]}>
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", justifyContent: "center" }}>
          <TextoDestacado texto="RENDIMIENTO EN *COORDINACIÓN*" tamano={66} acento="celeste" anchoMax={920} />
        </div>
        <div style={{ position: "absolute", left: 110, right: 110, top: 560, height: 620, display: "flex", alignItems: "flex-end", justifyContent: "space-around", borderBottom: "5px solid #AFC0D8" }}>
          {barras.map((b) => {
            const e = tramo(f, b.a - 4, b.a + 10);
            return (
              <div key={b.t} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 230, opacity: e > 0 ? 1 : 0 }}>
                <div style={{ width: 150, height: 520 * b.v * e, borderRadius: "18px 18px 0 0", background: b.c }} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 110, right: 110, top: 1200, display: "flex", justifyContent: "space-around" }}>
          {barras.map((b) => (
            <div key={b.t} style={{ width: 280, textAlign: "center", whiteSpace: "nowrap", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 28, color: COLOR.tinta, opacity: tramo(f, b.a - 4, b.a + 4) }}>{b.t}</div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 640, top: 760, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 90, color: M.tinta, opacity: tramo(f, fAlc + 6, fAlc + 14) }}>≈</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: COLOR.tintaSuave }}>Comparación experimental · esquema</div>
      </FondoPanel>
      <Sfx archivo="whoosh" en={2} volumen={0.15} />
      <Sfx archivo="pop" en={fAlc} volumen={0.12} />
      <Sfx archivo="vidrio" en={fSigue + 8} volumen={0.3} />
    </AbsoluteFill>
  );
};

// ---------- 7. Intriga: párpados pesados; "Parte dos: segundos perdidos" ----------
const Intriga: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const unif = useModoUnificado();
  const fConv = useMomento("convencido", 0.15);
  const fSeg = useMomento("segundos", 0.75);
  const { duracion } = useEscena();
  const pesa = 0.55 + 0.4 * Math.abs(Math.sin(f / 22));
  const glitch = !unif && f > fSeg && f < fSeg + 5 ? 1 : 0;
  const fTarjeta = Math.min(duracion - 45, fSeg + 10);
  const tarjeta = useResorte(fTarjeta, { damping: 13 });
  return (
    <AbsoluteFill>
      <Depto amanecer={1} />
      <MatuteEscribe t={f} ojosRojos={0.45} parpado={pesa} mira={[9, 4]} sonrisa={f > fConv && f < fConv + 30 ? 1 : 0} escribe={0.4} />
      <Frente amanecer={1} />
      <AbsoluteFill style={{ background: "#000", opacity: glitch }} />
      {f >= fTarjeta && !unif ? (
        <div style={{ position: "absolute", left: 540, top: 380, translate: "-50% -50%", scale: String(tarjeta), padding: "26px 40px", borderRadius: 28, background: "rgba(10,18,32,0.94)", border: `6px solid ${M.lima}`, textAlign: "center" }}>
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 34, color: COLOR.tintaSuave }}>PARTE DOS</div>
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 64, color: M.lima }}>Segundos perdidos</div>
        </div>
      ) : null}
      {unif ? null : <Sfx archivo="golpe" en={fTarjeta} volumen={0.15} />}
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="SEGUINOS PARA NO PERDERTE LA *PARTE 2*" />;

export const ESCENAS_MATUTE_1: Record<string, React.FC<PropsEscena>> = {
  "matute1/adelanto": Adelanto,
  "matute1/noche": Noche,
  "matute1/adenosina": Adenosina,
  "matute1/cafe": Cafe,
  "matute1/manana": Manana,
  "matute1/coordinacion": Coordinacion,
  "matute1/intriga": Intriga,
  "matute1/redes": Redes,
};

