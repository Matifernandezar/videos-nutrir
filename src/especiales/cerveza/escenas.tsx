// «¿Por qué algunas cervezas huelen igual que la marihuana?» (Plato Lógico).
// Estructura: Matute destapa una cerveza al sol y le llega olor a 🌿 (gancho) → pausa 1 sobre fondo espacial:
// terpenos, cromatógrafo 2021, preniltiol, potencia y curva de la planta → pausa 2: lúpulo y cannabis son primos,
// la luz rompe un compuesto del lúpulo y arma el mismo preniltiol, comparación de vidrios → regreso: el amigo y el
// «golpe de olor» → cierre con redes.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { RedesBase } from "../cafe/escenas";
import { brazoNatural, mezclarBrazo, type Brazo } from "../ojos-rojos/personajes";
import { M, MarcoPausa } from "../matute/arte";
import { MatuteDePie, REPOSO_D, REPOSO_I, type Gesto } from "../matute/ep2";
import {
  Aparecer, Cogollo, ConoLupulo, Cromatografo, Cromatograma, CURVA, Dato, Destello, Estallido, Estrellas, FondoPanel, FrascoCurado, Globo, HojaCannabis, Icono, Limon, Lupa, MOL_ISOHUMULONA, MOL_PRENILTIOL, Molecula, MoleculaG, NubeOlor, Ondas, Pino, PlantaCannabis, PUERTO_CROMATOGRAFO, RayoLuz, Sacudida, Sello, Tachado, TextoPorPalabras, Trazo, cimaPico, tramoK, type Pico,
} from "../kit";
import { AMARILLO_MOL, Botella, BotellaG, Destapador, HeladeraExhibidora, LivingSol, Mesa, Nariz, Sol, TapaCorona, VeloSol, enBotella, type P2 } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const K = 560 / 600; // escala de MatuteDePie (lienzo de 600 u)
const enPj = (x: number, top: number, u: P2): P2 => [x + u[0] * K, top + (u[1] + 40) * K];
const dePj = (x: number, top: number, p: P2): P2 => [(p[0] - x) / K, (p[1] - top) / K - 40];
const VERDE = "142,224,90";
const AMARILLO_RGB = "255,210,63";
export const AMIGO = { ojosRojos: 0, pelo: "#B4602A", gorra: "#E8505B", barba: false, ropa: { base: "#2FBF9B", sombra: "#1F8F72", luz: "#62DDBE" } };

// Panel de «pausa» con fondo azul oscuro espacial.
const PanelEspacio: React.FC<{ o: number; acento?: string; children: React.ReactNode }> = ({ o, acento = "77,212,236", children }) => (
  <FondoPanel opacidad={o} centro={[540, 760]} acento={acento}>
    <Estrellas o={o} />
    {children}
  </FondoPanel>
);

// Chip con texto rico (para rótulos con ✓ ✕ ⚡ y colores)
const Chip: React.FC<{ x: number; y: number; desde: number; hasta?: number; color: string; tamano?: number; children: React.ReactNode; fondo?: string }> = ({ x, y, desde, hasta, color, tamano = 34, children, fondo = "rgba(10,18,32,0.92)" }) => (
  <Aparecer desde={desde} hasta={hasta} x={x} y={y} tipo="pop">
    <div style={{ padding: `${tamano * 0.26}px ${tamano * 0.62}px`, borderRadius: 999, background: fondo, border: `${Math.max(3, tamano * 0.1)}px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, color: "#F4F7FB", whiteSpace: "nowrap", boxShadow: `0 10px 28px rgba(0,0,0,0.45), 0 0 22px ${color}55` }}>{children}</div>
  </Aparecer>
);

// =====================================================================================
// El living soleado: Matute destapa la botella verde y le llega la nube de olor
// =====================================================================================
const MAT: P2 = [380, 470]; // x, top
const B_VERDE = { x: 716, y: 1064, alto: 300 };
const B_CLARA = { x: 870, y: 1044, alto: 300 };
const TAPA_V = enBotella(B_VERDE.x, B_VERDE.y, B_VERDE.alto, [0, -424]);
const BOCA_V = enBotella(B_VERDE.x, B_VERDE.y, B_VERDE.alto, [0, -432]);
const NARIZ_M = enPj(MAT[0], MAT[1], [6, 192]);
const MANO_ABRE = dePj(MAT[0], MAT[1], [TAPA_V[0] - 88 * K, TAPA_V[1] + 2]);
const TAPA_MESA: P2 = [962, 1010];

type EstadoGancho = { t: number; alcance: number; palanca: number; abierta: boolean; tapaU: number; espuma: number; nube: number; nubeO: number; reaccion: number; intriga: number; mira: P2 };
const MundoGancho: React.FC<EstadoGancho> = ({ t, alcance, palanca, abierta, tapaU, espuma, nube, nubeO, reaccion, intriga, mira }) => {
  const bD = mezclarBrazo(REPOSO_D, brazoNatural(1, [MANO_ABRE[0], MANO_ABRE[1] - 14 * palanca]), alcance);
  const g: Gesto = {
    parpado: lerp(1, 1.3, reaccion) - 0.12 * intriga,
    ceno: 0.35 * intriga,
    sorpresa: Math.max(reaccion, 0.45 * intriga),
    mira,
    boca: { apertura: lerp(0.04, 0.5, reaccion) * (1 - 0.6 * intriga) + 0.04, curva: lerp(9, -6, Math.max(reaccion, intriga)), ancho: lerp(40, 30, reaccion) },
  };
  // tapa: vuela en parábola y cae sobre la mesa
  const tp: P2 = [lerp(TAPA_V[0], TAPA_MESA[0], tapaU), TAPA_V[1] - 300 * tapaU + (300 + TAPA_MESA[1] - TAPA_V[1]) * tapaU * tapaU];
  return (
    <>
      <LivingSol />
      <Mesa x={790} y={1064} />
      <Botella tipo="transparente" id="g-clara" x={B_CLARA.x} y={B_CLARA.y} alto={B_CLARA.alto} t={t} lima tapa={false} luz={0.25} />
      <Botella tipo="verde" id="g-verde" x={B_VERDE.x} y={B_VERDE.y} alto={B_VERDE.alto} t={t} tapa={!abierta} espuma={espuma} luz={0.2} />
      {abierta ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(${tp[0]} ${tp[1]}) scale(${(B_VERDE.alto / 440) * (tapaU >= 1 ? 1 : 1)}) ${tapaU >= 1 ? "scale(1 0.55)" : ""}`}>
            <TapaCorona color="#1E8A45" rot={tapaU >= 1 ? 0 : 900 * tapaU} />
          </g>
        </svg>
      ) : null}
      <MatuteDePie x={MAT[0]} top={MAT[1]} t={0} g={g} brazoD={bD} brazoI={REPOSO_I} extra={{ ojosRojos: 0, cabeza: -7 * reaccion + 3 * intriga, objetoDer: <Destapador palanca={palanca} /> }} />
      <NubeOlor desde={BOCA_V} hasta={[NARIZ_M[0] + 26, NARIZ_M[1] + 8]} avance={nube} t={t} o={nubeO} curva={-90} ancho={0.9} id="nube-g" />
      <VeloSol />
    </>
  );
};
const GANCHO_FINAL: EstadoGancho = { t: 160, alcance: 0, palanca: 0, abierta: true, tapaU: 1, espuma: 0.3, nube: 1, nubeO: 1, reaccion: 0.2, intriga: 1, mira: [8, 2] };

const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDestapar = useMomento("destapar", 0.2);
  const fLoco = useMomento("loco", 0.55);
  const fLiteral = useMomento("literalmente", 0.7);
  const fMisma = useMomento("misma", 0.82);
  const fMolecula = useMomento("molecula", 0.9);
  const fAbre = Math.max(18, fDestapar);
  const fNariz = fAbre + 22;
  const alcance = tramoK(f, 2, fAbre - 6, CURVA.suave) * (1 - tramoK(f, fAbre + 10, fAbre + 26, CURVA.suave));
  const palanca = tramoK(f, fAbre - 4, fAbre, CURVA.entra) * (1 - tramoK(f, fAbre + 4, fAbre + 12, CURVA.suave));
  const abierta = f >= fAbre;
  const tapaU = Math.min(1, Math.max(0, (f - fAbre) / 20));
  const espuma = tramo(f, fAbre, fAbre + 10) * (1 - 0.6 * tramo(f, fAbre + 40, fAbre + 80));
  const nube = tramoK(f, fAbre + 2, fNariz, CURVA.suave);
  const nubeO = 1 - 0.55 * tramo(f, fMisma - 6, fMisma + 10);
  const reaccion = tramoK(f, fNariz - 2, fNariz + 4, CURVA.rebote) * (1 - tramoK(f, fLoco, fLoco + 14, CURVA.suave));
  const intriga = tramo(f, fLoco, fLoco + 14);
  let mira: P2 = [12, 10];
  mira = mezP(mira, [0, -4], tramo(f, fNariz - 2, fNariz + 4));
  mira = mezP(mira, [10, 2], tramo(f, fLoco, fLoco + 10));
  const zoom = lerp(1.16, 1.04, tramoK(f, 0, 70, CURVA.suave)) + 0.03 * tramoK(f, fMisma, fMisma + 40);
  const PSSHT: P2 = [BOCA_V[0] + 70, BOCA_V[1] - 70];
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fNariz]} fuerza={8}>
        <Zoom origen={[600, 820]} escala={zoom}>
          <MundoGancho t={f} alcance={alcance} palanca={palanca} abierta={abierta} tapaU={tapaU} espuma={espuma} nube={nube} nubeO={nubeO} reaccion={reaccion} intriga={intriga} mira={mira} />
        </Zoom>
      </Sacudida>
      {/* ¡PSSHT! */}
      <Aparecer desde={fAbre} hasta={fAbre + 22} x={PSSHT[0]} y={PSSHT[1]} tipo="gira" estallido={M.lima}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 78, color: "#F4F7FB", WebkitTextStroke: "4px #0A1220", textShadow: "0 6px 0 #0A1220, 0 0 24px rgba(142,224,90,0.8)", rotate: "-10deg", whiteSpace: "nowrap" }}>¡PSSHT!</div>
      </Aparecer>
      {/* ¿🌿? */}
      <Globo x={200} y={430} cola={[300, 560]} desde={fNariz + 2} hasta={fMisma - 6} ancho={190} pensamiento>
        <svg width={120} height={96} viewBox="-60 -86 120 96" style={{ overflow: "visible" }}>
          <text x={-40} y={0} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={70} fill="#0A1220">¿</text>
          <g transform="translate(4 4) scale(0.36)">
            <HojaCannabis largo={150} id="h-globo" />
          </g>
          <text x={46} y={0} textAnchor="middle" fontFamily={FUENTE_TEXTO} fontWeight={900} fontSize={70} fill="#0A1220">?</text>
        </svg>
      </Globo>
      {/* título */}
      <Aparecer desde={4} x={540} y={250} tipo="baja">
        <div style={{ width: 860, padding: "14px 10px 18px", borderRadius: 32, background: "rgba(10,18,32,0.88)", border: `4px solid ${M.lima}`, display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 12px 34px rgba(0,0,0,0.45)" }}>
          <TextoPorPalabras texto="¿POR QUÉ HUELEN IGUAL?" desde={6} tamano={40} color="#AFC0D8" fuente={FUENTE_TEXTO} />
          <TextoPorPalabras texto="*CERVEZA* Y *MARIHUANA*" desde={12} tamano={76} fuente={FUENTE_TEXTO} acento={M.lima} />
        </div>
      </Aparecer>
      <Chip x={760} y={470} desde={fLoco - 2} hasta={fMisma - 8} color={M.lima} tamano={40}>No estás loco ✓</Chip>
      {/* la misma molécula */}
      <Aparecer desde={fMisma - 4} x={760} y={520} tipo="escala" estallido={AMARILLO_MOL}>
        <div style={{ position: "relative", width: 540, height: 250, borderRadius: 34, background: "rgba(10,18,32,0.92)", border: `5px solid ${AMARILLO_MOL}`, boxShadow: `0 12px 34px rgba(0,0,0,0.5), 0 0 30px ${AMARILLO_MOL}44` }}>
          <svg width={540} height={250} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g transform="translate(72 196) scale(0.36)">
              <BotellaG tipo="verde" id="eq-b" t={f} tapa={false} gotas={false} />
            </g>
            <g transform="translate(270 108)">
              <MoleculaG datos={MOL_PRENILTIOL} escala={0.4} t={f} resaltar={[5]} letras={["S"]} sinH id="eq-m" />
            </g>
            <g transform="translate(468 196) scale(0.62)">
              <HojaCannabis largo={150} id="eq-h" />
            </g>
            <path d="M 132 120 L 156 120 M 384 120 L 408 120" stroke={AMARILLO_MOL} strokeWidth={6} strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: AMARILLO_MOL, letterSpacing: 1 }}>LA MISMA MOLÉCULA</div>
        </div>
      </Aparecer>
      <Destello en={fMolecula} color={AMARILLO_RGB} fuerza={0.18} />
      <Sfx archivo="roce" en={4} volumen={0.16} />
      <Sfx archivo="metal" en={fAbre - 3} volumen={0.12} />
      <Sfx archivo="destapar" en={fAbre} volumen={0.6} />
      <Sfx archivo="burbujas" en={fAbre + 6} volumen={0.22} />
      <Sfx archivo="metal" en={fAbre + 20} volumen={0.08} />
      <Sfx archivo="olfateo" en={fNariz - 6} volumen={0.5} />
      <Sfx archivo="duda" en={fNariz + 4} volumen={0.22} />
      <Sfx archivo="pop" en={fLoco - 2} volumen={0.2} />
      <Sfx archivo="whoosh" en={fLiteral} volumen={0.14} />
      <Sfx archivo="ding" en={fMisma - 2} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1 · los terpenos (lo que se creía)
// =====================================================================================
const NUBE_ZOOM: P2 = [560, 700];
const BROTE: P2 = [540, 870];
const BroteCannabis: React.FC<{ t: number; tam?: number }> = ({ t, tam = 1 }) => (
  <g transform={`scale(${tam})`}>
    <g transform={`rotate(${-48 + Math.sin(t / 30) * 2})`}>
      <HojaCannabis largo={250} id="bt-i" />
    </g>
    <g transform={`rotate(${46 + Math.sin(t / 34) * 2})`}>
      <HojaCannabis largo={240} id="bt-d" />
    </g>
    <g transform="rotate(-8)">
      <HojaCannabis largo={180} id="bt-c" />
    </g>
    <g transform="translate(0 30)">
      <Cogollo tam={92} t={t} />
    </g>
  </g>
);

const Terpenos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCreyo = useMomento("creyo", 0.1);
  const fCannabis = useMomento("cannabis", 0.4);
  const fSolo = useMomento("solo", 0.5);
  const fTerpenos = useMomento("terpenos", 0.56);
  const fAceites = useMomento("aceites", 0.68);
  const fLimon = useMomento("limon", 0.84);
  const fPino = useMomento("pino", 0.95);
  const panel = tramo(f, 2, 16);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Zoom origen={NUBE_ZOOM} escala={1 + 2.2 * tramoK(f, 0, 18, CURVA.entra)}>
        <MundoGancho {...GANCHO_FINAL} t={160 + f} />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <PanelEspacio o={panel} acento={VERDE}>
        <Rotulo texto="LO QUE SE CREÍA" x={540} y={236} aparece={Math.min(14, fCreyo)} color={M.violeta} tamano={46} />
        <Dato texto="Durante años…" x={540} y={336} desde={10} hasta={fTerpenos - 4} color={M.violeta} tamano={34} />
        {/* aroma que sube de la flor */}
        {[0, 1].map((i) => {
          const u = (((f + i * 30) % 60) / 60);
          return <NubeOlor key={i} desde={[BROTE[0] + (i ? 40 : -40), BROTE[1] - 170]} hasta={[BROTE[0] + (i ? 150 : -150), 430]} avance={u} t={f} o={Math.sin(Math.PI * u) * 0.7 * tramo(f, 12, 22)} curva={-20} ancho={0.7} id={`nt${i}`} />;
        })}
        <Aparecer desde={6} x={0} y={0} tipo="escala" duracion={16}>
          <Icono x={BROTE[0]} y={BROTE[1]} tam={1}>
            <BroteCannabis t={f} />
          </Icono>
        </Aparecer>
        <NubeOlor desde={[540, 1500]} hasta={[BROTE[0], BROTE[1] - 60]} avance={1} t={f} o={1 - tramo(f, 4, 22)} curva={0} ancho={1.6} id="nt-entra" />
        <Chip x={540} y={940} desde={fCannabis - 4} color={M.lima} tamano={36}>Cannabis</Chip>
        <Aparecer desde={fTerpenos - 2} x={540} y={1036} tipo="pop" estallido={M.ambar}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 30px", borderRadius: 26, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.ambar}`, boxShadow: `0 0 26px ${M.ambar}55` }}>
            <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 52, color: M.ambar, letterSpacing: 2 }}>TERPENOS</span>
            <span style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: "#AFC0D8", opacity: tramo(f, fAceites - 4, fAceites + 4) }}>· aceites aromáticos</span>
          </div>
        </Aparecer>
        <Dato texto="¿Solo eso?" x={850} y={336} desde={fSolo} color={M.coral} tamano={32} />
        {/* limón y pino */}
        {([[290, fLimon, "Limón", "#FFD93B"], [790, fPino, "Pino", "#5FBF6A"]] as [number, number, string, string][]).map(([x, desde, txt, c], i) => (
          <React.Fragment key={txt}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <Trazo d={`M ${BROTE[0] + (i ? 60 : -60)} 1080 Q ${BROTE[0] + (i ? 150 : -150)} 1120 ${x + (i ? -80 : 80)} 1170`} desde={desde - 6} duracion={8} color={c} grosor={5} punteado />
            </svg>
            <Aparecer desde={desde - 2} x={x} y={1220} tipo="pop" estallido={c}>
              <div style={{ width: 200, height: 200, borderRadius: "50%", background: "rgba(10,18,32,0.9)", border: `5px solid ${c}`, boxShadow: `0 0 30px ${c}55` }}>
                <svg width={200} height={200} viewBox="-100 -100 200 200">{i ? <Pino tam={62} /> : <Limon tam={58} />}</svg>
              </div>
            </Aparecer>
            <Dato texto={txt} x={x + (i ? -150 : 150)} y={1300} desde={desde + 2} color={c} tamano={32} />
          </React.Fragment>
        ))}
      </PanelEspacio>
      <Sfx archivo="whoosh" en={0} volumen={0.22} />
      <Sfx archivo="susurro" en={6} volumen={0.18} />
      <Sfx archivo="pop" en={fCannabis - 4} volumen={0.18} />
      <Sfx archivo="ding" en={fTerpenos} volumen={0.18} />
      <Sfx archivo="duda" en={fSolo} volumen={0.16} />
      <Sfx archivo="pop" en={fLimon - 2} volumen={0.2} />
      <Sfx archivo="pop" en={fPino - 2} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1 · el cromatógrafo de 2021 y el verdadero culpable
// =====================================================================================
const CG = { x: 540, y: 560, ancho: 600 };
const kCG = CG.ancho / 760;
const PUERTO: P2 = [CG.x + PUERTO_CROMATOGRAFO[0] * kCG, CG.y + PUERTO_CROMATOGRAFO[1] * kCG];
const CR = { x: 70, y: 900, ancho: 940, alto: 400 };
const PICOS: Pico[] = [
  { u: 0.1, alto: 0.48, color: "#9AD0F5" },
  { u: 0.19, alto: 0.78, color: "#5FBF6A" },
  { u: 0.29, alto: 0.92, color: "#FFE45C" },
  { u: 0.39, alto: 0.56, color: "#9AD0F5" },
  { u: 0.5, alto: 0.84, color: "#F2A35E" },
  { u: 0.6, alto: 0.38, color: "#9AD0F5" },
  { u: 0.7, alto: 0.5, color: "#C7A6F5" },
  { u: 0.88, alto: 0.12, color: AMARILLO_MOL, ancho: 0.008 },
];
const cima = (i: number) => cimaPico(CR.x, CR.y, CR.ancho, CR.alto, PICOS[i]);
const MOL_C: P2 = [540, 560];

const Cromato: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDos = useMomento("dos", 0.04);
  const fEquipo = useMomento("equipo", 0.14);
  const fPlanta = useMomento("planta", 0.24);
  const fCroma = useMomento("cromatografo", 0.32);
  const fSeparar = useMomento("separar", 0.4);
  const fEncontro = useMomento("encontro", 0.6);
  const fVerdadero = useMomento("verdadero", 0.66);
  const fCulpable = useMomento("culpable", 0.72);
  const fAzufre = useMomento("azufre", 0.84);
  const fPreniltiol = useMomento("preniltiol", 0.95);
  const avance = tramo(f, fSeparar - 2, fEncontro - 2, CURVA.suave);
  const viaja = tramoK(f, fPlanta - 2, fPlanta + 16, CURVA.suave);
  const brote = mezP(BROTE, [PUERTO[0], PUERTO[1] - 30], viaja);
  const encendido = tramo(f, fCroma - 4, fCroma + 8);
  const sale = tramoK(f, fCulpable, fCulpable + 14, CURVA.suave);
  const molU = tramoK(f, fCulpable + 2, fCulpable + 20, CURVA.rebote);
  const molP = mezP(cima(7), MOL_C, tramoK(f, fCulpable + 2, fCulpable + 20, CURVA.suave));
  const yaTerp = (i: number) => avance >= PICOS[i].u + 0.03;
  const sAtomo: P2 = [MOL_C[0] + 178 * 1.15, MOL_C[1] - 30 * 1.15];
  return (
    <AbsoluteFill>
      <PanelEspacio o={1} acento={AMARILLO_RGB}>
        <Sacudida golpes={[fCulpable + 4]} fuerza={10}>
          <Aparecer desde={Math.max(2, fDos - 4)} x={540} y={236} tipo="pop" estallido={M.lima}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "8px 30px", borderRadius: 999, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.lima}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, color: "#F4F7FB", fontSize: 40, whiteSpace: "nowrap" }}>
              <span style={{ color: M.lima, fontSize: 56 }}>2021</span> EL DESCUBRIMIENTO
            </div>
          </Aparecer>
          {/* el cromatógrafo (se corre cuando aparece el culpable) */}
          <div style={{ position: "absolute", inset: 0, opacity: 1 - sale, translate: `0px ${-60 * sale}px`, scale: String(1 - 0.15 * sale) }}>
            <Aparecer desde={Math.min(fEquipo - 4, fPlanta - 10)} x={0} y={0} tipo="escala" duracion={14}>
              <Cromatografo x={CG.x} y={CG.y} ancho={CG.ancho} t={f} encendido={encendido} muestra={tramo(f, fPlanta + 10, fPlanta + 18) * (1 - tramo(f, fCroma + 10, fCroma + 24))} rotulo="CROMATÓGRAFO · 2021" />
            </Aparecer>
            <Chip x={850} y={340} desde={fEquipo} hasta={fSeparar} color={M.celeste} tamano={28}>Equipo científico</Chip>
          </div>
          {/* la flor viaja al puerto de inyección */}
          {f < fPlanta + 18 ? (
            <Icono x={brote[0]} y={brote[1]} tam={lerp(1, 0.22, viaja)} o={1 - tramo(f, fPlanta + 12, fPlanta + 18)}>
              <BroteCannabis t={f} />
            </Icono>
          ) : null}
          {/* cromatograma: el aroma separado pieza por pieza */}
          <Aparecer desde={fSeparar - 8} x={0} y={0} tipo="sube">
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
              <Cromatograma x={CR.x} y={CR.y} ancho={CR.ancho} alto={CR.alto} picos={PICOS} avance={avance} t={f} resaltado={f >= fCulpable ? 7 : undefined} atenuar={f >= fVerdadero ? [0, 1, 2, 3, 4, 5, 6] : []} eje="tiempo →" id="crg-c" />
            </div>
          </Aparecer>
          {[1, 2].map((i) => {
            const c = cima(i);
            return yaTerp(i) ? (
              <Aparecer key={i} desde={0} x={c[0]} y={c[1] - 48} tipo="pop">
                <svg width={90} height={90} viewBox="-45 -45 90 90">{i === 1 ? <Pino tam={30} /> : <Limon tam={28} />}</svg>
              </Aparecer>
            ) : null;
          })}
          <Aparecer desde={fEncontro - 4} x={330} y={866} tipo="pop">
            <div style={{ position: "relative", padding: "8px 24px", borderRadius: 18, background: "rgba(10,18,32,0.94)", border: `4px solid ${M.ambar}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 32, color: M.ambar, whiteSpace: "nowrap" }}>
              Terpenos (limón / pino)
              <Tachado desde={fVerdadero + 2} ancho={390} alto={60} cruz={false} grosor={9} />
            </div>
          </Aparecer>
          {/* el culpable: el pico chiquito con azufre */}
          <Ondas x={cima(7)[0]} y={cima(7)[1]} desde={fCulpable} color={AMARILLO_RGB} radio={120} periodo={16} />
          {f >= fCulpable + 2 ? (
            <Molecula x={molP[0]} y={molP[1]} escala={lerp(0.2, 1.15, molU)} datos={MOL_PRENILTIOL} t={f} resaltar={[5]} letras={["S", "H"]} halo={0.6 + 0.4 * tramo(f, fAzufre - 2, fAzufre + 6)} id="cg-mol" />
          ) : null}
          <Sello texto="¡CULPABLE!" x={790} y={392} desde={fCulpable + 10} color={AMARILLO_MOL} tamano={64} rot={-10} />
          <Chip x={sAtomo[0] - 30} y={sAtomo[1] + 150} desde={fAzufre - 2} color={AMARILLO_MOL} tamano={30}>S = azufre</Chip>
          <Aparecer desde={fPreniltiol - 4} x={600} y={788} tipo="escala" estallido={AMARILLO_MOL}>
            <div style={{ padding: "10px 34px", borderRadius: 24, background: AMARILLO_MOL, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 46, color: "#2A1E00", whiteSpace: "nowrap", boxShadow: `0 0 34px ${AMARILLO_MOL}99, 0 10px 26px rgba(0,0,0,0.45)` }}>Preniltiol (3-MBT)</div>
          </Aparecer>
        </Sacudida>
        <Destello en={fCulpable + 4} color={AMARILLO_RGB} fuerza={0.3} />
      </PanelEspacio>
      <Sfx archivo="ding" en={Math.max(2, fDos - 2)} volumen={0.2} />
      <Sfx archivo="whoosh" en={fPlanta} volumen={0.2} />
      <Sfx archivo="maquina" en={fCroma - 4} volumen={0.3} />
      <Sfx archivo="teclado" en={fSeparar} volumen={0.1} duracion={Math.max(10, fEncontro - fSeparar)} />
      <Sfx archivo="roce" en={fVerdadero + 2} volumen={0.3} />
      <Sfx archivo="golpe" en={fCulpable + 4} volumen={0.3} />
      <Sfx archivo="chispa" en={fAzufre} volumen={0.18} />
      <Sfx archivo="pop" en={fPreniltiol - 2} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1 · tan potente que lo detecta la nariz; se dispara al final de la floración y en el curado
// =====================================================================================
const NZ: P2 = [430, 560];
const FOSA: P2 = [NZ[0] - 60 * 0.95, NZ[1] + 46 * 0.95];
const GR = { x0: 120, x1: 980, base: 1190, alto: 250 };
const ETAPAS: { x: number; v: number; icono: (t: number) => React.ReactNode }[] = [
  { x: 190, v: 0.04, icono: (t) => <PlantaCannabis etapa={0.05} t={t} id="e0" /> },
  { x: 370, v: 0.08, icono: (t) => <PlantaCannabis etapa={0.42} t={t} id="e1" /> },
  { x: 550, v: 0.22, icono: (t) => <PlantaCannabis etapa={0.72} t={t} id="e2" /> },
  { x: 730, v: 0.7, icono: (t) => <PlantaCannabis etapa={1} t={t} id="e3" /> },
  { x: 910, v: 1, icono: (t) => <FrascoCurado t={t} /> },
];
const enGr = (x: number, v: number): P2 => [x, GR.base - v * GR.alto];
const curvaGr = (() => {
  const p = ETAPAS.map((e) => enGr(e.x, e.v));
  let d = `M ${GR.x0} ${GR.base - 6} L ${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1];
    const b = p[i];
    d += ` C ${a[0] + 70} ${a[1]} ${b[0] - 70} ${b[1]} ${b[0]} ${b[1]}`;
  }
  return d;
})();

const Potencia: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPotente = useMomento("potente", 0.1);
  const fDetecta = useMomento("detecta", 0.3);
  const fMicro = useMomento("microscopicas", 0.42);
  const fPlanta = useMomento("planta", 0.55);
  const fDispara = useMomento("dispara", 0.62);
  const fFinal = useMomento("final", 0.7);
  const fCurado = useMomento("curado", 0.94);
  const olfatea = tramoK(f, fDetecta - 4, fDetecta + 4, CURVA.rebote) * (1 - 0.5 * tramo(f, fDetecta + 20, fDetecta + 40));
  const dibuja = tramo(f, fPlanta, fCurado + 6, CURVA.suave);
  const xFrente = GR.x0 + (GR.x1 - GR.x0) * dibuja;
  return (
    <AbsoluteFill>
      <PanelEspacio o={1} acento={AMARILLO_RGB}>
        <Sacudida golpes={[fDispara + 2]} fuerza={8}>
          <Rotulo texto="UN OLOR POTENTÍSIMO" x={540} y={236} aparece={Math.min(8, fPotente)} color={M.ambar} tamano={44} />
          {/* nariz que olfatea moléculas sueltas */}
          <Aparecer desde={2} x={0} y={0} tipo="desliza" duracion={14}>
            <Icono x={NZ[0]} y={NZ[1]} tam={0.95}>
              <Nariz olfatea={olfatea} sorpresa={tramo(f, fDetecta, fDetecta + 6)} />
            </Icono>
          </Aparecer>
          {[0, 1, 2].map((i) => {
            const u = Math.min(1, Math.max(0, (f - 6 - i * 9) / 42));
            const desde: P2 = [1000, 380 + i * 150];
            const p = mezP(desde, FOSA, u);
            return u < 1 ? <Molecula key={i} x={p[0]} y={p[1] + Math.sin(f / 7 + i) * 10 * (1 - u)} escala={0.3 - 0.16 * u} datos={MOL_PRENILTIOL} t={f + i * 20} resaltar={[5]} sinH o={1 - tramo(u, 0.85, 1, CURVA.suave)} id={`pt-m${i}`} /> : null;
          })}
          <Ondas x={FOSA[0]} y={FOSA[1]} desde={fDetecta} hasta={fDetecta + 40} color={VERDE} radio={110} periodo={14} />
          <Chip x={270} y={812} desde={fDetecta - 2} color={M.lima} tamano={32}>Tu nariz lo detecta ✓</Chip>
          <Aparecer desde={fMicro - 8} x={800} y={500} tipo="escala" estallido={M.celeste}>
            <div style={{ position: "relative", width: 280, height: 280 }}>
              <Lupa x={140} y={140} radio={130} angulo={-40}>
                <svg width={260} height={260} viewBox="-130 -130 260 260">
                  <MoleculaG datos={MOL_PRENILTIOL} escala={0.42} t={f} resaltar={[5]} letras={["S"]} id="pt-lupa" />
                </svg>
              </Lupa>
            </div>
          </Aparecer>
          <Chip x={790} y={752} desde={fMicro - 2} color={M.celeste} tamano={28}>En cantidades microscópicas</Chip>
          {/* la curva de la planta */}
          <Aparecer desde={fPlanta - 8} x={0} y={0} tipo="sube">
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
              <div style={{ position: "absolute", left: 60, top: 880, width: 960, height: 470, borderRadius: 30, background: "rgba(8,16,30,0.86)", border: "3px solid rgba(255,210,63,0.4)" }} />
              <div style={{ position: "absolute", left: 96, top: 900, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 28, color: "#AFC0D8" }}>Preniltiol en la planta</div>
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                <defs>
                  <linearGradient id="pt-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,210,63,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,210,63,0)" />
                  </linearGradient>
                  <clipPath id="pt-clip">
                    <rect x={0} y={0} width={xFrente} height={1920} />
                  </clipPath>
                </defs>
                <line x1={GR.x0} y1={GR.base} x2={GR.x1} y2={GR.base} stroke="rgba(175,192,216,0.6)" strokeWidth={3} />
                <line x1={GR.x0} y1={GR.base} x2={GR.x0} y2={GR.base - GR.alto - 20} stroke="rgba(175,192,216,0.6)" strokeWidth={3} />
                <g clipPath="url(#pt-clip)">
                  <path d={`${curvaGr} L ${GR.x1} ${GR.base} L ${GR.x0} ${GR.base} Z`} fill="url(#pt-area)" />
                  <path d={curvaGr} fill="none" stroke={AMARILLO_MOL} strokeWidth={14} opacity={0.3} />
                  <path d={curvaGr} fill="none" stroke={AMARILLO_MOL} strokeWidth={6} strokeLinecap="round" />
                </g>
                {ETAPAS.map((e, i) => {
                  const p = enGr(e.x, e.v);
                  return xFrente >= e.x ? <circle key={i} cx={p[0]} cy={p[1]} r={10} fill={AMARILLO_MOL} stroke="#0A1220" strokeWidth={3} /> : null;
                })}
                {ETAPAS.map((e, i) => (
                  <g key={`i${i}`} transform={`translate(${e.x} ${GR.base + 140}) scale(${i === 4 ? 0.36 : 0.2})`} opacity={xFrente >= e.x - 60 ? 1 : 0.3}>
                    {e.icono(f)}
                  </g>
                ))}
              </svg>
            </div>
          </Aparecer>
          <Ondas x={enGr(910, 1)[0]} y={enGr(910, 1)[1]} desde={fCurado} color={AMARILLO_RGB} radio={90} periodo={16} />
          <Chip x={620} y={958} desde={fFinal - 2} hasta={fCurado - 4} color={AMARILLO_MOL} tamano={28}>Final de la floración ↑</Chip>
          <Chip x={700} y={958} desde={fCurado - 2} color={AMARILLO_MOL} tamano={32}>Floración + Curado ↑↑</Chip>
        </Sacudida>
      </PanelEspacio>
      <Sfx archivo="pop" en={Math.min(8, fPotente)} volumen={0.16} />
      <Sfx archivo="olfateo" en={fDetecta - 8} volumen={0.45} />
      <Sfx archivo="ding" en={fDetecta} volumen={0.16} />
      <Sfx archivo="vidrio" en={fMicro - 6} volumen={0.14} />
      <Sfx archivo="whoosh" en={fPlanta - 6} volumen={0.16} />
      <Sfx archivo="ascensor" en={fDispara} volumen={0.16} duracion={40} />
      <Sfx archivo="pulso" en={fCurado} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2 · lúpulo y cannabis: primos botánicos
// =====================================================================================
const LUP: P2 = [300, 580];
const CAN: P2 = [780, 830];
const Primos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCerveza = useMomento("cerveza", 0.15);
  const fLupulo = useMomento("lupulo", 0.42);
  const fCannabis = useMomento("cannabis", 0.55);
  const fPrimos = useMomento("primos", 0.68);
  const fFamilia = useMomento("familia", 0.86);
  const muda = tramoK(f, fLupulo - 6, fLupulo + 10, CURVA.suave);
  const bx = lerp(540, 150, muda);
  const by = lerp(1000, 940, muda);
  const balt = lerp(420, 210, muda);
  return (
    <AbsoluteFill>
      <PanelEspacio o={1} acento={VERDE}>
        <Rotulo texto="¿Y LA CERVEZA?" x={540} y={236} aparece={Math.max(2, fCerveza - 6)} color={M.ambar} tamano={46} />
        {/* la botella pregunta y después se ubica junto al lúpulo */}
        <Aparecer desde={Math.max(2, fCerveza - 6)} x={0} y={0} tipo="escala">
          <Botella tipo="verde" id="pr-b" x={bx} y={by} alto={balt} t={f} tapa={false} rot={Math.sin(f / 9) * 4 * (1 - muda)} />
        </Aparecer>
        <Aparecer desde={fCerveza} hasta={fLupulo - 6} x={720} y={640} tipo="gira">
          <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 200, color: M.ambar, textShadow: "0 8px 0 #6B4A00, 0 0 30px rgba(255,197,61,0.6)" }}>?</div>
        </Aparecer>
        {/* el lúpulo */}
        <Aparecer desde={fLupulo - 2} x={0} y={0} tipo="escala" estallido={M.lima}>
          <Icono x={LUP[0]} y={LUP[1]} tam={1}>
            <ConoLupulo alto={290} t={f} id="pr-l" />
          </Icono>
        </Aparecer>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <Trazo d={`M 190 900 Q 210 860 240 850`} desde={fLupulo + 6} duracion={8} color={M.ambar} grosor={5} />
        </svg>
        <Chip x={LUP[0]} y={920} desde={fLupulo + 2} color={M.lima} tamano={38}>Lúpulo</Chip>
        <Dato texto="(da sabor a la cerveza)" x={LUP[0] + 20} y={990} desde={fLupulo + 8} color={M.ambar} tamano={24} />
        {/* el cannabis */}
        <Aparecer desde={fCannabis - 2} x={0} y={0} tipo="escala" estallido={M.lima}>
          <Icono x={CAN[0]} y={CAN[1]} tam={1}>
            <HojaCannabis largo={250} id="pr-h" />
          </Icono>
        </Aparecer>
        <Chip x={CAN[0]} y={920} desde={fCannabis + 2} color={M.lima} tamano={38}>Cannabis</Chip>
        {/* primos */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <Trazo d={`M ${LUP[0] + 40} 1040 Q 540 1180 ${CAN[0] - 40} 1040`} desde={fPrimos - 6} duracion={12} color={M.violeta} grosor={6} punteado />
          <Trazo d={`M 540 470 Q 420 480 ${LUP[0] + 20} 545`} desde={fFamilia} duracion={10} color={M.celeste} grosor={6} />
          <Trazo d={`M 540 470 Q 660 480 ${CAN[0] - 10} 560`} desde={fFamilia} duracion={10} color={M.celeste} grosor={6} />
        </svg>
        <Chip x={540} y={1150} desde={fPrimos - 2} color={M.violeta} tamano={40}>Primos botánicos</Chip>
        <Aparecer desde={fFamilia - 4} x={540} y={410} tipo="baja" estallido={M.celeste}>
          <div style={{ padding: "12px 30px", borderRadius: 24, background: "rgba(10,18,32,0.94)", border: `5px solid ${M.celeste}`, textAlign: "center", boxShadow: `0 0 26px ${M.celeste}55` }}>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 26, color: "#AFC0D8" }}>misma familia de plantas</div>
            <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 48, color: M.celeste }}>Cannabaceae</div>
          </div>
        </Aparecer>
      </PanelEspacio>
      <Sfx archivo="whoosh" en={0} volumen={0.2} />
      <Sfx archivo="duda" en={fCerveza} volumen={0.2} />
      <Sfx archivo="pop" en={fLupulo} volumen={0.2} />
      <Sfx archivo="pop" en={fCannabis} volumen={0.2} />
      <Sfx archivo="ding" en={fPrimos} volumen={0.2} />
      <Sfx archivo="notificacion" en={fFamilia} volumen={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2 · la luz rompe un compuesto del lúpulo y arma el mismo preniltiol
// =====================================================================================
const BL = { x: 540, y: 750, alto: 420 };
const SOL_P: P2 = [190, 370];
const HEL = { x: 905, y: 730, k: 0.52 };
const ZP = { x: 60, y: 830, ancho: 960, alto: 510 };
const O_MOL: P2 = [400, 1050];
const E_MOL = 0.6;
const FINAL_MOL: P2 = [228, 110];
const Luz: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fExpuesta = useMomento("expuesta", 0.1);
  const fSol = useMomento("sol", 0.2);
  const fHeladera = useMomento("heladera", 0.3);
  const fRayos = useMomento("rayos", 0.38);
  const fRompen = useMomento("rompen", 0.44);
  const fCompuesto = useMomento("compuesto", 0.5);
  const fCombinan = useMomento("combinan", 0.62);
  const fAzufre = useMomento("azufre", 0.7);
  const fFabricando = useMomento("fabricando", 0.78);
  const fMismo = useMomento("mismo", 0.88);
  const fPreniltiol = useMomento("preniltiol", 0.95);
  const fCorte = fRompen + 4;
  const corte = tramo(f, fCorte, fCorte + 4);
  const cae = tramoK(f, fCorte, fCorte + 14, CURVA.suave);
  const junta = tramoK(f, fAzufre - 2, fFabricando, CURVA.suave);
  const prenilo: P2 = mezP(mezP([0, 0], [-40, 80], cae), FINAL_MOL, junta);
  const shU = tramoK(f, fCombinan - 6, fFabricando, CURVA.suave);
  const sh: P2 = mezP([760, 110], FINAL_MOL, shU);
  const armado = f >= fFabricando;
  const nucleoO = 1 - tramo(f, fCombinan, fAzufre + 6);
  const enlaceZ: P2 = [O_MOL[0] + 130 * E_MOL, O_MOL[1] - 8 * E_MOL];
  const finalC: P2 = [O_MOL[0] + (FINAL_MOL[0] + 10) * E_MOL, O_MOL[1] + FINAL_MOL[1] * E_MOL];
  const luzB = tramo(f, fRayos, fRayos + 10);
  return (
    <AbsoluteFill>
      <PanelEspacio o={1} acento="130,160,255">
        <Sacudida golpes={[fCorte, fFabricando + 2]} fuerza={9}>
          <Rotulo texto="LA LUZ «CORTA» EL LÚPULO" x={540} y={236} aparece={Math.min(6, fExpuesta)} color={M.celeste} tamano={42} />
          {/* fuentes de luz */}
          <Aparecer desde={fSol - 4} x={0} y={0} tipo="escala" estallido={M.ambar}>
            <Icono x={SOL_P[0]} y={SOL_P[1]} tam={1}>
              <Sol tam={62} t={f} />
            </Icono>
          </Aparecer>
          <Chip x={SOL_P[0]} y={SOL_P[1] + 120} desde={fSol} color={M.ambar} tamano={26}>Sol</Chip>
          <Aparecer desde={fHeladera - 4} x={0} y={0} tipo="escala" estallido={M.celeste}>
            <Icono x={HEL.x} y={HEL.y} tam={HEL.k}>
              <HeladeraExhibidora t={f} luz={tramo(f, fHeladera, fHeladera + 6)} />
            </Icono>
          </Aparecer>
          <Chip x={HEL.x - 10} y={HEL.y - 270} desde={fHeladera} color={M.celeste} tamano={26}>Heladera</Chip>
          {/* rayos que entran en la botella */}
          <RayoLuz desde={[SOL_P[0] + 60, SOL_P[1] + 50]} hasta={[BL.x - 20, BL.y - 200]} avance={tramo(f, fRayos - 6, fRayos + 6)} t={f} color="140,150,255" />
          <RayoLuz desde={[HEL.x - 70, HEL.y - 160]} hasta={[BL.x + 30, BL.y - 150]} avance={tramo(f, fRayos - 2, fRayos + 10)} t={f} color="120,200,255" grosor={6} />
          <Aparecer desde={Math.max(2, fExpuesta - 8)} x={0} y={0} tipo="escala">
            <Botella tipo="transparente" id="lz-b" x={BL.x} y={BL.y} alto={BL.alto} t={f} luz={luzB * (0.8 + 0.2 * Math.sin(f / 4))} />
          </Aparecer>
          {/* zoom al interior */}
          <Aparecer desde={fRayos - 6} x={0} y={0} tipo="sube">
            <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
              <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <path d={`M ${BL.x - 34} ${BL.y - 170} L ${ZP.x + 30} ${ZP.y} L ${ZP.x + ZP.ancho - 30} ${ZP.y} L ${BL.x + 34} ${BL.y - 170} Z`} fill="rgba(77,212,236,0.08)" />
                <circle cx={BL.x} cy={BL.y - 170} r={36} fill="none" stroke={M.celeste} strokeWidth={4} />
              </svg>
              <div style={{ position: "absolute", left: ZP.x, top: ZP.y, width: ZP.ancho, height: ZP.alto, borderRadius: 34, background: "rgba(6,14,28,0.94)", border: `4px solid ${M.celeste}`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }} />
              <div style={{ position: "absolute", left: ZP.x + 28, top: ZP.y + 16, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color: M.celeste, letterSpacing: 2 }}>DENTRO DE LA CERVEZA</div>
            </div>
          </Aparecer>
          {f >= fRayos - 4 ? (
            <>
              {!armado ? (
                <>
                  <Molecula x={O_MOL[0]} y={O_MOL[1]} escala={E_MOL} datos={MOL_ISOHUMULONA} t={f} union={1 - corte} grupos={{ p: { dx: prenilo[0], dy: prenilo[1] }, n: { dx: 60 * cae, dy: -20 * cae, o: 0.25 + 0.75 * nucleoO } }} resaltar={f >= fCompuesto && f < fCorte ? [0, 1, 2, 3, 4] : []} colorHalo={VERDE} halo={0.5} id="lz-iso" o={tramo(f, fRayos - 4, fRayos + 6)} />
                  {f >= fCombinan - 6 ? <Molecula x={O_MOL[0]} y={O_MOL[1]} escala={E_MOL} datos={MOL_PRENILTIOL} t={f} grupos={{ p: { o: 0 }, s: { dx: sh[0], dy: sh[1] } }} union={0} resaltar={[5]} letras={["S", "H"]} id="lz-sh" /> : null}
                </>
              ) : (
                <Molecula x={O_MOL[0]} y={O_MOL[1]} escala={E_MOL} datos={MOL_PRENILTIOL} t={f} grupos={{ p: { dx: FINAL_MOL[0], dy: FINAL_MOL[1] }, s: { dx: FINAL_MOL[0], dy: FINAL_MOL[1] } }} resaltar={[5]} letras={["S", "H"]} halo={1} id="lz-fin" />
              )}
            </>
          ) : null}
          <Chip x={720} y={ZP.y + 30} desde={fCompuesto - 2} hasta={fFabricando - 4} color={M.lima} tamano={28}>Compuesto del lúpulo</Chip>
          {/* el rayo que corta */}
          <RayoLuz desde={[ZP.x + 40, ZP.y + 60]} hasta={enlaceZ} avance={tramo(f, fRompen - 6, fCorte)} t={f} color="160,140,255" grosor={6} o={1 - tramo(f, fCorte + 4, fCorte + 12)} />
          <Estallido x={enlaceZ[0]} y={enlaceZ[1]} desde={fCorte} color="#FFFFFF" radio={130} cantidad={16} />
          <Aparecer desde={fCorte} hasta={fCorte + 22} x={enlaceZ[0] + 10} y={enlaceZ[1] - 60} tipo="gira">
            <svg width={80} height={110} viewBox="0 0 80 110">
              <path d="M 48 0 L 10 62 L 36 62 L 26 110 L 72 40 L 44 40 Z" fill={AMARILLO_MOL} stroke="#0A1220" strokeWidth={5} strokeLinejoin="round" />
            </svg>
          </Aparecer>
          <Chip x={850} y={ZP.y + ZP.alto - 150} desde={fAzufre - 2} hasta={fFabricando + 6} color={AMARILLO_MOL} tamano={28}>Azufre (S)</Chip>
          <Estallido x={finalC[0]} y={finalC[1]} desde={fFabricando} color={AMARILLO_MOL} radio={220} cantidad={20} />
          <Ondas x={finalC[0]} y={finalC[1]} desde={fFabricando} color={AMARILLO_RGB} radio={200} periodo={22} />
          <Aparecer desde={fMismo - 4} x={835} y={ZP.y + 120} tipo="pop">
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 20px 6px 10px", borderRadius: 999, background: "rgba(10,18,32,0.94)", border: `4px solid ${M.lima}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 28, color: "#F4F7FB", whiteSpace: "nowrap" }}>
              <svg width={56} height={56} viewBox="-28 -50 56 56">
                <g transform="scale(0.3)">
                  <HojaCannabis largo={150} id="lz-hm" />
                </g>
              </svg>
              = el de la planta
            </div>
          </Aparecer>
          <Aparecer desde={fPreniltiol - 6} x={540} y={ZP.y + ZP.alto - 46} tipo="escala" estallido={AMARILLO_MOL}>
            <div style={{ padding: "8px 30px", borderRadius: 22, background: AMARILLO_MOL, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: "#2A1E00", whiteSpace: "nowrap", boxShadow: `0 0 30px ${AMARILLO_MOL}99` }}>Preniltiol (3-MBT) ⚡</div>
          </Aparecer>
        </Sacudida>
        <Destello en={fCorte} color="200,190,255" fuerza={0.3} />
        <Destello en={fFabricando} color={AMARILLO_RGB} fuerza={0.22} />
      </PanelEspacio>
      <Sfx archivo="whoosh" en={0} volumen={0.18} />
      <Sfx archivo="pop" en={fSol - 2} volumen={0.18} />
      <Sfx archivo="interruptor" en={fHeladera} volumen={0.22} />
      <Sfx archivo="zumbido" en={fHeladera + 2} volumen={0.06} duracion={40} />
      <Sfx archivo="rayo" en={fRayos - 4} volumen={0.3} />
      <Sfx archivo="rayo" en={fRompen - 4} volumen={0.3} />
      <Sfx archivo="chispa" en={fCorte} volumen={0.32} />
      <Sfx archivo="whoosh" en={fCombinan - 4} volumen={0.16} />
      <Sfx archivo="golpe" en={fFabricando} volumen={0.24} />
      <Sfx archivo="ding" en={fPreniltiol - 4} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2 · el color del vidrio: marrón bloquea; verde y transparente dejan pasar
// =====================================================================================
const SOL_V: P2 = [540, 380];
const BASE_V = 1200;
const ALTO_V = 420;
const VID: { tipo: "ambar" | "verde" | "transparente"; x: number }[] = [
  { tipo: "ambar", x: 210 },
  { tipo: "verde", x: 540 },
  { tipo: "transparente", x: 870 },
];
const Vidrios: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMayoria = useMomento("mayoria", 0.08);
  const fMarron = useMomento("marron", 0.2);
  const fBloquea = useMomento("bloquea", 0.33);
  const fLuz = useMomento("luz", 0.42);
  const fVerdes = useMomento("verdes", 0.6);
  const fTransp = useMomento("transparentes", 0.72);
  const fPasar = useMomento("pasar", 0.84);
  const fRayos = useMomento("rayos", 0.95);
  const aparece = [Math.max(2, fMayoria - 4), fVerdes - 4, fTransp - 4];
  const llegaAmbar = fMarron + 8;
  const golpe = (x: number): P2 => [x + (x < 540 ? 30 : x > 540 ? -30 : 0), BASE_V - ALTO_V + 60];
  return (
    <AbsoluteFill>
      <PanelEspacio o={1} acento="255,197,61">
        <Sacudida golpes={[llegaAmbar + 2]} fuerza={6}>
          <Rotulo texto="EL COLOR DEL VIDRIO" x={540} y={236} aparece={2} color={M.ambar} tamano={44} />
          <Aparecer desde={2} x={0} y={0} tipo="escala" estallido={M.ambar}>
            <Icono x={SOL_V[0]} y={SOL_V[1]} tam={1}>
              <Sol tam={66} t={f} />
            </Icono>
          </Aparecer>
          <Chip x={820} y={420} desde={fLuz - 4} color="#9C8CFF" tamano={26}>Luz azul y UV · 350–500 nm</Chip>
          {/* rayos */}
          <RayoLuz desde={[SOL_V[0] - 50, SOL_V[1] + 50]} hasta={golpe(VID[0].x)} avance={tramo(f, fMarron - 4, llegaAmbar)} t={f} color="150,140,255" />
          <RayoLuz desde={golpe(VID[0].x)} hasta={[40, 640]} avance={tramo(f, llegaAmbar, llegaAmbar + 12)} t={f} color="150,140,255" grosor={5} />
          <RayoLuz desde={[SOL_V[0], SOL_V[1] + 70]} hasta={[VID[1].x, BASE_V - 150]} avance={tramo(f, fPasar - 10, fPasar + 6)} t={f} color="150,140,255" />
          <RayoLuz desde={[SOL_V[0] + 50, SOL_V[1] + 50]} hasta={[VID[2].x - 10, BASE_V - 150]} avance={tramo(f, fPasar - 6, fPasar + 10)} t={f} color="150,140,255" />
          {VID.map((v, i) => {
            const pasa = i === 0 ? 0 : tramo(f, fPasar + 4 + i * 2, fPasar + 14 + i * 2);
            return (
              <Aparecer key={v.tipo} desde={aparece[i]} x={0} y={0} tipo="sube">
                <Botella tipo={v.tipo} id={`vd-${v.tipo}`} x={v.x} y={BASE_V} alto={ALTO_V} t={f} lima={v.tipo === "transparente"} tapa={v.tipo !== "transparente"} luz={pasa * (0.85 + 0.15 * Math.sin(f / 4 + i))} />
              </Aparecer>
            );
          })}
          {/* ámbar: escudo */}
          <Ondas x={VID[0].x} y={BASE_V - 180} desde={llegaAmbar} hasta={llegaAmbar + 50} color="255,170,80" radio={170} periodo={18} />
          <Chip x={VID[0].x} y={716} desde={fBloquea - 2} color={M.lima} tamano={28}>Bloquea la luz ✓</Chip>
          <Chip x={VID[0].x} y={1276} desde={fBloquea + 6} color={M.lima} tamano={26}>Sin preniltiol</Chip>
          {/* verde y transparente: la luz pasa y aparece el preniltiol */}
          {[1, 2].map((i) => {
            const desde = fPasar + 8 + i * 3;
            return (
              <React.Fragment key={i}>
                {[0, 1, 2].map((j) => {
                  const ap = tramoK(f, desde + j * 4, desde + j * 4 + 10, CURVA.rebote);
                  return f >= desde + j * 4 ? <Molecula key={j} x={VID[i].x + (j - 1) * 22} y={BASE_V - 70 - j * 70 + Math.sin(f / 8 + j) * 6} escala={0.2 * ap} datos={MOL_PRENILTIOL} t={f + j * 15} resaltar={[5]} sinH id={`vd-m${i}${j}`} /> : null;
                })}
                <Chip x={VID[i].x} y={716} desde={desde - 4} color={M.coral} tamano={26}>Pasa la luz ✕</Chip>
                <Chip x={VID[i].x} y={1276} desde={desde + 6} color={AMARILLO_MOL} tamano={26}>Preniltiol ⚡</Chip>
                <Estallido x={VID[i].x} y={BASE_V - 160} desde={desde} color={AMARILLO_MOL} radio={150} />
              </React.Fragment>
            );
          })}
        </Sacudida>
      </PanelEspacio>
      <Sfx archivo="pop" en={aparece[0]} volumen={0.18} />
      <Sfx archivo="rayo" en={fMarron - 4} volumen={0.24} />
      <Sfx archivo="metal" en={llegaAmbar} volumen={0.2} />
      <Sfx archivo="ding" en={fBloquea} volumen={0.18} />
      <Sfx archivo="pop" en={aparece[1]} volumen={0.18} />
      <Sfx archivo="pop" en={aparece[2]} volumen={0.18} />
      <Sfx archivo="rayo" en={fPasar - 8} volumen={0.3} />
      <Sfx archivo="chispa" en={fPasar + 10} volumen={0.22} />
      <Sfx archivo="extraneza" en={fRayos} volumen={0.14} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Regreso al living: el amigo, la botella transparente y el «golpe de olor»
// =====================================================================================
const MAT2: P2 = [270, 470];
const AMI: P2 = [850, 470];
const MESA2: P2 = [570, 1064];
const BV2 = { x: 500, y: 1066, alto: 300 };
const BC2 = { x: 640, y: 1050, alto: 300 };
const S_BOT = (BC2.alto / 440) / K; // escala de la botella dentro del lienzo del personaje
const AGARRE = 200; // altura (unidades de botella) por donde la toma la mano
const MANO_MESA = dePj(AMI[0], AMI[1], enBotella(BC2.x, BC2.y, BC2.alto, [0, -AGARRE]));
const MANO_HUELE: P2 = [-150, 400];
const ROT_HUELE = 25;
const bocaEnMano = (mano: P2, rot: number): P2 => {
  const a = (rot * Math.PI) / 180;
  const l = (432 - AGARRE) * S_BOT;
  return enPj(AMI[0], AMI[1], [mano[0] + l * Math.sin(a), mano[1] - l * Math.cos(a)]);
};
const NARIZ_A = enPj(AMI[0], AMI[1], [0, 192]);
const BOCA_A = enPj(AMI[0], AMI[1], [0, 232]);

type EstadoFinal = { t: number; levanta: number; agarrada: boolean; golpe: number; sospecha: number; mAmigo: P2; mMatute: P2; senala: number; sonrisa: number; nube: number; nubeO: number };
const MundoFinal: React.FC<EstadoFinal> = ({ t, levanta, agarrada, golpe, sospecha, mAmigo, mMatute, senala, sonrisa, nube, nubeO }) => {
  const mano = mezP(MANO_MESA, MANO_HUELE, levanta);
  const rot = ROT_HUELE * levanta;
  const bI: Brazo = agarrada ? brazoNatural(-1, mano) : mezclarBrazo(REPOSO_I, brazoNatural(-1, MANO_MESA), tramo(t, 0, 12));
  const gA: Gesto = {
    parpado: lerp(1, 1.3, golpe) - 0.3 * sospecha,
    ceno: 0.7 * sospecha + 0.3 * golpe,
    sorpresa: golpe,
    mira: mAmigo,
    boca: { apertura: 0.06 + 0.42 * golpe, curva: lerp(4, -10, Math.max(golpe, sospecha)), ancho: lerp(36, 30, golpe) },
  };
  const gM: Gesto = { parpado: 1 - 0.1 * sonrisa, sorpresa: 0.2 * sonrisa, mira: mMatute, boca: { apertura: 0.06 + 0.2 * sonrisa, curva: 8 + 12 * sonrisa, ancho: 42 } };
  const bMI = mezclarBrazo(REPOSO_I, brazoNatural(-1, [-200, 40]), senala);
  const botellaMano = (
    <g transform={`rotate(${rot}) translate(0 ${AGARRE * S_BOT}) scale(${S_BOT})`}>
      <BotellaG tipo="transparente" id="f-mano" t={t} lima tapa={false} gotas />
    </g>
  );
  return (
    <>
      <LivingSol />
      <Mesa x={MESA2[0]} y={MESA2[1]} />
      <Botella tipo="verde" id="f-verde" x={BV2.x} y={BV2.y} alto={BV2.alto} t={t} tapa={false} luz={0.2} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${BV2.x + 70} ${BV2.y - 40}) scale(${BV2.alto / 440}) scale(1 0.55)`}>
          <TapaCorona color="#1E8A45" />
        </g>
      </svg>
      {!agarrada ? <Botella tipo="transparente" id="f-clara" x={BC2.x} y={BC2.y} alto={BC2.alto} t={t} lima tapa={false} luz={0.25} /> : null}
      <MatuteDePie x={MAT2[0]} top={MAT2[1]} t={0} g={gM} brazoD={REPOSO_D} brazoI={bMI} extra={{ ojosRojos: 0, cabeza: 4 * sonrisa, objetoIzq: senala > 0.5 ? <rect x={-10} y={-80} width={20} height={58} rx={10} fill={M.piel} transform="rotate(-24)" /> : undefined }} />
      <MatuteDePie x={AMI[0]} top={AMI[1]} t={0} g={gA} brazoD={REPOSO_D} brazoI={bI} extra={{ ...AMIGO, cabeza: -8 * golpe + 5 * sospecha, objetoIzq: agarrada ? botellaMano : undefined }} />
      <NubeOlor desde={bocaEnMano(mano, rot)} hasta={[NARIZ_A[0] - 10, NARIZ_A[1] + 6]} avance={nube} t={t} o={nubeO} curva={-30} ancho={0.8} id="nube-f" />
      <VeloSol />
    </>
  );
};

const Regreso: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fVeces = useMomento("veces", 0.25);
  const fGolpe = useMomento("golpe", 0.55);
  const fDestaparlas = useMomento("destaparlas", 0.85);
  const fAgarra = Math.max(12, Math.min(fVeces, fGolpe - 18));
  const levanta = tramoK(f, fAgarra, fGolpe - 6, CURVA.suave);
  const fHit = fGolpe + 2;
  const golpe = tramoK(f, fHit, fHit + 5, CURVA.rebote) * (1 - 0.5 * tramo(f, fHit + 26, fHit + 44));
  const nube = tramoK(f, fGolpe - 8, fHit, CURVA.entra);
  const zoom = lerp(1.9, 1, tramoK(f, 0, 16, CURVA.entra));
  const panel = 1 - tramo(f, 0, 12);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <Sacudida golpes={[fHit]} fuerza={14}>
        <Zoom origen={[720, 760]} escala={zoom}>
          <MundoFinal t={300 + f} levanta={levanta} agarrada={f >= fAgarra} golpe={golpe} sospecha={0} mAmigo={mezP([-14, 12], [0, -4], levanta)} mMatute={[12, 2]} senala={0} sonrisa={0.5 * tramo(f, fHit + 6, fHit + 16)} nube={nube} nubeO={1 - 0.4 * tramo(f, fDestaparlas, fDestaparlas + 20)} />
        </Zoom>
      </Sacudida>
      <PanelEspacio o={panel}>{null}</PanelEspacio>
      <Aparecer desde={fHit} x={720} y={380} tipo="gira" estallido={M.lima}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 70, color: "#F4F7FB", WebkitTextStroke: "4px #0A1220", textShadow: "0 6px 0 #0A1220, 0 0 26px rgba(142,224,90,0.85)", rotate: "-8deg", whiteSpace: "nowrap" }}>¡GOLPE DE OLOR!</div>
      </Aparecer>
      <Destello en={fHit} color={VERDE} fuerza={0.25} />
      <Sfx archivo="whoosh" en={0} volumen={0.2} />
      <Sfx archivo="vidrio" en={fAgarra} volumen={0.16} />
      <Sfx archivo="olfateo" en={fGolpe - 10} volumen={0.45} />
      <Sfx archivo="golpeblando" en={fHit} volumen={0.4} />
      <Sfx archivo="extraneza" en={fHit + 4} volumen={0.2} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMand = useMomento("mandaselo", 0.04);
  const fAmigo = useMomento("amigo", 0.3);
  const fDijo = useMomento("dijo", 0.55);
  const fChe = useMomento("che", 0.65);
  const senala = tramoK(f, 6, 18, CURVA.suave);
  const mMatute = mezP([14, 2], [-10, -8], tramo(f, 8, 16));
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <MundoFinal t={400 + f} levanta={1} agarrada golpe={0} sospecha={tramo(f, 2, 12)} mAmigo={[-16, 2]} mMatute={mMatute} senala={senala} sonrisa={1} nube={1} nubeO={0.35} />
      <Ondas x={VENTANA_SOL[0]} y={VENTANA_SOL[1]} desde={16} color="255,226,140" radio={110} periodo={20} />
      <Chip x={540} y={300} desde={Math.max(2, fMand - 2)} color={M.lima} tamano={40}>Mandáselo a ese amigo</Chip>
      <Globo x={640} y={470} cola={[BOCA_A[0] - 40, BOCA_A[1] - 20]} desde={4} hasta={fDijo - 2} ancho={500}>
        <span style={{ fontSize: 38 }}>«¿Seguro que es solo cerveza?»</span>
      </Globo>
      <Globo x={640} y={470} cola={[BOCA_A[0] - 40, BOCA_A[1] - 20]} desde={fChe - 2} ancho={500}>
        <span style={{ fontSize: 38 }}>«Che, esta birra huele raro»</span>
      </Globo>
      <Chip x={230} y={420} desde={20} color={M.ambar} tamano={30}>Es la luz del sol</Chip>
      <Sfx archivo="pop" en={4} volumen={0.2} />
      <Sfx archivo="olfateo" en={8} volumen={0.3} />
      <Sfx archivo="ding" en={20} volumen={0.16} />
      <Sfx archivo="whoosh" en={fAmigo} volumen={0.14} />
      <Sfx archivo="pop" en={fChe - 2} volumen={0.2} />
    </AbsoluteFill>
  );
};
const VENTANA_SOL: P2 = [70 + 400 * 0.72, 200 + 540 * 0.2];

const Redes: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />
      <div style={{ position: "absolute", inset: 0, opacity: tramo(f, 4, 14) }}>
        <Botella tipo="verde" id="rd-v" x={150} y={1600} alto={300} t={f} tapa={false} rot={-6} />
        <Botella tipo="transparente" id="rd-c" x={290} y={1620} alto={300} t={f} lima tapa={false} rot={5} />
      </div>
    </AbsoluteFill>
  );
};

export const ESCENAS_CERVEZA: Record<string, React.FC<PropsEscena>> = {
  "cerveza/gancho": Gancho,
  "cerveza/terpenos": Terpenos,
  "cerveza/cromatografo": Cromato,
  "cerveza/potencia": Potencia,
  "cerveza/primos": Primos,
  "cerveza/luz": Luz,
  "cerveza/vidrios": Vidrios,
  "cerveza/regreso": Regreso,
  "cerveza/cta": Cta,
  "cerveza/redes": Redes,
};
