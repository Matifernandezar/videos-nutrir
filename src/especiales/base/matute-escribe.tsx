// Matute sentado escribiendo / usando el celular, con bostezo, mirada y manos configurables.
import React from "react";
import { Easing } from "remotion";
import { tramo } from "../comun";
import { Mano, Persona, brazoNatural, mezclarBrazo, type Brazo, type PropsPersona } from "../ojos-rojos/personajes";
import { Ubicar } from "./camara";
import { M } from "../matute/arte";

type P2 = [number, number];

const Matute: React.FC<Omit<PropsPersona, "quien">> = (p) => <Persona quien="hijo" {...p} />;

// ---------- departamento con escritorio (encuadre fijo de la serie) ----------
const D = { x: 380, top: 520, ancho: 640 };

const kD = D.ancho / 600;

const aU = (sx: number, sy: number): P2 => [(sx - D.x) / kD, (sy - D.top) / kD - 40];

const TECLA_D = aU(450, 1150);

const TECLA_I = aU(310, 1152);

// Matute sentado frente a la computadora (escribe; parámetros de gesto opcionales).
// Pose de escribir (manos detrás de la tapa de la notebook).
export const poseTecleo = (lado: 1 | -1, t: number, escribe = 1): Brazo => {
  const tecleo = escribe * Math.sin(t / 2.2 + (lado === 1 ? 0 : 1.7)) * 9;
  const base = lado === 1 ? TECLA_D : TECLA_I;
  return brazoNatural(lado, [base[0] + tecleo * lado, base[1] - Math.abs(tecleo) * 0.6]);
};

// Dedo índice levantado (se dibuja en la mano y queda derecho aunque el brazo gire).
const BRAZO_BOCA = brazoNatural(-1, [-34, 300]);

const Dedo: React.FC<{ o: number }> = ({ o }) => <rect x={-9} y={-78} width={18} height={56} rx={9} fill={M.piel} opacity={o} />;

export const MatuteEscribe: React.FC<{ t: number; bostezo?: number; mira?: P2; ojosRojos?: number; parpado?: number; manoD?: P2; manoI?: P2; brazoD?: Brazo; brazoI?: Brazo; dedo?: number; manoBoca?: number; sonrisa?: number; cejas?: number; escribe?: number; desp?: P2; ojeras?: number; giro?: number }> = ({
  t,
  bostezo = 0,
  mira = [9, 2],
  ojosRojos = 0,
  parpado = 1,
  manoD,
  manoI,
  brazoD,
  brazoI,
  dedo = 0,
  manoBoca = 0,
  sonrisa = 0,
  cejas = 0,
  escribe = 1,
  desp = [0, 0],
  ojeras = 0,
  giro = 0,
}) => {
  const bD = brazoD ?? (manoD ? brazoNatural(1, manoD) : poseTecleo(1, t, escribe));
  // mano a la boca al bostezar: el brazo va hacia el mentón y la mano se dibuja delante de la cara
  const bI0 = brazoI ?? (manoI ? brazoNatural(-1, manoI) : poseTecleo(-1, t, escribe));
  const bI = manoBoca > 0 ? mezclarBrazo(bI0, BRAZO_BOCA, Easing.inOut(Easing.cubic)(manoBoca)) : bI0;
  return (
    <Ubicar x={D.x + desp[0]} y={D.top + desp[1]}>
      <Matute
        ancho={D.ancho}
        sinPiernas
        ojosRojos={ojosRojos}
        ojeras={ojeras}
        giro={giro}
        parpado={Math.min(parpado, 1 - 0.65 * bostezo)}
        mirada={mira}
        cabeza={-6 * bostezo}
        cejaIzq={{ y: -10 * bostezo - 8 * cejas, rot: 4 * bostezo }}
        cejaDer={{ y: -10 * bostezo - 8 * cejas, rot: -4 * bostezo }}
        boca={{ apertura: 0.95 * bostezo, curva: 4 + 12 * sonrisa - 6 * bostezo, ancho: 34 + 6 * bostezo }}
        brazoDer={bD}
        brazoIzq={bI}
        objetoDer={dedo > 0 ? <Dedo o={dedo} /> : undefined}
        brazoDerAdelante
        brazoIzqAdelante
      />
      {manoBoca > 0.75 ? (
        <div style={{ position: "absolute", left: -28 * kD, top: (266 + 40) * kD, translate: "-50% -50%", opacity: tramo(manoBoca, 0.75, 0.9) }}>
          <Mano lado={-1} tam={70 * kD} rot={168} />
        </div>
      ) : null}
    </Ubicar>
  );
};
