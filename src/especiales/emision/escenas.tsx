// Escenas del Short "Sueños húmedos: ¿por qué podés acabar mientras dormís?".
// Reutiliza al personaje acostado y la nube de sueño (parálisis), rótulos y cierre de redes.
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { Ilustracion } from "../../ilustraciones";
import { Rotulo, Sfx, tramo, useMomento, useResorte } from "../comun";
import { brazoHacia } from "../ojos-rojos/personajes";
import { Titulo, Zoom, lerp } from "../ojos-rojos/escenas";
import { Redes } from "../cafe/escenas";
import { Acostado, Corredor } from "../paralisis/escenas";
import { NubeSueno } from "../paralisis/arte";
import { A, Anatomia, Canasto, Colectivo, E, SistemaNervioso } from "./arte";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const REPOSO_D: P2 = [119, 690];
const REPOSO_I: P2 = [-119, 690];
const CINTURA: P2 = [540, 280 + 690];

// Durmiendo tranquilo (ojos cerrados, "zZz").
const Zzz: React.FC<{ x: number; y: number; opacidad?: number }> = ({ x, y, opacidad = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: opacidad }}>
      {[0, 1, 2].map((i) => {
        const u = ((f / 50 + i / 3) % 1 + 1) % 1;
        return (
          <text key={i} x={x + u * 90 + i * 10} y={y - u * 160} fontSize={44 + i * 10} fontWeight={900} fill="#BFD4FF" opacity={1 - u} fontFamily="Inter">
            z
          </text>
        );
      })}
    </svg>
  );
};

// ---------- 1. Gancho: duerme tranquilo… y a la mañana, las "pruebas" ----------
const Gancho: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fPero = useMomento("pero", 0.62);
  const fPruebas = useMomento("pruebas", 0.88);
  const { duracion } = useEscena();
  const manana = tramo(f, fPero - 10, fPero);
  const despierta = tramo(f, fPero - 2, fPero + 8);
  const mira = tramo(f, fPero + 8, fPero + 16);
  const lupa = useResorte(fPruebas - 4, { damping: 12 });
  const canasto = useResorte(fPruebas + 6);
  const prenda = tramo(f, fPruebas + 10, fPruebas + 24, Easing.out(Easing.quad));
  return (
    <AbsoluteFill style={{ background: E.noche }}>
      <Acostado
        ojosRojos={0}
        parpado={despierta * 1.15}
        mirada={[0, 9 * mira]}
        cabeza={0}
        cejaIzq={{ y: -16 * mira, rot: 8 * mira }}
        cejaDer={{ y: -22 * mira, rot: -12 * mira }}
        boca={{ apertura: 0.25 * mira, curva: 10 - 20 * mira, ancho: 30 }}
        brazoDer={brazoHacia(1, REPOSO_D)}
        brazoIzq={brazoHacia(-1, REPOSO_I)}
      />
      <Zzz x={640} y={430} opacidad={1 - despierta} />
      {/* luz de la mañana */}
      <AbsoluteFill style={{ background: "linear-gradient(200deg, rgba(255,197,61,0.35) 0%, rgba(255,197,61,0) 60%)", opacity: manana }} />
      {/* lupa caricaturesca sobre la frazada */}
      {f >= fPruebas - 4 ? (
        <div style={{ position: "absolute", left: CINTURA[0] + 40 + Math.sin(f / 6) * 30, top: CINTURA[1] + 60, translate: "-50% -50%", scale: String(lupa), rotate: `${-15 + Math.sin(f / 8) * 8}deg` }}>
          <Ilustracion nombre="lupa" tamano={300} />
          <div style={{ position: "absolute", left: 70, top: 40, fontFamily: "Inter", fontWeight: 900, fontSize: 90, color: E.ambar }}>?</div>
        </div>
      ) : null}
      {/* canasto de ropa para lavar */}
      {f >= fPruebas + 6 ? (
        <div style={{ position: "absolute", left: 860, top: 1300, translate: "-50% -50%", scale: String(canasto) }}>
          <Canasto tam={300} prenda={prenda} />
        </div>
      ) : null}
      <Rotulo texto="Ropa para lavar" x={860} y={1480} aparece={fPruebas + 14} color={E.celeste} tamano={34} />
      <Titulo texto="¿POR QUÉ PODÉS *ACABAR* MIENTRAS DORMÍS?" acento="violeta" tamano={80} hasta={fPero - 10} portada />
      <Sfx archivo="ambiente" en={0} volumen={0.12} />
      <Sfx archivo="pajaros" en={fPero - 8} volumen={0.2} />
      <Sfx archivo="pop" en={fPruebas - 4} volumen={0.2} />
      <Sfx archivo="whoosh" en={fPruebas + 10} volumen={0.15} />
      {duracion > 0 ? null : null}
    </AbsoluteFill>
  );
};

// ---------- 2. "Emisión nocturna" y acercamiento al cuerpo ----------
const Nombre: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fEmi = useMomento("emision", 0.12);
  const fEyac = useMomento("eyaculacion", 0.45);
  const { duracion } = useEscena();
  const noche = 1 - tramo(f, fEyac - 10, fEyac);
  const zoom = lerp(f, fEyac, duracion, 1, 3.2, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: E.noche }}>
      <Zoom origen={CINTURA} escala={zoom}>
        <Acostado ojosRojos={0} parpado={0} boca={{ apertura: 0, curva: 8, ancho: 30 }} brazoDer={brazoHacia(1, REPOSO_D)} brazoIzq={brazoHacia(-1, REPOSO_I)} />
        <Zzz x={640} y={430} />
      </Zoom>
      <AbsoluteFill style={{ background: "linear-gradient(200deg, rgba(255,197,61,0.35) 0%, rgba(255,197,61,0) 60%)", opacity: noche * (1 - tramo(f, 0, 10)) }} />
      <Titulo texto="EMISIÓN *NOCTURNA*" desde={fEmi} hasta={duracion - 12} acento="violeta" tamano={92} />
      <Rotulo texto="Eyaculación involuntaria durante el sueño" x={540} y={1300} aparece={fEyac} color={E.violeta} tamano={36} />
      <Sfx archivo="ding" en={fEmi} volumen={0.15} />
      <Sfx archivo="whoosh" en={fEyac + 6} volumen={0.15} />
    </AbsoluteFill>
  );
};

// Recuadro con el personaje dormido (sigue durmiendo durante la explicación).
const Durmiendo: React.FC<{ x: number; y: number; opacidad: number }> = ({ x, y, opacidad }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 230, height: 300, borderRadius: 24, overflow: "hidden", border: "4px solid rgba(155,138,251,0.6)", background: E.noche, opacity: opacidad }}>
    <div style={{ position: "absolute", left: 6, top: -30 }}>
      <Acostado ojosRojos={0} parpado={0} esc={0.2} ox={0} oy={0} boca={{ apertura: 0, curva: 8, ancho: 30 }} brazoDer={brazoHacia(1, REPOSO_D)} brazoIzq={brazoHacia(-1, REPOSO_I)} />
    </div>
    <div style={{ position: "absolute", left: 150, top: 20, fontFamily: "Inter", fontWeight: 900, fontSize: 40, color: "#BFD4FF" }}>zZ</div>
  </div>
);

// ---------- 3. Sistema nervioso activo durante el sueño ----------
const Nervios: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fActivo = useMomento("activo", 0.2);
  const fMedula = useMomento("medula", 0.5);
  const fReflejo = useMomento("reflejo", 0.75);
  const fConsc = useMomento("consciente", 0.9);
  const entra = lerp(f, 0, 16, 1.4, 1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #12233C 0%, #0A1220 75%)", opacity: tramo(f, 0, 10) }}>
      <Zoom origen={[540, 900]} escala={entra}>
        <SistemaNervioso cerebro={tramo(f, fActivo - 4, fActivo + 6)} medula={tramo(f, fMedula - 2, fMedula + 8)} nervios={tramo(f, fMedula + 6, fMedula + 16)} generador={tramo(f, fReflejo - 4, fReflejo + 6)} atenuarCerebro={tramo(f, fConsc - 6, fConsc + 4)} />
      </Zoom>
      <Rotulo texto="Cerebro" x={300} y={400} aparece={fActivo} color={E.lima} tamano={38} />
      <Rotulo texto="Médula espinal" x={240} y={760} aparece={fMedula} color={E.ambar} tamano={38} />
      <Rotulo texto="Nervios a la pelvis" x={800} y={1220} aparece={fMedula + 8} color={E.ambar} tamano={34} />
      <Rotulo texto="Reflejo coordinado en la médula" x={420} y={1300} aparece={fReflejo} color={E.lima} tamano={34} />
      <Rotulo texto="Sin decisión consciente" x={300} y={300} aparece={fConsc} color={E.violeta} tamano={34} />
      <Durmiendo x={820} y={180} opacidad={tramo(f, 6, 16)} />
      <Sfx archivo="flujo" en={fMedula} volumen={0.1} />
      <Sfx archivo="pop" en={fReflejo} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 4. Emisión: componentes hacia la uretra y mezcla ----------
const Emision: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fContr = useMomento("contracciones", 0.12);
  const fEsperm = useMomento("espermatozoides", 0.25);
  const fProst = useMomento("prostata", 0.42);
  const fVesic = useMomento("vesiculas", 0.5);
  const fUretra = useMomento("uretra", 0.65);
  const fMezcla = useMomento("mezclan", 0.8);
  const espermas = tramo(f, fEsperm - 6, fUretra + 6);
  const liquidos = tramo(f, fProst - 4, fUretra + 6);
  const mezcla = tramo(f, fMezcla - 4, fMezcla + 10);
  return (
    <AbsoluteFill style={{ background: "#0A1220", opacity: tramo(f, 0, 12) }}>
      <Anatomia contraccion={tramo(f, fContr, fContr + 8)} espermas={espermas} liquidos={liquidos} mezcla={mezcla} cuello={0} expulsion={0} musculos={0} />
      <Rotulo texto="Espermatozoides" x={850} y={800} aparece={fEsperm} color={E.tinta} tamano={34} />
      <Rotulo texto="Próstata" x={680} y={900} aparece={fProst} color="#E8A0B0" tamano={36} />
      <Rotulo texto="Vesículas seminales" x={300} y={940} aparece={fVesic} color={E.ambar} tamano={34} />
      <Rotulo texto="Uretra" x={820} y={1130} aparece={fUretra} color="#F2C6CF" tamano={36} />
      <Rotulo texto="Vejiga" x={500} y={520} aparece={4} color="#F6E7B0" tamano={34} />
      <Rotulo texto="Semen = espermatozoides + líquidos" x={540} y={1300} aparece={fMezcla} color={E.celeste} tamano={32} />
      <Titulo texto="1. *EMISIÓN*" desde={2} hasta={fContr + 30} acento="celeste" />
      <Sfx archivo="whoosh" en={0} volumen={0.12} />
      <Sfx archivo="flujo" en={fEsperm} volumen={0.1} />
      <Sfx archivo="pop" en={fMezcla} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 5. Se cierra la salida de la vejiga ----------
const Vejiga: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fCierra = useMomento("cierra", 0.3);
  const fEvita = useMomento("evitando", 0.65);
  const cuello = tramo(f, fCierra - 2, fCierra + 8, Easing.out(Easing.back(1.6)));
  const bloqueo = tramo(f, fEvita - 2, fEvita + 6);
  const zoom = lerp(f, 0, 20, 1, 1.35, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "#0A1220" }}>
      <Zoom origen={A.cuello} escala={zoom}>
        <Anatomia contraccion={0.4} espermas={1} liquidos={1} mezcla={1} cuello={cuello} expulsion={0} musculos={0} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* intento hacia la vejiga: bloqueado */}
          <g opacity={bloqueo}>
            <path d={`M 500 900 L 500 ${840}`} stroke={E.coral} strokeWidth={10} strokeLinecap="round" />
            <path d="M 486 856 L 500 836 L 514 856" stroke={E.coral} strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d="M 470 770 L 530 830 M 530 770 L 470 830" stroke={E.coral} strokeWidth={12} strokeLinecap="round" />
          </g>
          {/* recorrido hacia la salida */}
          <g opacity={tramo(f, fEvita + 6, fEvita + 16)}>
            <path d="M 520 960 Q 560 1030 650 1050 L 760 1055" stroke={E.lima} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="18 12" strokeDashoffset={-f * 3} />
            <path d="M 740 1036 L 766 1055 L 740 1074" stroke={E.lima} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </Zoom>
      <Rotulo texto="Salida de la vejiga: cerrada" x={540} y={470} aparece={fCierra} color={E.lima} tamano={40} />
      <Rotulo texto="El semen no entra a la vejiga" x={540} y={1300} aparece={fEvita} color={E.coral} tamano={36} />
      <Sfx archivo="pop" en={fCierra} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- 6. Expulsión: contracciones rítmicas de los músculos de la pelvis ----------
const Expulsion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fContr = useMomento("contracciones", 0.12);
  const fMusc = useMomento("musculos", 0.4);
  const fExp = useMomento("expulsan", 0.7);
  const zoom = lerp(f, 0, 20, 1.35, 1.6, Easing.inOut(Easing.cubic));
  const musculos = tramo(f, fContr - 4, fContr + 4);
  const expulsion = tramo(f, fMusc, fExp + 20, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ background: "#0A1220" }}>
      <Zoom origen={A.musculo} escala={zoom}>
        <Anatomia contraccion={0.2} espermas={1} liquidos={1} mezcla={1} cuello={1} expulsion={expulsion} musculos={musculos} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: musculos }}>
          {[0, 1, 2].map((i) => {
            const x = ((620 + i * 80 + f * 4) % 300) + 600;
            return <path key={i} d={`M ${x} 1048 L ${x + 18} 1068 L ${x} 1088`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />;
          })}
        </svg>
      </Zoom>
      <Rotulo texto="Músculos de la pelvis" x={540} y={470} aparece={fMusc} color="#F08A92" tamano={42} />
      <Rotulo texto="Contracciones rítmicas" x={540} y={1300} aparece={fContr} color={E.lima} tamano={38} />
      <Titulo texto="2. *EXPULSIÓN*" desde={2} acento="coral" />
      <Sfx archivo="latido" en={fContr} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- 7. Puede pasar sin un sueño erótico ----------
const Sueno: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fSin = useMomento("sin", 0.2);
  const fNo = useMomento("necesariamente", 0.85);
  const nube = useResorte(fSin - 4, { damping: 13 });
  const { duracion } = useEscena();
  const bus = tramo(f, fSin - 10, duracion, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{ background: E.noche, opacity: tramo(f, 0, 10) }}>
      <Acostado ojosRojos={0} parpado={0} boca={{ apertura: 0, curva: -2, ancho: 30 }} cejaIzq={{ y: -6, rot: -8 }} cejaDer={{ y: -6, rot: 8 }} brazoDer={brazoHacia(1, REPOSO_D)} brazoIzq={brazoHacia(-1, REPOSO_I)} />
      {/* burbujitas desde la cabeza hasta la nube */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: nube }}>
        {[[620, 600, 18], [660, 680, 26]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#2A2E5A" stroke="#9B8AFB" strokeWidth={5} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 540, top: 1000, translate: "-50% -50%", scale: String(nube) }}>
        <NubeSueno w={800} h={500} opacidad={1}>
          <div style={{ position: "absolute", left: 360 + bus * 140, top: 210 }}>
            <Colectivo ancho={240} />
          </div>
          <div style={{ position: "absolute", left: 230, top: 120 }}>
            <Corredor ancho={200} />
          </div>
        </NubeSueno>
      </div>
      <Rotulo texto="Sin sueño erótico" x={540} y={720} aparece={fSin + 6} color={E.violeta} tamano={42} />
      <Rotulo texto="Lo que soñás y la eyaculación no siempre van juntos" x={540} y={1300} aparece={fNo} color={E.lima} tamano={30} />
      <Sfx archivo="whoosh" en={fSin} volumen={0.15} />
      <Sfx archivo="bocina" en={fSin + 10} volumen={0.2} />
    </AbsoluteFill>
  );
};

export const ESCENAS_EMISION: Record<string, React.FC<PropsEscena>> = {
  "emision/gancho": Gancho,
  "emision/nombre": Nombre,
  "emision/nervios": Nervios,
  "emision/emision": Emision,
  "emision/vejiga": Vejiga,
  "emision/expulsion": Expulsion,
  "emision/sueno": Sueno,
  "emision/redes": Redes,
};
