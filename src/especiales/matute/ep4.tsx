// "Matute: once días sin dormir" — Episodio 4: ¿Quién dijo eso? (quinta noche a octavo día).
// Patrón de la serie: acción de Matute → pausa (la acción queda congelada, la cámara entra al mecanismo,
// la voz sigue) → se vuelve al mismo momento y se ve la consecuencia.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { EscenaAnimada } from "../../video/tipos";
import { useEscena } from "../../video/contexto";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Rotulo, Sfx, tramo, useMomento, useResorte } from "../comun";
import { Persona, brazoNatural, mezclarBrazo, type Brazo } from "../ojos-rojos/personajes";
import { Ubicar, Zoom } from "../ojos-rojos/escenas";
import { Cerebro } from "../hambre/arte";
import { RedesBase } from "../cafe/escenas";
import { Pared, Piso, Resplandor, Trazo } from "../kit";
import { CalleNY, Censurado, M, MarcoPausa, Rebobinado, Tacho } from "./arte";
import { Cocina, LivingFondo, SillonAtras, SillonFrente } from "./arte2";
import { Actividad, Chip, MatuteDePie, Panel, REPOSO_D, REPOSO_I, Tarjeta } from "./ep2";
import { BR, BultoSofa, Etiqueta2, PREFRONTAL, enCerebro } from "./ep3";

type PropsEscena = { escena: EscenaAnimada };
type P2 = [number, number];
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const OJERAS = { ojeras: 1 }; // ojeras profundas: continuidad de la serie
// Textos del esquema de la primera pausa (si cambia la redacción de esa parte del guion, se cambia acá).
const TXT_VIGILIA = "Vigilia (ojos abiertos)";
const TXT_SUENO = "Estado de sueño (se filtra)";

// Parpadeo compartido (para que el reflejo parpadee con retraso).
const parpadeo = (x: number) => {
  const k = ((x % 80) + 80) % 80;
  return k < 6 ? Math.abs(k - 3) / 3 : 1;
};

// ---------- cocina de noche con luz, visto desde el pasillo ----------
const PasilloCocina: React.FC = () => (
  <>
    <Cocina dia={0} />
    <div style={{ position: "absolute", left: 0, top: 0, width: 120, height: 1920, background: "linear-gradient(90deg, #070C16 0%, #0F182B 100%)" }} />
    <div style={{ position: "absolute", left: 112, top: 200, width: 16, height: 1200, background: "#1A2640" }} />
    <Resplandor x={40} y={260} radio={360} fuerza={0.25} color="255,226,170" />
  </>
);

// Ondas de sonido que salen de la heladera.
const OndasHeladera: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {[0, 1, 2, 3].map((i) => {
      const c = (f * 1.4 + i * 34) % 136;
      return <path key={i} d={`M 320 ${780 - c * 0.9} A ${c * 0.9 + 20} ${c * 0.9 + 20} 0 0 1 320 ${780 + c * 0.9}`} stroke="rgba(182,242,62,0.95)" strokeWidth={9} fill="none" strokeLinecap="round" opacity={Math.max(0, 1 - c / 136) * 0.95 * o} />;
    })}
  </svg>
);

const Globo: React.FC<{ x: number; y: number; o: number; f: number }> = ({ x, y, o, f }) => (
  <div style={{ position: "absolute", left: x, top: y, padding: "12px 24px", borderRadius: 32, background: "rgba(244,247,251,0.82)", filter: "blur(1.4px)", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: "#0A1220", opacity: o * (0.7 + 0.3 * Math.sin(f / 4)) }}>¿Matute…?</div>
);

// Recuadro del antebrazo: la "cosa que camina" sobre la manga y la piel vacía al levantarla.
const AntebrazoInset: React.FC<{ f: number; o: number; sube: number }> = ({ f, o, sube }) => {
  const puntos = Array.from({ length: 9 }, (_, i) => {
    const u = (i * 0.137 + f * 0.012 * (1 + (i % 3) * 0.4)) % 1;
    return { x: 60 + u * 250 + Math.sin(f / 3 + i) * 6, y: 112 + (i % 3) * 30 + Math.sin(f / 4 + i * 2) * 5 };
  });
  return (
    <div style={{ position: "absolute", left: 600, top: 330, width: 420, height: 270, opacity: o, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 6, top: -38, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: M.celeste }}>SU ANTEBRAZO</div>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "#0E1626", border: `8px solid ${M.celeste}`, overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
        <svg width={404} height={254} viewBox="0 0 404 254">
          <rect x={30} y={90} width={300} height={100} rx={46} fill="#D9A07A" />
          <ellipse cx={346} cy={140} rx={42} ry={44} fill="#D9A07A" />
          <rect x={60} y={100} width={260} height={14} rx={7} fill="#E8B48E" opacity={0.7} />
          <rect x={20 - sube * 240} y={78} width={290} height={124} rx={40} fill="#7C6CF0" />
          <rect x={20 - sube * 240} y={176} width={290} height={26} rx={13} fill="#5E50C8" />
          {puntos.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={5} fill="#1B1330" opacity={Math.max(0, 1 - sube * 2)} />
          ))}
        </svg>
      </div>
    </div>
  );
};

// ---------- 1. Enganche: Nueva York, día 11 → corta al pasillo hacia la cocina, quinta noche ----------
const Adelanto: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const fMatute = useMomento("matute", 0.02);
  const fTacho = useMomento("tacho", 0.45);
  const fReg = useMomento("antes", 0.58);
  const fNoche = useMomento("dormir", 0.72);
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
            <Persona quien="hijo" ancho={P0.ancho} desnudo ojosRojos={0.9} parpado={1.15} mirada={[10, 0]} giro={0.3} cejaIzq={{ y: 10, rot: 16 }} cejaDer={{ y: 10, rot: -16 }} boca={{ apertura: grita, curva: -10, ancho: 36 }} brazoDer={bD} brazoIzq={bI} brazoDerAdelante brazoIzqAdelante />
            <Censurado k={k} />
          </Ubicar>
        </Zoom>
        <AbsoluteFill style={{ opacity: 1 - rebob }}>
          <Rotulo texto="Matute" x={540} y={190} aparece={fMatute + 4} color={M.lima} tamano={48} />
          <Chip texto="Día 11 · Dramatización" x={540} y={275} o={tramo(f, 6, 14) * (1 - tramo(f, fReg - 2, fReg + 4))} borde={M.coral} tam={32} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 44, top: 1570, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 30, color: COLOR.tintaSuave, background: "rgba(10,18,32,0.7)", padding: "6px 14px", borderRadius: 10 }}>Dramatización</div>
      </AbsoluteFill>
      {/* destino del corte: el pasillo hacia la cocina, con la luz encendida */}
      <AbsoluteFill style={{ opacity: living }}>
        <PasilloCocina />
        <MatuteDePie x={250} top={470} t={f} giro={0.4} g={{ parpado: 0.95, mira: [12, 2], ceno: 0.3, sorpresa: 0.4 }} extra={OJERAS} />
      </AbsoluteFill>
      <Rebobinado fuerza={rebob} texto="◀◀ QUINTA NOCHE" />
      {f >= fNoche - 4 ? <Tarjeta arriba="PARTE CUATRO" abajo="¿Quién dijo eso?" e={tarjeta} /> : null}
      <Chip texto="Noche 5" x={540} y={275} o={tramo(f, fNoche + 34, fNoche + 42)} borde={M.violeta} tam={32} />
      <Sfx archivo="ciudad" en={0} volumen={0.12} />
      <Sfx archivo="golpe" en={fTacho + 6} volumen={0.2} />
      <Sfx archivo="rebobinar" en={fReg - 2} volumen={0.25} />
      <Sfx archivo="susurro" en={fNoche - 2} volumen={0.3} />
    </AbsoluteFill>
  );
};

// ---------- 2. La cocina vacía: la voz, el zumbido y la sensación en el brazo ----------
const FORE = brazoNatural(1, [120, 330]);
const sacudida = (b: Brazo, t: number, k: number): Brazo => ({ ...b, hombro: b.hombro + Math.sin(t * 1.9) * 16 * k, codo: b.codo + Math.sin(t * 1.9 + 1) * 10 * k });

const CocinaEsc: React.FC<PropsEscena> = () => {
  const t = useCurrentFrame();
  const fNadie = useMomento("nadie", 0.2);
  const fHela = useMomento("heladera", 0.3);
  const fCamina = useMomento("camina", 0.58);
  const fSacude = useMomento("sacude", 0.72);
  const fNada = useMomento("nada", 0.93);
  const entra = tramo(t, 0, fNadie + 12, ease);
  const mirando = tramo(t, fCamina - 4, fCamina + 8);
  const shake = tramo(t, fSacude - 2, fSacude + 4) * (1 - tramo(t, fNada - 2, fNada + 6));
  const sube = tramo(t, fNada - 2, fNada + 16);
  const x = lerp(-120, 470, entra) + Math.sin(t * 1.5) * 4 * shake;
  const caminando = entra > 0 && entra < 1 ? 1 : 0;
  const around = entra >= 1 ? Math.sin(t / 11) * 16 * (1 - mirando) : 6;
  const brazo = sacudida(mezclarBrazo(REPOSO_D, FORE, ease(mirando)), t, shake);
  const ondas = tramo(t, fHela - 6, fHela + 6);
  return (
    <AbsoluteFill>
      <Cocina dia={0} />
      <OndasHeladera f={t} o={ondas} />
      <Globo x={330} y={640} o={tramo(t, fHela, fHela + 8)} f={t} />
      <MatuteDePie
        x={x}
        top={470}
        t={t}
        camina={caminando}
        giro={caminando ? 0.4 : 0.5 * Math.sin(t / 11) * (1 - mirando)}
        g={{ parpado: 1.1, sorpresa: 0.6, mira: [around, 4 + 10 * mirando], cabezaBaja: 0.35 * mirando, boca: { apertura: 0.25, curva: -6, ancho: 34 } }}
        brazoD={mirando > 0 ? brazo : undefined}
        extra={{ ...OJERAS, temblor: 0.4 * shake }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: mirando * (t < fNada + 40 ? 1 : 0) }}>
        <line x1={x + 120} y1={720} x2={640} y2={600} stroke={M.celeste} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" />
      </svg>
      <AntebrazoInset f={t} o={mirando * tramo(t, fCamina, fCamina + 8)} sube={sube} />
      <Sfx archivo="susurro" en={2} volumen={0.25} />
      <Sfx archivo="zumbido" en={fHela} volumen={0.14} />
      <Sfx archivo="roce" en={fSacude} volumen={0.35} />
      <Sfx archivo="roce" en={fSacude + 12} volumen={0.3} />
      <Sfx archivo="pulso" en={fNada} volumen={0.2} />
    </AbsoluteFill>
  );
};

const PoseCocinaBrazo: React.FC = () => (
  <>
    <Cocina dia={0} />
    <MatuteDePie x={470} top={470} t={0} giro={0} g={{ parpado: 1.15, sorpresa: 0.8, mira: [0, 12], cabezaBaja: 0.3, boca: { apertura: 0.3, curva: -8, ancho: 36 } }} brazoD={FORE} extra={{ ...OJERAS, temblor: 0.3 }} />
  </>
);

// ---------- 3. Primera pausa: alucinación (percepción sin objeto real) ----------
const BarraMezcla: React.FC<{ y: number; color: string; otro: string; mezcla: number; semilla: number; o: number }> = ({ y, color, otro, mezcla, semilla, o }) => (
  <div style={{ position: "absolute", left: 108, top: y, display: "flex", gap: 6, opacity: o }}>
    {Array.from({ length: 12 }, (_, i) => {
      const azar = (((i * 7 + semilla * 5) % 12) + 0.5) / 12;
      const cambia = azar < mezcla * 0.6;
      return <div key={i} style={{ width: 66, height: 46, borderRadius: 12, background: cambia ? otro : color, boxShadow: `0 0 18px ${cambia ? otro : color}66` }} />;
    })}
  </div>
);

const Alucinacion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fFrontera = useMomento("frontera", 0.38);
  const fFrag = useMomento("fragmentos", 0.55);
  const fVoces = useMomento("voces", 0.78);
  const fSens = useMomento("sensaciones", 0.88);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  const mezcla = tramo(f, fFrontera, fFrag + 40);
  const [bx, by] = enCerebro(700, 330);
  return (
    <AbsoluteFill>
      <Zoom origen={[470, 720]} escala={1 + 1.6 * panel}>
        <PoseCocinaBrazo />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="ALUCINACIÓN" x={540} y={240} aparece={4} color={M.coral} tamano={52} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 296, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 34, color: COLOR.tintaSuave, opacity: tramo(f, 10, 20) }}>percepción sin objeto real</div>
        <div style={{ position: "absolute", left: BR.x, top: BR.y, opacity: tramo(f, 6, 16) }}>
          <Cerebro ancho={640} />
        </div>
        <Actividad x={BR.x} y={BR.y} ancho={640} intensidad={0.75} />
        {/* dos íconos que salen del propio cerebro: la voz y la piel */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Trazo d={`M ${bx} ${by} C ${bx + 70} ${by - 20} ${bx + 120} ${by} 880 600`} desde={fVoces - 6} duracion={16} color={M.violeta} grosor={6} punteado />
          <Trazo d={`M 340 640 C 280 640 250 660 215 690`} desde={fSens - 6} duracion={16} color={M.ambar} grosor={6} punteado />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${900 + i * 26} ${600 - 24 - i * 8} A ${30 + i * 12} ${30 + i * 12} 0 0 1 ${900 + i * 26} ${600 + 24 + i * 8}`} stroke={M.violeta} strokeWidth={8} fill="none" strokeLinecap="round" opacity={tramo(f, fVoces + i * 4, fVoces + i * 4 + 6) * (0.5 + 0.5 * Math.sin(f / 4 - i))} />
          ))}
          <rect x={80} y={680} width={150} height={56} rx={26} fill="#D9A07A" opacity={tramo(f, fSens, fSens + 8)} transform="rotate(-12 155 708)" />
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={110 + i * 22 + Math.sin(f / 3 + i) * 4} cy={690 + (i % 3) * 14} r={5} fill="#1B1330" opacity={tramo(f, fSens + 2, fSens + 10)} />
          ))}
        </svg>
        <Chip texto="Voz inexistente" x={880} y={680} o={tramo(f, fVoces + 4, fVoces + 14)} borde={M.violeta} tam={26} />
        <Chip texto="Sensación en la piel" x={215} y={790} o={tramo(f, fSens + 4, fSens + 14)} borde={M.ambar} tam={26} />
        {/* esquema de dos barras que empiezan a mezclarse */}
        <Chip texto={TXT_VIGILIA} x={330} y={1018} o={tramo(f, fFrontera - 6, fFrontera + 4)} borde={M.celeste} tam={26} />
        <BarraMezcla y={1050} color={M.celeste} otro={M.violeta} mezcla={mezcla} semilla={1} o={tramo(f, fFrontera - 6, fFrontera + 4)} />
        <Chip texto={TXT_SUENO} x={390} y={1138} o={tramo(f, fFrontera - 6, fFrontera + 4)} borde={M.violeta} tam={26} />
        <BarraMezcla y={1170} color={M.violeta} otro={M.celeste} mezcla={mezcla} semilla={3} o={tramo(f, fFrontera - 6, fFrontera + 4)} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="extraneza" en={fFrontera} volumen={0.18} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 4. Vuelve al mismo momento: desenchufa la heladera, silencio total, sigue desconfiando ----------
const SOCKET: P2 = [352, 1090];
const Enchufe: React.FC<{ f: number; tirado: number }> = ({ f, tirado }) => {
  const plug: P2 = [lerp(SOCKET[0] - 4, SOCKET[0] - 60, tirado), lerp(SOCKET[1], SOCKET[1] + 40, tirado) + Math.sin(f / 3) * 3 * tirado];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <rect x={SOCKET[0] - 6} y={SOCKET[1] - 26} width={34} height={52} rx={8} fill="#E3E8F0" />
      <circle cx={SOCKET[0] + 10} cy={SOCKET[1] - 8} r={3} fill="#2A3550" />
      <circle cx={SOCKET[0] + 10} cy={SOCKET[1] + 8} r={3} fill="#2A3550" />
      <path d={`M 312 1000 Q 316 ${1090 + 30 * tirado} ${plug[0]} ${plug[1]}`} stroke="#10151F" strokeWidth={8} fill="none" strokeLinecap="round" />
      <rect x={plug[0] - 6} y={plug[1] - 12} width={24} height={24} rx={5} fill="#1A2030" />
    </svg>
  );
};

const Desenchufa: React.FC<PropsEscena> = () => {
  const t = useCurrentFrame();
  const fDes = useMomento("desenchufa", 0.1);
  const fBusca = useMomento("buscando", 0.58);
  const agacha = tramo(t, fDes - 10, fDes, ease) * (1 - tramo(t, fDes + 12, fDes + 24, ease));
  const tira = tramo(t, fDes, fDes + 8);
  const mueve = tramo(t, 0, Math.max(6, fDes - 12), ease);
  const x = lerp(470, 530, mueve);
  const mira = tramo(t, fBusca - 4, fBusca + 6);
  const bI = mezclarBrazo(REPOSO_I, brazoNatural(-1, [-190, 552]), ease(tramo(t, fDes - 10, fDes - 2) * (1 - tramo(t, fDes + 10, fDes + 22))));
  const apagado = t >= fDes + 4;
  return (
    <AbsoluteFill>
      <Cocina dia={0} />
      <Enchufe f={t} tirado={tira} />
      <div style={{ position: "absolute", left: 200, top: 596, width: 14, height: 14, borderRadius: 7, background: apagado ? "#2A3550" : "#B6F23E", boxShadow: apagado ? "none" : "0 0 12px 4px rgba(182,242,62,0.8)" }} />
      <OndasHeladera f={t} o={t < fDes + 4 ? 1 : 0} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${x}px 1396px`, scale: `1 ${1 - 0.18 * agacha}` }}>
        <MatuteDePie
          x={x}
          top={470}
          t={t}
          camina={mueve > 0 && mueve < 1 ? 1 : 0}
          giro={0.3 * Math.sin(t / 10) * mira - 0.4 * (1 - mira) * (agacha > 0 ? 1 : 0)}
          g={{ parpado: 1.05, ceno: 0.3, mira: [Math.sin(t / 9) * 18 * mira, 4], cabezaBaja: 0.6 * agacha, sorpresa: 0.3 }}
          brazoI={bI}
          extra={OJERAS}
        />
      </div>
      <Sfx archivo="zumbido" en={0} volumen={0.16} duracion={fDes + 4} />
      <Sfx archivo="desenchufar" en={fDes + 4} volumen={0.35} />
      <Sfx archivo="roce" en={fBusca} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- baño con espejo (días 7 y 8) ----------
const MIRROR = { x: 560, y: 420, w: 450, h: 690 };
const Bano: React.FC<{ toalla?: boolean; tapado?: number; luz?: number }> = ({ toalla = true, tapado = 0, luz = 1 }) => (
  <>
    <Pared y={1380} colores={["#2C4A5E", "#1D3446"]} zocalo="#35566C" />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="bano-esp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D8E8F2" />
          <stop offset="100%" stopColor="#9DB7CC" />
        </linearGradient>
      </defs>
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={i * 90} y1={300} x2={i * 90} y2={1380} stroke="rgba(255,255,255,0.06)" strokeWidth={3} />)}
      {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1={0} y1={300 + i * 90} x2={1080} y2={300 + i * 90} stroke="rgba(255,255,255,0.06)" strokeWidth={3} />)}
      {/* espejo */}
      <rect x={MIRROR.x - 18} y={MIRROR.y - 18} width={MIRROR.w + 36} height={MIRROR.h + 36} rx={30} fill="#C9D3E2" />
      <rect x={MIRROR.x} y={MIRROR.y} width={MIRROR.w} height={MIRROR.h} rx={18} fill="url(#bano-esp)" />
      {/* lavabo */}
      <rect x={MIRROR.x - 20} y={1190} width={MIRROR.w + 40} height={40} rx={14} fill="#E3E8F0" />
      <rect x={MIRROR.x + 60} y={1230} width={MIRROR.w - 120} height={150} rx={10} fill="#3C5C74" />
      <rect x={MIRROR.x + MIRROR.w / 2 - 8} y={1130} width={16} height={60} rx={8} fill="#C9D3E2" />
      {/* gancho y toalla */}
      <rect x={56} y={806} width={40} height={10} rx={5} fill="#C9D3E2" />
      {toalla ? (
        <>
          <rect x={30} y={812} width={90} height={260} rx={10} fill="#E88F9C" />
          <rect x={30} y={1030} width={90} height={14} fill="#B6F23E" />
        </>
      ) : null}
      {/* luz sobre el espejo */}
      <rect x={MIRROR.x + 60} y={MIRROR.y - 54} width={MIRROR.w - 120} height={16} rx={8} fill="#FFF1C4" />
    </svg>
    <Piso y={1380} tipo="baldosa" colores={["#2E4258", "#1A2838"]} />
    <Resplandor x={MIRROR.x + MIRROR.w / 2} y={MIRROR.y - 30} radio={460} fuerza={0.28 * luz} color="255,236,190" />
    {tapado > 0 ? (
      <div style={{ position: "absolute", left: MIRROR.x - 14, top: MIRROR.y - 22, width: MIRROR.w + 28, height: (MIRROR.h + 44) * tapado, background: "linear-gradient(180deg, #F2A0AD, #E88F9C)", borderRadius: "10px 10px 40px 40px", boxShadow: "0 14px 26px rgba(0,0,0,0.4)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, height: 16, background: "#B6F23E", opacity: tapado > 0.9 ? 1 : 0 }} />
      </div>
    ) : null}
  </>
);

type Cara = { cejas?: number; parpado?: number; boca?: { apertura: number; curva: number; ancho: number }; mira?: P2 };
const Reflejo: React.FC<{ f: number; toca: number; ajeno: number }> = ({ f, toca, ajeno }) => {
  const d = f - 9; // el reflejo va un instante atrasado
  const tocaR = Math.max(0, Math.min(1, toca)); // se calcula afuera con el mismo retraso
  return (
    <div style={{ position: "absolute", left: MIRROR.x, top: MIRROR.y, width: MIRROR.w, height: MIRROR.h, overflow: "hidden", borderRadius: 18, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 225, top: 50, scale: "-1 1", filter: `hue-rotate(${-28 * ajeno}deg) saturate(${1 - 0.35 * ajeno}) contrast(1.06)`, opacity: 0.94 }}>
        <Persona
          quien="hijo"
          ancho={520}
          parpadeoAuto={false}
          parpado={parpadeo(d)}
          ojosRojos={1}
          ojeras={1}
          giro={0.15}
          mirada={[Math.sin(d / 14) * 6, 10]}
          cejaIzq={{ y: 8, rot: 18 }}
          cejaDer={{ y: 8, rot: -18 }}
          boca={{ apertura: 0, curva: 8 + 10 * ajeno, ancho: 44 }}
          brazoDer={mezclarBrazo(REPOSO_D, brazoNatural(1, [70, 200]), tocaR)}
          brazoIzq={mezclarBrazo(REPOSO_I, brazoNatural(-1, [-70, 210]), tocaR * 0.8)}
          brazoDerAdelante
          brazoIzqAdelante
          sinPiernas
        />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 40%)" }} />
    </div>
  );
};

const MatuteBano: React.FC<{ x: number; f: number; toca: number; gesto?: Cara; brazoD?: Brazo; brazoI?: Brazo; extra?: Record<string, unknown> }> = ({ x, f, toca, brazoD, brazoI, extra }) => (
  <Ubicar x={x} y={470}>
    <Persona
      quien="hijo"
      ancho={560}
      parpadeoAuto={false}
      parpado={parpadeo(f)}
      ojosRojos={0.85}
      ojeras={1}
      giro={0.55}
      mirada={[16, 4]}
      cejaIzq={{ y: -10 * toca, rot: -10 * toca }}
      cejaDer={{ y: -10 * toca, rot: 10 * toca }}
      boca={{ apertura: 0.3 * toca, curva: -6, ancho: 34 }}
      brazoDer={brazoD ?? mezclarBrazo(REPOSO_D, brazoNatural(1, [70, 200]), toca)}
      brazoIzq={brazoI ?? mezclarBrazo(REPOSO_I, brazoNatural(-1, [-70, 210]), toca * 0.8)}
      brazoDerAdelante
      brazoIzqAdelante
      {...extra}
    />
  </Ubicar>
);

// ---------- 5. Séptimo día: el desconocido en el espejo ----------
const Espejo: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fSept = useMomento("septimo", 0.05);
  const fReflejo = useMomento("reflejo", 0.3);
  const fExtrano = useMomento("extrano", 0.45);
  const fAlguna = useMomento("alguna", 0.58);
  const luz = tramo(f, fSept - 4, fSept + 12);
  const ajeno = tramo(f, fReflejo, fExtrano);
  const toca = tramo(f, fExtrano - 2, fExtrano + 10, ease);
  const tocaR = tramo(f - 9, fExtrano - 2, fExtrano + 10, ease);
  const zoom = 1 + 0.2 * tramo(f, fAlguna, duracion - 4, ease);
  return (
    <AbsoluteFill>
      <Zoom origen={[785, 760]} escala={zoom}>
        <Bano luz={luz} />
        <Reflejo f={f} toca={tocaR} ajeno={ajeno} />
        <MatuteBano x={340} f={f} toca={toca} />
        <AbsoluteFill style={{ background: "#03060C", opacity: 0.45 * (1 - luz), pointerEvents: "none" }} />
      </Zoom>
      <Chip texto="Día 7" x={540} y={300} o={tramo(f, fSept, fSept + 8)} borde={M.ambar} tam={40} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1560, display: "flex", justifyContent: "center", opacity: tramo(f, fAlguna - 2, fAlguna + 8) }}>
        <div style={{ padding: "16px 30px", borderRadius: 30, background: "rgba(10,18,32,0.92)", border: `5px solid ${M.coral}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 38, color: COLOR.tinta, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
          ¿Alguna vez dormiste tan poco que te sentiste raro, como afuera de tu propio cuerpo?
        </div>
      </div>
      <Sfx archivo="interruptor" en={fSept} volumen={0.25} />
      <Sfx archivo="extraneza" en={fReflejo} volumen={0.22} />
      <Sfx archivo="roce" en={fExtrano} volumen={0.2} />
    </AbsoluteFill>
  );
};

const PoseEspejo: React.FC = () => (
  <>
    <Bano />
    <Reflejo f={60} toca={1} ajeno={1} />
    <MatuteBano x={340} f={60} toca={1} />
  </>
);

// ---------- 6. Segunda pausa: despersonalización y pérdida del filtro de realidad ----------
const Despersonalizacion: React.FC<PropsEscena> = () => {
  const f = useCurrentFrame();
  const { duracion } = useEscena();
  const fDesp = useMomento("despersonalizacion", 0.05);
  const fPelig = useMomento("peligroso", 0.2);
  const fPrim = useMomento("primeros", 0.32);
  const fPierde = useMomento("pierde", 0.7);
  const fReal = useMomento("real", 0.94);
  const panel = tramo(f, 2, 14, ease) * (1 - tramo(f, duracion - 14, duracion - 2, ease));
  const marca = tramo(f, fPierde - 10, fReal);
  const pierde = tramo(f, fPierde, fReal);
  const mx = lerp(250, 830, ease(marca));
  const [px, py] = PREFRONTAL;
  return (
    <AbsoluteFill>
      <Zoom origen={[540, 700]} escala={1 + 1.6 * panel}>
        <PoseEspejo />
      </Zoom>
      <MarcoPausa opacidad={panel} />
      <Panel o={panel}>
        <Rotulo texto="DESPERSONALIZACIÓN" x={540} y={240} aparece={fDesp} color={M.violeta} tamano={46} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 296, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 34, color: COLOR.tintaSuave, opacity: tramo(f, fDesp + 6, fDesp + 16) }}>sentirse extraño o irreal</div>
        <div style={{ position: "absolute", left: BR.x, top: BR.y, opacity: tramo(f, 6, 16) }}>
          <Cerebro ancho={640} />
        </div>
        <Actividad x={BR.x} y={BR.y} ancho={640} intensidad={0.6} />
        <div style={{ position: "absolute", left: px, top: py, width: 150, height: 120, translate: "-50% -50%", borderRadius: "50%", background: "radial-gradient(circle, rgba(77,212,236,0.85) 0%, rgba(77,212,236,0) 70%)", opacity: (0.95 - 0.7 * pierde) * tramo(f, fPelig, fPelig + 8) }} />
        <Etiqueta2 x={320} y={392} t1="Juicio crítico" t2="(cuestiona lo que percibe)" punto={[px, py - 36]} desde={fPelig} color={M.celeste} />
        {/* línea de tiempo: de la duda a la aceptación */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Trazo d="M 140 1180 L 940 1180" desde={fPrim - 8} duracion={20} color="#AFC0D8" grosor={6} brillo={false} />
          <circle cx={240} cy={1180} r={20} fill={M.turquesa} opacity={tramo(f, fPrim, fPrim + 8)} />
          <circle cx={840} cy={1180} r={20} fill={M.coral} opacity={tramo(f, fPierde, fPierde + 8)} />
          <circle cx={mx} cy={1180} r={13} fill={COLOR.tinta} opacity={tramo(f, fPrim + 6, fPrim + 14)} />
        </svg>
        <Chip texto="Días 1 a 3: “¿Vi mal?”" x={290} y={1100} o={tramo(f, fPrim, fPrim + 8)} borde={M.turquesa} tam={28} />
        <Chip texto="Duda ✓" x={240} y={1262} o={tramo(f, fPrim + 6, fPrim + 14)} borde={M.turquesa} tam={32} />
        <Chip texto="Día 7: “Es real”" x={780} y={1100} o={tramo(f, fPierde, fPierde + 8)} borde={M.coral} tam={28} />
        <Chip texto="No cuestiona ✕" x={810} y={1262} o={tramo(f, fPierde + 6, fPierde + 14)} borde={M.coral} tam={32} />
      </Panel>
      <Sfx archivo="whoosh" en={4} volumen={0.15} />
      <Sfx archivo="extraneza" en={fPierde} volumen={0.18} />
      <Sfx archivo="whoosh" en={duracion - 14} volumen={0.12} />
    </AbsoluteFill>
  );
};

// ---------- 7. Consecuencia: tapa el espejo con la toalla y retrocede mirando las paredes como si fueran ajenas ----------
const Toalla: React.FC = () => {
  const t = useCurrentFrame();
  const { duracion } = useEscena();
  const fTapa = useMomento("tapa", 0.02);
  const fToalla = useMomento("toalla", 0.3);
  const fConv = useMomento("convencido", 0.5);
  const agarra = tramo(t, fTapa, fTapa + 12, ease);
  const camina = tramo(t, fTapa + 12, fToalla, ease);
  const tapado = tramo(t, fToalla, fToalla + 14);
  const x = lerp(340, 400, camina);
  const alToalla = mezclarBrazo(mezclarBrazo(REPOSO_I, brazoNatural(-1, [-200, 380]), ease(agarra)), brazoNatural(-1, [60, 120]), tapado);
  const bano = 1 - tramo(t, fConv + 4, fConv + 16);
  const atras = tramo(t, fConv + 8, duracion - 6, ease);
  const miraP = Math.sin(t / 10) * 22;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: bano }}>
        <Bano toalla={t < fTapa + 8} tapado={tapado} />
        <div style={{ opacity: 1 - tapado }}>
          <Reflejo f={t} toca={0} ajeno={1 - tapado} />
        </div>
        <MatuteBano x={x} f={t} toca={0} brazoI={alToalla} brazoD={REPOSO_D} extra={{ giro: 0.5, objetoIzq: t >= fTapa + 8 && t < fToalla + 6 ? <rect x={-14} y={-4} width={50} height={110} rx={8} fill="#E88F9C" /> : undefined }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - bano }}>
        <LivingFondo perchero={{ abrigo: false, sombrero: false }} />
        <SillonAtras />
        <SillonFrente />
        <BultoSofa x={715} y={1195} />
        <MatuteDePie x={lerp(560, 840, atras)} top={470} t={t} giro={0.55 * Math.sin(t / 10)} g={{ parpado: 1.05, ceno: 0.3, sorpresa: 0.5, mira: [miraP, 2] }} extra={OJERAS} />
      </AbsoluteFill>
      <Sfx archivo="roce" en={fTapa + 6} volumen={0.3} />
      <Sfx archivo="golpeblando" en={fToalla + 12} volumen={0.15} />
      <Sfx archivo="extraneza" en={fConv} volumen={0.15} />
    </AbsoluteFill>
  );
};

// ---------- 8. Puente al final: camina hacia la puerta, se saca el buzo y gira el picaporte ----------
const PuertaEsc: React.FC<PropsEscena> = () => {
  const t = useCurrentFrame();
  const { duracion } = useEscena();
  const fFinal = useMomento("final", 0.05);
  const fAbrir = useMomento("abrir", 0.25);
  const fEscapar = useMomento("escapar", 0.45);
  const fNoche = useMomento("noche", 0.82);
  const fTarjeta = duracion - 50;
  const tarjeta = useResorte(fTarjeta, { damping: 13 });
  const camina = tramo(t, 4, fAbrir + 4, ease);
  const x = lerp(120, 400, camina);
  const andando = camina > 0 && camina < 1 ? 1 : 0;
  const manija = tramo(t, fAbrir + 4, fAbrir + 14, ease);
  const gira = tramo(t, fAbrir + 8, fEscapar);
  const ajar = tramo(t, fEscapar - 6, fEscapar + 20, ease);
  const buzo = tramo(t, fEscapar, fNoche, ease);
  const bD = mezclarBrazo(REPOSO_D, brazoNatural(1, [268, 485 + 14 * gira]), ease(manija));
  const bI = mezclarBrazo(REPOSO_I, brazoNatural(-1, [-60, 190]), buzo);
  return (
    <AbsoluteFill style={{ background: "#0B1322" }}>
      <Pared y={1380} colores={["#1B2A44", "#101C30"]} zocalo="#24365A" />
      <Piso y={1380} tipo="madera" colores={["#3A2A36", "#22182A"]} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="puerta-luz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,176,96,0.95)" />
            <stop offset="45%" stopColor="rgba(255,94,91,0.9)" />
            <stop offset="100%" stopColor="rgba(77,212,236,0.95)" />
          </linearGradient>
          <linearGradient id="puerta-madera" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7A4E36" />
            <stop offset="100%" stopColor="#5A3826" />
          </linearGradient>
        </defs>
        <rect x={560} y={330} width={420} height={1060} rx={10} fill="#1A2640" />
        <rect x={578 + ajar * 34} y={348} width={384 - ajar * 34} height={1032} rx={8} fill="url(#puerta-madera)" />
        <rect x={610 + ajar * 34} y={400} width={140} height={400} rx={8} fill="rgba(0,0,0,0.18)" />
        <rect x={790 + ajar * 20} y={400} width={140} height={400} rx={8} fill="rgba(0,0,0,0.18)" />
        <rect x={610 + ajar * 34} y={860} width={320} height={400} rx={8} fill="rgba(0,0,0,0.18)" />
        <circle cx={636 + ajar * 34} cy={960} r={20} fill="#C9D3E2" />
        <rect x={632 + ajar * 34} y={956} width={46} height={10} rx={5} fill="#C9D3E2" transform={`rotate(${28 * gira} ${636 + ajar * 34} 960)`} />
        {/* resplandor de la calle por el borde abierto */}
        <rect x={578} y={348} width={ajar * 34} height={1032} fill="url(#puerta-luz)" opacity={ajar} />
        <polygon points={`578,1380 ${578 + ajar * 34},1380 ${578 - 160 * ajar},1920 ${578 - 320 * ajar},1920`} fill="rgba(255,150,100,0.28)" opacity={ajar} />
      </svg>
      <Resplandor x={600} y={860} radio={420} fuerza={0.4 * ajar} color="255,150,110" />
      <MatuteDePie
        x={x}
        top={470}
        t={t}
        camina={andando}
        giro={0.6}
        g={{ parpado: 0.7, mira: [20, -6], ceno: 0.1 }}
        brazoD={manija > 0 ? bD : undefined}
        brazoI={buzo > 0 ? bI : undefined}
        extra={OJERAS}
      />
      <Chip texto="Día 8" x={300} y={300} o={tramo(t, 2, 10)} borde={M.ambar} tam={34} />
      {t >= fTarjeta ? <Tarjeta arriba="PARTE CINCO (FINAL)" abajo="Once días despierto" e={tarjeta} y={330} /> : null}
      <Sfx archivo="pulso" en={fFinal} volumen={0.25} />
      <Sfx archivo="cerradura" en={fAbrir + 8} volumen={0.4} />
      <Sfx archivo="ciudad" en={fEscapar - 4} volumen={0.18} />
      <Sfx archivo="golpe" en={fTarjeta} volumen={0.15} />
    </AbsoluteFill>
  );
};

const Redes: React.FC<PropsEscena> = () => <RedesBase titulo="SEGUINOS PARA NO PERDERTE EL *FINAL* EN LA PARTE 5" />;

export const ESCENAS_MATUTE_4: Record<string, React.FC<PropsEscena>> = {
  "matute4/adelanto": Adelanto,
  "matute4/cocina": CocinaEsc,
  "matute4/alucinacion": Alucinacion,
  "matute4/enchufe": Desenchufa,
  "matute4/espejo": Espejo,
  "matute4/despersonalizacion": Despersonalizacion,
  "matute4/toalla": Toalla,
  "matute4/puerta": PuertaEsc,
  "matute4/redes": Redes,
};
