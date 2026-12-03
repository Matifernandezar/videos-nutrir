// "Matute: once días sin dormir" — Episodio 2: Segundos perdidos (segunda noche y tercer día).
// Patrón de la serie: acción de Matute → pausa (la acción queda congelada, la cámara entra al mecanismo,
// la voz sigue) → se vuelve al mismo momento y se ve la consecuencia.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useModoUnificado, useMomento, useResorte } from "../comun";
import { Mano, Persona, brazoNatural, mezclar, mezclarBrazo, type Brazo, type PropsPersona } from "../ojos-rojos/personajes";
import { FondoPanel } from "../kit";
import { Ubicar, Zoom } from "../ojos-rojos/escenas";
import { Cerebro } from "../hambre/arte";
import { RedesBase } from "../cafe/escenas";
import { CalleNY, Censurado, M, MarcoPausa, Rebobinado, Tacho } from "./arte";
import { Cocina, IlustracionPaso, LLAVES, Llaves, LivingFondo, LivingFrente, PASOS, PiernasSentado, Pantalla, Perchero, SillonAtras, SillonFrente, TabletDorso, VideoReceta, tiempoVideo } from "./arte2";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const Matute: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;
const ease = Easing.inOut(Easing.cubic);

// ---------- Matute sentado en el sillón con la tablet (encuadre fijo) ----------
const S = { x: 440, top: 560, ancho: 600 }; // k = 1: pantalla = (x + ux, top + 40 + uy)
const CABEZA_S: P2 = [S.x, S.top + 210];
const TABLET: P2 = [440, 1040];
const MANO_TABLET = 150;
// Dedo índice (hacia abajo, para tocar la pantalla). Se dibuja en la mano y queda derecho aunque el brazo gire.
const DedoAbajo: React.FC<{ o: number }> = ({ o }) => <rect x={-9} y={18} width={18} height={50} rx={9} fill={M.piel} opacity={o} />;

type Gesto = { parpado?: number; cabezaBaja?: number; ceno?: number; sorpresa?: number; mira?: P2; boca?: { apertura: number; curva: number; ancho: number } };
const caraDe = (g: Gesto) => {
  const ceno = g.ceno ?? 0;
  const sor = g.sorpresa ?? 0;
  return {
    parpado: g.parpado ?? 1,
    cabezaBaja: g.cabezaBaja ?? 0,
    mirada: g.mira ?? ([0, 8] as P2),
    cejaIzq: { y: 10 * ceno - 14 * sor, rot: 14 * ceno },
    cejaDer: { y: 10 * ceno - 14 * sor, rot: -14 * ceno },
    boca: g.boca ?? { apertura: 0.25 * sor, curva: 4 - 10 * ceno, ancho: 32 },
  };
};

const MatuteSillon: React.FC<{ g?: Gesto; tablet?: boolean; tap?: number; golpecito?: number; brazoD?: Brazo; brazoI?: Brazo; ojosRojos?: number; dy?: number; extra?: Partial<PropsPersona>; soltarI?: boolean; soltarD?: boolean; tabletPos?: [number, number, number] }> = ({ g = {}, tablet = true, tap = 0, golpecito = 0, brazoD, brazoI, ojosRojos = 0.5, dy = 0, extra = {}, soltarI = false, soltarD = false, tabletPos }) => {
  const cb = g.cabezaBaja ?? 0;
  const tabX = tabletPos ? tabletPos[0] : TABLET[0];
  const tabY = tabletPos ? tabletPos[1] : TABLET[1] + 26 * cb;
  const tabRot = tabletPos ? tabletPos[2] : 7 * cb;
  // brazos: sostienen la tablet por los costados; el derecho puede ir a tocar la pantalla
  const sostD = brazoNatural(1, [MANO_TABLET, TABLET[1] - S.top - 40 + 26 * cb]);
  const sostI = brazoNatural(-1, [-MANO_TABLET, TABLET[1] - S.top - 40 + 26 * cb]);
  const bD = brazoD ?? (tablet ? mezclarBrazo(sostD, brazoNatural(1, [125, 300 + 24 * golpecito]), ease(tap)) : brazoNatural(1, [130, 620]));
  const bI = brazoI ?? (tablet ? sostI : brazoNatural(-1, [-130, 620]));
  const cara = caraDe(g);
  return (
    <>
      <SillonAtras />
      <Ubicar x={S.x} y={S.top + dy}>
        <Matute ancho={S.ancho} sinPiernas ojosRojos={ojosRojos} {...cara} {...extra} brazoDer={bD} brazoIzq={bI} brazoDerAdelante brazoIzqAdelante objetoDer={tap > 0.3 ? <DedoAbajo o={tramo(tap, 0.3, 0.6)} /> : extra.objetoDer} />
      </Ubicar>
      <SillonFrente />
      <PiernasSentado x={S.x} sube={-dy / 70} />
      {tablet ? (
        <>
          <TabletDorso x={tabX} y={tabY} rot={tabRot} />
          {/* manos sobre los bordes de la tablet */}
          {soltarI ? null : (
            <div style={{ position: "absolute", left: tabX - MANO_TABLET + 6, top: tabY, translate: "-50% -50%" }}>
              <Mano lado={-1} tam={62} rot={-78} />
            </div>
          )}
          {tap < 0.5 && !soltarD ? (
            <div style={{ position: "absolute", left: tabX + MANO_TABLET - 6, top: tabY, translate: "-50% -50%", opacity: 1 - tramo(tap, 0.2, 0.5) }}>
              <Mano lado={1} tam={62} rot={78} />
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
};

// Matute de pie (con piernas) para caminar por el departamento.
const Kp = 560 / 600;
const REPOSO_D = brazoNatural(1, [190, 688]);
const REPOSO_I = brazoNatural(-1, [-190, 688]);
const RASCA_D = brazoNatural(1, [196, 150]);
const SHRUG_D = brazoNatural(1, [255, 395]);
const SHRUG_I = brazoNatural(-1, [-255, 395]);
// balanceo de caminata visto de frente: el hombro gira un poco y el codo se flexiona en el tramo hacia adelante
const balanceo = (b: Brazo, s: number): Brazo => ({ hombro: b.hombro + 9 * s, codo: b.codo + 14 * Math.max(0, s) });
const MatuteDePie: React.FC<{ x: number; top: number; t: number; camina?: number; g?: Gesto; giro?: number; brazoD?: Brazo; brazoI?: Brazo; rasca?: number; extra?: Partial<PropsPersona> }> = ({ x, top, t, camina = 0, g = {}, giro = 0, brazoD, brazoI, rasca = 0, extra = {} }) => {
  const s = Math.sin(t / 3) * camina;
  const rascaB: Brazo = { hombro: RASCA_D.hombro, codo: RASCA_D.codo + 7 * Math.sin(t / 2.2) };
  const bD = brazoD ?? mezclarBrazo(balanceo(REPOSO_D, s), rascaB, ease(rasca));
  const bI = brazoI ?? balanceo(REPOSO_I, -s);
  return (
    <Ubicar x={x} y={top - Math.abs(Math.sin(t / 3)) * 10 * camina}>
      <Matute ancho={560} ojosRojos={0.55} {...caraDe(g)} {...extra} giro={giro} caminando={camina} paso={t / (6 * Math.PI)} brazoDer={bD} brazoIzq={bI} brazoDerAdelante brazoIzqAdelante />
    </Ubicar>
  );
};

// Al aparecer (o de 0 a 1) el chip hace "pop": crece desde chico, se pasa un poco y se acomoda; al desaparecer se achica.
const rebotar = Easing.out(Easing.back(2.2));
const Chip: React.FC<{ texto: string; x: number; y: number; o: number; borde?: string; tam?: number }> = ({ texto, x, y, o, borde = M.violeta, tam = 34 }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: `-50% calc(-50% + ${((1 - o) * 14).toFixed(1)}px)`, scale: String(0.6 + 0.4 * rebotar(Math.min(1, Math.max(0, o)))), padding: "10px 22px", borderRadius: 999, background: "rgba(10,18,32,0.88)", border: `4px solid ${borde}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tam, color: M.tinta, whiteSpace: "nowrap", opacity: Math.min(1, o * 1.4) }}>
    {texto}
  </div>
);

// Tarjeta de capítulo ("PARTE DOS · Segunda noche").
const Tarjeta: React.FC<{ arriba: string; abajo: string; e: number; y?: number }> = ({ arriba, abajo, e, y = 420 }) => {
  if (useModoUnificado()) return null; // en la película continua no hay placas de parte
  return (
  <div style={{ position: "absolute", left: 540, top: y, translate: "-50% -50%", scale: String(e), opacity: Math.min(1, e * 1.5), padding: "26px 44px", borderRadius: 28, background: "rgba(10,18,32,0.94)", border: `6px solid ${M.lima}`, textAlign: "center" }}>
    <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 36, color: COLOR.tintaSuave, letterSpacing: 3 }}>{arriba}</div>
    <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 66, color: M.lima, whiteSpace: "nowrap" }}>{abajo}</div>
  </div>
  );
};

// Fondo de "pausa" para los mecanismos.
const Panel: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (
  <FondoPanel opacidad={o} centro={[540, 720]}>{children}</FondoPanel>
);

// Actividad cerebral que nunca se apaga (chispas que se mueven por la corteza).
const Actividad: React.FC<{ x: number; y: number; ancho: number; intensidad?: number }> = ({ x, y, ancho, intensidad = 1 }) => {
  const f = useCurrentFrame();
  const k = ancho / 1000;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i * 2.399 + f / 40) % (Math.PI * 2);
        const r = 0.55 + 0.35 * ((i * 37) % 10) / 10;
        const cx = x + (500 + Math.cos(a) * 300 * r) * k;
        const cy = y + (350 + Math.sin(a) * 190 * r) * k;
        const brillo = 0.35 + 0.65 * Math.max(0, Math.sin(f / 5 + i * 1.7));
        return <circle key={i} cx={cx} cy={cy} r={9} fill="#FFF3A8" opacity={brillo * intensidad} />;
      })}
    </svg>
  );
};

// ---------- 1. Enganche: Nueva York, día 11 (dramatización) → rebobina a la segunda noche ----------
const Adelanto: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMatute = useMomento("matute", 0.02);
  const fTacho = useMomento("tacho", 0.5);
  const fReg = useMomento("antes", 0.5);
  const fNoche = useMomento("noche", 0.9);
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
          <Chip texto="Día 11 · Dramatización" x={540} y={275} o={tramo(f, 6, 14) * (1 - tramo(f, fTacho + 30, fTacho + 40))} borde={M.coral} tam={32} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 44, top: 1570, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave, background: "rgba(10,18,32,0.7)", padding: "6px 14px", borderRadius: 10 }}>Dramatización</div>
      </AbsoluteFill>
      {/* destino del rebobinado: el living, segunda noche */}
      <AbsoluteFill style={{ opacity: living }}>
        <LivingFondo />
        <MatuteSillon g={{ mira: [0, 8] }} ojosRojos={0.4} />
        <LivingFrente />
        <AbsoluteFill style={{ background: "rgba(10,18,32,0.35)" }} />
      </AbsoluteFill>
      <Rebobinado fuerza={rebob} texto="◀◀ SEGUNDA NOCHE" />
      {f >= fNoche - 4 ? <Tarjeta arriba="PARTE DOS" abajo="Segunda noche" e={tarjeta} /> : null}
      <Sfx archivo="ciudad" en={0} volumen={0.12} />
      <Sfx archivo="rebobinar" en={fReg - 2} volumen={0.25} />
      <Sfx archivo="golpe" en={fNoche - 4} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- 2. El fragmento perdido: cabecea mientras el video sigue ----------
// Estado de la escena del video en función del tiempo de acción `t` (frames de la escena).
const useVideoAccion = () => {
  const fVideo = useMomento("video", 0.15);
  const fPronto = useMomento("parpadea", 0.3);
  const fLevanta = useMomento("ya", 0.45);
  const fOtra = useMomento("otra", 0.6);
  const fCree = useMomento("cree", 0.75);
  const fFallo = useMomento("fallo", 0.85);
  return { fVideo, fPronto, fLevanta, fOtra, fCree, fFallo };
};
const estadoVideo = (t: number, m: ReturnType<typeof useVideoAccion>) => {
  // golpecitos en la pantalla (cada 14 frames): el dedo baja y sube

  const cierra = tramo(t, m.fVideo - 2, m.fPronto + 2, Easing.inOut(Easing.quad));
  const despierta = tramo(t, m.fLevanta - 1, m.fLevanta + 4, Easing.out(Easing.back(2)));
  const dormido = cierra * (1 - despierta);
  const momento = 0.14 + 0.06 * tramo(t, 0, m.fVideo) + 0.64 * tramo(t, m.fVideo + 2, m.fLevanta) + 0.01 * tramo(t, m.fLevanta, m.fLevanta + 60);
  const sorpresa = tramo(t, m.fLevanta + 2, m.fLevanta + 8) * (1 - tramo(t, m.fCree - 4, m.fCree + 4));
  const ceno = tramo(t, m.fCree - 4, m.fCree + 6);
  const tap = tramo(t, m.fFallo - 6, m.fFallo + 4, ease);
  const toque = t > m.fFallo + 2 ? ((t - m.fFallo - 2) % 14) / 14 : 0;
  return {
    momento,
    tap,
    toque,
    golpecito: t > m.fFallo + 2 ? Math.sin(toque * Math.PI) : 0,
    g: { parpado: 1 - 0.95 * dormido + 0.15 * sorpresa, cabezaBaja: dormido, sorpresa, ceno, mira: [0, 8 + 4 * dormido] as P2 },
  };
};

const EscenaVideo: React.FC<{ t: number; m: ReturnType<typeof useVideoAccion>; pantalla?: boolean }> = ({ t, m, pantalla = true }) => {
  const e = estadoVideo(t, m);
  return (
    <>
      <LivingFondo />
      {pantalla ? (
        <Pantalla hasta={[TABLET[0] + 60, TABLET[1] - 90]}>
          <VideoReceta momento={e.momento} tap={e.toque} />
        </Pantalla>
      ) : null}
      <MatuteSillon g={e.g} tap={e.tap} golpecito={e.golpecito} />
      <LivingFrente />
    </>
  );
};

const Video: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const m = useVideoAccion();
  return (
    <AbsoluteFill>
      <EscenaVideo t={f} m={m} />
      <Chip texto="Noche 2" x={760} y={300} o={tramo(f, 0, 8)} tam={30} />
      <Sfx archivo="golpe" en={m.fLevanta} volumen={0.12} />
      <Sfx archivo="pop" en={m.fFallo + 2} volumen={0.12} />
      <Sfx archivo="pop" en={m.fFallo + 16} volumen={0.1} />
    </AbsoluteFill>
  );
};

// ---------- 3. Pausa: el microsueño ----------
// Pose congelada: el último momento de la escena del video (toca la pantalla, ceño fruncido).
const PoseCongeladaVideo: React.FC = () => (
  <>
    <LivingFondo />
    <Pantalla hasta={[TABLET[0] + 60, TABLET[1] - 90]}>
      <VideoReceta momento={0.86} />
    </Pantalla>
    <MatuteSillon g={{ ceno: 1, mira: [0, 8] }} tap={1} />
    <LivingFrente />
  </>
);

const Microsueno: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fMicro = useMomento("microsueno", 0.05);
  const fSeg = useMomento("segundos", 0.3);
  const fOjos = useMomento("ojos", 0.4);
  const fAlerta = useMomento("durante", 0.5);
  const fDurante = useMomento("durante", 0.55);
  const fResp = useMomento("procesar", 0.65);
  const fDesp = useMomento("volver", 0.8);
  const fNotar = useMomento("nota", 0.88);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  // gráfico de alerta: un cursor recorre el tiempo; en el tramo gris (unos segundos) hay microsueño
  const G = { x0: 120, x1: 960, y0: 1160, y1: 1310 };
  const cursor = tramo(f, fDurante - 6, fNotar + 6);
  const gap0 = 0.42;
  const gap1 = 0.62;
  const enLapso = cursor > gap0 && cursor < gap1;
  const nivel = (u: number) => (u > gap0 && u < gap1 ? 0.1 : 0.82 - 0.08 * Math.sin(u * 14));
  const pts = Array.from({ length: 85 }, (_, i) => {
    const u = i / 84;
    if (u > cursor) return null;
    return `${G.x0 + (G.x1 - G.x0) * u},${G.y1 - (G.y1 - G.y0) * nivel(u)}`;
  }).filter(Boolean);
  // señales de la pantalla hacia el cerebro
  const ORIG: P2 = [150, 600];
  const DEST: P2 = [420, 560];
  const paquetes = Array.from({ length: 8 }, (_, i) => {
    const salida = fResp - 30 + i * 12;
    const u = (f - salida) / 16;
    return { i, u, salida };
  }).filter((p) => p.u > 0 && p.u < 1.6);
  return (
    <AbsoluteFill>
      <Zoom origen={CABEZA_S} escala={1 + 2.4 * panel}>
        <PoseCongeladaVideo />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="MICROSUEÑO" x={540} y={250} aparece={fMicro} color={M.violeta} tamano={56} />
        <Chip texto="involuntario · unos segundos" x={540} y={340} o={tramo(f, fSeg - 6, fSeg + 2)} borde={M.celeste} tam={30} />
        <div style={{ position: "absolute", left: 300, top: 420 }}>
          <Cerebro ancho={620} />
        </div>
        {/* el cerebro sigue activo todo el tiempo (no se "apaga") */}
        <Actividad x={300} y={420} ancho={620} intensidad={enLapso ? 0.55 : 1} />
        {/* la pantalla envía información */}
        <div style={{ position: "absolute", left: ORIG[0] - 80, top: ORIG[1] - 60, width: 160, height: 110, borderRadius: 14, background: "#0E1626", border: `6px solid ${M.celeste}`, opacity: tramo(f, fResp - 34, fResp - 26) }}>
          <div style={{ margin: 14, height: 10, width: "60%", borderRadius: 5, background: M.coral }} />
          <div style={{ margin: "0 14px", height: 10, width: "40%", borderRadius: 5, background: M.lima, opacity: 0.7 }} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {paquetes.map((p) => {
            const llega = Math.min(1, p.u);
            const x = ORIG[0] + 80 + (DEST[0] - ORIG[0] - 80) * llega;
            const y = ORIG[1] + (DEST[1] - ORIG[1]) * llega;
            const tras = p.u - 1; // 0..0.6 después de llegar
            const lapsoAlLlegar = (() => {
              const c = (p.salida + 16 - (fDurante - 6)) / (fNotar + 6 - (fDurante - 6));
              return c > gap0 && c < gap1;
            })();
            return (
              <g key={p.i}>
                {tras < 0 ? <rect x={x - 12} y={y - 12} width={24} height={24} rx={5} fill={M.celeste} /> : null}
                {tras >= 0 && !lapsoAlLlegar ? <circle cx={DEST[0]} cy={DEST[1]} r={18 + 50 * tras} stroke={M.lima} strokeWidth={6} fill="none" opacity={1 - tras / 0.6} /> : null}
                {tras >= 0 && lapsoAlLlegar ? (
                  <g opacity={1 - tras / 0.6}>
                    <rect x={DEST[0] - 12 + 30 * tras} y={DEST[1] - 12 + 60 * tras} width={24} height={24} rx={5} fill={M.celeste} opacity={0.5} />
                    <text x={DEST[0] + 20} y={DEST[1] - 20} fontFamily="Inter" fontWeight={900} fontSize={44} fill={M.coral}>✕</text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
        <Chip texto={enLapso ? "No procesa la pantalla ✕" : "Procesa ✓"} x={540} y={930} o={tramo(f, fResp - 4, fResp + 4) * (1 - tramo(f, fDesp + 4, fDesp + 10))} borde={enLapso ? M.coral : M.lima} tam={30} />
        <Chip texto="No nota que se durmió" x={540} y={930} o={tramo(f, fNotar - 2, fNotar + 6)} borde={M.ambar} tam={30} />
        {/* ojos abiertos ≠ despierto */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", alignItems: "center", justifyContent: "center", gap: 36, opacity: tramo(f, fOjos - 4, fOjos + 4) * (1 - tramo(f, fAlerta - 8, fAlerta)) }}>
          <div style={{ position: "relative", width: 270, height: 270, borderRadius: "50%", overflow: "hidden", border: `8px solid ${M.violeta}`, background: "#1A2B4A" }}>
            <div style={{ position: "absolute", left: 135, top: -30 }}>
              <Matute ancho={330} sinPiernas ojosRojos={0.6} parpado={1.1} mirada={[0, 0]} cejaIzq={{ y: 4, rot: 0 }} cejaDer={{ y: 4, rot: 0 }} boca={{ apertura: 0.08, curva: 0, ancho: 26 }} />
            </div>
          </div>
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 46, lineHeight: 1.15, color: M.tinta }}>
            ojos abiertos
            <div style={{ color: M.coral }}>≠ despierto</div>
          </div>
        </div>
        {/* estado de alerta en el tiempo */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: tramo(f, fAlerta - 6, fAlerta + 2) }}>
          <rect x={G.x0 + (G.x1 - G.x0) * gap0} y={G.y0 - 20} width={(G.x1 - G.x0) * (gap1 - gap0)} height={G.y1 - G.y0 + 20} fill="rgba(155,138,251,0.22)" opacity={tramo(cursor, gap0 - 0.02, gap0)} />
          <line x1={G.x0} y1={G.y1} x2={G.x1} y2={G.y1} stroke="#AFC0D8" strokeWidth={4} />
          <text x={G.x0} y={G.y0 - 30} fontFamily="Inter" fontWeight={900} fontSize={34} fill={M.tinta}>Procesa lo que pasa alrededor</text>
          {cursor > 0 ? <polyline points={pts.join(" ")} stroke={M.lima} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
          {cursor <= 0 ? <line x1={G.x0} y1={G.y1 - (G.y1 - G.y0) * 0.82} x2={G.x1} y2={G.y1 - (G.y1 - G.y0) * 0.82} stroke={M.lima} strokeWidth={8} strokeDasharray="2 18" strokeLinecap="round" /> : null}
          <text x={G.x0 + (G.x1 - G.x0) * (gap0 + gap1) / 2} y={G.y1 + 40} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={M.violeta} opacity={tramo(cursor, gap0, gap0 + 0.05)}>microsueño · unos segundos</text>
        </svg>
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 4. Volvemos: el fragmento que se perdió ----------
const Fragmento: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fFrag = useMomento("video", 0.25);
  const fVolante = useMomento("volante", 0.35);
  const fSeg = useMomento("segundos", 0.45);
  const fPelig = useMomento("peligrosos", 0.55);
  const fChoques = useMomento("choques", 0.85);
  const abre = tramo(f, 2, 12, ease) * (1 - tramo(f, fVolante - 12, fVolante - 2, ease));
  const ruta = tramo(f, fVolante - 6, fVolante + 2);
  const reproduce = tramo(f, 12, fFrag + 10); // recorre el tramo perdido 0.22 → 0.86
  const momento = 0.22 + 0.64 * reproduce;
  const paso = PASOS.findIndex((p) => momento >= p.desde && momento < p.hasta);
  const duda = tramo(f, fFrag + 8, fFrag + 16);
  // panel grande que crece desde el recuadro de la pantalla
  const X0 = { x: 600, y: 560, w: 430, h: 250 };
  const X1 = { x: 70, y: 330, w: 940, h: 720 };
  const box = { x: lerp(X0.x, X1.x, abre), y: lerp(X0.y, X1.y, abre), w: lerp(X0.w, X1.w, abre), h: lerp(X0.h, X1.h, abre) };
  return (
    <AbsoluteFill>
      <LivingFondo />
      <MatuteSillon g={{ ceno: 0.6 * (1 - duda), sorpresa: duda, mira: [6 * Math.sin(f / 8) * duda, 8] }} tap={1 - duda} />
      <LivingFrente />
      <AbsoluteFill style={{ background: "rgba(10,18,32,0.55)", opacity: abre }} />
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 22, background: "#0E1626", border: `8px solid ${M.celeste}`, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
        {abre < 0.5 ? (
          <VideoReceta momento={0.86} />
        ) : (
          <div style={{ position: "absolute", inset: 0, fontFamily: FUENTE_TEXTO, color: M.tinta, opacity: tramo(abre, 0.5, 0.8) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontSize: 44, fontWeight: 900, color: M.ambar }}>Lo que se perdió</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center", fontSize: 40, fontWeight: 900 }}>{PASOS[Math.max(0, paso)].titulo}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
              <IlustracionPaso paso={Math.max(0, paso)} f={f} tam={2.2} />
            </div>
            {/* línea de tiempo con el tramo perdido marcado */}
            <div style={{ position: "absolute", left: 50, right: 50, top: 560, height: 20, borderRadius: 10, background: "rgba(255,255,255,0.15)" }}>
              <div style={{ position: "absolute", left: "22%", width: "64%", height: "100%", borderRadius: 10, background: "rgba(255,197,61,0.55)" }} />
              <div style={{ position: "absolute", left: `${momento * 100}%`, top: -8, width: 36, height: 36, borderRadius: 18, translate: "-50% 0", background: M.coral }} />
            </div>
            <div style={{ position: "absolute", left: 50, top: 600, fontSize: 30, fontWeight: 800, color: COLOR.tintaSuave }}>{tiempoVideo(0.22)}</div>
            <div style={{ position: "absolute", right: 50, top: 600, fontSize: 30, fontWeight: 800, color: COLOR.tintaSuave }}>{tiempoVideo(0.86)}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontSize: 30, fontWeight: 800, color: M.ambar }}>el video siguió avanzando</div>
          </div>
        )}
      </div>
      {duda > 0 ? <div style={{ position: "absolute", left: CABEZA_S[0] + 190, top: CABEZA_S[1] - 230, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 110, color: M.ambar, opacity: duda, scale: String(0.6 + 0.4 * duda) }}>?</div> : null}
      {/* al volante: los mismos segundos, en la ruta (esquema, sin choque) */}
      {ruta > 0 ? (
        <AbsoluteFill style={{ opacity: ruta }}>
          <Ruta f={f} fSeg={fSeg} />
          <Rotulo texto="AL VOLANTE" x={540} y={250} aparece={fVolante} color={M.ambar} tamano={52} />
          <Chip texto="Unos segundos: peligro" x={540} y={360} o={tramo(f, fPelig - 4, fPelig + 4)} borde={M.coral} tam={34} />
          <Chip texto="Microsueños ↔ choques" x={540} y={450} o={tramo(f, fChoques - 6, fChoques + 2)} borde={M.coral} tam={38} />
        </AbsoluteFill>
      ) : null}
      <Sfx archivo="whoosh" en={2} volumen={0.12} />
      <Sfx archivo="whoosh" en={fVolante - 6} volumen={0.15} />
    </AbsoluteFill>
  );
};

// Ruta de noche vista desde el asiento: el auto se desvía un poco mientras se cierran los párpados.
const Ruta: React.FC<{ f: number; fSeg: number }> = ({ f, fSeg }) => {
  const cierre = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - fSeg + 4) / 30)) * Math.PI));
  const deriva = 140 * tramo(f, fSeg, fSeg + 26, ease) * (1 - tramo(f, fSeg + 30, fSeg + 46, ease));
  const H = 720; // horizonte
  const lineas = Array.from({ length: 7 }, (_, i) => ((i / 7 + f / 40) % 1));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #050A16 0%, #0B1530 60%, #0B1530 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={100 + ((i * 71) % 520)} r={2.5} fill="#F4F7FB" opacity={0.4} />)}
        <g transform={`translate(${-deriva} 0)`}>
          <path d={`M 500 ${H} L 580 ${H} L 1500 1500 L -420 1500 Z`} fill="#1B2232" />
          <path d={`M 500 ${H} L -420 1500`} stroke="#E6EDF7" strokeWidth={8} opacity={0.6} />
          <path d={`M 580 ${H} L 1500 1500`} stroke="#E6EDF7" strokeWidth={8} opacity={0.6} />
          {lineas.map((z, i) => {
            const z2 = Math.min(1, z + 0.06);
            const y1 = H + (1500 - H) * z * z;
            const y2 = H + (1500 - H) * z2 * z2;
            const w1 = 4 + 26 * z * z;
            const w2 = 4 + 26 * z2 * z2;
            return <path key={i} d={`M ${540 - w1 / 2} ${y1} L ${540 + w1 / 2} ${y1} L ${540 + w2 / 2} ${y2} L ${540 - w2 / 2} ${y2} Z`} fill={M.ambar} opacity={0.9} />;
          })}
        </g>
        {/* tablero y volante */}
        <rect x={0} y={1480} width={1080} height={440} fill="#0A0F1C" />
        <g transform={`rotate(${-deriva * 0.12} 540 1700)`}>
          <circle cx={540} cy={1700} r={230} stroke="#2A3550" strokeWidth={42} fill="none" />
          <rect x={330} y={1688} width={420} height={26} rx={13} fill="#2A3550" />
          <circle cx={540} cy={1702} r={62} fill="#2A3550" />
        </g>
      </svg>
      {/* párpados que se cierran */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 960 * cierre, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 960 * cierre, background: "#000" }} />
    </AbsoluteFill>
  );
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---------- 5. Día tres: va a buscar las llaves y en la cocina se olvida ----------
// Mundo: cocina a la izquierda (x -1080..0) y living (0..1080). La cámara se desplaza con Matute.
const useLlavesAccion = () => {
  const fLevanta = useMomento("levanta", 0.2);
  const fBuscar = useMomento("buscar", 0.3);
  const fLlega = useMomento("llega", 0.5);
  const fOlvido = useMomento("idea", 0.7);
  const fPaso = useMomento("paso", 0.92);
  return { fLevanta, fBuscar, fLlega, fOlvido, fPaso };
};
const X_COCINA = 520 - 1080; // donde se detiene (mundo)
const Globo: React.FC<{ x: number; y: number; o: number; olvida: number; f: number }> = ({ x, y, o, olvida, f }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: "-50% -100%", opacity: o }}>
    <div style={{ position: "relative", padding: "16px 26px", borderRadius: 30, background: "#F4F7FB", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 38, color: "#0A1220", whiteSpace: "nowrap", minWidth: 120, textAlign: "center" }}>
      <span style={{ opacity: 1 - tramo(olvida, 0, 0.6), filter: `blur(${6 * olvida}px)` }}>🔑 Buscar las llaves</span>
      {olvida > 0.5 ? <span style={{ position: "absolute", left: 0, right: 0, top: -6, fontSize: 70, lineHeight: 1, color: "#5B3FD6", opacity: tramo(olvida, 0.5, 0.8), translate: `${Math.sin(f / 5) * 4}px 0` }}>?</span> : null}
      <div style={{ position: "absolute", left: "45%", bottom: -22, width: 26, height: 26, borderRadius: 13, background: "#F4F7FB" }} />
      <div style={{ position: "absolute", left: "40%", bottom: -46, width: 14, height: 14, borderRadius: 7, background: "#F4F7FB" }} />
    </div>
  </div>
);

const EscenaLlaves: React.FC<{ t: number; a: ReturnType<typeof useLlavesAccion>; dur: number }> = ({ t, a, dur }) => {
  const sube = tramo(t, a.fLevanta - 2, a.fLevanta + 8, ease);
  const camina = tramo(t, a.fBuscar + 10, a.fLlega + 6);
  const xMundo = lerp(440, X_COCINA, ease(camina));
  const cam = lerp(0, 1080, ease(tramo(t, a.fBuscar + 12, a.fLlega + 8)));
  const andando = camina > 0 && camina < 1 ? 1 : 0;
  const olvida = tramo(t, a.fOlvido - 2, a.fOlvido + 14);
  const aCamara = tramo(t, a.fPaso - 6, a.fPaso + 2, ease);
  const mira = (t > a.fOlvido + 6 ? Math.sin((t - a.fOlvido) / 9) : 0) * (1 - aCamara);
  const sx = xMundo + cam;
  return (
    <>
      <div style={{ position: "absolute", left: cam, top: 0, width: 1080, height: 1920 }}>
        <LivingFondo dia={1} />
        {sube < 0.5 ? (
          <MatuteSillon tablet={false} dy={-70 * sube} g={{ parpado: 0.85, mira: [4, 4] }} brazoD={brazoNatural(1, [150, 640 - 40 * sube])} brazoI={brazoNatural(-1, [-150, 640 - 40 * sube])} />
        ) : (
          <>
            <SillonAtras />
            <SillonFrente />
          </>
        )}
        <TabletDorso x={640} y={1215} ancho={170} rot={-6} />
      </div>
      <div style={{ position: "absolute", left: cam - 1080, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
        <Cocina />
        <Llaves />
      </div>
      {sube >= 0.5 ? (
        <div style={{ position: "absolute", inset: 0 }}>
          <MatuteDePie x={sx} top={lerp(530, 470, (sube - 0.5) * 2)} t={t} camina={andando} rasca={tramo(t, a.fOlvido + 10, a.fOlvido + 20)} giro={camina > 0 && camina < 1 ? -0.5 : 0.6 * mira} g={{ parpado: 0.85, mira: [camina > 0 && camina < 1 ? -10 : 10 * mira, 2 - 2 * aCamara], ceno: (0.2 + 0.4 * olvida) * (1 - aCamara), sorpresa: 0.7 * aCamara, boca: { apertura: 0.1 * olvida, curva: 2 - 4 * olvida, ancho: 30 } }} />
        </div>
      ) : null}
      <Globo x={sx + 150} y={430} o={tramo(t, a.fBuscar - 2, a.fBuscar + 6)} olvida={olvida} f={t} />
    </>
  );
};

const LlavesEsc: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const a = useLlavesAccion();
  return (
    <AbsoluteFill>
      <EscenaLlaves t={f} a={a} dur={duracion} />
      <AbsoluteFill style={{ background: "#FFF6E0", opacity: 0.5 * (1 - tramo(f, 0, 10)), pointerEvents: "none" }} />
      <Chip texto="Día 3" x={540} y={190} o={tramo(f, 2, 10) * (1 - tramo(f, a.fLlega - 4, a.fLlega + 4))} borde={M.ambar} tam={40} />
      <Sfx archivo="pajaros" en={2} volumen={0.12} />
      <Sfx archivo="pop" en={a.fBuscar} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 6. Pausa: la memoria de trabajo ----------
const POSE_COCINA_X = 520; // pantalla
const PoseCongeladaCocina: React.FC = () => (
  <>
    <Cocina />
    <Llaves />
    <MatuteDePie x={POSE_COCINA_X} top={470} t={0} rasca={1} g={{ parpado: 0.85, mira: [0, 0], sorpresa: 0.7, boca: { apertura: 0.1, curva: -2, ancho: 30 } }} giro={0} />
    <Globo x={POSE_COCINA_X + 150} y={430} o={1} olvida={1} f={0} />
  </>
);
const CABEZA_COCINA: P2 = [POSE_COCINA_X, 470 + 230 * Kp];

const Memoria: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fMem = useMomento("memoria", 0.2);
  const fPerj = useMomento("falta", 0.05);
  const fMant = useMomento("sostiene", 0.5);
  const fInstr = useMomento("instruccion", 0.6);
  const fUsas = useMomento("peor", 0.9);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  // la nota "Buscar las llaves" se sostiene con un bucle; con falta de sueño el bucle se corta y la nota pierde estabilidad
  const pierde = tramo(f, fInstr, fUsas + 20);
  const temblor = pierde * Math.sin(f / 1.7) * 6;
  const parpadeo = pierde > 0.2 ? 0.55 + 0.45 * Math.abs(Math.sin(f / 4.3)) : 1;
  const opacNota = (1 - 0.72 * pierde) * parpadeo;
  const huecos = 6 * pierde; // segmentos que faltan en el bucle
  const NOTA: P2 = [420, 560];
  return (
    <AbsoluteFill>
      <Zoom origen={CABEZA_COCINA} escala={1 + 2.4 * panel}>
        <PoseCongeladaCocina />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="Memoria de trabajo" x={540} y={250} aparece={fMem} color={M.celeste} tamano={52} />
        <div style={{ position: "absolute", left: 230, top: 380 }}>
          <Cerebro ancho={640} />
        </div>
        <Actividad x={230} y={380} ancho={640} intensidad={0.8} />
        {/* zona frontal (adelante del cerebro) */}
        <div style={{ position: "absolute", left: NOTA[0], top: NOTA[1], width: 330, height: 260, translate: "-50% -50%", borderRadius: "50%", background: "radial-gradient(circle, rgba(77,212,236,0.35) 0%, rgba(77,212,236,0) 70%)", opacity: tramo(f, fMem - 4, fMem + 6) }} />
        {/* bucle que mantiene activa la instrucción */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: tramo(f, 4, 14) }}>
          {Array.from({ length: 12 }, (_, i) => {
            if (i < huecos * 2 && i % 2 === 0) return null;
            if (i < huecos && i % 2 === 1) return null;
            const a0 = (i / 12) * Math.PI * 2 + f / 14;
            const a1 = a0 + (Math.PI * 2) / 12 - 0.12;
            const R = 190;
            return <path key={i} d={`M ${NOTA[0] + Math.cos(a0) * R} ${NOTA[1] + Math.sin(a0) * R * 0.62} A ${R} ${R * 0.62} 0 0 1 ${NOTA[0] + Math.cos(a1) * R} ${NOTA[1] + Math.sin(a1) * R * 0.62}`} stroke={M.celeste} strokeWidth={8} fill="none" strokeLinecap="round" />;
          })}
        </svg>
        {/* la nota temporal */}
        <div style={{ position: "absolute", left: NOTA[0] + temblor, top: NOTA[1], translate: "-50% -50%", rotate: `${-4 + temblor * 0.6}deg`, opacity: tramo(f, 6, 14) }}>
          <div style={{ padding: "22px 28px", background: `rgba(255,224,110,${opacNota.toFixed(2)})`, border: `4px ${pierde > 0.6 ? "dashed" : "solid"} rgba(255,224,110,${Math.max(0.6, opacNota).toFixed(2)})`, borderRadius: 6, boxShadow: "0 10px 26px rgba(0,0,0,0.35)", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: `rgba(40,30,10,${Math.max(0.25, opacNota).toFixed(2)})`, whiteSpace: "nowrap", filter: `blur(${(2.2 * pierde).toFixed(1)}px)` }}>
            🔑 Buscar las llaves
          </div>
        </div>
        <Chip texto="Falta de sueño" x={540} y={900} o={tramo(f, fPerj - 4, fPerj + 4) * (1 - tramo(f, fMant - 6, fMant))} borde={M.coral} tam={30} />
        <div style={{ position: "absolute", left: 120, right: 120, top: 960, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 38, color: M.tinta, opacity: tramo(f, fMant - 4, fMant + 4) }}>
          Mantiene activa una instrucción
          <div style={{ fontSize: 30, color: COLOR.tintaSuave, marginTop: 8 }}>mientras la usás</div>
        </div>
        <Chip texto="Cuesta sostenerla" x={540} y={1170} o={tramo(f, fUsas - 4, fUsas + 6)} borde={M.ambar} tam={34} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 7. Consecuencia: vuelve al sillón sin las llaves ----------
const Sillon: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fVuelve = useMomento("vuelve", 0.1);
  const fTodavia = useMomento("llaves", 0.5);
  const baja = tramo(f, 0, 7, ease);
  const hombros = tramo(f, 4, 12, ease) * (1 - tramo(f, fVuelve + 2, fVuelve + 10, ease));
  const camina = tramo(f, fVuelve + 6, fTodavia + 16);
  const x = lerp(POSE_COCINA_X, 1300, camina);
  const empuje = tramo(f, fTodavia + 4, duracion - 4, ease);
  return (
    <AbsoluteFill>
      <Zoom origen={LLAVES} escala={1 + 0.9 * empuje}>
        <Cocina />
        <Llaves resaltar={tramo(f, fTodavia + 10, fTodavia + 20)} />
        <MatuteDePie
          x={x}
          top={470}
          t={f}
          camina={camina > 0 && camina < 1 ? 1 : 0}
          giro={camina > 0 ? 0.5 : 0}
          g={{ parpado: 0.85, mira: [camina > 0 ? 10 : 0, 2], ceno: 0.2, sorpresa: 0.4 * hombros }}
          rasca={1 - baja}
          brazoD={hombros > 0 ? mezclarBrazo(mezclarBrazo(RASCA_D, REPOSO_D, baja), SHRUG_D, hombros) : undefined}
          brazoI={hombros > 0 ? mezclarBrazo(REPOSO_I, SHRUG_I, hombros) : undefined}
        />
        <Globo x={POSE_COCINA_X + 150} y={430} o={1 - tramo(f, 0, 10)} olvida={1} f={f} />
      </Zoom>
      <Sfx archivo="ding" en={fTodavia + 12} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- 8. Próximo problema: a oscuras, "alguien" en el rincón ----------
const Intriga: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fApaga = useMomento("apaga", 0.2);
  const fRincon = useMomento("rincon", 0.5);
  const fMirando = useMomento("mirando", 0.8);
  const oscuro = tramo(f, fApaga + 4, fApaga + 6);
  const acerca = tramo(f, fRincon - 4, duracion - 6, Easing.inOut(Easing.quad));
  const fTarjeta = duracion - 46;
  const tarjeta = useResorte(fTarjeta, { damping: 13 });
  const alerta = tramo(f, fMirando - 6, fMirando + 2);
  const brillo = f > fRincon + 6 ? 0.4 + 0.6 * Math.max(0, Math.sin(f / 7)) : 0;
  return (
    <AbsoluteFill style={{ background: "#03060C" }}>
      <Zoom origen={[990, 980]} escala={1 + 1.1 * acerca}>
        <LivingFondo />
        <MatuteSillon g={{ parpado: 0.75 + 0.45 * alerta, mira: [12 * alerta, 8 - 8 * alerta], sorpresa: alerta }} ojosRojos={0.6} />
        {/* se apaga la luz: queda solo la luna de la ventana */}
        <AbsoluteFill style={{ background: "radial-gradient(circle at 440px 380px, rgba(6,10,22,0.55) 0%, rgba(3,6,12,0.9) 45%)", opacity: oscuro }} />
        {/* el perchero, a contraluz, parece una figura */}
        <div style={{ position: "absolute", inset: 0, opacity: oscuro, filter: "brightness(0.14) drop-shadow(0 0 5px rgba(120,170,255,0.75))" }}>
          <Perchero x={950} />
        </div>
        {/* un reflejo a la altura de la "cara" */}
        <div style={{ position: "absolute", left: 968, top: 862, width: 12, height: 12, borderRadius: 6, background: "#DDE8FF", boxShadow: "0 0 18px 6px rgba(200,220,255,0.7)", opacity: oscuro * brillo }} />
      </Zoom>
      {f >= fTarjeta ? <Tarjeta arriba="PARTE TRES" abajo="¿Eso se movió?" e={tarjeta} y={360} /> : null}
      <Sfx archivo="pop" en={fApaga + 4} volumen={0.2} />
      <Sfx archivo="tictac" en={fRincon} volumen={0.12} />
      <Sfx archivo="golpe" en={fTarjeta} volumen={0.15} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="SEGUINOS PARA NO PERDERTE LA *PARTE 3*" />;

export const ESCENAS_MATUTE_2: Record<string, React.FC<PropsEscena>> = {
  "matute2/adelanto": Adelanto,
  "matute2/video": Video,
  "matute2/microsueno": Microsueno,
  "matute2/fragmento": Fragmento,
  "matute2/llaves": LlavesEsc,
  "matute2/memoria": Memoria,
  "matute2/sillon": Sillon,
  "matute2/intriga": Intriga,
  "matute2/redes": Redes,
};

// (exportado para reutilizar el encuadre en las próximas partes)
export { MatuteSillon, MatuteDePie, mezclar, caraDe, Chip, Tarjeta, Panel, Actividad, S, TABLET, MANO_TABLET, CABEZA_S, REPOSO_D, REPOSO_I, Kp };
export type { Gesto };
