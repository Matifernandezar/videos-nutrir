// «¿Por qué algunas cervezas huelen igual que la marihuana?» (Plato Lógico) — versión 2 (prompt «_2», orden actualizado).
// Estructura: Matute destapa una cerveza al sol y le llega olor a marihuana (gancho) → pausa 1: primos botánicos,
// la trampa del vidrio y la reacción con la luz (preniltiol) → pausa 2: el giro de 2021 en el laboratorio →
// regreso al living soleado con el amigo que sospecha.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento } from "../comun";
import { Zoom } from "../ojos-rojos/escenas";
import { Mano, brazoNatural, mezclarBrazo, posMano } from "../ojos-rojos/personajes";
import { RedesBase } from "../cafe/escenas";
import { M, MarcoPausa } from "../matute/arte";
import { MatuteDePie, Panel, REPOSO_D, REPOSO_I, type Gesto } from "../matute/ep2";
import { Aroma, ArbolFamilia, CamaraViva, EquipoCromatografo, CromatogramaPicos, CURVA, Dato, Destello, Estallido, FlorCannabis, GloboHabla, HojaCannabisSuelta, Llamada, LupaAumento, Lupulo, MoleculaBolas, OndaLuz, Ondas, RamaPino, RodajaCitrico, Sacudida, Sello, Tachado, puertoEquipoCromatografo, TextoPorPalabras, Trazo, arco, estiloEntrada, lerp, pulso, tramoK, type Atomo, type Enlace } from "../kit";
import { ANILLO_LUPULO, Balcon, Botella, CADENA_PRENILO, Chapa, Destapador, Heladera, LUPULO_ATOMOS, LUPULO_ENLACES, MesaBistro, PRENILTIOL_ATOMOS, PRENILTIOL_ENLACES, SOL_BALCON, Sol, bocaBotella, type P2 } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
const ease = Easing.inOut(Easing.cubic);
const mezP = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const AMARILLO = "#FFD43B";
const AMBAR_CADENA = "#FFB547";
const VERDE_CAN = "#4CD07A";

// Persona de pie (ancho 560): unidades del lienzo → pantalla.
const K = 560 / 600;
const enP = (x: number, top: number, u: P2): P2 => [x + u[0] * K, top + (u[1] + 40) * K];

// Preniltiol ya formado (cadena ámbar + azufre amarillo + halo): la MISMA molécula en la cerveza y en el cannabis.
const TINTE_CADENA = Object.fromEntries(CADENA_PRENILO.map((id) => [id, AMBAR_CADENA]));
const Preniltiol: React.FC<{ x: number; y: number; escala?: number; id: string; brillo?: number; o?: number }> = ({ x, y, escala = 1, id, brillo = 1, o = 1 }) => (
  <MoleculaBolas atomos={PRENILTIOL_ATOMOS} enlaces={PRENILTIOL_ENLACES} x={x - 21 * escala} y={y + 3 * escala} escala={escala} id={id} tinte={TINTE_CADENA} brillo={brillo} colorBrillo={AMARILLO} o={o} />
);

// Píldora grande (nombre de molécula, conclusión).
const Pildora: React.FC<{ texto: string; x: number; y: number; desde: number; color?: string; tamano?: number; hasta?: number }> = ({ texto, x, y, desde, color = AMARILLO, tamano = 46, hasta }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const sale = hasta === undefined ? 1 : 1 - tramo(f, hasta, hasta + 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", ...estiloEntrada(f, desde, "pop", 12) }}>
      <div style={{ opacity: sale, padding: `${tamano * 0.26}px ${tamano * 0.7}px`, borderRadius: 999, background: "rgba(10,18,32,0.94)", border: `6px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: tamano, color, whiteSpace: "nowrap", boxShadow: `0 12px 34px rgba(0,0,0,0.5), 0 0 34px ${color}66` }}>{texto}</div>
    </div>
  );
};

// =====================================================================================
// Mundo: living soleado con puerta-balcón, mesa bistró y dos botellas (verde con estrella y transparente con lima)
// =====================================================================================
const MESA = { x: 560, y: 1150, ancho: 520, piso: 1530 };
const ALTO_B = 210; // botella long neck en escala con Matute (apenas agrandada)
const BASE_VERDE: P2 = [470, MESA.y + 4];
const BASE_CLARA: P2 = [722, MESA.y + 4];
const CHAPA0 = bocaBotella(BASE_VERDE[0], BASE_VERDE[1], ALTO_B);
const CHAPA_MESA: P2 = [372, MESA.y - 4];
const COLOR_CHAPA = "#1F7A3A";

// --- Matute solo, destapando la verde ---
const MAT: { x: number; top: number } = { x: 600, top: 470 };
const NARIZ: P2 = enP(MAT.x, MAT.top, [0, 196]);
// la mano izquierda agarra el destapador delante de la panza (codo al costado, antebrazo en escorzo)
const aUnidades = (p: P2): P2 => [(p[0] - MAT.x) / K, (p[1] - MAT.top) / K - 40];
const MANO_ABRE = aUnidades([566, 962]);
const MANO_TIRA = aUnidades([560, 928]);
type EstadoGancho = { pop?: number; chapa?: number; sorpresa?: number; mira?: P2; olfatea?: number; brillo?: number };
const MundoGancho: React.FC<EstadoGancho> = ({ pop = 0, chapa = 0, sorpresa = 0, mira = [-10, 14], olfatea = 0, brillo = 0.3 }) => {
  const bI = mezclarBrazo(brazoNatural(-1, MANO_ABRE), brazoNatural(-1, MANO_TIRA), pop);
  const mano = enP(MAT.x, MAT.top, posMano(-1, bI));
  const punta: P2 = [CHAPA0[0] + 4, CHAPA0[1] - 22 * pop];
  const rotAbre = (Math.atan2(mano[1] - punta[1], mano[0] - punta[0]) * 180) / Math.PI;
  const enVuelo = chapa > 0 && chapa < 1;
  const pChapa = chapa <= 0 ? CHAPA0 : chapa >= 1 ? CHAPA_MESA : arco(CHAPA0, CHAPA_MESA, chapa, 230);
  const g: Gesto = {
    sorpresa,
    mira,
    parpado: lerp(1, 0.55, olfatea * (1 - sorpresa)) + 0.12 * sorpresa,
    boca: { apertura: 0.06 + 0.32 * sorpresa, curva: 6 - 4 * sorpresa, ancho: 30 + 4 * sorpresa },
  };
  return (
    <>
      <Balcon />
      <MatuteDePie x={MAT.x} top={MAT.top} t={0} g={g} brazoI={bI} brazoD={REPOSO_D} extra={{ ojosRojos: 0.2 }} />
      <MesaBistro {...MESA} />
      <Botella tipo="verde" x={BASE_VERDE[0]} y={BASE_VERDE[1]} alto={ALTO_B} tapa={false} id="g-bv" brillo={brillo} />
      <Botella tipo="clara" x={BASE_CLARA[0]} y={BASE_CLARA[1]} alto={ALTO_B} tapa={false} lima id="g-bc" brillo={brillo + 0.1} />
      <Chapa x={pChapa[0]} y={pChapa[1]} tam={34} color={COLOR_CHAPA} rot={enVuelo ? chapa * 620 : chapa >= 1 ? 8 : 0} />
      <Destapador x={punta[0]} y={punta[1]} rot={rotAbre} tam={112} />
      <div style={{ position: "absolute", left: mano[0], top: mano[1], translate: "-50% -50%" }}>
        <Mano lado={-1} tam={50} rot={Math.abs(rotAbre) < 90 ? rotAbre : rotAbre - 180} />
      </div>
    </>
  );
};

// --- Matute y su amigo (regreso y llamado) ---
const MAT2 = { x: 330, top: 470 };
const AMI = { x: 800, top: 470 };
const NARIZ_AMI: P2 = enP(AMI.x, AMI.top, [0, 196]);
const ALTO_MANO = ALTO_B; // la botella que tiene el amigo
const BOT_ABAJO = brazoNatural(-1, [-150, 560]);
const BOT_NARIZ = brazoNatural(-1, [-105, 337]);
const SENALA = brazoNatural(-1, [-250, 60]);
type EstadoAmigos = { sube?: number; sospecha?: number; senala?: number; sol?: number; miraM?: P2; miraA?: P2; habla?: number; brillo?: number };
const botellaDelAmigo = (sube: number) => {
  const mano = enP(AMI.x, AMI.top, posMano(-1, mezclarBrazo(BOT_ABAJO, BOT_NARIZ, sube)));
  const rot = 30 * sube;
  const r = (rot * Math.PI) / 180;
  const base: P2 = [mano[0] - 0.35 * ALTO_MANO * Math.sin(r), mano[1] + 0.35 * ALTO_MANO * Math.cos(r)];
  const boca: P2 = [base[0] + ALTO_MANO * 0.953 * Math.sin(r), base[1] - ALTO_MANO * 0.953 * Math.cos(r)];
  return { mano, rot, base, boca };
};
const MundoAmigos: React.FC<EstadoAmigos> = ({ sube = 0, sospecha = 0, senala = 0, sol = 1, miraM = [12, 3], miraA = [-14, 2], habla = 0, brillo = 0.3 }) => {
  const f = useCurrentFrame();
  const b = botellaDelAmigo(sube);
  const gM: Gesto = { mira: miraM, boca: { apertura: 0.12, curva: 15, ancho: 40 } };
  const gA: Gesto = { mira: miraA, parpado: lerp(1, 0.68, sospecha), boca: { apertura: 0.05 + habla * (0.15 + 0.2 * Math.abs(Math.sin(f / 2.6))), curva: lerp(6, -7, sospecha), ancho: 30 } };
  return (
    <>
      <Balcon sol={sol} />
      <MatuteDePie x={MAT2.x} top={MAT2.top} t={0} g={gM} brazoI={mezclarBrazo(REPOSO_I, SENALA, senala)} brazoD={REPOSO_D} extra={{ ojosRojos: 0.2 }} />
      <MatuteDePie x={AMI.x} top={AMI.top} t={0} g={gA} brazoI={mezclarBrazo(BOT_ABAJO, BOT_NARIZ, sube)} brazoD={REPOSO_D} extra={{ quien: "amigo", ojosRojos: 0, cejaIzq: { y: lerp(0, -18, sospecha), rot: lerp(0, -6, sospecha) }, cejaDer: { y: lerp(0, 9, sospecha), rot: lerp(0, -16, sospecha) } }} />
      <MesaBistro {...MESA} />
      <Botella tipo="verde" x={BASE_VERDE[0]} y={BASE_VERDE[1]} alto={ALTO_B} tapa={false} id="a-bv" brillo={brillo} />
      <Chapa x={CHAPA_MESA[0]} y={CHAPA_MESA[1]} tam={34} color={COLOR_CHAPA} rot={8} />
      <Botella tipo="clara" x={b.base[0]} y={b.base[1]} alto={ALTO_MANO} tapa={false} lima rot={b.rot} id="a-bc" brillo={brillo + 0.1} />
      <div style={{ position: "absolute", left: b.mano[0], top: b.mano[1], translate: "-50% -50%" }}>
        <Mano quien="amigo" lado={-1} tam={54} rot={b.rot + 90} />
      </div>
    </>
  );
};

// =====================================================================================
// 1. Gancho: ¡pssht! y olor a marihuana
// =====================================================================================
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fDest = useMomento("destapar", 0.1);
  const fLoco = useMomento("loco", 0.3);
  const fMol = useMomento("molecula", 0.55);
  const fVerdes = useMomento("verdes", 0.85);
  const fTransp = useMomento("transparentes", 0.93);
  const fPop = Math.max(10, fDest + 2);
  const pop = pulso(f, fPop - 4, fPop, fPop + 6, fPop + 16, CURVA.suave);
  const chapa = tramoK(f, fPop, fPop + 20, CURVA.suave);
  const olfatea = tramo(f, fPop + 14, fPop + 22) * (1 - tramo(f, fLoco - 4, fLoco + 2));
  const sorpresa = tramoK(f, fLoco - 6, fLoco + 4, CURVA.rebote);
  let mira: P2 = [-10, 14];
  mira = mezP(mira, [-2, 6], tramo(f, fPop + 12, fPop + 20));
  mira = mezP(mira, [2, 3], tramo(f, fLoco - 4, fLoco + 4));
  mira = mezP(mira, [-9, 12], tramo(f, fVerdes - 6, fVerdes + 2));
  mira = mezP(mira, [9, 12], tramo(f, fTransp - 6, fTransp + 2));
  const zoom = lerp(1.62, 1, tramoK(f, fPop + 8, fLoco + 6, CURVA.pesada));
  const oTitulo = tramo(f, fMol - 10, fMol - 2);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <CamaraViva duracion={300} empuje={0.03} deriva={4} origen={[540, 900]}>
        <Sacudida golpes={[fPop]} fuerza={9}>
          <Zoom origen={[430, 900]} escala={zoom}>
            <MundoGancho pop={pop} chapa={chapa} sorpresa={sorpresa} mira={mira} olfatea={olfatea} brillo={0.3 + 0.25 * Math.max(tramo(f, fVerdes - 4, fVerdes + 4), 0)} />
            {/* «¡pssht!»: vapor en el pico y la nubecita verde que viaja a la nariz */}
            {Array.from({ length: 6 }, (_, i) => {
              const u = tramo(f, fPop + i, fPop + 18 + i);
              return f >= fPop && u < 1 ? <div key={i} style={{ position: "absolute", left: CHAPA0[0] - 18 + Math.sin(i * 2.3) * 30 * u, top: CHAPA0[1] - 10 - 90 * u, width: 36, height: 36, borderRadius: 18, background: "rgba(240,248,255,0.8)", filter: "blur(4px)", opacity: 1 - u, scale: String(0.6 + 1.2 * u) }} /> : null;
            })}
            <Aroma de={[CHAPA0[0], CHAPA0[1] - 8]} a={NARIZ} inicio={fPop + 4} duracion={9999} color="110,220,100" cantidad={5} grosor={13} curva={70} />
          </Zoom>
        </Sacudida>
      </CamaraViva>
      <Aparecer2 desde={fPop} x={300} y={840} hasta={fLoco + 4}>
        <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 78, color: M.tinta, rotate: "-8deg", textShadow: `0 6px 0 ${M.fondo}, 0 0 26px rgba(182,242,62,0.8)`, WebkitTextStroke: `3px ${M.fondo}` }}>¡PSSHT!</div>
      </Aparecer2>
      <Estallido x={300} y={840} desde={fPop + 2} color={M.lima} radio={190} />
      <GloboHabla x={868} y={510} cola={[690, 610]} desde={fPop + 22} hasta={fMol - 12} pensamiento color={VERDE_CAN} tamano={70}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span>¿</span>
          <div style={{ position: "relative", width: 96, height: 96 }}>
            <HojaCannabisSuelta x={48} y={48} tam={104} />
          </div>
          <span>?</span>
        </div>
      </GloboHabla>
      <Dato texto="No estás loco" x={300} y={500} desde={fLoco} hasta={fMol - 12} color={M.violeta} tamano={40} />
      {/* título */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 160, padding: "14px 10px 20px", borderRadius: 34, background: "rgba(10,18,32,0.88)", border: `4px solid ${M.lima}`, opacity: oTitulo, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <TextoPorPalabras texto="CERVEZA Y MARIHUANA" desde={fMol - 8} tamano={62} fuente={FUENTE_TEXTO} />
        <TextoPorPalabras texto="*¡LA* *MISMA* *MOLÉCULA!*" desde={fMol} tamano={78} fuente={FUENTE_TEXTO} />
      </div>
      <Estallido x={540} y={300} desde={fMol + 4} color={M.lima} radio={280} cantidad={18} />
      <Llamada punto={[BASE_VERDE[0], 1075]} etiqueta={[170, 960]} texto="Verde" desde={fVerdes - 2} color={VERDE_CAN} tamano={36} />
      <Llamada punto={[BASE_CLARA[0], 1075]} etiqueta={[800, 960]} texto="Transparente" desde={fTransp - 2} color={M.celeste} tamano={36} />
      <Sfx archivo="destapar" en={fPop} volumen={0.5} />
      <Sfx archivo="burbujeo" en={fPop + 4} volumen={0.16} />
      <Sfx archivo="metal" en={fPop + 20} volumen={0.12} />
      <Sfx archivo="olfatear" en={fPop + 15} volumen={0.4} />
      <Sfx archivo="extraneza" en={fPop + 22} volumen={0.2} />
      <Sfx archivo="whoosh" en={fMol - 8} volumen={0.2} />
      <Sfx archivo="ding" en={fMol} volumen={0.18} />
      <Sfx archivo="pop" en={fVerdes - 2} volumen={0.2} />
      <Sfx archivo="pop" en={fTransp - 2} volumen={0.2} />
    </AbsoluteFill>
  );
};

// Entrada pop centrada en (x, y) con salida (para textos sueltos en pantalla).
const Aparecer2: React.FC<{ desde: number; x: number; y: number; hasta?: number; children: React.ReactNode }> = ({ desde, x, y, hasta, children }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const sale = hasta === undefined ? 1 : 1 - tramo(f, hasta, hasta + 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%" }}>
      <div style={{ ...estiloEntrada(f, desde, "pop", 10), opacity: sale * Number(estiloEntrada(f, desde, "pop", 10).opacity) }}>{children}</div>
    </div>
  );
};

// =====================================================================================
// Pausa 1 · primos botánicos
// =====================================================================================
const CONGELADO: EstadoGancho = { chapa: 1, sorpresa: 1, mira: [9, 12], brillo: 0.55 };
const Primos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fSecreto = useMomento("secreto", 0.05);
  const fBotanica = useMomento("botanica", 0.15);
  const fLupulo = useMomento("lupulo", 0.25);
  const fSabor = useMomento("sabor", 0.4);
  const fCannabis = useMomento("cannabis", 0.55);
  const fPrimos = useMomento("primos", 0.7);
  const fFamilia = useMomento("familia", 0.86);
  const panel = tramo(f, 2, 16, ease);
  return (
    <AbsoluteFill>
      <Zoom origen={[560, 980]} escala={1 + 1.7 * panel}>
        <MundoGancho {...CONGELADO} />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Sacudida golpes={[fFamilia]} fuerza={8}>
          <Rotulo texto="EL SECRETO ESTÁ EN LA BOTÁNICA" x={540} y={236} aparece={Math.max(8, fSecreto)} color={M.lima} tamano={40} />
          <ArbolFamilia
            x={540}
            y={1250}
            ancho={560}
            alto={780}
            desde={Math.max(10, fBotanica - 2)}
            raiz="Familia Cannabaceae"
            ramas={[
              { texto: "Lúpulo", color: M.lima, icono: <Lupulo x={110} y={112} tam={176} />, desde: fLupulo - 8 },
              { texto: "Cannabis", color: VERDE_CAN, icono: <HojaCannabisSuelta x={110} y={114} tam={186} />, desde: fCannabis - 8 },
            ]}
            enlace={{ texto: "Primos hermanos", desde: fPrimos - 4 }}
          />
          <Dato texto="Le da sabor a tu cerveza" x={262} y={712} desde={fSabor} color={M.ambar} tamano={30} />
          <Ondas x={540} y={1250} desde={fFamilia} hasta={fFamilia + 46} color="77,212,236" radio={280} periodo={20} />
          <Estallido x={540} y={1250} desde={fFamilia} color={M.celeste} radio={300} cantidad={16} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={1} volumen={0.2} />
      <Sfx archivo="pop" en={fLupulo + 4} volumen={0.22} />
      <Sfx archivo="ding" en={fSabor} volumen={0.14} />
      <Sfx archivo="pop" en={fCannabis + 4} volumen={0.22} />
      <Sfx archivo="chispa" en={fPrimos + 4} volumen={0.2} />
      <Sfx archivo="golpeblando" en={fFamilia} volumen={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1 · la trampa del vidrio: marrón bloquea, verde y transparente dejan pasar la luz
// =====================================================================================
const B3 = { y: 1290, alto: 520 };
const X3 = { marron: 210, verde: 540, clara: 870 };
const SOL_V: P2 = [540, 420];
const VEL = 30;
const Vidrio: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMarron = useMomento("marron", 0.3);
  const fLuz = useMomento("luz", 0.45);
  const fSol = useMomento("sol", 0.5);
  const fHel = useMomento("heladera", 0.6);
  const fAtrav = useMomento("atraviesa", 0.72);
  const fTransp = useMomento("transparente", 0.84);
  const fVerde = useMomento("verde", 0.95);
  const rayo = Math.max(fSol, fLuz + 4);
  const llegaVerde = rayo + 8 + Math.round(475 / VEL);
  const llegaClara = fHel + 8 + Math.round(455 / VEL);
  const llegaMarron = rayo + Math.round(620 / VEL);
  const entra = (d: number) => ({ position: "absolute" as const, inset: 0, ...estiloEntrada(f, d, "sube", 14) });
  const sol = tramoK(f, fLuz - 4, fLuz + 8, CURVA.rebote);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[llegaMarron]} fuerza={7}>
          <Rotulo texto="LA TRAMPA DEL VIDRIO" x={540} y={236} aparece={3} color={M.ambar} tamano={44} />
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, sol * 1.5), scale: String(0.5 + 0.5 * sol), transformOrigin: `${SOL_V[0]}px ${SOL_V[1]}px` }}>
            <Sol x={SOL_V[0]} y={SOL_V[1]} radio={58} />
          </div>
          <Dato texto="Luz azul y UV · 350–500 nm" x={250} y={420} desde={fSol + 6} color={M.violeta} tamano={26} />
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fHel - 4, "pop", 12), transformOrigin: "850px 420px" }}>
            <Heladera x={850} y={340} alto={160} />
          </div>
          <Dato texto="Heladera" x={850} y={300} desde={fHel + 2} color={M.celeste} tamano={26} />
          {/* botellas */}
          <div style={entra(4)}>
            <Botella tipo="marron" x={X3.marron} y={B3.y} alto={B3.alto} id="v-bm" burbujas={false} />
          </div>
          <div style={entra(fLuz - 6)}>
            <Botella tipo="verde" x={X3.verde} y={B3.y} alto={B3.alto} id="v-bv" brillo={0.15 + 0.85 * tramo(f, llegaVerde - 2, llegaVerde + 8)} />
          </div>
          <div style={entra(fLuz - 2)}>
            <Botella tipo="clara" x={X3.clara} y={B3.y} alto={B3.alto} id="v-bc" brillo={0.15 + 0.85 * tramo(f, llegaClara - 2, llegaClara + 8)} />
          </div>
          <Dato texto="La mayoría: vidrio marrón" x={540} y={640} desde={fMarron} hasta={fLuz - 6} color={M.ambar} tamano={34} />
          {/* luz: rebota en la marrón; atraviesa la verde (sol) y la transparente (heladera) */}
          <OndaLuz puntos={[[500, 470], [268, 1010], [352, 900]]} desde={rayo} velocidad={VEL} amplitudes={[1, 0.8]} />
          <OndaLuz puntos={[[470, 440], [244, 980], [318, 884]]} desde={rayo + 4} velocidad={VEL} amplitudes={[1, 0.8]} grosor={5} opacidad={0.7} />
          <OndaLuz puntos={[[540, 500], [540, 975], [540, 1190]]} desde={rayo + 8} velocidad={VEL} amplitudes={[1, 0.7]} />
          <OndaLuz puntos={[[858, 520], [870, 975], [874, 1190]]} desde={fHel + 8} velocidad={VEL} amplitudes={[1, 0.7]} color={M.celeste} />
          <Estallido x={268} y={1010} desde={llegaMarron - 6} color={M.lima} radio={120} cantidad={10} />
          <Estallido x={540} y={1090} desde={llegaVerde} color={M.coral} radio={130} cantidad={10} />
          <Estallido x={872} y={1090} desde={llegaClara} color={M.coral} radio={130} cantidad={10} />
          <Dato texto="Bloquea la luz ✓" x={X3.marron} y={1160} desde={llegaMarron - 2} color={M.lima} tamano={28} />
          <Dato texto="Pasa ✕" x={X3.clara} y={1160} desde={Math.max(llegaClara, fTransp - 2)} color={M.coral} tamano={30} />
          <Dato texto="Pasa ✕" x={X3.verde} y={1160} desde={Math.max(llegaVerde, Math.min(fVerde - 2, fAtrav + 8))} color={M.coral} tamano={30} />
          {[["Marrón", X3.marron, fMarron - 4], ["Verde", X3.verde, fLuz], ["Transparente", X3.clara, fLuz + 4]].map(([t, x, d]) => (
            <Dato key={t as string} texto={t as string} x={x as number} y={1338} desde={d as number} color="#AFC0D8" tamano={26} />
          ))}
        </Sacudida>
        <Destello en={llegaVerde} color="255,94,91" fuerza={0.12} />
      </Panel>
      <Sfx archivo="whoosh" en={0} volumen={0.18} />
      <Sfx archivo="vidrio" en={4} volumen={0.18} />
      <Sfx archivo="vidrio" en={fLuz - 6} volumen={0.16} />
      <Sfx archivo="ding" en={fLuz} volumen={0.16} />
      <Sfx archivo="interruptor" en={fHel - 2} volumen={0.2} />
      <Sfx archivo="zumbido" en={rayo} volumen={0.1} duracion={60} />
      <Sfx archivo="golpeblando" en={llegaMarron - 4} volumen={0.24} />
      <Sfx archivo="chispa" en={llegaVerde} volumen={0.2} />
      <Sfx archivo="chispa" en={llegaClara} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 1 · adentro de la cerveza: la luz corta el lúpulo, entra el azufre y nace el preniltiol
// =====================================================================================
const LENTE: P2 = [540, 800];
const R_LENTE = 380;
const ESC_M = 1.15;
const ATOMOS_REACCION: Atomo[] = [...LUPULO_ATOMOS, PRENILTIOL_ATOMOS[5], PRENILTIOL_ATOMOS[6]];
const ENLACES_REACCION: Enlace[] = [...LUPULO_ENLACES, ["c5", "s"], ["s", "hs"]];
const S_LEJOS: P2 = [349, -264];
const Reaccion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRompen = useMomento("rompen", 0.12);
  const fCompuesto = useMomento("compuesto", 0.2);
  const fCombinan = useMomento("combinan", 0.4);
  const fAzufre = useMomento("azufre", 0.5);
  const fResultado = useMomento("resultado", 0.62);
  const fVivo = useMomento("vivo", 0.76);
  const fPren = useMomento("preniltiol", 0.9);
  const golpe = Math.max(14, fRompen + 4);
  const corte = tramo(f, golpe, golpe + 5);
  const aleja = tramoK(f, golpe + 2, fAzufre + 6, CURVA.suave);
  const desaparece = tramo(f, fResultado - 6, fResultado + 6);
  const llegaS = Math.max(golpe + 10, fAzufre + 2);
  const uS = tramoK(f, Math.max(golpe + 4, fCombinan - 4), llegaS, CURVA.entra);
  const final = tramoK(f, fResultado - 4, fResultado + 14, CURVA.suave);
  const origen: P2 = [lerp(372, 540 - 21 * ESC_M, final), lerp(760, LENTE[1] - 10, final)];
  const mover: Record<string, P2> = {
    s: [S_LEJOS[0] * (1 - uS), S_LEJOS[1] * (1 - uS) - 70 * Math.sin(Math.PI * uS)],
    hs: [S_LEJOS[0] * (1 - uS), S_LEJOS[1] * (1 - uS) - 70 * Math.sin(Math.PI * uS)],
  };
  const opacidad: Record<string, number> = { s: tramo(f, fCombinan - 6, fCombinan), hs: tramo(f, fCombinan - 6, fCombinan) };
  for (const id of ANILLO_LUPULO) {
    mover[id] = [90 * aleja, 70 * aleja];
    opacidad[id] = (1 - 0.6 * aleja) * (1 - desaparece);
  }
  const tinte = f >= golpe ? TINTE_CADENA : {};
  const brillo = Math.max(0.35 * corte * (1 - tramo(f, golpe + 6, golpe + 20)), tramo(f, llegaS, llegaS + 8) * (0.55 + 0.45 * tramo(f, fPren - 4, fPren + 6)));
  const punto: P2 = [372 + 96 * ESC_M, 760];
  const anillo: P2 = [372 + (288 + 90 * aleja) * ESC_M, 760 + (46 + 70 * aleja) * ESC_M];
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[golpe, fPren]} fuerza={10}>
          <Rotulo texto="ADENTRO DE LA CERVEZA" x={540} y={236} aparece={-20} color={M.ambar} tamano={44} />
          {/* lente: vista microscópica de la cerveza */}
          <div style={{ position: "absolute", left: LENTE[0] - R_LENTE, top: LENTE[1] - R_LENTE, width: R_LENTE * 2, height: R_LENTE * 2, borderRadius: "50%", overflow: "hidden", background: "radial-gradient(circle at 42% 38%, #FFD86A 0%, #F2B12E 45%, #B9781A 100%)", boxShadow: "0 0 0 14px rgba(230,240,250,0.35), 0 0 0 20px rgba(10,18,32,0.8), 0 24px 60px rgba(0,0,0,0.6), inset 0 0 80px rgba(90,50,0,0.55)", opacity: tramo(f, 0, 8) }}>
            {Array.from({ length: 22 }, (_, i) => {
              const u = ((f * (0.5 + (i % 5) * 0.12)) / 200 + i * 0.137) % 1;
              return <div key={i} style={{ position: "absolute", left: ((i * 97) % 760) + 20 + Math.sin(f / 9 + i) * 8, top: 800 - u * 840, width: 10 + (i % 4) * 6, height: 10 + (i % 4) * 6, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.55)", background: "rgba(255,255,255,0.12)" }} />;
            })}
          </div>
          <MoleculaBolas atomos={ATOMOS_REACCION} enlaces={ENLACES_REACCION} x={origen[0]} y={origen[1]} escala={ESC_M} id="rx" mover={mover} opacidad={opacidad} enlaceO={{ "c5-c6": 1 - corte, "c5-s": tramo(f, llegaS - 2, llegaS + 4) }} tinte={tinte} brillo={brillo} colorBrillo={f < llegaS ? "#FFFFFF" : AMARILLO} />
          {/* la luz entra en la cerveza y pega en el enlace */}
          <div style={{ position: "absolute", inset: 0 }}>
            <Sol x={128} y={372} radio={44} />
          </div>
          <OndaLuz puntos={[[178, 420], punto]} desde={golpe - 15} velocidad={26} hasta={golpe + 4} />
          <OndaLuz puntos={[[150, 452], [punto[0] - 10, punto[1] + 24]]} desde={golpe - 17} velocidad={26} hasta={golpe + 4} grosor={5} opacidad={0.75} />
          <Destello en={golpe} color="200,190,255" fuerza={0.35} />
          <Estallido x={punto[0]} y={punto[1]} desde={golpe} color="#FFFFFF" radio={170} cantidad={16} />
          <div style={{ position: "absolute", inset: 0, opacity: 1 - desaparece }}>
            <Llamada punto={anillo} etiqueta={[600, 1090]} texto="Compuesto del lúpulo" desde={Math.max(golpe + 4, fCompuesto)} color={M.lima} tamano={30} />
          </div>
          <Dato texto="Azufre (S)" x={820} y={470} desde={fAzufre - 4} hasta={llegaS + 14} color={AMARILLO} tamano={32} />
          <Estallido x={origen[0] + 136 * ESC_M} y={origen[1] - 14 * ESC_M} desde={llegaS} color={AMARILLO} radio={160} cantidad={14} />
          <Ondas x={LENTE[0]} y={LENTE[1] - 10} desde={fPren} color="255,212,59" radio={330} periodo={20} />
          <div style={{ position: "absolute", left: 850, top: 470, translate: "-50% -50%", ...estiloEntrada(f, fVivo - 2, "pop", 10) }}>
            {f >= fVivo - 2 ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 14, background: "#E0262E", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 32, color: "#FFFFFF", letterSpacing: 2, boxShadow: "0 10px 26px rgba(0,0,0,0.45)" }}>
                <div style={{ width: 18, height: 18, borderRadius: 9, background: "#FFFFFF", opacity: 0.55 + 0.45 * Math.sin(f / 3) }} />
                EN VIVO
              </div>
            ) : null}
          </div>
          <Pildora texto="Preniltiol (3-MBT)" x={540} y={1262} desde={fPren - 2} />
          <Estallido x={540} y={1262} desde={fPren + 4} color={AMARILLO} radio={220} cantidad={18} />
        </Sacudida>
      </Panel>
      <Sfx archivo="zumbido" en={golpe - 15} volumen={0.12} duracion={18} />
      <Sfx archivo="chispa" en={golpe} volumen={0.32} />
      <Sfx archivo="golpe" en={golpe} volumen={0.16} />
      <Sfx archivo="pop" en={Math.max(golpe + 4, fCompuesto)} volumen={0.18} />
      <Sfx archivo="whoosh" en={fCombinan - 4} volumen={0.2} />
      <Sfx archivo="clic" en={llegaS} volumen={0.3} />
      <Sfx archivo="notificacion" en={fVivo - 2} volumen={0.16} />
      <Sfx archivo="ding" en={fPren} volumen={0.22} />
      <Sfx archivo="golpeblando" en={fPren + 2} volumen={0.24} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2 · lo que se creía: los terpenos (limón, pino)
// =====================================================================================
const FLOR: P2 = [540, 860];
const Terpenos: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fLoco = useMomento("loco", 0.08);
  const fDecadas = useMomento("decadas", 0.2);
  const fJuraba = useMomento("juraba", 0.32);
  const fCannabis = useMomento("cannabis", 0.52);
  const fCitricos = useMomento("citricos", 0.8);
  const fTerpenos = useMomento("terpenos", 0.93);
  const flor = tramoK(f, 0, 16, CURVA.rebote);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fLoco]} fuerza={9}>
          <Rotulo texto="EL GIRO MÁS LOCO" x={540} y={236} aparece={2} color={M.violeta} tamano={44} />
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, flor * 1.4), scale: String(0.5 + 0.5 * flor), transformOrigin: `${FLOR[0]}px ${FLOR[1] + 200}px` }}>
            <FlorCannabis x={FLOR[0]} y={FLOR[1]} tam={560} brillo={1} />
          </div>
          <Dato texto="Durante décadas…" x={540} y={372} desde={fDecadas - 2} color="#AFC0D8" tamano={34} />
          <Aroma de={[FLOR[0] - 60, FLOR[1] - 200]} a={[240, 470]} inicio={fCannabis - 6} duracion={9999} color="255,224,102" cantidad={4} grosor={12} curva={60} />
          <Aroma de={[FLOR[0] + 60, FLOR[1] - 200]} a={[850, 470]} inicio={fCannabis} duracion={9999} color="59,168,104" cantidad={4} grosor={12} curva={60} />
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fCitricos - 4, "pop", 12), transformOrigin: "200px 520px" }}>
            {f >= fCitricos - 4 ? <RodajaCitrico x={200} y={520} tam={150} rot={f * 0.8} /> : null}
          </div>
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fCitricos + 2, "pop", 12), transformOrigin: "880px 520px" }}>
            {f >= fCitricos + 2 ? <RamaPino x={880} y={520} tam={170} rot={-10 + Math.sin(f / 10) * 6} /> : null}
          </div>
          <Dato texto="Limón" x={200} y={640} desde={fCitricos} color="#FFE066" tamano={30} />
          <Dato texto="Pino" x={880} y={640} desde={fCitricos + 4} color="#3BA868" tamano={30} />
          <Aparecer2 desde={fJuraba} x={540} y={1230}>
            <div style={{ position: "relative", padding: "18px 36px", borderRadius: 26, background: "rgba(10,18,32,0.94)", border: `5px solid ${M.violeta}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 44, color: M.tinta, whiteSpace: "nowrap", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
              «El olor sale de los <span style={{ color: "#FFE066" }}>terpenos</span>»
            </div>
          </Aparecer2>
          <Pildora texto="Terpenos" x={540} y={1112} desde={fTerpenos - 2} color="#FFE066" tamano={40} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={0} volumen={0.2} />
      <Sfx archivo="extraneza" en={fLoco} volumen={0.2} />
      <Sfx archivo="tictac" en={fDecadas - 2} volumen={0.16} duracion={30} />
      <Sfx archivo="pop" en={fJuraba} volumen={0.2} />
      <Sfx archivo="susurro" en={fCannabis - 6} volumen={0.14} duracion={40} />
      <Sfx archivo="pop" en={fCitricos - 4} volumen={0.2} />
      <Sfx archivo="pop" en={fCitricos + 2} volumen={0.2} />
      <Sfx archivo="ding" en={fTerpenos - 2} volumen={0.14} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2 · 2021: el cromatógrafo separa el aroma pieza por pieza
// =====================================================================================
const CG: P2 = [540, 740];
const CG_ANCHO = 600;
const PUERTO: P2 = puertoEquipoCromatografo(CG[0], CG[1], CG_ANCHO);
const PICOS = [
  { u: 0.12, alto: 0.5, etiqueta: "Mirceno", color: "#9FD65A" },
  { u: 0.28, alto: 0.85, etiqueta: "Limoneno", color: "#FFE066" },
  { u: 0.44, alto: 0.55, etiqueta: "Pineno", color: "#3BA868" },
  { u: 0.62, alto: 0.45, etiqueta: "Cariofileno", color: "#4DD4EC" },
  { u: 0.84, alto: 0.12, color: AMARILLO },
];
const CRG = { x: 120, y: 1010, ancho: 840, alto: 300 };
const Laboratorio: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fRecien = useMomento("recien", 0.03);
  const fAno = useMomento("veintiuno", 0.16);
  const fSeparar = useMomento("separar", 0.3);
  const fPieza = useMomento("pieza", 0.42);
  const fLab = useMomento("laboratorio", 0.62);
  const fDescubrieron = useMomento("descubrieron", 0.74);
  const fResp = useMomento("responsable", 0.9);
  const viaje = tramoK(f, fSeparar - 6, fSeparar + 10, CURVA.suave);
  const achica = tramoK(f, 0, 16, CURVA.suave); // la flor de la escena anterior se achica y se corre a un costado
  const pFlor = viaje > 0 ? arco([200, 420], PUERTO, viaje, 120) : mezP(FLOR, [200, 420], achica);
  const tamFlor = viaje > 0 ? 240 * (1 - 0.7 * viaje) : lerp(560, 240, achica);
  const avanceCol = tramo(f, fSeparar + 6, fLab + 6);
  const avance = tramo(f, fPieza - 4, fDescubrieron + 4, Easing.linear);
  const resalte = tramo(f, fResp - 6, fResp + 4);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fAno, fResp]} fuerza={9}>
          <Rotulo texto="EL LABORATORIO" x={540} y={236} aparece={2} color={M.celeste} tamano={44} />
          <Sello texto="2021" x={830} y={392} desde={Math.max(4, fAno - 4)} color={M.celeste} tamano={92} rot={-8} />
          {viaje < 1 ? (
            <div style={{ position: "absolute", inset: 0, opacity: 1 - tramo(f, fSeparar + 4, fSeparar + 10) }}>
              <FlorCannabis x={pFlor[0]} y={pFlor[1]} tam={tamFlor} brillo={1} />
            </div>
          ) : null}
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, Math.max(2, fRecien), "sube", 14) }}>
            <EquipoCromatografo x={CG[0]} y={CG[1]} ancho={CG_ANCHO} avance={avanceCol} entrada={tramo(f, fSeparar + 4, fSeparar + 10) * (1 - tramo(f, fLab, fLab + 10))} colores={PICOS.map((p) => p.color)} titulo="CROMATÓGRAFO" />
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: tramo(f, fPieza - 8, fPieza) }}>
            <CromatogramaPicos x={CRG.x} y={CRG.y} ancho={CRG.ancho} alto={CRG.alto} picos={PICOS} avance={avance} resaltar={resalte > 0 ? 4 : undefined} brilloResalte={resalte} tamano={24} ejeX="pieza por pieza →" />
          </div>
          <Dato texto="Separa el aroma en piezas" x={300} y={980} desde={fPieza + 4} hasta={fResp - 8} color={M.celeste} tamano={28} />
          <Dato texto="¡El verdadero responsable!" x={740} y={1060} desde={fResp - 2} color={AMARILLO} tamano={32} />
          <Ondas x={CRG.x + 0.84 * CRG.ancho} y={CRG.y + CRG.alto - 40} desde={fResp} color="255,212,59" radio={110} periodo={16} />
          <Estallido x={CRG.x + 0.84 * CRG.ancho} y={CRG.y + CRG.alto - 40} desde={fResp} color={AMARILLO} radio={150} />
        </Sacudida>
      </Panel>
      <Sfx archivo="whoosh" en={0} volumen={0.18} />
      <Sfx archivo="golpe" en={Math.max(4, fAno - 4) + 4} volumen={0.22} />
      <Sfx archivo="whoosh" en={fSeparar - 6} volumen={0.16} />
      <Sfx archivo="motor" en={fSeparar + 6} volumen={0.08} duracion={60} />
      <Sfx archivo="teclado" en={fPieza} volumen={0.12} duracion={40} />
      <Sfx archivo="pitido" en={fDescubrieron} volumen={0.08} />
      <Sfx archivo="ding" en={fResp - 2} volumen={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Pausa 2 · ¡la misma molécula! Se dispara al final de la floración y se huele en cantidades mínimas
// =====================================================================================
const GR = { x0: 150, x1: 930, y0: 1150, y1: 880 };
const curvaAroma = (u: number) => {
  const s = (a: number, b: number) => {
    const t = Math.min(1, Math.max(0, (u - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return 0.06 + 0.86 * s(0.5, 0.84) - 0.12 * s(0.93, 1);
};
const Misma: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMismo = useMomento("mismo", 0.08);
  const fPren = useMomento("preniltiol", 0.2);
  const fDispara = useMomento("dispara", 0.36);
  const fFloracion = useMomento("floracion", 0.52);
  const fHuele = useMomento("huele", 0.7);
  const fMicro = useMomento("microscopicas", 0.88);
  const pts = Array.from({ length: 61 }, (_, i) => {
    const u = i / 60;
    return `${i ? "L" : "M"} ${(GR.x0 + u * (GR.x1 - GR.x0)).toFixed(1)} ${(GR.y0 - curvaAroma(u) * (GR.y0 - GR.y1)).toFixed(1)}`;
  }).join(" ");
  const fGraf = Math.max(4, fDispara - 6);
  return (
    <AbsoluteFill>
      <Panel o={1}>
        <Sacudida golpes={[fMismo]} fuerza={10}>
          <Aparecer2 desde={0} x={540} y={250}>
            <div style={{ position: "relative", padding: "10px 30px", borderRadius: 999, background: "rgba(10,18,32,0.94)", border: "5px solid #FFE066", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 38, color: "#FFE066", whiteSpace: "nowrap" }}>
              Terpenos (limón / pino)
              <Tachado desde={3} ancho={470} alto={66} />
            </div>
          </Aparecer2>
          <Aparecer2 desde={Math.max(2, fMismo - 4)} x={540} y={520}>
            <div style={{ position: "relative", width: 10, height: 10 }}>
              <Preniltiol x={5} y={5} escala={1.05} id="mi" brillo={0.7 + 0.3 * Math.sin(f / 5)} />
            </div>
          </Aparecer2>
          <Estallido x={540} y={520} desde={Math.max(2, fMismo - 4) + 6} color={AMARILLO} radio={300} cantidad={20} />
          {/* cerveza = cannabis */}
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fMismo + 2, "pop", 12), transformOrigin: "120px 520px" }}>
            <Botella tipo="clara" x={112} y={640} alto={250} lima tapa={false} id="mi-bc" brillo={0.5} />
          </div>
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fMismo + 6, "pop", 12), transformOrigin: "960px 520px" }}>
            <FlorCannabis x={960} y={520} tam={210} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <Trazo d="M 182 520 L 300 520" desde={fMismo + 4} duracion={8} color={AMARILLO} grosor={7} punteado />
            <Trazo d="M 862 520 L 790 520" desde={fMismo + 8} duracion={8} color={AMARILLO} grosor={7} punteado />
          </svg>
          <Pildora texto="Preniltiol (3-MBT) = ¡la misma! ✓" x={540} y={720} desde={fPren - 2} tamano={40} />
          {/* gráfico: el aroma se dispara al final de la floración y en el curado */}
          <div style={{ position: "absolute", inset: 0, opacity: tramo(f, fGraf, fGraf + 8) }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <line x1={GR.x0} y1={GR.y0} x2={GR.x1} y2={GR.y0} stroke="#5A6A88" strokeWidth={4} strokeLinecap="round" />
              <line x1={GR.x0} y1={GR.y0} x2={GR.x0} y2={GR.y1 - 20} stroke="#5A6A88" strokeWidth={4} strokeLinecap="round" />
              {[0.42, 0.76].map((u) => (
                <line key={u} x1={GR.x0 + u * (GR.x1 - GR.x0)} y1={GR.y0} x2={GR.x0 + u * (GR.x1 - GR.x0)} y2={GR.y1} stroke="#3A4A66" strokeWidth={3} strokeDasharray="8 10" />
              ))}
              <Trazo d={pts} desde={fGraf + 4} duracion={Math.max(16, fFloracion + 8 - fGraf)} color={AMARILLO} grosor={8} />
            </svg>
            {[["Crecimiento", 0.21], ["Floración", 0.59], ["Curado", 0.88]].map(([t, u]) => (
              <div key={t as string} style={{ position: "absolute", left: GR.x0 + (u as number) * (GR.x1 - GR.x0), top: GR.y0 + 14, translate: "-50% 0", fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 26, color: "#AFC0D8" }}>{t}</div>
            ))}
            <div style={{ position: "absolute", left: GR.x0 - 12, top: GR.y1 - 34, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 24, color: "#8A9BB8", translate: "0 -100%" }}>olor a «skunk»</div>
          </div>
          <Dato texto="Floración + curado ↑↑" x={560} y={900} desde={fFloracion} color={M.lima} tamano={32} />
          <Ondas x={GR.x0 + 0.86 * (GR.x1 - GR.x0)} y={GR.y1 + 10} desde={fFloracion + 4} hasta={fFloracion + 40} color="182,242,62" radio={110} periodo={16} />
          {/* cantidades microscópicas */}
          <div style={{ position: "absolute", inset: 0, ...estiloEntrada(f, fHuele - 2, "pop", 12), transformOrigin: "190px 1260px" }}>
            {f >= fHuele - 2 ? (
              <LupaAumento x={190} y={1262} radio={88} angulo={40}>
                <div style={{ position: "relative" }}>
                  <Preniltiol x={0} y={0} escala={0.17} id="mi-lupa" brillo={1} />
                </div>
              </LupaAumento>
            ) : null}
          </div>
          <Dato texto="Se huele en cantidades mínimas" x={640} y={1262} desde={fMicro - 6} color={AMARILLO} tamano={32} />
        </Sacudida>
      </Panel>
      <Sfx archivo="roce" en={3} volumen={0.3} />
      <Sfx archivo="golpeblando" en={Math.max(2, fMismo - 4) + 4} volumen={0.3} />
      <Sfx archivo="ding" en={fPren - 2} volumen={0.22} />
      <Sfx archivo="ascensor" en={fGraf + 4} volumen={0.14} duracion={40} />
      <Sfx archivo="pop" en={fFloracion} volumen={0.2} />
      <Sfx archivo="olfatear" en={fHuele - 2} volumen={0.3} />
      <Sfx archivo="pop" en={fMicro - 6} volumen={0.2} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Regreso: el amigo huele la transparente con sospecha y Matute señala la luz del sol
// =====================================================================================
const Regreso: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fAbras = useMomento("abras", 0.18);
  const fClara = useMomento("clara", 0.3);
  const fOlor = useMomento("olor", 0.5);
  const fSugestion = useMomento("sugestion", 0.68);
  const fQuimica = useMomento("quimica", 0.82);
  const fSolar = useMomento("solar", 0.88);
  const zoom = lerp(2.4, 1, tramoK(f, 0, 18, CURVA.entra));
  const sube = tramoK(f, fAbras - 2, fAbras + 14, CURVA.suave);
  const sospecha = tramo(f, fOlor - 2, fOlor + 8);
  const senala = tramoK(f, fQuimica - 6, fQuimica + 8, CURVA.rebote);
  const sol = 1 + 0.9 * tramo(f, fQuimica, fSolar + 8);
  let miraM: P2 = [12, 3];
  miraM = mezP(miraM, [-12, -8], tramo(f, fQuimica - 4, fQuimica + 4));
  miraM = mezP(miraM, [2, 2], tramo(f, fSolar + 6, fSolar + 14));
  const miraA: P2 = mezP([-4, 10], [-14, 2], tramo(f, fOlor + 4, fOlor + 12));
  const b = botellaDelAmigo(sube);
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <CamaraViva duracion={300} empuje={0.025} deriva={4}>
        <Zoom origen={[620, 980]} escala={zoom}>
          <MundoAmigos sube={sube} sospecha={sospecha} senala={senala} sol={sol} miraM={miraM} miraA={miraA} brillo={0.3 + 0.5 * tramo(f, fQuimica, fSolar)} />
          <Aroma de={[b.boca[0], b.boca[1] - 6]} a={[NARIZ_AMI[0] + 30, NARIZ_AMI[1] - 70]} inicio={fClara} duracion={9999} color="110,220,100" cantidad={4} grosor={11} curva={20} ancho={22} />
        </Zoom>
      </CamaraViva>
      <Ondas x={SOL_BALCON[0]} y={SOL_BALCON[1]} desde={fQuimica} color="255,214,90" radio={220} periodo={18} />
      <GloboHabla x={720} y={330} cola={[790, 560]} desde={fOlor + 2} color={VERDE_CAN} tamano={42} ancho={560}>
        «¿Seguro que es solo cerveza?»
      </GloboHabla>
      <Dato texto="No es sugestión ✓" x={300} y={480} desde={fSugestion - 2} hasta={fQuimica - 4} color={M.lima} tamano={34} />
      <Dato texto="Química solar en acción" x={540} y={1290} desde={fSolar} color={M.ambar} tamano={38} />
      <Estallido x={540} y={1290} desde={fSolar + 4} color={M.ambar} radio={240} />
      <Sfx archivo="whoosh" en={0} volumen={0.2} />
      <Sfx archivo="vidrio" en={fAbras} volumen={0.16} />
      <Sfx archivo="olfatear" en={fClara + 4} volumen={0.4} />
      <Sfx archivo="duda" en={fOlor + 2} volumen={0.22} />
      <Sfx archivo="ding" en={fSugestion - 2} volumen={0.16} />
      <Sfx archivo="roce" en={fQuimica - 4} volumen={0.24} />
      <Sfx archivo="chispa" en={fSolar} volumen={0.22} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMand = useMomento("mandaselo", 0.1);
  const fDice = useMomento("dice", 0.55);
  const habla = tramo(f, fDice + 2, fDice + 6) * (1 - tramo(f, fDice + 34, fDice + 40));
  return (
    <AbsoluteFill style={{ background: M.fondo }}>
      <MundoAmigos sube={1} sospecha={1} senala={0} sol={1.4} miraM={[12, 3]} miraA={[-2, 4]} habla={habla} brillo={0.6} />
      <GloboHabla x={720} y={330} cola={[790, 560]} desde={-30} hasta={fDice - 6} color={VERDE_CAN} tamano={42} ancho={560}>
        «¿Seguro que es solo cerveza?»
      </GloboHabla>
      <GloboHabla x={720} y={340} cola={[790, 560]} desde={fDice + 2} color={M.lima} tamano={44} ancho={560}>
        «Che, esta birra huele raro»
      </GloboHabla>
      <Dato texto="Mandáselo a ese amigo" x={540} y={1290} desde={fMand - 2} color={M.lima} tamano={42} />
      <Sfx archivo="pop" en={fMand - 2} volumen={0.2} />
      <Sfx archivo="duda" en={fDice + 2} volumen={0.22} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="MANDÁSELO A ESE AMIGO Y *SEGUINOS* EN PLATO LÓGICO" />;

export const ESCENAS_CERVEZA2: Record<string, React.FC<PropsEscena>> = {
  "cerveza2/gancho": Gancho,
  "cerveza2/primos": Primos,
  "cerveza2/vidrio": Vidrio,
  "cerveza2/reaccion": Reaccion,
  "cerveza2/terpenos": Terpenos,
  "cerveza2/laboratorio": Laboratorio,
  "cerveza2/misma": Misma,
  "cerveza2/regreso": Regreso,
  "cerveza2/cta": Cta,
  "cerveza2/redes": Redes,
};
