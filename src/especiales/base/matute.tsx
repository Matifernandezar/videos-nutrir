// Matute (rig `Persona quien="hijo"`) listo para escenas: sentado en el sillón con o sin tablet (`MatuteSillon`),
// de pie / caminando (`MatuteDePie`), gestos de cara (`Gesto` + `caraDe`), reposos de brazos, `Chip`, `Tarjeta`, `Panel` (fondo de pausa).
// Acepta otro personaje con `extra={{ quien: "ella" }}`.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { tramo, useModoUnificado } from "../comun";
import { Mano, Persona, brazoNatural, mezclarBrazo, type Brazo, type PropsPersona } from "../ojos-rojos/personajes";
import { FondoPanel } from "../kit";
import { Ubicar } from "./camara";
import { M } from "../matute/arte";
import { PiernasSentado, SillonAtras, SillonFrente, TabletDorso } from "../matute/arte2";

type P2 = [number, number];

const Matute: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

const ease = Easing.inOut(Easing.cubic);

// ---------- Matute sentado en el sillón con la tablet (encuadre fijo) ----------
export const S = { x: 440, top: 560, ancho: 600 };

 // k = 1: pantalla = (x + ux, top + 40 + uy)
export const CABEZA_S: P2 = [S.x, S.top + 210];

export const TABLET: P2 = [440, 1040];

export const MANO_TABLET = 150;

// Dedo índice (hacia abajo, para tocar la pantalla). Se dibuja en la mano y queda derecho aunque el brazo gire.
const DedoAbajo: React.FC<{ o: number }> = ({ o }) => <rect x={-9} y={18} width={18} height={50} rx={9} fill={M.piel} opacity={o} />;

export type Gesto = { parpado?: number; cabezaBaja?: number; ceno?: number; sorpresa?: number; mira?: P2; boca?: { apertura: number; curva: number; ancho: number } };

export const caraDe = (g: Gesto) => {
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

export const MatuteSillon: React.FC<{ g?: Gesto; tablet?: boolean; tap?: number; golpecito?: number; brazoD?: Brazo; brazoI?: Brazo; ojosRojos?: number; dy?: number; extra?: Partial<PropsPersona>; soltarI?: boolean; soltarD?: boolean; tabletPos?: [number, number, number] }> = ({ g = {}, tablet = true, tap = 0, golpecito = 0, brazoD, brazoI, ojosRojos = 0.5, dy = 0, extra = {}, soltarI = false, soltarD = false, tabletPos }) => {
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
export const Kp = 560 / 600;

export const REPOSO_D = brazoNatural(1, [190, 688]);

export const REPOSO_I = brazoNatural(-1, [-190, 688]);

const RASCA_D = brazoNatural(1, [196, 150]);

// balanceo de caminata visto de frente: el hombro gira un poco y el codo se flexiona en el tramo hacia adelante
const balanceo = (b: Brazo, s: number): Brazo => ({ hombro: b.hombro + 9 * s, codo: b.codo + 14 * Math.max(0, s) });

export const MatuteDePie: React.FC<{ x: number; top: number; t: number; camina?: number; g?: Gesto; giro?: number; brazoD?: Brazo; brazoI?: Brazo; rasca?: number; extra?: Partial<PropsPersona> }> = ({ x, top, t, camina = 0, g = {}, giro = 0, brazoD, brazoI, rasca = 0, extra = {} }) => {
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

export const Chip: React.FC<{ texto: string; x: number; y: number; o: number; borde?: string; tam?: number }> = ({ texto, x, y, o, borde = M.violeta, tam = 34 }) => (
  <div style={{ position: "absolute", left: x, top: y, translate: `-50% calc(-50% + ${((1 - o) * 14).toFixed(1)}px)`, scale: String(0.6 + 0.4 * rebotar(Math.min(1, Math.max(0, o)))), padding: "10px 22px", borderRadius: 999, background: "rgba(10,18,32,0.88)", border: `4px solid ${borde}`, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: tam, color: M.tinta, whiteSpace: "nowrap", opacity: Math.min(1, o * 1.4) }}>
    {texto}
  </div>
);

// Tarjeta de capítulo ("PARTE DOS · Segunda noche").
export const Tarjeta: React.FC<{ arriba: string; abajo: string; e: number; y?: number }> = ({ arriba, abajo, e, y = 420 }) => {
  if (useModoUnificado()) return null; // en la película continua no hay placas de parte
  return (
  <div style={{ position: "absolute", left: 540, top: y, translate: "-50% -50%", scale: String(e), opacity: Math.min(1, e * 1.5), padding: "26px 44px", borderRadius: 28, background: "rgba(10,18,32,0.94)", border: `6px solid ${M.lima}`, textAlign: "center" }}>
    <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 36, color: COLOR.tintaSuave, letterSpacing: 3 }}>{arriba}</div>
    <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 66, color: M.lima, whiteSpace: "nowrap" }}>{abajo}</div>
  </div>
  );
};

// Fondo de "pausa" para los mecanismos.
export const Panel: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (
  <FondoPanel opacidad={o} centro={[540, 720]}>{children}</FondoPanel>
);

// Actividad cerebral que nunca se apaga (chispas que se mueven por la corteza).
export const Actividad: React.FC<{ x: number; y: number; ancho: number; intensidad?: number }> = ({ x, y, ancho, intensidad = 1 }) => {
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
