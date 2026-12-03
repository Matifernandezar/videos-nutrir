// «Todos los hongos son comestibles… algunos, una sola vez» (Plato Lógico).
// Estructura: cocina luminosa (Matute con delantal, pizza y tres hongos casi iguales) → primer plano de los tres →
// pausa en el panel azul: qué cambia adentro → psilocibina se saca el «abrigo» (fosfato), se pone la máscara de serotonina
// y entra al 5-HT2A → el «gerente» (red por defecto) se duerme → cables de colores por la corteza (fiesta neuronal) →
// giro: el hongo rojo pixelado de videojuego es una trampa (muscimol → GABA) → gemelos marrones (Psilocybe vs. Galerina;
// champiñón vs. Amanita phalloides) → amatoxinas que resisten el hervor y traban la fábrica de proteínas del hígado →
// Matute tira la canasta del bosque por la ventana y agarra la bandeja del súper → cierre con redes.
// Regla editorial: sin consumo ni recolección; humor solo de cocina.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { AvisoInformativo } from "../ketamina/escenas";
import { M, MarcoPausa } from "../matute/arte";
import { MatuteDePie, Panel, REPOSO_D, REPOSO_I, type Gesto } from "../matute/ep2";
import { Mano, brazoNatural, mezclarBrazo, posMano, type Brazo } from "../ojos-rojos/personajes";
import {
  Aberracion, Alerta, Amatoxina, BandejaSuper, CablesCerebro, Canasta, CerebroDetallado, CURVA, Destello, Estallido, Estrellas, FOSFATO_IDS, Gerente,
  GloboHabla, Hongo, HongoPixel, LupaAumento, Mascara, Microondas, MoleculaBolas, MUSCIMOL_ATOMOS, MUSCIMOL_ENLACES, NodoRed, Ondas, Pildora, Placa,
  PSILOCIBINA_ATOMOS, PSILOCIBINA_ENLACES, ReceptorMembrana, Sacudida, Sarten, Sello, Tachado, Termometro, arco, estiloEntrada, lerp, tramoK,
  type CaraHongo,
} from "../kit";
import { Bosque, CocinaClara, CuchilloG, FabricaHigado, HigadoIcono, MESADA_Y, MesadaIsla, PantallaRetro, Pizza, SUELO_RETRO, TablaPicar, VENTANA, bocaPolimerasa } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const DELANTAL = "#F4F7FB";

// ---------- Matute detrás de la isla de la cocina ----------
const MAT = { x: 540, top: 470 };
const K = 560 / 600;
const enP = (u: P2): P2 => [MAT.x + u[0] * K, MAT.top + (u[1] + 40) * K];
const aU = (p: P2): P2 => [(p[0] - MAT.x) / K, (p[1] - MAT.top) / K - 40];
const MANO_PIZZA = brazoNatural(-1, aU([420, 1060]));
const MANO_CUCHILLO = brazoNatural(1, aU([690, 1030]));
const SOBRE = MESADA_Y - 26; // donde apoyan las cosas sobre la mesada
const TABLA_X = 820;
const HONGOS_X = [720, 820, 920];
const ESPECIES_TRES = ["champinon", "psilocybe", "phalloides"] as const;

type EstadoCocina = {
  g?: Gesto;
  bI?: Brazo;
  bD?: Brazo;
  cuchillo?: boolean;
  sudor?: number;
  abierta?: number;
  caras?: (CaraHongo | undefined)[];
  hongos?: boolean;
  rodajas?: number;
  canasta?: { p: P2; rot?: number; escala?: number; o?: number } | null;
  bandeja?: { p: P2; rot?: number } | null;
  manoIzqSobre?: boolean; // dibuja la mano izquierda por delante (agarra la canasta)
  manoDerSobre?: boolean; // dibuja la mano derecha por delante (agarra la bandeja)
};
const MundoCocina: React.FC<EstadoCocina> = ({ g = {}, bI = MANO_PIZZA, bD = MANO_CUCHILLO, cuchillo = true, sudor = 0, abierta = 0, caras = ["feliz", "serio", "serio"], hongos = true, rodajas = 0, canasta = null, bandeja = null, manoIzqSobre = false, manoDerSobre = false }) => {
  const manoD = enP(posMano(1, bD));
  const manoI = enP(posMano(-1, bI));
  return (
    <>
      <CocinaClara mesada={false} abierta={abierta} />
      <MatuteDePie x={MAT.x} top={MAT.top} t={0} g={g} brazoI={bI} brazoD={bD} extra={{ delantal: DELANTAL, sudor, ojosRojos: 0 }} />
      <MesadaIsla />
      <Pizza x={300} y={SOBRE + 4} ancho={330} rodajas={rodajas} />
      {hongos ? (
        <>
          <TablaPicar x={TABLA_X} y={SOBRE} ancho={390} />
          {ESPECIES_TRES.map((e, i) => (
            <Hongo key={e} especie={e} x={HONGOS_X[i]} y={SOBRE - 14} alto={e === "champinon" ? 130 : 150} cara={caras[i]} id={`mc-${e}`} />
          ))}
        </>
      ) : null}
      {bandeja ? <BandejaSuper x={bandeja.p[0]} y={bandeja.p[1]} ancho={260} rot={bandeja.rot ?? 0} id="mc-bs" /> : null}
      {canasta ? (
        <div style={{ position: "absolute", inset: 0, opacity: canasta.o ?? 1 }}>
          <Canasta x={canasta.p[0]} y={canasta.p[1]} ancho={220 * (canasta.escala ?? 1)} rot={canasta.rot ?? 0} id="mc-can" />
        </div>
      ) : null}
      {cuchillo ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
          <g transform={`translate(${manoD[0]} ${manoD[1]})`}>
            <CuchilloG largo={150} rot={-28} />
          </g>
        </svg>
      ) : null}
      {cuchillo || manoDerSobre ? (
        <div style={{ position: "absolute", left: manoD[0], top: manoD[1], translate: "-50% -50%" }}>
          <Mano lado={1} tam={52} rot={-28} />
        </div>
      ) : null}
      {manoIzqSobre ? (
        <div style={{ position: "absolute", left: manoI[0], top: manoI[1], translate: "-50% -50%" }}>
          <Mano lado={-1} tam={52} rot={10} />
        </div>
      ) : null}
    </>
  );
};

// Cartel de texto grande (dos renglones con entrada propia).
const CartelDicho: React.FC<{ desde1: number; desde2: number }> = ({ desde1, desde2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 540, top: 330, translate: "-50% -50%", width: 960, padding: "26px 30px", borderRadius: 34, background: "rgba(10,18,32,0.93)", border: `6px solid ${M.lima}`, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, color: M.tinta, boxShadow: "0 18px 40px rgba(0,0,0,0.45)", ...estiloEntrada(f, desde1, "pop", 12) }}>
      <div style={{ fontSize: 52, lineHeight: 1.1 }}>«TODOS LOS HONGOS SON COMESTIBLES…</div>
      <div style={{ fontSize: 64, lineHeight: 1.15, marginTop: 10, color: M.coral, ...estiloEntrada(f, desde2, "escala", 10) }}>…ALGUNOS, UNA SOLA VEZ» 💀</div>
    </div>
  );
};

// =====================================================================================
// 1. Gancho: el dicho en la cocina
// =====================================================================================
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDicho = useMomento("dicho", 0.15);
  const fComestibles = useMomento("comestibles", 0.5);
  const fSola = useMomento("sola", 0.85);
  const susto = tramoK(f, fSola, fSola + 8, CURVA.rebote);
  const traga = Math.max(0, Math.sin(tramo(f, fSola + 10, fSola + 22) * Math.PI));
  const corte = tramo(f, 0, 14) * 0.6 + 0.4 * Math.sin(Math.min(1, f / 40) * Math.PI);
  const g: Gesto = {
    mira: [lerp(10, 0, susto), lerp(10, -2, susto)],
    sorpresa: 0.85 * susto,
    boca: { apertura: lerp(0.12, 0.34, susto) - 0.2 * traga, curva: lerp(14, -6, susto), ancho: lerp(42, 30, susto) },
  };
  const bD = mezclarBrazo(MANO_CUCHILLO, brazoNatural(1, aU([700, 1000])), corte);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fSola]} fuerza={8}>
        <Zoom origen={[620, 900]} escala={1.04 + 0.05 * tramo(f, 0, 160)}>
          <MundoCocina g={g} bD={bD} sudor={tramo(f, fSola + 4, fSola + 14)} caras={["feliz", f >= fSola ? "asustado" : "serio", f >= fSola ? "malvado" : "serio"]} />
        </Zoom>
      </Sacudida>
      {f >= fDicho - 4 ? <CartelDicho desde1={Math.min(fDicho, fComestibles - 6)} desde2={fSola} /> : null}
      <Estallido x={540} y={380} desde={fSola} color={M.coral} radio={360} />
      <Sfx archivo="roce" en={2} volumen={0.16} />
      <Sfx archivo="pop" en={Math.min(fDicho, fComestibles - 6)} volumen={0.18} />
      <Sfx archivo="golpegrave" en={fSola} volumen={0.26} />
      <Sfx archivo="duda" en={fSola + 10} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 2. Los tres en primer plano: pizza, microondas, hígado
// =====================================================================================
const BASE_TRES = 1166;
const X_TRES = [205, 540, 875];
const Tres: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTres = useMomento("tres", 0.06);
  const fPizza = useMomento("pizza", 0.25);
  const fMicro = useMomento("microondas", 0.6);
  const fHigado = useMomento("hígado", 0.92);
  const salto = Math.max(0, Math.sin(tramo(f, fPizza, fPizza + 12, (x) => x) * Math.PI));
  const salto2 = Math.max(0, Math.sin(tramo(f, fPizza + 12, fPizza + 22, (x) => x) * Math.PI)) * 0.5;
  const apaga = tramoK(f, fHigado + 6, fHigado + 12, CURVA.rebote);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fHigado + 8]} fuerza={10}>
        <div style={{ position: "absolute", inset: 0, filter: "blur(9px)" }}>
          <Zoom origen={[820, 900]} escala={1.8}>
            <CocinaClara />
          </Zoom>
        </div>
        <AbsoluteFill style={{ background: "rgba(10,18,32,0.28)" }} />
        <TablaPicar x={540} y={BASE_TRES + 12} ancho={1020} />
        <Hongo especie="champinon" x={X_TRES[0]} y={BASE_TRES - 40 * (salto + salto2)} alto={330} cara="feliz" aplasta={f > fPizza - 4 && f < fPizza ? 0.12 : -0.06 * salto} id="t-ch" />
        <Hongo especie="psilocybe" x={X_TRES[1]} y={BASE_TRES} alto={420} cara={f >= fMicro ? "mareado" : "serio"} inclina={f >= fMicro ? 4 * Math.sin(f / 7) : 0} id="t-ps" />
        <Hongo especie="phalloides" x={X_TRES[2]} y={BASE_TRES} alto={400} cara={f >= fHigado ? "malvado" : "serio"} id="t-ph" />
        {/* nombres */}
        <Pildora texto="Champiñón" x={X_TRES[0]} y={1262} desde={fTres} color={M.lima} tamano={36} />
        <Pildora texto="Psilocybe" x={X_TRES[1]} y={1262} desde={fTres + 5} color={M.violeta} tamano={36} />
        <Pildora texto="Amanita mortal" x={X_TRES[2]} y={1262} desde={fTres + 10} color={M.coral} tamano={34} />
        {/* 1: a la pizza */}
        {f >= fPizza ? (
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fPizza, "pop", 12) }}>
            <Pizza x={X_TRES[0]} y={390} ancho={250} rodajas={tramo(f, fPizza + 8, fPizza + 30) * 6} id="t-pz" />
          </div>
        ) : null}
        {/* 2: charla con el microondas */}
        {f >= fMicro ? (
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fMicro, "pop", 12) }}>
            <Microondas x={X_TRES[1]} y={420} ancho={290} hora="6:00" luzInterior={0.6} />
          </div>
        ) : null}
        <GloboHabla x={X_TRES[1] + 60} y={250} cola={[X_TRES[1] + 40, 340]} desde={fMicro + 6} tamano={30} color={M.violeta}>
          …y entonces le dije…
        </GloboHabla>
        {/* 3: hígado que se apaga */}
        {f >= fHigado ? (
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fHigado, "pop", 10) }}>
            <HigadoIcono x={X_TRES[2]} y={380} ancho={240} apagado={apaga} id="t-hi" />
          </div>
        ) : null}
        <Estallido x={X_TRES[2]} y={380} desde={fHigado + 8} color={M.coral} radio={220} />
        {/* consecuencias */}
        <Pildora texto="Va a la pizza 🍕" x={X_TRES[0]} y={530} desde={fPizza} color={M.lima} tamano={32} />
        <Pildora texto="Charla con el microondas 🌀" x={X_TRES[1]} y={610} desde={fMicro} color={M.violeta} tamano={30} />
        <Pildora texto="Te apaga el hígado 💀" x={X_TRES[2] - 20} y={530} desde={fHigado} color={M.coral} tamano={30} />
      </Sacudida>
      <Sfx archivo="pop" en={fTres} volumen={0.14} />
      <Sfx archivo="pop" en={fTres + 5} volumen={0.12} />
      <Sfx archivo="pop" en={fTres + 10} volumen={0.12} />
      <Sfx archivo="golpeblando" en={fPizza} volumen={0.2} />
      <Sfx archivo="ding" en={fPizza + 10} volumen={0.16} />
      <Sfx archivo="pitido" en={fMicro} volumen={0.12} />
      <Sfx archivo="susurro" en={fMicro + 6} volumen={0.14} duracion={30} />
      <Sfx archivo="interruptor" en={fHigado + 6} volumen={0.3} />
      <Sfx archivo="golpegrave" en={fHigado + 8} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 3. Pausa: qué cambia adentro (champiñón vs. Psilocybe)
// =====================================================================================
const Adentro: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAgua = useMomento("agua", 0.35);
  const fFibra = useMomento("fibra", 0.42);
  const fProteinas = useMomento("proteínas", 0.5);
  const fAlucinogenas = useMomento("alucinógenas", 0.72);
  const fPsilocibina = useMomento("psilocibina", 0.88);
  const panel = tramo(f, 2, 16);
  const agua = tramoK(f, fAgua, fAgua + 20, CURVA.suave);
  return (
    <AbsoluteFill>
      <Zoom origen={[TABLA_X, 1000]} escala={1 + 2 * panel}>
        <MundoCocina caras={["feliz", "serio", "serio"]} />
      </Zoom>
      <MarcoPausa opacidad={panel * (1 - tramo(f, 30, 40))} />
      <Panel o={panel}>
        <Estrellas o={0.7} cantidad={55} semilla="ho-a" />
        <Rotulo texto="¿QUÉ CAMBIA ADENTRO?" x={540} y={236} aparece={8} color={M.ambar} tamano={52} />
        {/* champiñón */}
        <div style={{ position: "absolute", inset: 0, opacity: tramo(f, 8, 18) }}>
          <Hongo especie="champinon" x={280} y={820} alto={360} cara="feliz" id="a-ch" brillo={0.3 * agua} colorBrillo={M.celeste} />
        </div>
        <Pildora texto="Champiñón" x={280} y={380} desde={10} color={M.lima} tamano={40} />
        <Pildora texto="💧 Agua" x={280} y={950} desde={fAgua} color={M.celeste} tamano={40} />
        <Pildora texto="🌾 Fibra" x={280} y={1050} desde={fFibra} color={M.ambar} tamano={40} />
        <Pildora texto="💪 Proteínas" x={280} y={1150} desde={fProteinas} color={M.turquesa} tamano={40} />
        {/* vs */}
        <div style={{ position: "absolute", left: 540, top: 700, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 64, color: M.tinta, opacity: tramo(f, 14, 22) }}>vs</div>
        {/* Psilocybe */}
        <div style={{ position: "absolute", inset: 0, opacity: tramo(f, 12, 22) }}>
          <Hongo especie="psilocybe" x={800} y={820} alto={400} cara="serio" id="a-ps" brillo={tramo(f, fAlucinogenas, fAlucinogenas + 12)} colorBrillo={M.violeta} />
        </div>
        <Pildora texto="Alucinógenos" x={800} y={380} desde={fAlucinogenas} color={M.violeta} tamano={40} />
        {f >= fPsilocibina - 2 ? (
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fPsilocibina - 2, "pop", 12) }}>
            <MoleculaBolas atomos={PSILOCIBINA_ATOMOS} enlaces={PSILOCIBINA_ENLACES} x={790} y={1090} escala={0.5} id="a-mol" opacidad={{ hO4: 0 }} brillo={0.5} colorBrillo={M.violeta} />
          </div>
        ) : null}
        <Pildora texto="Psilocibina" x={800} y={1250} desde={fPsilocibina} color={M.violeta} tamano={42} />
        <Ondas x={800} y={1080} desde={fPsilocibina} hasta={fPsilocibina + 36} color="155,138,251" radio={230} />
      </Panel>
      <Sfx archivo="rebobinar" en={2} volumen={0.14} />
      <Sfx archivo="gota" en={fAgua} volumen={0.22} />
      <Sfx archivo="pop" en={fFibra} volumen={0.14} />
      <Sfx archivo="pop" en={fProteinas} volumen={0.14} />
      <Sfx archivo="magia" en={fAlucinogenas} volumen={0.16} />
      <Sfx archivo="ding" en={fPsilocibina} volumen={0.18} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 4. La máscara: psilocibina → psilocina → máscara de serotonina → receptor 5-HT2A
// =====================================================================================
const REC: P2 = [540, 1060];
const Mascarada: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTransforma = useMomento("transforma", 0.15);
  const fPsilocina = useMomento("psilocina", 0.25);
  const fMascara = useMomento("máscara", 0.45);
  const fEngana = useMomento("engaña", 0.65);
  const fReceptores = useMomento("receptores", 0.78);
  const saca = tramoK(f, fTransforma, fPsilocina + 6, CURVA.suave);
  const masc = tramoK(f, fMascara, fMascara + 14, CURVA.rebote);
  const baja = tramoK(f, fEngana, fReceptores + 4, CURVA.suave);
  const encaja = f >= fReceptores + 4;
  const activo = tramo(f, fReceptores + 4, fReceptores + 16);
  const molX = lerp(520, REC[0] - 14, baja);
  const molY = lerp(620, REC[1] - 92, baja);
  const esc = lerp(1.3, 0.5, baja);
  const fos: Record<string, P2> = Object.fromEntries(FOSFATO_IDS.map((id) => [id, [-260 * saca, -120 * saca] as P2]));
  const opac: Record<string, number> = { hO4: tramo(f, fPsilocina - 4, fPsilocina + 6), ...Object.fromEntries(FOSFATO_IDS.map((id) => [id, 1 - tramo(f, fPsilocina, fPsilocina + 14)])) };
  const tinteFos = Object.fromEntries(FOSFATO_IDS.map((id) => [id, M.ambar]));
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.7} cantidad={55} semilla="ho-m" />
        <Sacudida golpes={[fReceptores + 4]} fuerza={9}>
          <ReceptorMembrana x={REC[0]} y={REC[1]} ancho={1080} tipo="gpcr" color={M.violeta} ocupado={encaja ? 1 : tramo(f, fEngana, fReceptores)} activo={activo} etiqueta="Receptor 5-HT2A" o={tramo(f, fEngana - 10, fEngana + 4)} id="m-rec" />
          <MoleculaBolas atomos={PSILOCIBINA_ATOMOS} enlaces={PSILOCIBINA_ENLACES} x={molX} y={molY} escala={esc} id="m-mol" mover={fos} opacidad={opac} enlaceO={{ "o4-p": 1 - tramo(f, fTransforma, fTransforma + 8) }} tinte={saca > 0.02 ? tinteFos : {}} brillo={0.35 + 0.4 * activo} colorBrillo={encaja ? "#FFE08A" : M.violeta} />
          {masc > 0 ? <Mascara x={lerp(1200, molX - 30 * esc, masc)} y={molY - 6 * esc} ancho={290 * esc} rot={lerp(30, -6, masc)} texto={baja < 0.5 ? "Serotonina" : undefined} /> : null}
        </Sacudida>
        {/* abrigo de fosfato que se va */}
        <Pildora texto="Se saca el «abrigo» 🧥" x={540} y={900} desde={fTransforma + 4} hasta={fMascara} color={M.ambar} tamano={34} />
        <Pildora texto="Psilocibina" x={540} y={230} desde={0} hasta={fPsilocina - 2} color={M.violeta} tamano={50} />
        <Pildora texto="Psilocina ✓" x={540} y={230} desde={fPsilocina} color={M.lima} tamano={50} />
        <Pildora texto="Se disfraza de serotonina 🎭" x={540} y={900} desde={fMascara + 6} hasta={fEngana + 6} color={M.violeta} tamano={36} />
        <Pildora texto="¡Encaja y lo engaña!" x={540} y={760} desde={fReceptores + 6} color="#FFE08A" tamano={42} />
        <Ondas x={REC[0]} y={REC[1] - 60} desde={fReceptores + 4} hasta={fReceptores + 40} color="255,224,138" radio={300} />
        <Estallido x={REC[0]} y={REC[1] - 70} desde={fReceptores + 4} color="#FFE08A" radio={260} />
      </Panel>
      <Sfx archivo="roce" en={fTransforma} volumen={0.2} />
      <Sfx archivo="whoosh" en={fPsilocina} volumen={0.16} />
      <Sfx archivo="magia" en={fMascara} volumen={0.2} />
      <Sfx archivo="whoosh" en={fEngana} volumen={0.16} />
      <Sfx archivo="clic" en={fReceptores + 4} volumen={0.3} />
      <Sfx archivo="golpe" en={fReceptores + 4} volumen={0.18} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 5. El gerente del cerebro (red neuronal por defecto)
// =====================================================================================
const CB = { x: 70, y: 560, k: 0.94 };
const enCB = (p: P2): P2 => [CB.x + p[0] * CB.k, CB.y + p[1] * CB.k];
const NODOS_RPD: P2[] = [[240, 330], [610, 250], [720, 380], [470, 500]].map((p) => enCB(p as P2));
const GERENTE_PIE: P2 = enCB([470, 300]);
const RedPorDefecto: React.FC<{ luz: number; o?: number }> = ({ luz, o = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: o }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[[0, 1], [1, 2], [0, 3], [3, 2], [0, 2]].map(([a, b], i) => (
        <line key={i} x1={NODOS_RPD[a][0]} y1={NODOS_RPD[a][1]} x2={NODOS_RPD[b][0]} y2={NODOS_RPD[b][1]} stroke="#FFC53D" strokeWidth={8} strokeDasharray="16 10" opacity={0.2 + 0.7 * luz} />
      ))}
    </svg>
    {NODOS_RPD.map((p, i) => <NodoRed key={i} x={p[0]} y={p[1]} r={30} luz={luz} />)}
  </div>
);
const CerebroPanel: React.FC<{ actividad?: number }> = ({ actividad = 0 }) => (
  <div style={{ position: "absolute", left: CB.x, top: CB.y }}>
    <CerebroDetallado ancho={1000 * CB.k} actividad={actividad} id="h-cb" />
  </div>
);
const GerenteEsc: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fApaga = useMomento("baja", 0.12);
  const fRed = useMomento("red", 0.3);
  const fGerente = useMomento("gerente", 0.62);
  const fEgo = useMomento("ego", 0.85);
  const luz = 1 - 0.75 * tramoK(f, fApaga, fApaga + 16, CURVA.suave);
  const duerme = tramoK(f, fEgo + 8, fEgo + 24, CURVA.suave);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.7} cantidad={55} semilla="ho-g" />
        <Rotulo texto="RED NEURONAL POR DEFECTO" x={540} y={300} aparece={Math.min(fRed, 10)} color={M.ambar} tamano={46} />
        <CerebroPanel />
        <RedPorDefecto luz={luz} />
        <Gerente x={GERENTE_PIE[0]} y={GERENTE_PIE[1]} alto={240} manda={f < fApaga ? 1 : 1 - duerme} duerme={duerme} />
        <Pildora texto="Actividad ↓ (por un rato)" x={540} y={440} desde={fApaga + 4} color={M.celeste} tamano={36} />
        <Pildora texto="Gerente estricto 📋" x={760} y={600} desde={fGerente} color={M.coral} tamano={34} />
        <Pildora texto="Ego ordenado 🗂️" x={300} y={1290} desde={fEgo} color={M.lima} tamano={36} />
      </Panel>
      <Sfx archivo="interruptor" en={fApaga} volumen={0.24} />
      <Sfx archivo="desenchufar" en={fApaga + 4} volumen={0.16} />
      <Sfx archivo="pop" en={fGerente} volumen={0.16} />
      <Sfx archivo="pop" en={fEgo} volumen={0.16} />
      <Sfx archivo="susurro" en={fEgo + 12} volumen={0.12} duracion={30} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 6. Fiesta neuronal: cables de colores por toda la corteza
// =====================================================================================
const PUNTOS_CORTEZA: P2[] = [[220, 300], [330, 180], [470, 140], [620, 170], [760, 260], [820, 380], [700, 470], [520, 480], [360, 470], [250, 420], [420, 300], [600, 330]].map((p) => enCB(p as P2));
const PARES: [number, number][] = [[0, 5], [1, 7], [2, 9], [3, 8], [4, 0], [6, 1], [10, 5], [11, 9], [2, 6], [8, 4], [3, 10], [7, 11]];
const Fiesta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fZonas = useMomento("zonas", 0.12);
  const fMensajes = useMomento("mensajes", 0.42);
  const fSonidos = useMomento("sonidos", 0.82);
  const fColores = useMomento("colores", 0.94);
  const avance = tramo(f, fZonas, fMensajes + 10);
  const fiesta = tramo(f, fMensajes, fMensajes + 10);
  const hue = (f * 6) % 360;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.7} cantidad={55} semilla="ho-g" />
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, hsla(${hue},90%,60%,${0.22 * fiesta}) 0%, rgba(0,0,0,0) 60%)` }} />
        <CerebroPanel actividad={fiesta} />
        <RedPorDefecto luz={0.25} o={1 - 0.6 * avance} />
        <Gerente x={GERENTE_PIE[0]} y={GERENTE_PIE[1]} alto={240} duerme={1} />
        <CablesCerebro puntos={PUNTOS_CORTEZA} pares={PARES} avance={avance} curva={110} grosor={8} />
        <Pildora texto="Áreas que casi nunca charlan…" x={540} y={330} desde={fZonas} hasta={fMensajes - 2} color={M.celeste} tamano={38} />
        <Pildora texto="¡FIESTA NEURONAL! 🎉" x={540} y={330} desde={fMensajes} color="#FF7AD9" tamano={52} />
        {[0, 1, 2].map((i) => <Estallido key={i} x={[300, 540, 800][i]} y={[620, 520, 640][i]} desde={fMensajes + i * 5} color={["#FF7AD9", "#FFC53D", "#4DD4EC"][i]} radio={240} semilla={`fz${i}`} />)}
        <Pildora texto="👁️ Ve sonidos 🎵" x={290} y={1300} desde={fSonidos} color={M.ambar} tamano={38} />
        <Pildora texto="👂 Escucha colores 🌈" x={790} y={1300} desde={fColores} color={M.turquesa} tamano={38} />
      </Panel>
      <Sfx archivo="chispa" en={fZonas} volumen={0.16} />
      <Sfx archivo="chispa" en={fZonas + 12} volumen={0.14} />
      <Sfx archivo="zumbido" en={fZonas} volumen={0.1} duracion={fMensajes - fZonas + 10} />
      <Sfx archivo="magia" en={fMensajes} volumen={0.24} />
      <Sfx archivo="pop" en={fSonidos} volumen={0.16} />
      <Sfx archivo="pop" en={fColores} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 7. Giro videojuego: el hongo rojo pixelado es una trampa
// =====================================================================================
const TextoPixel: React.FC<{ texto: string; x: number; y: number; desde: number; color?: string; tamano?: number }> = ({ texto, x, y, desde, color = "#FFFFFF", tamano = 64 }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", fontFamily: "'DejaVu Sans Mono', monospace", fontWeight: 900, fontSize: tamano, color, letterSpacing: 4, textShadow: "6px 6px 0 #1A0E10, -2px -2px 0 #1A0E10, 2px -2px 0 #1A0E10, -2px 2px 0 #1A0E10", whiteSpace: "nowrap", ...estiloEntrada(f, desde, "pop", 8) }}>
      {texto}
    </div>
  );
};
const Videojuego: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRojo = useMomento("rojo", 0.2);
  const fVideojuegos = useMomento("videojuegos", 0.55);
  const fTrampa = useMomento("trampa", 0.75);
  const sube = tramoK(f, 4, 22, CURVA.entra);
  const rebota = Math.abs(Math.sin(f / 9)) * 16 * (1 - tramo(f, fTrampa - 4, fTrampa));
  const real = tramo(f, fTrampa + 2, fTrampa + 12);
  const glitch = Math.max(0, 1 - Math.abs(f - fTrampa - 3) / 8) * 18;
  return (
    <AbsoluteFill>
      <Sacudida golpes={[fTrampa]} fuerza={14}>
        <Aberracion px={glitch} id="vj-ab">
          <PantallaRetro desplaza={f * 1.2} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: SUELO_RETRO, overflow: "hidden" }}>
            <HongoPixel x={540} y={SUELO_RETRO + 360 * (1 - sube) - rebota} tam={360} brillo={0.6 + 0.4 * Math.sin(f / 5)} o={1 - real} />
          </div>
          {real > 0 ? <Hongo especie="muscaria" x={540} y={SUELO_RETRO} alto={460} cara="malvado" o={real} id="vj-mu" /> : null}
          <TextoPixel texto="¿POWER-UP?" x={540} y={420} desde={Math.min(fRojo, 26)} color="#FFE08A" tamano={76} />
          <TextoPixel texto="+1 VIDA ♥?" x={540} y={560} desde={fVideojuegos} color="#FF7A7A" tamano={60} />
        </Aberracion>
        <Destello en={fTrampa} fuerza={0.5} color="255,94,91" />
        <Sello texto="TRAMPA ✕" x={540} y={720} desde={fTrampa + 2} color={M.coral} tamano={92} rot={-8} />
      </Sacudida>
      <Sfx archivo="ascensor" en={4} volumen={0.14} />
      <Sfx archivo="ding" en={Math.min(fRojo, 26)} volumen={0.2} />
      <Sfx archivo="ding" en={fVideojuegos} volumen={0.2} />
      <Sfx archivo="estatica" en={fTrampa - 2} volumen={0.18} duracion={12} />
      <Sfx archivo="golpe" en={fTrampa + 2} volumen={0.26} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 8. Muscimol en el receptor GABA
// =====================================================================================
const GABA: P2 = [540, 1080];
const Muscimol: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPsilocibina = useMomento("psilocibina", 0.12);
  const fMuscimol = useMomento("muscimol", 0.25);
  const fGolpea = useMomento("golpea", 0.35);
  const fHospital = useMomento("hospital", 0.62);
  const fVidas = useMomento("vidas", 0.9);
  const vuela = tramoK(f, fGolpea - 6, fGolpea + 2, CURVA.sale);
  const p0: P2 = [720, 640];
  const p1: P2 = [GABA[0], GABA[1] - 150];
  const pm = arco(p0, p1, vuela, 160);
  const golpe = f >= fGolpea + 2;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.7} cantidad={55} semilla="ho-mu" />
        <Sacudida golpes={[fGolpea + 2]} fuerza={14}>
          <Hongo especie="muscaria" x={250} y={820} alto={420} cara="malvado" id="mu-h" />
          <ReceptorMembrana x={GABA[0]} y={GABA[1]} ancho={1080} tipo="canal" color={M.turquesa} activo={tramo(f, fGolpea + 2, fGolpea + 14)} etiqueta="Receptor GABA" o={tramo(f, fMuscimol - 6, fMuscimol + 6)} id="mu-rec" />
          {f >= fMuscimol - 2 ? (
            <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fMuscimol - 2, "pop", 10) }}>
              <MoleculaBolas atomos={MUSCIMOL_ATOMOS} enlaces={MUSCIMOL_ENLACES} x={pm[0]} y={pm[1]} escala={lerp(0.9, 0.62, vuela)} rot={vuela * 200} id="mu-mol" brillo={0.6} colorBrillo={M.turquesa} />
            </div>
          ) : null}
        </Sacudida>
        <Sello texto="NO ES PSILOCIBINA ✕" x={680} y={340} desde={fPsilocibina} hasta={fHospital - 4} color={M.coral} tamano={50} rot={-6} />
        <Pildora texto="Muscimol" x={720} y={800} desde={fMuscimol} hasta={fHospital} color={M.turquesa} tamano={42} />
        <Estallido x={p1[0]} y={p1[1]} desde={fGolpea + 2} color={M.turquesa} radio={280} />
        {golpe ? <Ondas x={GABA[0]} y={GABA[1]} desde={fGolpea + 2} hasta={fGolpea + 40} color="47,191,155" radio={340} /> : null}
        <Pildora texto="¿Vida extra? ♥" x={780} y={620} desde={fVidas} color="#FF7A7A" tamano={44}>
          <Tachado desde={fVidas + 6} ancho={340} alto={80} />
        </Pildora>
      </Panel>
      <Alerta texto="NÁUSEAS Y NEUROTOXICIDAD ⚠" sub="Vómitos · delirio · hospital" desde={fHospital} desdeSub={fHospital + 8} />
      <Sfx archivo="golpe" en={fPsilocibina} volumen={0.22} />
      <Sfx archivo="pop" en={fMuscimol} volumen={0.16} />
      <Sfx archivo="whoosh" en={fGolpea - 6} volumen={0.18} />
      <Sfx archivo="golpegrave" en={fGolpea + 2} volumen={0.28} />
      <Sfx archivo="sirena" en={fHospital} volumen={0.12} duracion={40} />
      <Sfx archivo="golpe" en={fVidas + 6} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 9. Gemelos marrones en el bosque
// =====================================================================================
const Tarjeta: React.FC<{ x: number; y: number; ancho: number; alto: number; desde: number; color: string; titulo: string; cursiva?: boolean; children: React.ReactNode }> = ({ x, y, ancho, alto, desde, color, titulo, cursiva, children }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  return (
    <div style={{ position: "absolute", left: x - ancho / 2, top: y, width: ancho, height: alto, ...estiloEntrada(f, desde, "pop", 12) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "rgba(10,18,32,0.84)", border: `6px solid ${color}`, boxShadow: `0 14px 34px rgba(0,0,0,0.5), 0 0 30px ${color}44` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontStyle: cursiva ? "italic" : "normal", fontSize: 34, color, lineHeight: 1.05 }}>{titulo}</div>
      <div style={{ position: "absolute", left: ancho / 2, top: 0 }}>{children}</div>
    </div>
  );
};
const Gemelos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRojo = useMomento("rojo", 0.12);
  const fGemelos = useMomento("gemelos", 0.3);
  const fMortales = useMomento("mortales", 0.55);
  const fAlucinogenos = useMomento("alucinógenos", 0.78);
  const fComestibles = useMomento("comestibles", 0.92);
  const sale = tramoK(f, fGemelos - 8, fGemelos + 4, CURVA.sale);
  const lupaU = tramo(f, fGemelos + 10, fMortales - 4);
  const lupaX = lerp(290, 790, lupaU);
  const filaB = Math.min(fComestibles - 4, fAlucinogenos + 14);
  return (
    <AbsoluteFill>
      <Bosque suelo={1360} oscuro={0.15} />
      {/* el rojo llamativo se va */}
      {sale < 1 ? (
        <div style={{ position: "absolute", inset: 0, translate: `${sale * 900}px 0`, rotate: `${sale * 20}deg`, transformOrigin: "540px 900px" }}>
          <Hongo especie="muscaria" x={540} y={900} alto={380} cara="malvado" id="ge-mu" />
          <Pildora texto="Rojo llamativo" x={540} y={460} desde={0} color={M.coral} tamano={40}>
            <Tachado desde={fRojo + 4} ancho={330} alto={74} />
          </Pildora>
        </div>
      ) : null}
      {/* fila A: Psilocybe vs Galerina */}
      <Tarjeta x={290} y={250} ancho={440} alto={460} desde={fGemelos} color={M.violeta} titulo="Psilocybe" cursiva>
        <Hongo especie="psilocybe" x={0} y={380} alto={330} id="ge-ps" />
      </Tarjeta>
      <Tarjeta x={790} y={250} ancho={440} alto={460} desde={fGemelos + 6} color={f >= fMortales ? M.coral : "#D9B37A"} titulo="Galerina marginata" cursiva>
        <Hongo especie="galerina" x={0} y={380} alto={330} id="ge-ga" />
      </Tarjeta>
      {f >= fGemelos + 6 ? <div style={{ position: "absolute", left: 540, top: 470, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 90, color: M.tinta, ...estiloEntrada(f, fGemelos + 8, "pop", 10) }}>≈</div> : null}
      {lupaU > 0 && lupaU < 1 ? (
        <LupaAumento x={lupaX} y={470} radio={130} angulo={50} o={Math.min(1, Math.sin(lupaU * Math.PI) * 2)}>
          <Hongo especie="psilocybe" x={(290 - lupaX) * 1.7} y={(630 - 470) * 1.7} alto={330 * 1.7} sombra={false} id="ge-lps" />
          <Hongo especie="galerina" x={(790 - lupaX) * 1.7} y={(630 - 470) * 1.7} alto={330 * 1.7} sombra={false} id="ge-lga" />
        </LupaAumento>
      ) : null}
      <Pildora texto="¿Cuál es cuál? 🔍" x={540} y={190} desde={fGemelos + 10} hasta={fMortales} color={M.ambar} tamano={40} />
      <Sello texto="MORTAL 💀" x={790} y={360} desde={fMortales} color={M.coral} tamano={52} rot={-8} />
      {/* fila B: champiñón vs Amanita phalloides */}
      <Tarjeta x={290} y={760} ancho={440} alto={440} desde={filaB} color={M.lima} titulo="Champiñón">
        <Hongo especie="champinon" x={0} y={350} alto={300} id="ge-ch" />
      </Tarjeta>
      <Tarjeta x={790} y={760} ancho={440} alto={440} desde={filaB + 6} color={f >= Math.min(fComestibles, filaB + 14) ? M.coral : "#C9CE84"} titulo="Amanita phalloides" cursiva>
        <Hongo especie="phalloides" x={0} y={350} alto={320} id="ge-ph" />
      </Tarjeta>
      {f >= filaB + 6 ? <div style={{ position: "absolute", left: 540, top: 970, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 90, color: M.tinta, ...estiloEntrada(f, filaB + 8, "pop", 10) }}>≈</div> : null}
      <Sello texto="MORTAL 💀" x={790} y={850} desde={Math.min(fComestibles, filaB + 14)} color={M.coral} tamano={52} rot={7} />
      <Estallido x={790} y={360} desde={fMortales} color={M.coral} radio={240} />
      <Sfx archivo="whoosh" en={fGemelos - 8} volumen={0.2} />
      <Sfx archivo="pop" en={fGemelos} volumen={0.16} />
      <Sfx archivo="pop" en={fGemelos + 6} volumen={0.16} />
      <Sfx archivo="escaner" en={fGemelos + 10} volumen={0.14} duracion={fMortales - fGemelos - 12} />
      <Sfx archivo="golpegrave" en={fMortales} volumen={0.26} />
      <Sfx archivo="pop" en={filaB} volumen={0.16} />
      <Sfx archivo="golpe" en={Math.min(fComestibles, filaB + 14)} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 10. Amatoxinas: resisten el hervor y traban la fábrica de proteínas del hígado
// =====================================================================================
const SARTEN: P2 = [500, 820];
const BAJA = 1300; // distancia del paneo a la célula del hígado
const FAB: P2 = [540, 740 + BAJA];
const Amatoxinas: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAmatoxinas = useMomento("amatoxinas", 0.1);
  const fHirviendo = useMomento("hirviéndolos", 0.32);
  const fDestruyen = useMomento("destruyen", 0.45);
  const fFrenan = useMomento("frenan", 0.6);
  const fHigado = useMomento("hígado", 0.92);
  const pan = tramoK(f, fFrenan - 10, fFrenan + 6, CURVA.pesada);
  const sube = (i: number) => tramoK(f, fAmatoxinas + i * 4, fAmatoxinas + 18 + i * 4, CURVA.entra);
  const boca = bocaPolimerasa(FAB[0], FAB[1], 860);
  const traba = tramoK(f, fFrenan + 4, fFrenan + 16, CURVA.sale);
  const bloqueo = tramo(f, fFrenan + 16, fFrenan + 26);
  const tFab = Math.min(f, fFrenan + 16);
  const amaX = lerp(SARTEN[0] + 60, boca[0], traba);
  const amaY = lerp(SARTEN[1] - 220, boca[1], traba);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #13213A 0%, #0A1220 100%)" }}>
      <Estrellas o={0.5} cantidad={40} semilla="ho-am" />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 3000, translate: `0 ${-BAJA * pan}px` }}>
        <Sarten x={SARTEN[0]} y={SARTEN[1]} ancho={560} fuego={1} hervor={tramo(f, 0, fHirviendo)} t={f} agua contenido={
          <>
            <Hongo especie="galerina" x={SARTEN[0] - 110} y={SARTEN[1] + 40} alto={170} inclina={-12 + 4 * Math.sin(f / 5)} sombra={false} id="am-ga" />
            <Hongo especie="phalloides" x={SARTEN[0] + 90} y={SARTEN[1] + 44} alto={170} inclina={10 + 4 * Math.sin(f / 6)} sombra={false} id="am-ph" />
          </>
        } />
        <Termometro x={930} y={720} alto={320} valor={tramo(f, 0, fHirviendo + 6)} titulo="100 °C" />
        {[0, 1, 2].map((i) => {
          const s = sube(i);
          const ax = SARTEN[0] - 160 + i * 150;
          const ay = SARTEN[1] - 40 - 260 * s - (i === 1 ? 20 : 0);
          if (i === 1 && traba > 0) return null;
          return s > 0 ? <Amatoxina key={i} x={ax} y={ay} tam={130} rot={f * (i % 2 ? 2 : -2)} escudo={tramo(f, fHirviendo - 4, fHirviendo + 8)} brillo={0.6} /> : null;
        })}
        <Pildora texto="Amatoxinas" x={500} y={330} desde={fAmatoxinas + 6} color={M.coral} tamano={46} />
        <Sello texto="RESISTEN EL CALOR 🔥" x={540} y={1190} desde={fDestruyen} color={M.ambar} tamano={50} rot={-5} />
        {/* abajo: el hígado y su fábrica de proteínas */}
        <div style={{ position: "absolute", inset: 0, opacity: tramo(f, fFrenan - 10, fFrenan) }}>
          <HigadoIcono x={180} y={290 + BAJA} ancho={190} apagado={bloqueo} id="am-hi" />
          <Pildora texto="Célula del hígado" x={640} y={290 + BAJA} desde={0} color="#F59AA0" tamano={38} />
          <FabricaHigado x={FAB[0]} y={FAB[1]} ancho={860} t={tFab} bloqueo={bloqueo} id="am-fab" />
        </div>
        {traba > 0 ? <Amatoxina x={amaX} y={amaY} tam={lerp(130, 110, traba)} rot={f * 2} brillo={0.8} /> : null}
      </div>
      {bloqueo > 0 ? <Estallido x={boca[0]} y={boca[1] - BAJA} desde={fFrenan + 16} color={M.coral} radio={240} /> : null}
      <Alerta texto="BLOQUEAN PROTEÍNAS EN EL HÍGADO ✕" sub="La fábrica se frena" desde={fFrenan + 18} desdeSub={fHigado} y={1290} />
      <Sfx archivo="burbujas" en={0} volumen={0.14} duracion={fFrenan} />
      <Sfx archivo="pop" en={fAmatoxinas + 6} volumen={0.16} />
      <Sfx archivo="metal" en={fDestruyen} volumen={0.18} />
      <Sfx archivo="whoosh" en={fFrenan - 10} volumen={0.2} />
      <Sfx archivo="maquina" en={fFrenan - 4} volumen={0.12} duracion={20} />
      <Sfx archivo="freno" en={fFrenan + 16} volumen={0.2} />
      <Sfx archivo="golpegrave" en={fFrenan + 16} volumen={0.24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 11. Moraleja: la canasta del bosque por la ventana y la bandeja del súper
// =====================================================================================
const CANASTA_MESA: P2 = [205, SOBRE + 6];
const BANDEJA_MESA: P2 = [830, SOBRE - 40];
const ASA = 183; // del asa (donde agarra) a la base de la canasta
const B_AGARRA_CANASTA = brazoNatural(-1, aU([CANASTA_MESA[0], CANASTA_MESA[1] - ASA]));
const B_ARRIBA = brazoNatural(-1, aU([200, 700]));
const B_TIRO = brazoNatural(-1, aU([300, 580]));
const B_AGARRA_BANDEJA = brazoNatural(1, aU([BANDEJA_MESA[0], BANDEJA_MESA[1] - 20]));
const B_BANDEJA_PECHO = brazoNatural(1, aU([720, 960]));
const VENTANA_C: P2 = [VENTANA.x + VENTANA.ancho / 2, VENTANA.y + VENTANA.alto * 0.72];
const Moraleja: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMoraleja = useMomento("moraleja", 0.05);
  const fAventura = useMomento("aventura", 0.3);
  const fPeliculas = useMomento("películas", 0.5);
  const fSuper = useMomento("súper", 0.92);
  const fCompra = useMomento("comprá", 0.65);
  const agarra = tramoK(f, fAventura - 10, fAventura, CURVA.suave);
  const levanta = tramoK(f, fAventura + 2, fPeliculas - 4, CURVA.suave);
  const tira = tramoK(f, fPeliculas - 4, fPeliculas + 4, CURVA.sale);
  const vuelve = tramoK(f, fPeliculas + 10, fPeliculas + 26, CURVA.suave);
  const vuelo = tramo(f, fPeliculas + 2, fPeliculas + 22, (x) => x);
  const bandeja = tramoK(f, Math.min(fCompra, fSuper - 16), Math.min(fCompra, fSuper - 16) + 10, CURVA.suave);
  const alza = tramoK(f, Math.min(fCompra, fSuper - 16) + 10, Math.min(fCompra, fSuper - 16) + 24, CURVA.suave);
  let bI = mezclarBrazo(MANO_PIZZA, B_AGARRA_CANASTA, agarra);
  bI = mezclarBrazo(bI, B_ARRIBA, levanta);
  bI = mezclarBrazo(bI, B_TIRO, tira);
  bI = mezclarBrazo(bI, MANO_PIZZA, vuelve);
  let bD = mezclarBrazo(REPOSO_D, B_AGARRA_BANDEJA, bandeja);
  bD = mezclarBrazo(bD, B_BANDEJA_PECHO, alza);
  const manoI = enP(posMano(-1, bI));
  const manoD = enP(posMano(1, bD));
  const enMano = agarra > 0.99 && vuelo <= 0;
  const pCanasta: P2 = vuelo > 0 ? arco([manoI[0], manoI[1] + ASA], [VENTANA_C[0], VENTANA_C[1] + 40], vuelo, 260) : enMano ? [manoI[0], manoI[1] + ASA] : CANASTA_MESA;
  const pBandeja: P2 = bandeja > 0.99 ? [manoD[0], manoD[1] + 40] : BANDEJA_MESA;
  const g: Gesto = {
    mira: vuelo > 0 && vuelo < 1 ? [-16, -10] : f >= fSuper - 4 ? [0, 0] : agarra > 0.5 && vuelve < 0.5 ? [-14, 6] : [6, 8],
    boca: { apertura: 0.1 + 0.15 * tira * (1 - vuelve), curva: f >= fCompra ? 18 : 8, ancho: f >= fCompra ? 46 : 38 },
    sorpresa: 0.3 * tira * (1 - vuelve),
  };
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <MundoCocina
        g={g}
        bI={bI}
        bD={bD}
        cuchillo={false}
        hongos={false}
        abierta={tramoK(f, fMoraleja, fAventura, CURVA.suave)}
        canasta={vuelo >= 1 ? null : { p: pCanasta, rot: vuelo * 260, escala: 1 - 0.65 * vuelo, o: 1 - tramo(f, fPeliculas + 16, fPeliculas + 22) }}
        bandeja={{ p: pBandeja, rot: -6 * alza }}
        manoIzqSobre={enMano}
        manoDerSobre={bandeja > 0.99}
      />
      <Pildora texto="MORALEJA" x={540} y={250} desde={fMoraleja} hasta={fPeliculas + 20} color={M.ambar} tamano={50} />
      <Pildora texto="🎬 La aventura, en las pelis" x={640} y={250} desde={fPeliculas + 20} hasta={fSuper - 2} color={M.violeta} tamano={38} />
      <Sello texto="SÚPER ✓" x={820} y={420} desde={fSuper} color={M.lima} tamano={70} rot={-8} />
      <Estallido x={820} y={420} desde={fSuper} color={M.lima} radio={260} />
      <Sfx archivo="roce" en={fMoraleja} volumen={0.2} />
      <Sfx archivo="whoosh" en={fPeliculas - 2} volumen={0.26} />
      <Sfx archivo="golpeblando" en={fPeliculas + 22} volumen={0.16} />
      <Sfx archivo="roce" en={Math.min(fCompra, fSuper - 16)} volumen={0.16} />
      <Sfx archivo="ding" en={fSuper} volumen={0.24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 12. «Mandáselo a ese amigo» — Matute con la bandeja y un guiño
// =====================================================================================
const Cta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAmigo = useMomento("amigo", 0.3);
  const fBotanico = useMomento("botánico", 0.85);
  const guino = f >= fBotanico && f < fBotanico + 10 ? 0.15 : 1;
  const bD = B_BANDEJA_PECHO;
  const manoD = enP(posMano(1, bD));
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <MundoCocina g={{ mira: [0, 0], parpado: guino, boca: { apertura: 0.12, curva: 18, ancho: 46 } }} bI={REPOSO_I} bD={bD} cuchillo={false} hongos={false} abierta={1} bandeja={{ p: [manoD[0], manoD[1] + 40], rot: -6 }} manoDerSobre />
      <Placa titulo="MANDÁSELO A ESE AMIGO" sub="el que se cree experto botánico 🔍🍄" x={540} y={300} desde={fAmigo} color={M.lima} tam={50} />
      <Sfx archivo="pop" en={fAmigo} volumen={0.18} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => (
  <AbsoluteFill>
    <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />
    <AvisoInformativo y={1150} lineas={["Contenido informativo. No comas hongos silvestres.", "Ante una sospecha de intoxicación, consultá ya a emergencias."]} />
  </AbsoluteFill>
);

export const ESCENAS_HONGOS: Record<string, React.FC<PropsEscena>> = {
  "hongos/gancho": Gancho,
  "hongos/tres": Tres,
  "hongos/adentro": Adentro,
  "hongos/mascara": Mascarada,
  "hongos/gerente": GerenteEsc,
  "hongos/fiesta": Fiesta,
  "hongos/videojuego": Videojuego,
  "hongos/muscimol": Muscimol,
  "hongos/gemelos": Gemelos,
  "hongos/amatoxinas": Amatoxinas,
  "hongos/moraleja": Moraleja,
  "hongos/cta": Cta,
  "hongos/redes": Redes,
};
