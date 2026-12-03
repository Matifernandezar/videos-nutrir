// Arte de «Gotas que dejan los ojos blancos»: Matute frente al espejo del baño (el espectador es el espejo),
// con el gotero en la mano. Reutilizable para cualquier escena de Matute en el baño (gotas, lavarse la cara, ojeras…).
import React from "react";
import { AbsoluteFill } from "remotion";
import { BanoFondo, GoteroG, GotaCristal, Gotero, Lavatorio, VidrioEspejo, type TipoGotero } from "../kit";
import { Ubicar } from "../ojos-rojos/escenas";
import { Persona, brazoNatural, mezclarBrazo, posMano, type Brazo, type PropsPersona } from "../ojos-rojos/personajes";

type P2 = [number, number];
// Matute en el espejo: lienzo de 600 unidades dibujado a 1100 px.
export const ESPEJO = { x: 540, top: 412, ancho: 1100, mesada: 1500 };
const K = ESPEJO.ancho / 600;
export const enEspejo = (u: P2): P2 => [ESPEJO.x + u[0] * K, ESPEJO.top + (u[1] + 40) * K];
export const OJO_DER_ESPEJO = enEspejo([42, 150]); // ojo a la derecha de la pantalla (donde cae la gota)
export const OJO_IZQ_ESPEJO = enEspejo([-42, 150]);

// Poses del brazo derecho (lado 1): en reposo (manos sobre la mesada, tapadas), con el gotero sobre el ojo y guardándolo.
const MANO_OJO: P2 = [66, 44];
const PUNTA_OJO: P2 = [42, 128];
export const BRAZO_REPOSO: Brazo = brazoNatural(1, [190, 688]);
export const BRAZO_GOTAS: Brazo = brazoNatural(1, MANO_OJO);
export const BRAZO_GUARDA: Brazo = brazoNatural(1, [150, 610]);
const BRAZO_REPOSO_I: Brazo = brazoNatural(-1, [-190, 688]);
// El gotero va «colgando» de la mano con la punta hacia el ojo: largo y giro calculados para la pose de gotas.
const V: P2 = [PUNTA_OJO[0] - MANO_OJO[0], PUNTA_OJO[1] - MANO_OJO[1]];
const TAM_GOTERO = Math.hypot(V[0], V[1]) / 185;
const GIRO_GOTERO = (Math.atan2(-V[0], V[1]) * 180) / Math.PI;
// Punta del gotero en pantalla para una pose de brazo dada (para que la gota salga de ahí).
export const puntaEnEspejo = (b: Brazo, giro = GIRO_GOTERO): P2 => {
  const m = posMano(1, b);
  const a = (giro * Math.PI) / 180;
  const l = 185 * TAM_GOTERO;
  return enEspejo([m[0] - Math.sin(a) * l, m[1] + Math.cos(a) * l]);
};

export const MundoEspejo: React.FC<{
  rojos?: number; // ojos rojos 0..1
  levanta?: number; // 0 reposo → 1 gotero sobre el ojo
  guarda?: number; // 0..1 baja el gotero al bolsillo (queda detrás de la mesada)
  aprieta?: number; // 0..1 aprieta el frasquito
  gota?: number; // 0..1 gota que se forma en la punta
  tipo?: TipoGotero;
  mira?: P2;
  parpado?: number;
  boca?: { apertura: number; curva: number; ancho?: number };
  cejas?: number; // −1 fruncidas .. 1 levantadas
  ojeras?: number;
  vapor?: number;
  enMesada?: boolean; // frasco de lágrimas artificiales sobre la mesada
  extra?: Partial<PropsPersona>;
}> = ({ rojos = 0, levanta = 0, guarda = 0, aprieta = 0, gota = 0, tipo = "descongestivo", mira = [0, 6], parpado = 1, boca = { apertura: 0, curva: 2, ancho: 36 }, cejas = 0, ojeras = 0, vapor = 0.25, enMesada = true, extra = {} }) => {
  const brazo = guarda > 0 ? mezclarBrazo(BRAZO_GOTAS, BRAZO_GUARDA, guarda) : mezclarBrazo(BRAZO_REPOSO, BRAZO_GOTAS, levanta);
  const giro = GIRO_GOTERO * (guarda > 0 ? 1 - guarda : levanta);
  const objeto = (
    <g transform={`rotate(${giro}) translate(0 ${-100 * TAM_GOTERO}) rotate(180)`}>
      <GoteroG tipo={tipo} tam={TAM_GOTERO} tapa={1} apretar={aprieta} etiqueta={["OJOS", "BLANCOS"]} id="esp-got" />
    </g>
  );
  const punta = puntaEnEspejo(brazo, giro);
  const cejaY = -10 * cejas;
  return (
    <AbsoluteFill>
      <BanoFondo />
      <Ubicar x={ESPEJO.x} y={ESPEJO.top}>
        <Persona
          quien="hijo"
          ancho={ESPEJO.ancho}
          ojosRojos={rojos}
          ojeras={ojeras}
          mirada={mira}
          parpado={parpado}
          boca={boca}
          cejaIzq={{ y: cejaY, rot: 8 * Math.min(0, cejas) }}
          cejaDer={{ y: cejaY, rot: -8 * Math.min(0, cejas) }}
          brazoDer={brazo}
          brazoIzq={BRAZO_REPOSO_I}
          brazoDerAdelante
          brazoIzqAdelante
          brazoDerSobreCara={levanta > 0.3 && guarda < 0.6}
          objetoDer={objeto}
          {...extra}
        />
      </Ubicar>
      {gota > 0 ? <GotaCristal x={punta[0]} y={punta[1] + 14 * gota} r={4 + 12 * gota} forma={0.4} id="esp-gota" /> : null}
      <Lavatorio y={ESPEJO.mesada} />
      {enMesada ? <Gotero x={800} y={ESPEJO.mesada - 74} tipo="lagrimas" tam={0.46} etiqueta={["LÁGRIMAS"]} id="esp-lag" /> : null}
      <VidrioEspejo vapor={vapor} />
    </AbsoluteFill>
  );
};
