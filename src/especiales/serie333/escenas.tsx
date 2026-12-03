// «3:33», capítulo 1 (ficción, segunda persona). El brownie → los relojes frenados → el timbre → la mirilla → la nota → la risa → A/B.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Sfx, tramo, useBocaEntre, useFinDePalabra, useFundidoFinal, useMomento } from "../comun";
import { Aberracion, Barrido, Brillo, Encuadre, FantasmaSubliminal, ManoPOV, Migas, Mirilla, Noche, NotaPapel, Ondas, OpcionesAB, Parpadeo, Recuadro, RelojDigital, Sacudida, VOTOS_AB, VotosAB, claves, momentoVoto, titilar, useMordiscos } from "../kit";
import { MatuteSillon } from "../matute/ep2";
import { Mano, brazoNatural, posMano } from "../ojos-rojos/personajes";
import { Plato } from "../brownie/arte";
import { AZUL_NOCHE, BrownieMordido, CierreSerie, EscenaLivingMini, EscenaPlatoMini, Felpudo, FondoDecision, LivingNoche, LuzTeleLiving, MIRILLA_PUERTA, PLATO_PASILLO, PasilloEdificio, PlanoMicroondas, PlanoMovil, PlanoRelojPared, PreguntaDecision, PuertaDepto, SILLON, SillonVacio, TELE, TituloSerie } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// =====================================================================================
// 1. Brownie: título, Matute te ofrece el plato, primer plano de tu mano comiéndolo entero
// =====================================================================================
const Brownie: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMatute = useMomento("matute", 0.2);
  const fDa = useMomento("da un brownie", 0.25);
  const fRegalo = useMomento("regalo", 0.35);
  const fMitad = useMomento("mitad", 0.6);
  const fComes = useMomento("te lo comes", 0.74);
  const fEntero = useMomento("entero", 0.88);
  const negro = useFundidoFinal(14);
  const pov = f >= fComes;

  // ---- living: Matute levanta el plato y te lo ofrece ----
  // las dos manos agarran el borde del plato: primero en la falda, después lo levanta hacia vos
  const ofrece = tramo(f, fDa, fDa + 18);
  const yManos = lerp(610, 480, ofrece);
  const bD = brazoNatural(1, [122, yManos]);
  const bI = brazoNatural(-1, [-122, yManos]);
  const mD = posMano(1, bD);
  const mI = posMano(-1, bI);
  const escPlato = 1 + 0.22 * ofrece;
  const centroPlato: P2 = [440 + (mD[0] + mI[0]) / 2, 600 + (mD[1] + mI[1]) / 2 + 8];
  const habla = useBocaEntre(fRegalo, fMitad + 16);
  const boca = { apertura: 0.06 + 0.5 * habla, curva: 7, ancho: 32 };
  const oTitulo = tramo(f, 2, 12) * (1 - tramo(f, fMatute - 6, fMatute + 4));
  const zoomLiving = lerp(1.06, 1.16, tramo(f, 0, fComes, Easing.out(Easing.quad)));

  // ---- primer plano: tres mordiscos ----
  const { duracion } = useEscena();
  // cada mordisco: la mano baja hacia la boca (abajo, fuera de cuadro) y vuelve; después del último sale de cuadro
  const { golpes: mordiscos, acerca, mordidas, salida: bajaMano } = useMordiscos(fComes + 4, Math.max(fEntero + 6, duracion - 22));
  const manoPOV: P2 = mezP([600, 1100], [560, 2010], acerca);

  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      {!pov ? (
        <Encuadre centro={[565, 960]} zoom={zoomLiving} pulso={3}>
          <LivingNoche lampara={1} tele={1} horas={11} programa />
          <MatuteSillon
            tablet={false}
            brazoD={bD}
            brazoI={bI}
            ojosRojos={0.35}
            g={{ mira: [0, 2], boca, ceno: -0.2 }}
            extra={{ cabeza: Math.sin(f / 40) * 1.5 }}
          />
          <div style={{ position: "absolute", left: centroPlato[0] - 145 * escPlato, top: centroPlato[1] - 0.295 * 290 * escPlato }}>
            <Plato porciones={1} ancho={290 * escPlato} />
          </div>
          {/* manos por delante del borde del plato */}
          <div style={{ position: "absolute", left: 440 + mI[0] + 4, top: 600 + mI[1] + 4, translate: "-50% -50%" }}>
            <Mano lado={-1} tam={64} rot={-80} />
          </div>
          <div style={{ position: "absolute", left: 440 + mD[0] - 4, top: 600 + mD[1] + 4, translate: "-50% -50%" }}>
            <Mano lado={1} tam={64} rot={80} />
          </div>
          <Noche fuerza={0.75} luz={0.95} centro={[460, 900]} />
          <Brillo x={34} y={760} radio={520} fuerza={0.28} color="255,200,130" />
        </Encuadre>
      ) : (
        <>
          {/* fondo: el living fuera de foco */}
          <AbsoluteFill style={{ filter: "blur(16px)", scale: "1.35", transformOrigin: "540px 900px" }}>
            <LivingNoche lampara={1} tele={1} horas={11} programa />
            <SillonVacio plato={false} />
          </AbsoluteFill>
          <Noche fuerza={0.9} luz={0.75} />
          <Brillo x={120} y={700} radio={700} fuerza={0.22} color="255,200,130" />
          <div style={{ position: "absolute", inset: 0, translate: `0px ${(bajaMano * 900).toFixed(1)}px` }}>
            <ManoPOV base={[790, 2260]} mano={manoPOV} tam={1.45 * (1 + 0.5 * acerca)} anchoObjeto={96 * 2.6} altoObjeto={68 * 2.6} objeto={<BrownieMordido mordidas={mordidas} escala={2.6} id="bm-pov" />} />
          </div>
          {mordiscos.map((m, i) => (
            <Migas key={i} x={600} y={1250} desde={m + 9} semilla={`mg${i}`} tam={1.6} />
          ))}
          {mordiscos.map((m, i) => (
            <Sfx key={i} archivo="mordida" en={m + 6} volumen={0.45} />
          ))}
        </>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 45% at 50% 22%, rgba(2,4,10,0.92), rgba(2,4,10,0.55) 70%)", opacity: oTitulo }} />
      <TituloSerie capitulo={1} o={oTitulo} desde={2} y={190} />
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
      <Sfx archivo="drone" en={0} volumen={0.18} />
      <Sfx archivo="golpegrave" en={2} volumen={0.4} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 2. Despertar: parpadeo, living iluminado por la tele con estática, el sillón vacío
// =====================================================================================
const Despertar: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTele = useMomento("tele", 0.35);
  const fMatute = useMomento("matute no", 0.7);
  const abierto = claves(f, [[0, 0], [8, 0.45], [16, 0.3], [22, 0.05], [30, 0.6], [46, 1]]);
  const foco = 1 - tramo(f, 20, 50);
  const aTele = tramo(f, fTele - 4, fTele + 16);
  const aSillon = tramo(f, fMatute - 6, fMatute + 18);
  let centro: P2 = [540, 980];
  centro = mezP(centro, [TELE[0] - 60, TELE[1] - 40], aTele);
  centro = mezP(centro, [SILLON[0], 960], aSillon);
  const zoom = lerp(lerp(1.08, 1.55, aTele), 1.25, aSillon);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <AbsoluteFill style={{ filter: foco > 0.02 ? `blur(${(foco * 12).toFixed(1)}px)` : undefined }}>
        <Encuadre centro={centro} zoom={zoom} pulso={5}>
          <LivingNoche lampara={0} tele={1} horas={3.55} />
          <SillonVacio />
          <Noche fuerza={1} luz={0.82} centro={[TELE[0] - 200, 1100]} />
          <LuzTeleLiving />
        </Encuadre>
      </AbsoluteFill>
      <Parpadeo abierto={abierto} />
      <Sfx archivo="estatica" en={0} volumen={0.12} />
      <Sfx archivo="drone" en={10} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 3. Relojes: pared, celular y microondas (tres cortes, todos 3:33)
// =====================================================================================
const Relojes: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCel = useMomento("celular", 0.36);
  const fMicro = useMomento("microondas", 0.7);
  const plano = f < fCel ? 0 : f < fMicro ? 1 : 2;
  const inicio = [0, fCel, fMicro][plano];
  const golpe = 1 + 0.12 * (1 - tramo(f, inicio, inicio + 8, Easing.out(Easing.cubic)));
  const enciende = tramo(f, fCel + 4, fCel + 9);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <Encuadre centro={[540, 900]} zoom={golpe * lerp(1, 1.06, tramo(f, inicio, inicio + 90))} pulso={3}>
        {plano === 0 ? <PlanoRelojPared f={f} /> : plano === 1 ? <PlanoMovil f={f} enciende={enciende} /> : <PlanoMicroondas f={f} />}
      </Encuadre>
      <Sfx archivo="tictac" en={2} volumen={0.3} duracion={Math.max(10, fCel - 4)} />
      <Sfx archivo="golpegrave" en={fCel - 1} volumen={0.35} />
      <Sfx archivo="vibracion" en={fCel + 3} volumen={0.25} />
      <Sfx archivo="golpegrave" en={fMicro - 1} volumen={0.35} />
      <Sfx archivo="pitido" en={fMicro + 4} volumen={0.12} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 4. Espera: los tres relojes quietos mientras el contador avanza; el brownie desdobla la imagen
// =====================================================================================
const Espera: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDos = useMomento("dos", 0.18);
  const fCinco = useMomento("cinco", 0.28);
  const fNo = useMomento("no se mueven", 0.4);
  const fBrownie = useMomento("brownie", 0.65);
  const fPasar = useMomento("pasar", 0.88);
  const minutos = f < fDos ? 1 : f < fCinco ? 2 : 5;
  const salto = [fDos, fCinco].filter((x) => f >= x);
  const ultimo = salto.length ? salto[salto.length - 1] : -100;
  const temblor = 1 - tramo(f, ultimo, ultimo + 10);
  const alarma = tramo(f, fNo, fNo + 6) * (1 - tramo(f, fNo + 26, fNo + 40));
  const viaje = tramo(f, fBrownie - 4, fBrownie + 14) * (1 - 0.6 * tramo(f, fPasar, fPasar + 30));
  const respira = 1 + 0.015 * Math.sin(f / 12) * tramo(f, fPasar - 6, fPasar + 10);
  const paneles = (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: "rgba(244,247,251,0.75)" }}>ESPERANDO</div>
        <div style={{ scale: String(1 + 0.12 * temblor) }}>
          <RelojDigital texto={`0${minutos}:00`} alto={96} color="#F4F7FB" brillo={0.5} />
        </div>
      </div>
      <Recuadro y={390} centro={[540, 830]} zoom={0.4}>
        <PlanoRelojPared f={f} tiembla={1} />
      </Recuadro>
      <Recuadro y={690} centro={[555, 660]} zoom={0.62}>
        <PlanoMovil f={f} enciende={1} />
      </Recuadro>
      <Recuadro y={990} centro={[640, 920]} zoom={0.58}>
        <PlanoMicroondas f={f} />
      </Recuadro>
      {/* los 3:33 se ponen rojos de alarma */}
      <AbsoluteFill style={{ background: `rgba(255,40,40,${(0.16 * alarma).toFixed(3)})`, mixBlendMode: "screen", pointerEvents: "none" }} />
    </>
  );
  return (
    <AbsoluteFill style={{ background: AZUL_NOCHE }}>
      <Sacudida golpes={[fDos, fCinco]} fuerza={6}>
        <Aberracion px={viaje * (9 + 3 * Math.sin(f / 5))} id="ab-espera">
          <AbsoluteFill style={{ scale: String(respira * (1 + 0.02 * viaje * Math.sin(f / 9))), rotate: `${(viaje * 1.2 * Math.sin(f / 16)).toFixed(2)}deg` }}>{paneles}</AbsoluteFill>
        </Aberracion>
      </Sacudida>
      <AbsoluteFill style={{ background: "rgba(90,40,200,0.25)", mixBlendMode: "screen", opacity: viaje * (0.7 + 0.3 * Math.sin(f / 9)), pointerEvents: "none" }} />
      <Sfx archivo="tictac" en={0} volumen={0.2} duracion={fNo} />
      <Sfx archivo="golpegrave" en={fDos} volumen={0.3} />
      <Sfx archivo="golpegrave" en={fCinco} volumen={0.3} />
      <Sfx archivo="whoosh" en={fBrownie - 2} volumen={0.25} />
      <Sfx archivo="latido" en={fPasar - 4} volumen={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 5. Timbre: la puerta al fondo del pasillo; el timbre en anillos
// =====================================================================================
const Timbre: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTimbre = useMomento("timbre", 0.3);
  const fUna = useMomento("una sola vez", 0.6);
  const luz = titilar(f, 5, 0.2);
  return (
    <AbsoluteFill style={{ background: "#05070F" }}>
      <Sacudida golpes={[fTimbre + 2]} fuerza={14}>
        <Encuadre centro={[540, 980]} zoom={lerp(1.0, 1.12, tramo(f, fUna, fUna + 60))} pulso={4}>
          <PuertaDepto luzPasillo={luz} />
          <Noche fuerza={0.8} luz={0.9} centro={[540, 1000]} />
        </Encuadre>
      </Sacudida>
      <Ondas x={540} y={980} desde={fTimbre + 2} hasta={fTimbre + 30} color="255,226,170" radio={760} periodo={18} cantidad={4} grosor={10} />
      <Sfx archivo="timbre" en={fTimbre + 2} volumen={0.5} />
      <Sfx archivo="drone" en={0} volumen={0.15} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 6. Mirilla: te acercás a la puerta y mirás; el pasillo vacío con el tubo que parpadea
// =====================================================================================
const Mirada: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMirilla = useMomento("mirilla", 0.4);
  const fParpadea = useMomento("parpadea", 0.8);
  const acerca = tramo(f, 0, fMirilla + 8, Easing.in(Easing.quad));
  const abre = tramo(f, fMirilla + 2, fMirilla + 16, Easing.out(Easing.cubic));
  const fallas = 0.25 + 0.75 * tramo(f, fParpadea - 4, fParpadea + 4);
  const luz = titilar(f, 3, fallas);
  return (
    <AbsoluteFill style={{ background: "#020305" }}>
      {abre < 1 ? (
        <AbsoluteFill style={{ opacity: 1 - abre }}>
          <Encuadre centro={mezP([540, 980], MIRILLA_PUERTA, acerca)} zoom={lerp(1, 7, acerca)} pulso={3} paso={1 - acerca * 0.8}>
            <PuertaDepto luzPasillo={titilar(f, 5, 0.2)} />
            <Noche fuerza={0.8} luz={0.9} centro={[540, 1000]} />
          </Encuadre>
        </AbsoluteFill>
      ) : null}
      {abre > 0 ? (
        <AbsoluteFill style={{ opacity: abre }}>
          <Mirilla abre={0.25 + 0.75 * abre} centro={[540, 900]} radio={480}>
            <Encuadre centro={[540, 860]} zoom={1} pulso={3}>
              <PasilloEdificio luz={luz} plato={false} />
            </Encuadre>
          </Mirilla>
        </AbsoluteFill>
      ) : null}
      <Sfx archivo="pasos" en={4} volumen={0.3} />
      <Sfx archivo="roce" en={fMirilla} volumen={0.15} />
      <Sfx archivo="fluor" en={fMirilla + 10} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 7. Plato: la mirilla baja al piso (plato, brownie y nota) e inserto de la nota escrita a mano
// =====================================================================================
const PlatoEsc: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPiso = useMomento("piso", 0.1);
  const fPlato = useMomento("hay un plato", 0.3);
  const fOtro = useMomento("otro brownie", 0.5);
  const fNota = useMomento("nota", 0.68);
  const fPase = useMomento("pase", 0.9);
  const baja = tramo(f, fPiso - 4, fPlato + 6, ease);
  const inserto = f >= fNota + 2;
  const avance = tramo(f, fNota + 8, Math.max(fNota + 30, fPase + 6), (x) => x);
  const brillo = tramo(f, fOtro, fOtro + 8) * (1 - tramo(f, fOtro + 24, fOtro + 40));
  const luz = titilar(f, 3, 0.5);
  return (
    <AbsoluteFill style={{ background: "#020305" }}>
      {!inserto ? (
        <Mirilla abre={1} centro={[540, 900]} radio={480}>
          <Encuadre centro={[540, lerp(860, PLATO_PASILLO[1] - 40, baja)]} zoom={lerp(1, 1.3, tramo(f, fPlato, fOtro + 20))} pulso={3}>
            <PasilloEdificio luz={luz} plato />
            <Brillo x={PLATO_PASILLO[0] + 40} y={PLATO_PASILLO[1] - 60} radio={240} fuerza={0.5 * brillo} color="255,197,61" />
          </Encuadre>
        </Mirilla>
      ) : (
        <AbsoluteFill>
          <Felpudo />
          <Encuadre centro={[540, 900]} zoom={lerp(1.08, 1.16, tramo(f, fNota, fNota + 120))} pulso={3}>
            <div style={{ position: "absolute", left: 540, top: 900, translate: "-50% -50%" }}>
              <NotaPapel texto="Para cuando se te pase" avance={avance} ancho={800} rot={-4} tamano={112} />
            </div>
          </Encuadre>
          <Noche fuerza={0.6} luz={lerp(0.7, 1, luz)} centro={[540, 900]} />
          <Brillo x={540} y={500} radio={800} fuerza={0.18 * luz} color="225,255,225" />
        </AbsoluteFill>
      )}
      <Sfx archivo="golpegrave" en={fPlato} volumen={0.3} />
      <Sfx archivo="golpegrave" en={fNota + 2} volumen={0.35} />
      <Sfx archivo="roce" en={fNota + 8} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 8. Risa: giro brusco hacia el living oscuro; la risa sale del sillón vacío
// =====================================================================================
const Risa: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDetras = useMomento("detras", 0.05);
  const fRie = useMomento("rie", 0.3);
  const fRisa = useMomento("risa de matute", 0.55);
  const fNoEsta = useMomento("pero matute", 0.8);
  const giro = tramo(f, fDetras + 2, fDetras + 14);
  const negro = useFundidoFinal(8);
  const aSillon = tramo(f, fNoEsta - 4, fNoEsta + 30, Easing.out(Easing.quad));
  const picoTele = tramo(f, fNoEsta, fNoEsta + 6) * (1 - tramo(f, fNoEsta + 10, fNoEsta + 30));
  const living = (
    <Encuadre centro={mezP([600, 1000], [SILLON[0] + 40, 1040], aSillon)} zoom={lerp(1.1, 1.45, aSillon)} pulso={5}>
      <LivingNoche lampara={0} tele={1} horas={3.55} />
      <SillonVacio />
      <FantasmaSubliminal desde={fRisa + 8} duracion={8}>
        <MatuteSillon tablet={false} ojosRojos={0} g={{ mira: [0, 0], boca: { apertura: 0.3, curva: 14, ancho: 44 } }} />
      </FantasmaSubliminal>
      <Noche fuerza={1} luz={0.75 + 0.2 * picoTele} centro={[SILLON[0], 1000]} />
      <LuzTeleLiving fuerza={1 + 1.5 * picoTele} />
    </Encuadre>
  );
  const puerta = (
    <Encuadre centro={[540, 960]} zoom={1.25} pulso={4}>
      <PuertaDepto luzPasillo={titilar(f, 5, 0.3)} />
      <Noche fuerza={0.8} luz={0.9} />
    </Encuadre>
  );
  return (
    <AbsoluteFill style={{ background: "#020305" }}>
      {giro < 1 ? <Barrido u={giro} dir={-1}>{puerta}</Barrido> : null}
      {giro > 0 ? (
        <AbsoluteFill style={{ translate: `${(-1300 * (1 - ease(giro))).toFixed(1)}px 0px`, filter: giro < 0.98 ? `blur(${(Math.sin(Math.PI * giro) * 26).toFixed(1)}px)` : undefined }}>{living}</AbsoluteFill>
      ) : null}
      <Ondas x={SILLON[0]} y={900} desde={fRie} hasta={fNoEsta} color="230,235,255" radio={380} periodo={40} cantidad={3} grosor={4} />
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
      <Sfx archivo="whoosh" en={fDetras + 2} volumen={0.35} />
      <Sfx archivo="susurro" en={fRie} volumen={0.3} />
      <Sfx archivo="estatica" en={fDetras + 8} volumen={0.1} />
      <Sfx archivo="golpegrave" en={fNoEsta} volumen={0.4} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 9. Decisión: ¿Qué hacés? Tarjetas A y B
// =====================================================================================
const OPCION_A = { texto: "Abrís la puerta y agarrás el plato", ilustracion: <EscenaPlatoMini />, color: "#FFC53D" };
const OPCION_B = { texto: "Te das vuelta y vas al living", ilustracion: <EscenaLivingMini />, color: "#4DD4EC" };
const Decision: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fA = useMomento("la a", 0.2);
  const fB = useMomento("o la b", 0.6);
  return (
    <AbsoluteFill>
      <FondoDecision />
      <PreguntaDecision o={tramo(f, 2, 10)} texto="¿QUÉ HACÉS?" />
      <OpcionesAB a={OPCION_A} b={OPCION_B} desdeA={fA} desdeB={fB} y={400} alto={420} separacion={44} ancho={780} />
      <Sfx archivo="golpegrave" en={2} volumen={0.35} />
      <Sfx archivo="pop" en={fA} volumen={0.3} />
      <Sfx archivo="pop" en={fB} volumen={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 10. Cierre: «Comentá A o B» (votos que entran) y luego las redes del canal
// =====================================================================================
const Cierre: React.FC<PropsEscena> = () => {
  const fComenta = useMomento("comenta", 0.05);
  const fFin = useFinDePalabra("dos", 0.5);
  return (
    <AbsoluteFill>
      <FondoDecision />
      <PreguntaDecision o={1} texto="¿QUÉ HACÉS?" />
      <OpcionesAB a={OPCION_A} b={OPCION_B} desdeA={-20} desdeB={-20} y={400} alto={420} separacion={44} ancho={780} />
      <VotosAB desde={fComenta} />
      {VOTOS_AB.map((_, i) => (
        <Sfx key={i} archivo="notificacion" en={momentoVoto(fComenta, i)} volumen={0.07} />
      ))}
      <CierreSerie desde={fFin + 4} proximo={2} llamada={["Seguinos para ver", "cómo sigue"]} />
      <Sfx archivo="ding" en={fFin + 6} volumen={0.15} />
    </AbsoluteFill>
  );
};

export const ESCENAS_SERIE333: Record<string, React.FC<PropsEscena>> = {
  "serie333/brownie": Brownie,
  "serie333/despertar": Despertar,
  "serie333/relojes": Relojes,
  "serie333/espera": Espera,
  "serie333/timbre": Timbre,
  "serie333/mirilla": Mirada,
  "serie333/plato": PlatoEsc,
  "serie333/risa": Risa,
  "serie333/decision": Decision,
  "serie333/cierre": Cierre,
};
