// Hoja de referencia del design system de Nutrir (composición «Nutrir-Marca»):
// paleta → alacena → personaje detrás de la mesada → pausa científica → placa final con redes.
// Sirve para revisar la marca de agua, los subtítulos (palabra activa en ocre), las tarjetas y los fondos.
import React from "react";
import type { Caption } from "@remotion/captions";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { COLOR, DERIVADO, NUTRIR, tintaSobre } from "../../marca/tema";
import { FUENTE_TEXTO, FUENTE_TITULO } from "../../marca/fuentes";
import { MarcaDeAgua } from "../../componentes/MarcaDeAgua";
import { Subtitulos } from "../../componentes/Subtitulos";
import { TextoDestacado } from "../../componentes/TextoDestacado";
import { Chip, MatuteDePie } from "../base/matute";
import { CierreRedes } from "../base/cierre";
import { BarraDato, FondoPausa, Pildora, Placa, Tachado } from "../kit";
import { AlacenaNutrir, MESADA_ALACENA_Y, MesadaAlacena } from "./arte";

export const HOJA_MARCA = { paleta: 60, alacena: 75, personaje: 90, pausa: 105, cierre: 150 };
export const DURACION_HOJA_MARCA = Object.values(HOJA_MARCA).reduce((a, b) => a + b, 0);

// Subtítulos de prueba: palabras de 220 ms (el motor arma páginas de hasta 4 con banda).
const subs = (texto: string, desdeMs = 300): Caption[] =>
  texto.split(" ").map((t, i) => ({ text: t, startMs: desdeMs + i * 240, endMs: desdeMs + i * 240 + 220, timestampMs: null, confidence: 1 }));

const Muestra: React.FC<{ nombre: string; hex: string; rol: string }> = ({ nombre, hex, rol }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
    <div style={{ width: 150, height: 110, borderRadius: 22, background: hex, border: `3px solid ${COLOR.borde}`, display: "flex", alignItems: "flex-end", padding: 12, fontFamily: FUENTE_TEXTO, fontWeight: 800, fontSize: 22, color: tintaSobre(hex) }}>{hex}</div>
    <div>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 900, fontSize: 40, color: COLOR.tinta }}>{nombre}</div>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 28, color: COLOR.tintaSuave }}>{rol}</div>
    </div>
  </div>
);

const Paleta: React.FC = () => (
  <AbsoluteFill style={{ background: COLOR.fondo }}>
    <div style={{ position: "absolute", left: 90, right: 90, top: 210, display: "flex", flexDirection: "column", gap: 30 }}>
      <div style={{ fontFamily: FUENTE_TITULO, fontWeight: 900, fontSize: 64, color: COLOR.primario }}>Paleta Nutrir</div>
      <Muestra nombre="Marfil" hex={NUTRIR.marfil} rol="fondo claro / tarjetas" />
      <Muestra nombre="Verde bosque" hex={NUTRIR.bosque} rol="primario / textos oscuros" />
      <Muestra nombre="Verde oliva" hex={NUTRIR.oliva} rol="secundario botánico · dato clave" />
      <Muestra nombre="Ocre dorado" hex={NUTRIR.ocre} rol="acento cálido / palabra activa" />
      <Muestra nombre="Bosque nocturno" hex={NUTRIR.bosqueNoche} rol="fondo de las pausas" />
      <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
        {[DERIVADO.brote, DERIVADO.terracota, DERIVADO.agua, DERIVADO.ciruela, DERIVADO.miel, DERIVADO.salvia].map((c) => (
          <div key={c} style={{ flex: 1, height: 70, borderRadius: 16, background: c, fontFamily: FUENTE_TEXTO, fontWeight: 700, fontSize: 18, color: tintaSobre(c), display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 6 }}>{c}</div>
        ))}
      </div>
      <div style={{ fontFamily: FUENTE_TEXTO, fontWeight: 600, fontSize: 26, color: COLOR.tintaSuave }}>Derivados: brote · terracota (alerta) · agua · ciruela · miel · salvia</div>
    </div>
  </AbsoluteFill>
);

const Alacena: React.FC = () => (
  <AbsoluteFill>
    <AlacenaNutrir />
    <Subtitulos subtitulos={subs("La alacena de Nutrir: semillas, legumbres y granos reales.")} centroY={1330} banda />
  </AbsoluteFill>
);

const Personaje: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AlacenaNutrir mesada={false} />
      <MatuteDePie x={540} top={560} t={f} g={{ mira: [0, 14] }} extra={{ ropa: { base: COLOR.secundario, sombra: COLOR.primario, luz: DERIVADO.brote }, delantal: NUTRIR.marfil, ojosRojos: 0 }} />
      <MesadaAlacena semillas={Math.min(1, f / 40)} />
      <Chip texto="Chip de ejemplo" x={215} y={MESADA_ALACENA_Y - 105} o={Math.min(1, Math.max(0, (f - 15) / 10))} borde={COLOR.secundario} />
      <Placa titulo="DATO CLAVE" sub="tarjeta marfil" x={860} y={MESADA_ALACENA_Y - 115} desde={25} tam={38} />
      <Subtitulos subtitulos={subs("Cada frasco, un alimento real y sin vueltas.")} centroY={1330} banda />
    </AbsoluteFill>
  );
};

const Pausa: React.FC = () => (
  <FondoPausa>
    <div style={{ position: "absolute", left: 80, right: 80, top: 230, display: "flex", justifyContent: "center" }}>
      <TextoDestacado texto="LA PAUSA *CIENTÍFICA*" tamano={78} acento="ambar" color={COLOR.tintaClara} />
    </div>
    <BarraDato etiqueta="Barra de dato A (ejemplo)" valor={0.34} texto="34" desde={10} x={140} y={560} ancho={800} color={COLOR.acento} />
    <BarraDato etiqueta="Barra de dato B (ejemplo)" valor={0.1} texto="10" desde={20} x={140} y={760} ancho={800} color={COLOR.secundario} />
    <Pildora texto="«Mito de ejemplo»" x={540} y={1050} desde={34} color={COLOR.coral}>
      <Tachado desde={50} ancho={400} alto={70} color={COLOR.coral} />
    </Pildora>
    <Subtitulos subtitulos={subs("Acá se explica el mecanismo con el tiempo congelado.")} centroY={1330} banda />
  </FondoPausa>
);

export const HojaMarca: React.FC = () => {
  let desde = 0;
  const tramo = (n: number) => {
    const d = desde;
    desde += n;
    return d;
  };
  return (
    <AbsoluteFill style={{ background: COLOR.fondo }}>
      <Sequence from={tramo(HOJA_MARCA.paleta)} durationInFrames={HOJA_MARCA.paleta} name="Paleta"><Paleta /></Sequence>
      <Sequence from={tramo(HOJA_MARCA.alacena)} durationInFrames={HOJA_MARCA.alacena} name="Alacena"><Alacena /></Sequence>
      <Sequence from={tramo(HOJA_MARCA.personaje)} durationInFrames={HOJA_MARCA.personaje} name="Personaje"><Personaje /></Sequence>
      <Sequence from={tramo(HOJA_MARCA.pausa)} durationInFrames={HOJA_MARCA.pausa} name="Pausa"><Pausa /></Sequence>
      <Sequence from={tramo(HOJA_MARCA.cierre)} durationInFrames={HOJA_MARCA.cierre} name="Cierre"><CierreRedes /></Sequence>
      <MarcaDeAgua />
    </AbsoluteFill>
  );
};
