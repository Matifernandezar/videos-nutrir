// Muestra del kit (Referencias → Kit-Demo): una escena con personaje, luz y cámara viva, y un panel de gráficos.
// Sirve de ejemplo de uso y de prueba visual cuando se toca el kit.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { COLOR } from "../../marca/tema";
import { FUENTE_TEXTO } from "../../marca/fuentes";
import { Persona, brazoNatural, mezclarBrazo } from "../ojos-rojos/personajes";
import { LivingFondo, LivingFrente, SillonAtras, SillonFrente } from "../matute/arte2";
import { Acabado, Anillo, Aparecer, BarraDato, CURVA, CamaraViva, Capa, ColumnaDato, Contador, CorazonLatido, Corredor, Dato, Destello, Ejes, Electro, Estallido, Estela, FondoPanel, Llamada, Ondas, Sacudida, Tachado, Tanque, TextoPorPalabras, Trazo, claves, gesto, pulso, tramoK } from "./index";

const Escena: React.FC = () => {
  const f = useCurrentFrame();
  // Saludo con anticipación: baja un poco el brazo, sube pasándose y se acomoda; después agita la mano.
  const sube = gesto(f, 24, 16, 0.14) * (1 - tramoK(f, 96, 110));
  const agita = pulso(f, 40, 46, 90, 96) * Math.sin((f - 40) / 2.6) * 26;
  const reposo = brazoNatural(1, [190, 688]);
  const arriba = brazoNatural(1, [300 + agita, 150]);
  const brazoD = mezclarBrazo(reposo, arriba, sube);
  // Paso al costado con peso (el cuerpo baja antes de moverse y rebota al llegar).
  const x = claves(f, [
    [0, 620],
    [110, 620],
    [150, 470, CURVA.pesada],
  ]);
  const caminando = pulso(f, 110, 114, 146, 150);
  const sonrisa = tramoK(f, 20, 34);
  return (
    <CamaraViva duracion={170} empuje={0.05} deriva={6} origen={[560, 900]}>
      <Capa profundidad={0.85}>
        <LivingFondo />
      </Capa>
      <Capa profundidad={1}>
        <SillonAtras />
        <SillonFrente />
        <div style={{ position: "absolute", left: x, top: 470 }}>
          <Persona
            quien="hijo"
            ancho={540}
            caminando={caminando}
            paso={f / 19}
            giro={caminando * -0.4}
            mirada={[caminando * -8, 0]}
            cejaIzq={{ y: -8 * sonrisa, rot: 0 }}
            cejaDer={{ y: -8 * sonrisa, rot: 0 }}
            boca={{ apertura: 0.25 * sonrisa * (1 - caminando), curva: 6 + 14 * sonrisa, ancho: 40 + 8 * sonrisa }}
            brazoDer={brazoD}
            brazoIzq={brazoNatural(-1, [-190, 688])}
            brazoDerAdelante
            brazoIzqAdelante
          />
        </div>
      </Capa>
      <LivingFrente />
    </CamaraViva>
  );
};

const Graficos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <FondoPanel acento="182,242,62">
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 60, color: COLOR.tinta, opacity: tramoK(f, 0, 10) }}>
        Horas de sueño: <Contador valor={7.5} desde={6} decimales={1} sufijo=" h" estilo={{ color: COLOR.lima }} />
      </div>
      <BarraDato etiqueta="Atención" valor={0.82} texto="82 %" desde={14} color={COLOR.celeste} x={110} y={340} ancho={860} />
      <BarraDato etiqueta="Memoria de trabajo" valor={0.56} texto="56 %" desde={22} color={COLOR.violeta} x={110} y={470} ancho={860} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Ejes x0={130} y0={1040} x1={950} y1={690} desde={34} etiquetaX="horas despierto →" etiquetaY="Presión de sueño" />
        <Trazo d="M 130 1030 C 400 1010 620 900 950 720" desde={48} duracion={30} color={COLOR.lima} />
      </svg>
      <Llamada punto={[760, 836]} etiqueta={[420, 760]} texto="acá cuesta más" desde={80} color={COLOR.ambar} />
      <ColumnaDato etiqueta="Descansado" valor={1} texto="100" desde={96} color={COLOR.turquesa} x={220} y={1500} altoMax={300} />
      <ColumnaDato etiqueta="24 h despierto" valor={0.72} texto="72" desde={104} color={COLOR.violeta} x={540} y={1500} altoMax={300} />
      <Anillo x={880} y={1350} radio={110} valor={0.72} desde={112} color={COLOR.ambar} />
      <Dato texto="Todo entra animado" x={540} y={1660} desde={126} color={COLOR.lima} tamano={38} />
    </FondoPanel>
  );
};

// Efectos y gráficos del cuerpo (kit/efectos.tsx y kit/cuerpo.tsx).
const Pildora: React.FC<{ texto: string; color: string }> = ({ texto, color }) => (
  <div style={{ padding: "12px 26px", borderRadius: 999, background: "rgba(10,18,32,0.92)", border: `5px solid ${color}`, fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 36, color: COLOR.tinta, whiteSpace: "nowrap" }}>{texto}</div>
);
const Efectos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <FondoPanel acento="255,94,91">
      <Sacudida golpes={[64]} fuerza={18}>
        <div style={{ position: "absolute", left: 90, top: 180 }}>
          <TextoPorPalabras texto="Efectos *nuevos* del kit" desde={4} tamano={66} fuente={FUENTE_TEXTO} />
        </div>
        <Aparecer desde={24} x={270} y={380} tipo="pop" estallido={COLOR.lima}><Pildora texto="pop + estallido" color={COLOR.lima} /></Aparecer>
        <Aparecer desde={32} x={790} y={380} tipo="sube"><Pildora texto="sube" color={COLOR.celeste} /></Aparecer>
        <Aparecer desde={40} x={270} y={500} tipo="desliza"><Pildora texto="desliza" color={COLOR.violeta} /></Aparecer>
        <Aparecer desde={48} x={790} y={500} tipo="gira"><Pildora texto="gira" color={COLOR.ambar} /></Aparecer>
        <div style={{ position: "absolute", left: 540, top: 650, translate: "-50% -50%" }}>
          <div style={{ position: "relative", padding: "14px 34px", borderRadius: 24, background: "rgba(10,18,32,0.92)", fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 52, color: COLOR.tinta, whiteSpace: "nowrap" }}>
            “Un mito cualquiera”
            <div style={{ position: "absolute", left: 10, top: 4 }}>
              <Tachado desde={56} ancho={520} alto={76} />
            </div>
          </div>
        </div>
        <Ondas x={230} y={930} desde={70} color="255,94,91" radio={150} periodo={18} />
        <CorazonLatido x={230} y={930} periodo={10} />
        <Electro x={380} y={880} ancho={360} />
        <Corredor x={880} y={940} />
        <Tanque x={290} y={1130} alto={300} nivel={Math.max(0, 0.9 - tramoK(f, 80, 150) * 0.9)} color="#FFC53D" titulo="Reserva" estado="Tanque" colorEstado={COLOR.ambar} />
        <Tanque x={790} y={1130} alto={300} nivel={0.7} color="#E8707E" titulo="Músculo" fibras />
        <Estela desde={[300, 1600]} hasta={[800, 1600]} inicio={100} duracion={24} color={COLOR.celeste} />
        <Estallido x={800} y={1600} desde={124} color={COLOR.celeste} />
      </Sacudida>
      <Destello en={150} fuerza={0.4} />
    </FondoPanel>
  );
};

export const DemoKit: React.FC = () => (
  <AbsoluteFill style={{ background: COLOR.fondo }}>
    <Sequence durationInFrames={170}>
      <Escena />
    </Sequence>
    <Sequence from={170} durationInFrames={170}>
      <Graficos />
    </Sequence>
    <Sequence from={340}>
      <Efectos />
    </Sequence>
    <Acabado />
  </AbsoluteFill>
);
