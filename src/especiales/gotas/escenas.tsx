// «Cómo las gotas dejan los ojos blancos en segundos (y la trampa oculta)» (Plato Lógico).
// Estructura: Matute frente al espejo se pone una gota → primer plano del ojo: barrido de rojo a blanco (gancho) →
// alerta: no limpia ni hidrata, aprieta vasos (rayos X) → pausa: por qué se ponen rojos (corte del ojo, vaso que se
// ensancha) → los fármacos (gotero en rayos X, tetrahidrozolina y nafazolina) → receptores que cierran el vaso de golpe →
// menos flujo = ojo blanco → la trampa oculta (cepo, causa que sigue, uso diario) → curva de rebote y círculo vicioso →
// comparación con lágrimas artificiales → Matute guarda el gotero → cierre con redes.
// Regla editorial: solo «fumar», «trasnochar» y «ojos rojos»; sin cigarrillos ni humo en pantalla.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { AvisoInformativo } from "../ketamina/escenas";
import { M, MarcoPausa } from "../matute/arte";
import { Panel } from "../matute/ep2";
import { Cronometro } from "../brownie/arte";
import {
  CURVA, Centelleo, Cepo, CicloVicioso, CorteOjoDetallado, CurvaRebote, Destello, Estallido, Estrellas, GotaCristal, Gotero, Llamada, Medidor,
  MoleculaBolas, NAFAZOLINA_ATOMOS, NAFAZOLINA_ENLACES, OjoPrimerPlano, Ondas, Pildora, Placa, Sacudida, Salpicadura, Sello, TETRAHIDROZOLINA_ATOMOS,
  TETRAHIDROZOLINA_ENLACES, Tachado, VasoMuscular, enCorte, estiloEntrada, lerp, limitar, puntaGotero, receptoresVaso, tinteImidazolina, tramoK,
  valorRebote, CORTE, arco, anillosVaso, VentanaRayos, Alerta,
} from "../kit";
import { MundoEspejo, OJO_DER_ESPEJO } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const ease = CURVA.suave;
const AZUL_MOL = "#4D8BEC";

// ---------- ojo en primer plano a pantalla completa ----------
const OG = { x: 540, y: 800, ancho: 1240 };
const enGrande = (p: P2): P2 => [OG.x + ((p[0] - 500) * OG.ancho) / 1000, OG.y + ((p[1] - 352) * OG.ancho) / 1000];
const OjoEn: React.FC<{ x: number; y: number; ancho: number; children: React.ReactNode }> = ({ x, y, ancho, children }) => (
  <div style={{ position: "absolute", left: x - ancho / 2, top: y - ancho * 0.352 }}>{children}</div>
);
const PUNTO_GOTA: P2 = [540, 262]; // donde toca la gota (unidades del ojo)
const FondoPiel: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #E3AE88 0%, #C98F69 60%, #A8704D 100%)" }} />;

// Parpadeo reflejo (0..1 de apertura) alrededor de un frame.
const reflejo = (f: number, en: number) => 1 - 0.85 * Math.max(0, 1 - Math.abs(f - en - 4) / 5);

// =====================================================================================
// 1. Gancho: Matute en el espejo → gota → barrido rojo → blanco
// =====================================================================================
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fGota = useMomento("gota", 0.08);
  const fMinuto = useMomento("minutos", 0.3);
  const fBlancos = useMomento("blancos", 0.86);
  const fCorte = Math.max(40, Math.min(fMinuto - 14, 54));
  const levanta = tramoK(f, 2, 20, CURVA.suave);
  const aprieta = tramo(f, 22, 30) * (1 - tramo(f, fCorte - 4, fCorte));
  const zoomEspejo = 1 + 0.22 * tramo(f, 0, fCorte - 8) + 3.2 * tramoK(f, fCorte - 8, fCorte, CURVA.sale);
  // primer plano
  const tipY = lerp(-140, 300, tramoK(f, fCorte, fCorte + 12, CURVA.entra)) - 520 * tramoK(f, fCorte + 40, fCorte + 56, CURVA.sale);
  const fCae = Math.max(fCorte + 22, fMinuto - 4);
  const fImp = fCae + 9;
  const impacto = enGrande(PUNTO_GOTA);
  const forma = tramo(f, fCorte + 6, fCae);
  const cae = tramoK(f, fCae, fImp, CURVA.sale);
  const fFin = Math.max(fImp + 56, fBlancos + 6);
  const barrido = tramoK(f, fImp + 10, fFin, CURVA.suave);
  const GT = 2.4;
  const punta = puntaGotero(impacto[0], tipY, GT, 180);
  const apertura = reflejo(f, fImp) * (0.92 + 0.08 * Math.sin(f / 23));
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      {f < fCorte ? (
        <Zoom origen={OJO_DER_ESPEJO} escala={zoomEspejo}>
          <MundoEspejo rojos={1} ojeras={0.45} levanta={levanta} aprieta={aprieta} gota={tramo(f, 24, 34)} mira={[4, -13]} parpado={1} cejas={0.5} boca={{ apertura: 0.12, curva: -2, ancho: 30 }} />
        </Zoom>
      ) : (
        <Sacudida golpes={[fImp]} fuerza={10}>
          <FondoPiel />
          <OjoEn x={OG.x} y={OG.y} ancho={OG.ancho}>
            <OjoPrimerPlano ancho={OG.ancho} id="g-ojo" rojez={1} rojezNueva={0} barrido={f >= fImp + 10 ? barrido : undefined} apertura={apertura} mirada={[0, -10]} impacto={{ p: PUNTO_GOTA, u: tramo(f, fImp, fImp + 30) }} pelicula={tramo(f, fImp, fImp + 20)} humedad={0.5 + 0.5 * tramo(f, fImp, fImp + 10)} semilla="ojo-g" />
          </OjoEn>
          <Gotero x={impacto[0]} y={tipY - 135 * GT} rot={180} tam={GT} tapa={1} etiqueta={["OJOS", "BLANCOS"]} apretar={tramo(f, fCae - 10, fCae - 2) * (1 - tramo(f, fCae + 2, fCae + 8))} id="g-got" />
          {f < fCae ? <GotaCristal x={punta[0]} y={punta[1] + 10 + 30 * forma} r={10 + 36 * forma} forma={0.5 + 0.5 * forma} id="g-gota" /> : null}
          {f >= fCae && f < fImp ? <GotaCristal x={impacto[0]} y={lerp(punta[1] + 40, impacto[1] - 40, cae)} r={46} estira={0.6 * cae} id="g-gota2" /> : null}
          <Salpicadura x={impacto[0]} y={impacto[1]} u={tramo(f, fImp, fImp + 20)} tam={1.3} />
          <Estallido x={impacto[0]} y={impacto[1]} desde={fImp} color="#BFF3FF" radio={220} />
          {f >= fImp + 8 ? (
            <div style={{ position: "absolute", left: 150, top: 1230, translate: "-50% -50%", ...estiloEntrada(f, fImp + 8, "pop", 12) }}>
              <Cronometro r={72} u={barrido * 3} color={M.lima} />
            </div>
          ) : null}
          <Pildora texto="¡EN MINUTOS!" x={560} y={1232} desde={fImp + 10} color={M.lima} tamano={52} />
          <Centelleo x={OG.x} y={OG.y} desde={fFin - 6} radio={420} cantidad={14} color="#FFFFFF" />
          <Destello en={fFin - 2} fuerza={0.35} />
        </Sacudida>
      )}
      {f < fCorte ? <Pildora texto="UNA SOLA GOTA" x={540} y={300} desde={fGota} color={M.celeste} tamano={56} /> : null}
      <Destello en={fCorte} fuerza={0.6} />
      <Sfx archivo="roce" en={2} volumen={0.18} />
      <Sfx archivo="apretar" en={22} volumen={0.2} />
      <Sfx archivo="whoosh" en={fCorte - 8} volumen={0.22} />
      <Sfx archivo="gota" en={fCae} volumen={0.4} />
      <Sfx archivo="salpica" en={fImp} volumen={0.32} />
      <Sfx archivo="escaner" en={fImp + 10} volumen={0.22} duracion={fFin - fImp} />
      <Sfx archivo="tictac" en={fImp + 10} volumen={0.12} duracion={fFin - fImp - 10} />
      <Sfx archivo="ding" en={fFin - 2} volumen={0.24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 2. Alerta: no limpia ni hidrata — estrangula los vasos (ventana de rayos X sobre el ojo blanco)
// =====================================================================================
const Trampa: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fLimpiando = useMomento("limpiando", 0.28);
  const fHidratando = useMomento("hidratando", 0.4);
  const fEstrangular = useMomento("estrangular", 0.72);
  const fVasos = useMomento("vasos", 0.86);
  const rayos = tramo(f, fEstrangular - 8, fEstrangular + 4);
  const aprieta = tramoK(f, fEstrangular, fEstrangular + 10, CURVA.rebote);
  const apertura = 0.95 * (f % 100 < 5 ? Math.abs((f % 100) - 2.5) / 2.5 : 1);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[0, fEstrangular + 6]} fuerza={9}>
        <FondoPiel />
        <div style={{ position: "absolute", inset: 0, scale: String(1 + 0.04 * tramo(f, 0, 200)), transformOrigin: "540px 800px" }}>
          <OjoEn x={OG.x} y={OG.y} ancho={OG.ancho}>
            <OjoPrimerPlano ancho={OG.ancho} id="t-ojo" rojez={0} apertura={apertura} mirada={[0, -10]} pelicula={1 - 0.6 * tramo(f, 0, 60)} humedad={0.9} semilla="ojo-g" irritacion={0.5} />
          </OjoEn>
        </div>
        <VentanaRayos x={800} y={720} r={230} e={rayos} etiqueta="RAYOS X" color={M.celeste}>
          <VasoMuscular x={0} y={0} largo={560} radio={74} aprieta={aprieta} activos={aprieta} ocupados={aprieta} anillos={3} id="t-vaso" />
        </VentanaRayos>
        <Pildora texto="Aprieta vasos ↓" x={800} y={1000} desde={fVasos} color={M.coral} tamano={42} />
        <Pildora texto="Limpia" x={290} y={1238} desde={fLimpiando} color="#AFC0D8" tamano={46}>
          <Tachado desde={fLimpiando + 6} ancho={200} alto={80} />
        </Pildora>
        <Pildora texto="Hidrata" x={760} y={1238} desde={fHidratando} color="#AFC0D8" tamano={46}>
          <Tachado desde={fHidratando + 6} ancho={226} alto={80} />
        </Pildora>
      </Sacudida>
      <Alerta texto="NO ESTÁN LIMPIANDO EL OJO ⚠" sub="No hidrata · Aprieta vasos" desde={2} desdeSub={fEstrangular} />
      <Estallido x={800} y={720} desde={fEstrangular + 6} color={M.coral} radio={260} />
      <Sfx archivo="sirena" en={2} volumen={0.12} duracion={40} />
      <Sfx archivo="golpe" en={fLimpiando + 6} volumen={0.16} />
      <Sfx archivo="golpe" en={fHidratando + 6} volumen={0.16} />
      <Sfx archivo="zumbido" en={fEstrangular - 8} volumen={0.14} duracion={30} />
      <Sfx archivo="apretar" en={fEstrangular} volumen={0.3} />
      <Sfx archivo="golpegrave" en={fEstrangular + 6} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 3. Pausa: por qué se ponen rojos (corte del ojo + vaso que se ensancha)
// =====================================================================================
const CO = { x: 470, y: 800, k: 0.78 };
const LUPA_V: P2 = [800, 1090];
const Rojos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fFumas = useMomento("fumas", 0.06);
  const fTrasnochas = useMomento("trasnochas", 0.12);
  const fAlergia = useMomento("alergia", 0.2);
  const fCapilares = useMomento("capilares", 0.3);
  const fBlanca = useMomento("parte blanca", 0.42);
  const fEnsanchan = useMomento("ensanchan", 0.55);
  const fSangre = useMomento("sangre", 0.7);
  const fRojos = useMomento("rojos", 0.9);
  const panel = tramo(f, 2, 16, ease);
  const dilata = tramoK(f, fEnsanchan, fEnsanchan + 24, CURVA.suave);
  const pConj = enCorte(CO.x, CO.y, CO.k, CORTE.conjuntivaSup);
  const pEsc = enCorte(CO.x, CO.y, CO.k, CORTE.esclera);
  const lupa = tramoK(f, fCapilares + 6, fCapilares + 20, CURVA.rebote);
  return (
    <AbsoluteFill>
      <Zoom origen={[820, 700]} escala={1 + 2.6 * panel}>
        <FondoPiel />
        <OjoEn x={OG.x} y={OG.y} ancho={OG.ancho}>
          <OjoPrimerPlano ancho={OG.ancho} id="r-ojo" rojez={0} mirada={[0, -10]} pelicula={0.4} humedad={0.9} semilla="ojo-g" irritacion={0.5} />
        </OjoEn>
      </Zoom>
      <MarcoPausa opacidad={panel * (1 - tramo(f, 30, 40))} />
      <Panel o={panel}>
        <Estrellas o={0.7} cantidad={55} semilla="go-r" />
        <Rotulo texto="¿POR QUÉ SE PONEN ROJOS?" x={540} y={236} aparece={10} color={M.coral} tamano={48} />
        <Placa titulo="Fumar" x={210} y={372} desde={fFumas - 2} color={M.ambar} tam={38} />
        <Placa titulo="Trasnochar" x={540} y={372} desde={fTrasnochas - 2} color={M.violeta} tam={38} />
        <Placa titulo="Alergia" x={870} y={372} desde={fAlergia - 2} color={M.lima} tam={38} />
        <div style={{ opacity: tramo(f, 8, 18), translate: `0 ${(1 - tramoK(f, 8, 22, CURVA.entra)) * 40}px`, position: "absolute", inset: 0 }}>
          <CorteOjoDetallado x={CO.x} y={CO.y} escala={CO.k} id="r-corte" dilata={dilata} resaltar={tramo(f, fCapilares - 4, fCapilares + 6)} />
        </div>
        <Llamada punto={pEsc} etiqueta={[250, 520]} texto="Parte blanca" desde={fBlanca - 10} color="#F4F7FB" tamano={32} />
        <Llamada punto={pConj} etiqueta={[790, 520]} texto="Capilares" desde={fCapilares - 10} color={M.celeste} tamano={32} />
        {/* lupa sobre un capilar de la conjuntiva */}
        {lupa > 0 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <line x1={pConj[0]} y1={pConj[1]} x2={LUPA_V[0] - 120} y2={LUPA_V[1] - 140} stroke={M.celeste} strokeWidth={5} strokeDasharray="12 10" opacity={limitar(lupa)} />
          </svg>
        ) : null}
        <VentanaRayos x={LUPA_V[0]} y={LUPA_V[1]} r={190} e={lupa} color={M.celeste}>
          <VasoMuscular x={0} y={0} largo={520} radio={58} dilata={dilata} flujo={1 + 0.8 * tramo(f, fSangre, fSangre + 16)} anillos={3} id="r-vaso" />
        </VentanaRayos>
        <Pildora texto="Más sangre ↑" x={330} y={1196} desde={fSangre} color={M.coral} tamano={38} />
        <Pildora texto="Vasos abiertos = Ojo rojo" x={540} y={1296} desde={fRojos} color={M.coral} tamano={44} />
        <Ondas x={LUPA_V[0]} y={LUPA_V[1]} desde={fEnsanchan} hasta={fEnsanchan + 50} color="255,94,91" radio={240} />
      </Panel>
      <Sfx archivo="whoosh" en={2} volumen={0.2} />
      <Sfx archivo="pop" en={fFumas} volumen={0.16} />
      <Sfx archivo="pop" en={fTrasnochas} volumen={0.16} />
      <Sfx archivo="pop" en={fAlergia} volumen={0.16} />
      <Sfx archivo="chispa" en={fCapilares} volumen={0.16} />
      <Sfx archivo="latido" en={fEnsanchan} volumen={0.22} duracion={60} />
      <Sfx archivo="golpe" en={fRojos} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 4. Los fármacos: gotero en rayos X, tetrahidrozolina y nafazolina
// =====================================================================================
const Farmacos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPrometen = useMomento("prometen", 0.2);
  const fFarmacos = useMomento("farmacos", 0.48);
  const fVaso = useMomento("vasoconstrictores", 0.55);
  const fTetra = useMomento("tetrahidrozolina", 0.72);
  const fNafa = useMomento("nafazolina", 0.88);
  const rayos = tramo(f, fFarmacos - 4, fFarmacos + 14);
  const entra = tramoK(f, 4, 20, CURVA.rebote);
  const mol = (desde: number) => tramoK(f, desde - 2, desde + 12, CURVA.rebote);
  const mT = mol(fTetra);
  const mN = mol(fNafa);
  const GT = 1.55;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.6} cantidad={50} semilla="go-f" />
        <Rotulo texto="LAS GOTAS «CLÁSICAS»" x={540} y={236} aparece={6} color={M.celeste} tamano={48} />
        <div style={{ position: "absolute", inset: 0, transformOrigin: "290px 900px", scale: String(0.5 + 0.5 * entra), opacity: limitar(entra * 2) }}>
          <Ondas x={290} y={830} desde={fFarmacos} hasta={fFarmacos + 40} color="77,212,236" radio={300} />
          <Gotero x={290} y={830} tam={GT} etiqueta={["OJOS BLANCOS", "AL INSTANTE"]} rayos={rayos} rot={Math.sin(f / 22) * 2} id="f-got" />
        </div>
        <Placa titulo="«Ojos blancos al instante»" sub="lo que promete la caja" x={640} y={430} desde={fPrometen} hasta={fTetra - 8} color={M.ambar} tam={36} />
        <Placa titulo="Vasoconstrictores" sub="agonistas alfa-adrenérgicos" x={290} y={1200} desde={fVaso} color={M.celeste} tam={40} />
        {/* líneas del frasco a cada molécula */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {mT > 0 ? <path d={`M 360 760 Q 560 620 680 650`} stroke={AZUL_MOL} strokeWidth={5} strokeDasharray="10 10" fill="none" opacity={limitar(mT)} /> : null}
          {mN > 0 ? <path d={`M 360 900 Q 560 1000 680 1040`} stroke={AZUL_MOL} strokeWidth={5} strokeDasharray="10 10" fill="none" opacity={limitar(mN)} /> : null}
        </svg>
        {mT > 0 ? (
          <div style={{ position: "absolute", inset: 0, transformOrigin: "800px 640px", scale: String(0.4 + 0.6 * mT), opacity: limitar(mT * 2) }}>
            <MoleculaBolas atomos={TETRAHIDROZOLINA_ATOMOS} enlaces={TETRAHIDROZOLINA_ENLACES} x={835} y={650} escala={0.74} id="f-tetra" tinte={tinteImidazolina(AZUL_MOL)} rot={Math.sin(f / 30) * 5} brillo={0.4} colorBrillo={AZUL_MOL} />
          </div>
        ) : null}
        <Pildora texto="Tetrahidrozolina" x={800} y={846} desde={fTetra} color={AZUL_MOL} tamano={36} />
        {mN > 0 ? (
          <div style={{ position: "absolute", inset: 0, transformOrigin: "800px 1030px", scale: String(0.4 + 0.6 * mN), opacity: limitar(mN * 2) }}>
            <MoleculaBolas atomos={NAFAZOLINA_ATOMOS} enlaces={NAFAZOLINA_ENLACES} x={818} y={1046} escala={0.7} id="f-nafa" tinte={tinteImidazolina(AZUL_MOL)} rot={Math.sin(f / 30 + 1) * 5} brillo={0.4} colorBrillo={AZUL_MOL} />
          </div>
        ) : null}
        <Pildora texto="Nafazolina" x={800} y={1262} desde={fNafa} color={AZUL_MOL} tamano={36} />
      </Panel>
      <Sfx archivo="pop" en={6} volumen={0.18} />
      <Sfx archivo="notificacion" en={fPrometen} volumen={0.16} />
      <Sfx archivo="escaner" en={fFarmacos - 4} volumen={0.2} />
      <Sfx archivo="chispa" en={fTetra} volumen={0.2} />
      <Sfx archivo="chispa" en={fNafa} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 5. Receptores: la gota cae, las moléculas se acoplan y los anillos cierran el vaso de golpe
// =====================================================================================
const VR = { x: 540, y: 860, largo: 900, radio: 120, anillos: 4 };
const SALPICA: P2 = [540, 430];
const Receptores: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTocan = useMomento("tocan", 0.08);
  const fActivan = useMomento("activan", 0.3);
  const fReceptores = useMomento("receptores", 0.42);
  const fParedes = useMomento("paredes", 0.6);
  const fCerrar = useMomento("cerrarse", 0.8);
  const fGolpe = useMomento("golpe", 0.9);
  const fAprieta = Math.max(fCerrar, fGolpe - 6);
  const cae = tramoK(f, fTocan - 10, fTocan, CURVA.sale);
  const aprieta = tramoK(f, fAprieta, fAprieta + 8, CURVA.rebote);
  const pasoMol = Math.max(3, Math.min(5, (fReceptores + 10 - fActivan) / 8));
  const ocupados = limitar((f - fActivan) / (pasoMol * 8));
  const activos = tramo(f, fReceptores - 2, fReceptores + 10);
  const rec = [...receptoresVaso(VR.x, VR.y, VR.largo, VR.radio, 0, 0, VR.anillos), ...receptoresVaso(VR.x, VR.y, VR.largo, VR.radio, 0, 0, VR.anillos, true)];
  // orden de llenado igual que en VasoMuscular: anillo i arriba (2i) y abajo (2i+1)
  const destino = (j: number): P2 => {
    const i = Math.floor(j / 2);
    const abajo = j % 2 === 1;
    const p = rec[abajo ? VR.anillos + i : i];
    return [p[0], p[1] + (abajo ? 14 : -14)];
  };
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.6} cantidad={50} semilla="go-v" />
        <Rotulo texto="LO QUE HACE LA GOTA" x={540} y={236} aparece={4} color={M.ambar} tamano={48} />
        <Sacudida golpes={[fAprieta + 4]} fuerza={14}>
          <VasoMuscular x={VR.x} y={VR.y} largo={VR.largo} radio={VR.radio} anillos={VR.anillos} aprieta={aprieta} activos={activos} ocupados={ocupados} colorMolecula={AZUL_MOL} id="v-vaso" />
          {/* flechas que aprietan desde afuera en cada anillo */}
          {aprieta > 0
            ? rec.slice(0, VR.anillos).map((p, i) => (
                <React.Fragment key={i}>
                  <div style={{ position: "absolute", left: p[0], top: p[1] - 90 + 20 * aprieta, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 64, color: M.coral, opacity: limitar(aprieta * 1.5) * (1 - tramo(f, fAprieta + 40, fAprieta + 60)) }}>↓</div>
                  <div style={{ position: "absolute", left: p[0], top: VR.y + (VR.y - p[1]) + 90 - 20 * aprieta, translate: "-50% -50%", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 64, color: M.coral, opacity: limitar(aprieta * 1.5) * (1 - tramo(f, fAprieta + 40, fAprieta + 60)) }}>↑</div>
                </React.Fragment>
              ))
            : null}
        </Sacudida>
        {/* la gota cae y se reparte en moléculas */}
        {f < fTocan ? <GotaCristal x={SALPICA[0]} y={lerp(-120, SALPICA[1] - 30, cae)} r={52} estira={0.5 * cae} id="v-gota" /> : null}
        <Salpicadura x={SALPICA[0]} y={SALPICA[1]} u={tramo(f, fTocan, fTocan + 20)} tam={0.9} />
        {Array.from({ length: VR.anillos * 2 }, (_, j) => {
          const llega = fActivan + pasoMol * (j + 1);
          const sale = fTocan + 2 + j * 1.5;
          const u = tramoK(f, sale, llega, CURVA.suave);
          if (f < sale || f >= llega) return null;
          const abajo = j % 2 === 1;
          const inicio: P2 = [SALPICA[0] + (j - 3.5) * 40, SALPICA[1] + 10];
          const espera: P2 = [inicio[0] + (j - 3.5) * 30, inicio[1] + 60 + (j % 3) * 20];
          const enEspera = tramoK(f, sale, sale + 12, CURVA.entra);
          const u2 = tramoK(f, llega - 14, llega, CURVA.suave);
          const base = f < llega - 14 ? [lerp(inicio[0], espera[0], enEspera), lerp(inicio[1], espera[1], enEspera) + Math.sin((f + j * 7) / 6) * 8] : arco(espera, destino(j), u2, abajo ? -160 : 80);
          return (
            <svg key={j} width={10} height={10} viewBox="-5 -5 10 10" style={{ position: "absolute", left: base[0] - 5, top: base[1] - 5, overflow: "visible", opacity: u > 0 ? 1 : 0 }}>
              <g transform={`rotate(${(f * 4 + j * 40) % 360})`}>
                <circle cx={0} cy={0} r={13} fill={AZUL_MOL} stroke="#CFE2FF" strokeWidth={3} />
                <circle cx={-14} cy={-14} r={9} fill={AZUL_MOL} stroke="#CFE2FF" strokeWidth={2.5} />
                <circle cx={14} cy={-14} r={9} fill={AZUL_MOL} stroke="#CFE2FF" strokeWidth={2.5} />
              </g>
            </svg>
          );
        })}
        <Placa titulo="Vasoconstrictor" sub="(alfa-adrenérgico)" x={230} y={430} desde={fTocan + 6} color={AZUL_MOL} tam={36} />
        <Llamada punto={rec[VR.anillos - 1]} etiqueta={[700, 520]} texto="Receptores" desde={fReceptores - 10} color={M.ambar} tamano={34} />
        <Llamada punto={[anillosVaso(VR.x, VR.largo, VR.anillos)[1], VR.y + VR.radio + 14]} etiqueta={[540, 1150]} texto="Paredes del vaso" desde={fParedes - 10} color={M.coral} tamano={32} />
        <Estallido x={VR.x} y={VR.y} desde={fAprieta + 4} color={M.coral} radio={320} cantidad={16} />
        <Pildora texto="Aprieta el vaso sanguíneo ↓" x={540} y={1240} desde={fAprieta + 6} color={M.coral} tamano={44} />
      </Panel>
      <Sfx archivo="gota" en={fTocan - 10} volumen={0.3} />
      <Sfx archivo="salpica" en={fTocan} volumen={0.26} />
      {Array.from({ length: 8 }, (_, j) => (
        <Sfx key={j} archivo="clic" en={fActivan + pasoMol * (j + 1)} volumen={0.1} />
      ))}
      <Sfx archivo="interruptor" en={fReceptores} volumen={0.18} />
      <Sfx archivo="apretar" en={fAprieta} volumen={0.32} />
      <Sfx archivo="golpe" en={fAprieta + 4} volumen={0.28} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 6. Menos flujo en la superficie = ojo blanco «como por arte de magia»
// =====================================================================================
const Blanco: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCortar = useMomento("cortar", 0.1);
  const fSuperficie = useMomento("superficie", 0.4);
  const fBlanco = useMomento("blanco", 0.66);
  const fMagia = useMomento("magia", 0.9);
  const flujo = 0.85 - 0.68 * tramoK(f, fCortar, fCortar + 24, CURVA.suave);
  const barrido = tramoK(f, fSuperficie, fBlanco + 10, CURVA.suave);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.6} cantidad={50} semilla="go-b" />
        <Rotulo texto="MENOS SANGRE EN LA SUPERFICIE" x={540} y={236} aparece={4} color={M.lima} tamano={44} />
        <VasoMuscular x={370} y={560} largo={540} radio={88} anillos={3} aprieta={1} activos={0.6} ocupados={1} flujo={0.6 + 0.4 * (1 - tramo(f, fCortar, fCortar + 20))} colorMolecula={AZUL_MOL} id="b-vaso" />
        <Medidor x={900} y={600} radio={120} valor={flujo} titulo="Flujo" izquierda="poco" derecha="mucho" colores={["#F4F7FB", M.coral]} />
        <div style={{ position: "absolute", inset: 0, opacity: tramo(f, fSuperficie - 12, fSuperficie), translate: `0 ${(1 - tramoK(f, fSuperficie - 12, fSuperficie + 4, CURVA.entra)) * 60}px` }}>
          <div style={{ position: "absolute", left: 540 - 400, top: 980 - 280, width: 800, height: 560, borderRadius: 40, overflow: "hidden", border: `6px solid ${M.lima}`, boxShadow: `0 0 40px ${M.lima}55` }}>
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 45%, #E3AE88 0%, #B97F5C 100%)" }} />
            <div style={{ position: "absolute", left: 400 - 430, top: 280 - 0.352 * 860 }}>
              <OjoPrimerPlano ancho={860} id="b-ojo" rojez={1} rojezNueva={0} barrido={barrido} mirada={[10, -4]} ceja={false} semilla="ojo-g" humedad={0.8} />
            </div>
          </div>
        </div>
        <Centelleo x={540} y={980} desde={fMagia - 4} radio={400} cantidad={18} color="#FFF6C8" tam={40} />
        <Pildora texto="Menos flujo = Ojo blanco" x={540} y={1300} desde={fBlanco} color={M.lima} tamano={46} />
      </Panel>
      <Destello en={fMagia} fuerza={0.3} color="255,250,220" />
      <Sfx archivo="maquina" en={fCortar} volumen={0.1} duracion={30} />
      <Sfx archivo="escaner" en={fSuperficie} volumen={0.2} />
      <Sfx archivo="magia" en={fMagia - 4} volumen={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 7. La trampa oculta: cepo, la causa sigue, los vasos forzados y el uso diario → efecto rebote
// =====================================================================================
const DIAS = ["L", "M", "M", "J", "V", "S", "D"];
const TrampaOculta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTrampa = useMomento("trampa", 0.08);
  const fOculta = useMomento("oculta", 0.14);
  const fResuelve = useMomento("resuelve", 0.3);
  const fFuerza = useMomento("fuerza", 0.5);
  const fDias = useMomento("todos los dias", 0.72);
  const fRebote = useMomento("efecto rebote", 0.9);
  const cierre = tramoK(f, fOculta, fOculta + 5, CURVA.entra);
  const va = tramoK(f, fResuelve - 8, fResuelve + 8, CURVA.suave);
  const cx = lerp(540, 940, va);
  const cy = lerp(640, 360, va);
  const cardI = tramoK(f, fResuelve, fResuelve + 14, CURVA.rebote);
  const cardD = tramoK(f, fFuerza, fFuerza + 14, CURVA.rebote);
  const tarjeta = (x: number, e: number, color: string, titulo: string, hijo: React.ReactNode) =>
    e > 0 ? (
      <div style={{ position: "absolute", left: x - 225, top: 540, width: 450, height: 400, borderRadius: 30, background: "rgba(10,18,32,0.9)", border: `5px solid ${color}`, boxShadow: `0 0 30px ${color}44`, scale: String(0.5 + 0.5 * e), opacity: limitar(e * 2), overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 38, color }}>{titulo}</div>
        {hijo}
      </div>
    ) : null;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.5} cantidad={45} semilla="go-t" />
        <Sacudida golpes={[fOculta + 4]} fuerza={16}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx}px ${cy}px`, scale: String(1 - 0.55 * va) }}>
            <Cepo x={cx} y={cy} ancho={560} cierre={cierre} brillo={tramo(f, fOculta + 4, fOculta + 14) * (1 - va)} />
          </div>
          <Sello texto="LA TRAMPA OCULTA" x={va > 0 ? lerp(540, 400, va) : 540} y={va > 0 ? lerp(250, 300, va) : 250} desde={fTrampa} color={M.coral} tamano={70} rot={-6} />
        </Sacudida>
        {tarjeta(
          285,
          cardI,
          M.ambar,
          "La causa sigue",
          <>
            <div style={{ position: "absolute", left: 225 - 190, top: 220 - 0.352 * 380 }}>
              <OjoPrimerPlano ancho={380} id="to-ojo" rojez={0.6} ceja={false} irritacion={0.8} semilla="ojo-c" />
            </div>
            {/* lo que irrita: partículas (polvo, polen) flotando, sin humo */}
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} style={{ position: "absolute", left: 40 + ((i * 97) % 370), top: 120 + ((i * 53) % 200) + Math.sin(f / 10 + i) * 10, width: 12 + (i % 3) * 5, height: 12 + (i % 3) * 5, borderRadius: "50%", background: i % 2 ? "#FFC53D" : "#C9B48A", opacity: 0.85 }} />
            ))}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: "#F4F7FB" }}>la gota no la resuelve</div>
          </>,
        )}
        {tarjeta(
          795,
          cardD,
          M.coral,
          "Vasos forzados",
          <>
            <VasoMuscular x={225} y={215} largo={380} radio={50} anillos={3} aprieta={tramoK(f, fFuerza + 6, fFuerza + 16, CURVA.rebote)} activos={1} ocupados={1} colorMolecula={AZUL_MOL} id="to-vaso" />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 30, color: "#F4F7FB" }}>a cerrarse</div>
          </>,
        )}
        {/* uso diario: una gota por día */}
        {DIAS.map((d, i) => {
          const e = tramoK(f, fDias + i * 3, fDias + i * 3 + 10, CURVA.rebote);
          if (e <= 0) return null;
          return (
            <div key={i} style={{ position: "absolute", left: 140 + i * 133, top: 1110, translate: "-50% -50%", scale: String(0.5 + 0.5 * e), opacity: limitar(e * 2), width: 112, height: 128, borderRadius: 20, background: "rgba(10,18,32,0.92)", border: `4px solid ${M.celeste}`, textAlign: "center" }}>
              <div style={{ background: M.coral, color: "#fff", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 26, borderRadius: "14px 14px 0 0", padding: "2px 0" }}>{d}</div>
              <svg width={50} height={64} viewBox="-25 -40 50 64" style={{ marginTop: 6 }}>
                <path d="M 0 -36 Q 20 -8 20 4 A 20 20 0 0 1 -20 4 Q -20 -8 0 -36 Z" fill={M.celeste} stroke="#E6FBFF" strokeWidth={3} />
              </svg>
            </div>
          );
        })}
        <Pildora texto="Uso frecuente" x={540} y={990} desde={fDias} color={M.celeste} tamano={34} />
        <Sello texto="EFECTO REBOTE ⚠" x={540} y={1290} desde={fRebote} color={M.coral} tamano={66} rot={-4} />
        <Ondas x={540} y={1290} desde={fRebote + 4} hasta={fRebote + 60} color="255,94,91" radio={360} />
      </Panel>
      <Sfx archivo="duda" en={fTrampa} volumen={0.18} />
      <Sfx archivo="cepo" en={fOculta} volumen={0.4} />
      <Sfx archivo="whoosh" en={fResuelve - 8} volumen={0.16} />
      <Sfx archivo="pop" en={fResuelve} volumen={0.18} />
      <Sfx archivo="apretar" en={fFuerza + 6} volumen={0.24} />
      {DIAS.map((_, i) => (
        <Sfx key={i} archivo="gota" en={fDias + i * 3} volumen={0.12} />
      ))}
      <Sfx archivo="golpegrave" en={fRebote} volumen={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 8. Rebote: curva día a día (vaso y ojo sincronizados) y círculo vicioso
// =====================================================================================
const GR = { x: 40, y: 720, ancho: 1000, alto: 470 };
const Rebote: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fTolerancia = useMomento("tolerancia", 0.12);
  const fDilatan = useMomento("dilatan", 0.45);
  const fRojos = useMomento("rojos", 0.65);
  const fObligandote = useMomento("obligandote", 0.75);
  const fFinCurva = Math.max(fDilatan + 30, fObligandote - 4);
  const avance = limitar((f - 6) / (fFinCurva - 6));
  const v = valorRebote(avance);
  const aprieta = limitar(-v / 0.85);
  const dilata = limitar(v / 1.18);
  const ciclo = tramo(f, fObligandote, fObligandote + 8);
  const avanceCiclo = limitar((f - fObligandote) / 14) * 4 + (f > fObligandote + 60 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.5} cantidad={45} semilla="go-re" />
        <Rotulo texto="SI LAS USÁS TODOS LOS DÍAS" x={540} y={236} aparece={4} color={M.coral} tamano={44} />
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.85 * ciclo }}>
          <VasoMuscular x={430} y={500} largo={680} radio={78} anillos={4} aprieta={aprieta} dilata={dilata} activos={aprieta} ocupados={aprieta > 0.05 ? 1 : 0} colorMolecula={AZUL_MOL} id="re-vaso" />
          <div style={{ position: "absolute", left: 930 - 125, top: 500 - 125 * 0.7, width: 250, height: 175, borderRadius: 24, overflow: "hidden", border: `4px solid ${v > 0.05 ? M.coral : "#F4F7FB"}` }}>
            <div style={{ position: "absolute", inset: 0, background: "#C98F69" }} />
            <div style={{ position: "absolute", left: 125 - 150, top: 88 - 0.352 * 300 }}>
              <OjoPrimerPlano ancho={300} id="re-ojo" rojez={limitar(0.3 + 0.6 * v)} ceja={false} semilla="ojo-m" />
            </div>
          </div>
          <CurvaRebote x={GR.x} y={GR.y} ancho={GR.ancho} alto={GR.alto} avance={avance} />
          <Pildora texto="Tolerancia: cada gota rinde menos ↓" x={540} y={1268} desde={fTolerancia} hasta={fDilatan - 8} color={M.ambar} tamano={36} />
          <Pildora texto="Efecto rebote · Más rojo que antes ↑↑" x={540} y={1268} desde={fDilatan} hasta={fObligandote - 4} color={M.coral} tamano={36} />
        </div>
        <Ondas x={930} y={500} desde={fRojos} hasta={fRojos + 40} color="255,94,91" radio={200} />
        <CicloVicioso
          x={540}
          y={900}
          radio={270}
          avance={avanceCiclo}
          o={ciclo}
          centro={"OTRA\nVEZ ↻"}
          tamano={38}
          pasos={[
            { texto: "Gota", color: M.celeste },
            { texto: "Ojo blanco", color: "#F4F7FB" },
            { texto: "Rebote", color: M.coral },
            { texto: "Más rojo", color: M.coral },
          ]}
        />
      </Panel>
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} archivo="gota" en={6 + ((i + 0.06) / 4) * (fFinCurva - 6)} volumen={0.2} />
      ))}
      <Sfx archivo="latido" en={fDilatan} volumen={0.22} duracion={50} />
      <Sfx archivo="pulso" en={fRojos} volumen={0.22} />
      <Sfx archivo="whoosh" en={fObligandote} volumen={0.2} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={`c${i}`} archivo="pop" en={fObligandote + 4 + i * 14} volumen={0.16} />
      ))}
    </AbsoluteFill>
  );
};

// =====================================================================================
// 9. Uso puntual vs. lágrimas artificiales
// =====================================================================================
const Lagrimas: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPuntual = useMomento("puntual", 0.08);
  const fRapido = useMomento("rapido", 0.2);
  const fHidratar = useMomento("hidratar", 0.4);
  const fRebote = useMomento("rebote", 0.55);
  const fOftalmologos = useMomento("oftalmologos", 0.7);
  const fLagrimas = useMomento("lagrimas artificiales", 0.85);
  const eI = tramoK(f, 2, 16, CURVA.rebote);
  const eD = tramoK(f, fHidratar - 6, fHidratar + 8, CURVA.rebote);
  const gotaD = tramoK(f, fHidratar + 6, fHidratar + 16, CURVA.sale);
  const capa = tramo(f, fHidratar + 16, fHidratar + 40);
  const carta = (cx: number, e: number, color: string, titulo: string, hijo: React.ReactNode) =>
    e > 0 ? (
      <div style={{ position: "absolute", left: cx - 235, top: 340, width: 470, height: 820, borderRadius: 36, background: "rgba(10,18,32,0.88)", border: `6px solid ${color}`, boxShadow: `0 0 36px ${color}44`, scale: String(0.6 + 0.4 * e), opacity: limitar(e * 2) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color, lineHeight: 1.05 }}>{titulo}</div>
        {hijo}
      </div>
    ) : null;
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Estrellas o={0.5} cantidad={45} semilla="go-l" />
        <Rotulo texto="¿Y ENTONCES?" x={540} y={236} aparece={4} color={M.lima} tamano={50} />
        {carta(
          280,
          eI,
          M.coral,
          "Gotas descongestivas",
          <div style={{ position: "absolute", left: 235, top: 360 }}>
            <Gotero x={0} y={0} tam={1.05} etiqueta={["OJOS", "BLANCOS"]} rot={Math.sin(f / 25) * 2} id="l-des" />
          </div>,
        )}
        {carta(
          800,
          eD,
          M.turquesa,
          "Lágrimas artificiales",
          <>
            <div style={{ position: "absolute", left: 235, top: 300 }}>
              <Gotero x={0} y={0} tam={0.9} tipo="lagrimas" etiqueta={["LÁGRIMAS"]} rot={-20 * tramo(f, fHidratar, fHidratar + 8) * (1 - tramo(f, fHidratar + 30, fHidratar + 40))} id="l-lag" />
            </div>
            <div style={{ position: "absolute", left: 235 - 210, top: 520 - 0.352 * 420, width: 420, height: 294, borderRadius: 24, overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, background: "#C98F69" }} />
              <div style={{ position: "absolute", left: 0, top: 0 }}>
                <OjoPrimerPlano ancho={420} id="l-ojo" rojez={0.3 * (1 - capa)} pelicula={capa} humedad={0.4 + 0.6 * capa} ceja={false} semilla="ojo-m" impacto={{ p: [520, 300], u: tramo(f, fHidratar + 16, fHidratar + 40) }} />
              </div>
            </div>
            {gotaD > 0 && gotaD < 1 ? <GotaCristal x={235} y={lerp(400, 500, gotaD)} r={18} id="l-gota" /> : null}
          </>,
        )}
        <Pildora texto="Uso puntual ✓" x={280} y={880} desde={fPuntual} color={M.ambar} tamano={40} />
        <Pildora texto="Actúan rápido" x={280} y={980} desde={fRapido} color="#F4F7FB" tamano={34} />
        <Pildora texto="Seguido: rebote ⚠" x={280} y={1080} desde={fRebote} color={M.coral} tamano={34} />
        <Pildora texto="Lubrican sin apretar" x={800} y={880} desde={fHidratar + 18} color={M.turquesa} tamano={34} />
        <Pildora texto="Sin rebote ✓" x={800} y={980} desde={fRebote} color={M.turquesa} tamano={38} />
        <Sello texto="RECOMENDADAS ✓" x={796} y={1100} desde={fOftalmologos} color={M.lima} tamano={44} rot={-7} />
        <Ondas x={800} y={760} desde={fLagrimas} hasta={fLagrimas + 40} color="47,191,155" radio={300} />
      </Panel>
      <Sfx archivo="pop" en={4} volumen={0.18} />
      <Sfx archivo="ding" en={fPuntual} volumen={0.16} />
      <Sfx archivo="whoosh" en={fHidratar - 6} volumen={0.18} />
      <Sfx archivo="gota" en={fHidratar + 8} volumen={0.3} />
      <Sfx archivo="burbujas" en={fHidratar + 16} volumen={0.1} duracion={30} />
      <Sfx archivo="golpe" en={fOftalmologos} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// 10. Matute guarda el gotero (con una sonrisa) — «mandáselo a ese amigo»
// =====================================================================================
const Cta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAmigo = useMomento("amigo", 0.3);
  const fBolsillo = useMomento("bolsillo", 0.8);
  const guarda = tramoK(f, 4, 26, CURVA.suave);
  const sonrie = tramo(f, 14, 26);
  const guino = f >= fBolsillo && f < fBolsillo + 10 ? 0.15 : 1;
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <MundoEspejo rojos={0.05} levanta={1} guarda={Math.max(0.001, guarda)} mira={[lerp(4, 0, guarda), lerp(-13, 6, guarda)]} parpado={guino} boca={{ apertura: 0.12 * sonrie, curva: lerp(2, 18, sonrie), ancho: lerp(32, 46, sonrie) }} cejas={0.3 * sonrie} vapor={0.2} />
      <Placa titulo="MANDÁSELO A ESE AMIGO" sub="el del gotero en el bolsillo" x={540} y={300} desde={fAmigo} color={M.lima} tam={50} />
      <Sfx archivo="roce" en={4} volumen={0.2} />
      <Sfx archivo="pop" en={fAmigo} volumen={0.18} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => (
  <AbsoluteFill>
    <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />
    <AvisoInformativo y={1150} lineas={["Contenido informativo, no reemplaza la consulta.", "Si el ojo rojo sigue, consultá a un oftalmólogo."]} />
  </AbsoluteFill>
);

export const ESCENAS_GOTAS: Record<string, React.FC<PropsEscena>> = {
  "gotas/gancho": Gancho,
  "gotas/trampa": Trampa,
  "gotas/rojos": Rojos,
  "gotas/farmacos": Farmacos,
  "gotas/receptores": Receptores,
  "gotas/blanco": Blanco,
  "gotas/trampa-oculta": TrampaOculta,
  "gotas/rebote": Rebote,
  "gotas/lagrimas": Lagrimas,
  "gotas/cta": Cta,
  "gotas/redes": Redes,
};
