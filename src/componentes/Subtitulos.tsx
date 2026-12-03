import React, { useMemo } from "react";
import type { Caption } from "@remotion/captions";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR } from "../marca/tema";
import { FUENTE_TEXTO } from "../marca/fuentes";

// Colores de los subtítulos (por marca). Sin paleta: los de Plato Lógico.
export type PaletaSubtitulos = { activa: string; tinta: string; borde: string; banda: string };
const PALETA_BASE: PaletaSubtitulos = { activa: COLOR.lima, tinta: COLOR.tinta, borde: "rgba(6,10,20,0.92)", banda: "rgba(6,10,20,0.62)" };

export type PaginaSubtitulo = {
  desdeMs: number;
  hastaMs: number;
  palabras: { texto: string; desdeMs: number; hastaMs: number }[];
};

const MAX_CARACTERES = 24;
const MAX_PALABRAS = 5;
const PAUSA_CORTE_MS = 550;
const RETENCION_MS = 350;

// Agrupa palabras en páginas cortas (1–2 líneas) y corta en puntuación o pausas.
export const paginarSubtitulos = (subs: Caption[], maxCaracteres = MAX_CARACTERES, maxPalabras = MAX_PALABRAS): PaginaSubtitulo[] => {
  const paginas: PaginaSubtitulo[] = [];
  let actual: PaginaSubtitulo | null = null;
  let largo = 0;
  subs.forEach((c, i) => {
    const texto = c.text.trim();
    if (!texto) return;
    const previo = subs[i - 1];
    const pausa = previo ? c.startMs - previo.endMs : 0;
    const lleno = actual && (largo + texto.length + 1 > maxCaracteres || actual.palabras.length >= maxPalabras);
    if (!actual || lleno || pausa > PAUSA_CORTE_MS) {
      if (actual) paginas.push(actual);
      actual = { desdeMs: c.startMs, hastaMs: c.endMs, palabras: [] };
      largo = 0;
    }
    actual.palabras.push({ texto, desdeMs: c.startMs, hastaMs: c.endMs });
    actual.hastaMs = c.endMs;
    largo += texto.length + 1;
    if (/[.!?…;:]$/.test(texto) || (/,$/.test(texto) && largo > maxCaracteres * 0.5)) {
      paginas.push(actual);
      actual = null;
    }
  });
  if (actual) paginas.push(actual);
  return paginas.map((p, i) => {
    const siguiente = paginas[i + 1];
    const fin = siguiente ? Math.min(siguiente.desdeMs, p.hastaMs + RETENCION_MS) : p.hastaMs + RETENCION_MS;
    return { ...p, hastaMs: fin };
  });
};

const Pagina: React.FC<{ pagina: PaginaSubtitulo; tamano: number; anchoMax: number; banda?: boolean; paleta: PaletaSubtitulos }> = ({ pagina, tamano, anchoMax, banda, paleta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = pagina.desdeMs + (frame / fps) * 1000;
  const entrada = interpolate(frame, [0, 4], [0.86, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        maxWidth: anchoMax,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: `0 ${tamano * 0.28}px`,
        scale: String(entrada),
        fontFamily: FUENTE_TEXTO,
        fontWeight: 700,
        fontSize: tamano,
        lineHeight: 1.18,
        textAlign: "center",
        ...(banda ? { padding: `${tamano * 0.14}px ${tamano * 0.42}px`, borderRadius: tamano * 0.3, background: paleta.banda } : null),
      }}
    >
      {pagina.palabras.map((p, i) => {
        // Una sola palabra activa por vez: si dos se solapaban, las dos se agrandaban y se comían el espacio.
        const siguiente = pagina.palabras[i + 1];
        const activa = ms >= p.desdeMs && ms < Math.min(p.hastaMs + 60, siguiente ? siguiente.desdeMs : Infinity);
        const dicha = ms >= p.desdeMs;
        return (
          <span
            key={i}
            style={{
              color: activa ? paleta.activa : paleta.tinta,
              opacity: dicha ? 1 : 0.92,
              WebkitTextStroke: `${tamano * 0.16}px ${paleta.borde}`,
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,0.6)",
              scale: activa ? "1.06" : "1",
              display: "inline-block",
            }}
          >
            {p.texto}
          </span>
        );
      })}
    </div>
  );
};

export const Subtitulos: React.FC<{
  subtitulos: Caption[];
  centroY: number | ((ms: number) => number); // fijo o según la escena
  tamano?: number;
  anchoMax?: number;
  banda?: boolean; // banda oscura semitransparente detrás del texto (máx. 4 palabras por línea)
  paleta?: PaletaSubtitulos;
}> = ({
  subtitulos,
  centroY,
  tamano = 66,
  anchoMax = 880,
  banda = false,
  paleta = PALETA_BASE,
}) => {
  const { fps } = useVideoConfig();
  const paginas = useMemo(() => paginarSubtitulos(subtitulos, MAX_CARACTERES, banda ? 4 : MAX_PALABRAS), [subtitulos, banda]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {paginas.map((p, i) => {
        const desde = Math.round((p.desdeMs / 1000) * fps);
        const dur = Math.max(1, Math.round((p.hastaMs / 1000) * fps) - desde);
        return (
          <Sequence key={i} from={desde} durationInFrames={dur} name={`Subtítulo ${i + 1}`} layout="none">
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: typeof centroY === "number" ? centroY : centroY(p.desdeMs),
                translate: "0px -50%",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Pagina pagina={p} tamano={tamano} anchoMax={anchoMax} banda={banda} paleta={paleta} />
            </div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
