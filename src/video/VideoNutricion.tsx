// Composición principal: arma el video completo a partir de video.json (+ sincronía con la voz real).
import React, { useMemo } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction } from "remotion";
import canal from "../../config/canal.json";
import "../marca/fuentes";
import { COLOR } from "../marca/tema";
import { Subtitulos } from "../componentes/Subtitulos";
import { ModoUnificado } from "../especiales/comun";
import { Guias } from "../componentes/Guias";
import { EscenaPorTipo, personajeVisible } from "../escenas";
import { useDisposicion } from "../escenas/disposicion";
import { ProveedorEscena, ProveedorNarracion } from "./contexto";
import { calcularLineaDeTiempo } from "./linea-de-tiempo";
import type { Escena, Transicion, VideoProps } from "./tipos";
import { CURVA, tramoK } from "../especiales/kit/animacion";
import type { Caption } from "@remotion/captions";
import { normalizar } from "./texto";
import { MarcaDeAgua } from "../componentes/MarcaDeAgua";
import { MarcaDeAguaNutrir, NUTRIR } from "../marca/nutrir";
import type { PaletaSubtitulos } from "../componentes/Subtitulos";

const SUBTITULOS_NUTRIR: PaletaSubtitulos = { activa: NUTRIR.ocre, tinta: NUTRIR.marfil, borde: "rgba(20,31,14,0.94)", banda: "rgba(24,38,18,0.7)" };
import { Acabado } from "../especiales/kit/ambiente";

// Transiciones entre escenas: la escena que sale y la que entra hacen el mismo movimiento (salida rápida + entrada que frena),
// así un corte se lee como un solo gesto de cámara. Todo por frame, sin animaciones CSS.
const SALE = 7; // cuadros de salida al final de una escena
const ENTRA = 10; // cuadros de entrada al principio
const estiloTransicion = (frame: number, duracion: number, entra: Transicion, sale: Transicion, id: string): { estilo: React.CSSProperties; filtro: number; destello: number } => {
  const uE = 1 - tramoK(frame, 0, ENTRA, CURVA.entra); // 1 → 0 al entrar
  const uS = tramoK(frame, duracion - SALE, duracion, CURVA.sale); // 0 → 1 al salir
  let x = 0;
  let escala = 1;
  let desenfoque = 0;
  let destello = 0;
  if (entra === "barrido") {
    x += 220 * uE;
    desenfoque += 16 * uE;
  } else if (entra === "zoom") {
    escala *= 1 + 0.25 * uE;
    desenfoque += 10 * uE;
  } else if (entra === "destello") {
    escala *= 1 + 0.06 * uE;
    destello = Math.max(destello, uE * 0.45);
  }
  if (sale === "barrido") {
    x -= 220 * uS;
    desenfoque += 16 * uS;
  } else if (sale === "zoom") {
    escala *= 1 + 0.18 * uS;
    desenfoque += 8 * uS;
  } else if (sale === "destello") {
    destello = Math.max(destello, uS * 0.45);
  }
  return {
    estilo: { translate: `${x}px 0px`, scale: String(escala), filter: desenfoque > 0.3 ? (entra === "barrido" || sale === "barrido" ? `url(#barrido-${id})` : `blur(${desenfoque.toFixed(1)}px)`) : undefined },
    filtro: desenfoque,
    destello,
  };
};

const EscenaConTransicion: React.FC<{ id: string; duracion: number; entra: Transicion; sale: Transicion; children: React.ReactNode }> = ({ id, duracion, entra, sale, children }) => {
  const frame = useCurrentFrame();
  const { estilo, filtro, destello } = estiloTransicion(frame, duracion, entra, sale, id);
  return (
    <AbsoluteFill>
      {/* desenfoque de movimiento horizontal (solo en el barrido) */}
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={`barrido-${id}`} x="-20%" y="0%" width="140%" height="100%">
          <feGaussianBlur stdDeviation={`${filtro.toFixed(1)} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={estilo}>{children}</AbsoluteFill>
      {destello > 0.01 ? <AbsoluteFill style={{ background: "#FFFFFF", opacity: destello, mixBlendMode: "screen", pointerEvents: "none" }} /> : null}
    </AbsoluteFill>
  );
};

// Pequeño "golpe" de cámara al empezar cada escena (marca el corte sin distraer).
const EntradaEscena: React.FC<{ primera: boolean; children: React.ReactNode }> = ({ primera, children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        scale: primera ? "1" : String(interpolate(frame, [0, 8], [1.045, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),
        opacity: primera ? 1 : interpolate(frame, [0, 3], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// "te hache ce" → "THC": une las palabras del subtítulo que forman la frase y muestra el reemplazo.
const aplicarReemplazos = (subs: Caption[], reemplazos: { de: string; a: string }[] | undefined): Caption[] => {
  if (!reemplazos?.length) return subs;
  const limpiar = (s: string) => normalizar(s).replace(/[^\p{L}\p{N} ]/gu, "");
  const salida: Caption[] = [];
  for (let i = 0; i < subs.length; i++) {
    let hecho = false;
    for (const r of reemplazos) {
      const partes = limpiar(r.de).split(" ").filter(Boolean);
      const tramo = subs.slice(i, i + partes.length);
      if (tramo.length === partes.length && tramo.every((c, j) => limpiar(c.text) === partes[j])) {
        const ultimo = tramo[tramo.length - 1].text.trim();
        const signo = ultimo.match(/[^\p{L}\p{N}]+$/u)?.[0] ?? "";
        salida.push({ ...tramo[0], text: (subs[i].text.startsWith(" ") ? " " : "") + r.a + signo, endMs: tramo[tramo.length - 1].endMs });
        i += partes.length - 1;
        hecho = true;
        break;
      }
    }
    if (!hecho) salida.push(subs[i]);
  }
  return salida;
};

export const VideoNutricion: React.FC<VideoProps> = ({ escenas, sincronia, audio, mostrarSubtitulos = true, mostrarGuias = false, reemplazosSubtitulos, segmentosAudio, marcaDeAgua, marca, acabado, subtitulosBanda, modoUnificado, transiciones }) => {
  const general: Transicion | null = transiciones === true ? "barrido" : transiciones ? transiciones : null;
  const entradaDe = (i: number): Transicion => (i <= 0 || i >= escenas.length ? "corte" : (escenas[i].transicion ?? general ?? "corte"));
  const { fps } = useVideoConfig();
  const d = useDisposicion();
  const linea = useMemo(() => calcularLineaDeTiempo(escenas, sincronia, fps), [escenas, sincronia, fps]);
  const subtitulosPantalla = useMemo(() => aplicarReemplazos(linea.subtitulos, reemplazosSubtitulos), [linea.subtitulos, reemplazosSubtitulos]);
  // Subtítulos: entre escenario y cabeza si Lupe está en cuadro; más abajo si no.
  const ySubtitulo = (ms: number) => {
    const f = (ms / 1000) * fps;
    const i = linea.escenas.findIndex((t) => f >= t.desde && f < t.desde + t.duracion);
    const e = escenas[i < 0 ? escenas.length - 1 : i];
    if (e?.tipo === "animada" && e.subtitulos === "ocultos") return -9999;
    return e && personajeVisible(e) ? d.subtitulosYConPersonaje : d.subtitulosY;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: marca === "nutrir" ? NUTRIR.noche : COLOR.fondo }}>
      <ModoUnificado.Provider value={Boolean(modoUnificado)}>
      <ProveedorNarracion subtitulos={linea.subtitulos}>
        {escenas.map((e: Escena, i: number) => {
          const t = linea.escenas[i];
          return (
            <Sequence key={e.id} from={t.desde} durationInFrames={t.duracion} name={`${i + 1}. ${e.tipo} · ${e.id}`} premountFor={fps}>
              <ProveedorEscena inicio={t.desde} duracion={t.duracion} subtitulos={linea.subtitulos}>
                {general || e.transicion ? (
                  <EscenaConTransicion id={e.id} duracion={t.duracion} entra={entradaDe(i)} sale={entradaDe(i + 1)}>
                    <EscenaPorTipo escena={e} />
                  </EscenaConTransicion>
                ) : (
                  <EntradaEscena primera={i === 0 || e.tipo === "animada"}>
                    <EscenaPorTipo escena={e} />
                  </EntradaEscena>
                )}
              </ProveedorEscena>
            </Sequence>
          );
        })}
      </ProveedorNarracion>
      </ModoUnificado.Provider>
      {audio && segmentosAudio?.length
        ? segmentosAudio.map((s, i) => (
            <Sequence key={`voz-${i}`} from={Math.round(s.enSeg * fps)} name={`Voz ${i + 1}`} layout="none">
              <Audio
                src={staticFile(audio)}
                trimBefore={Math.round(s.desdeSeg * fps)}
                trimAfter={Math.round(s.hastaSeg * fps)}
              />
            </Sequence>
          ))
        : audio
          ? <Audio src={staticFile(audio)} />
          : null}
      {acabado ? <Acabado vineta={typeof acabado === "object" ? acabado.vineta : 0.42} grano={typeof acabado === "object" ? acabado.grano : 0.09} /> : null}
      {mostrarSubtitulos ? (
        <Subtitulos subtitulos={subtitulosPantalla} centroY={ySubtitulo} tamano={d.tamSubtitulo} anchoMax={d.anchoSubtitulo} banda={subtitulosBanda} paleta={marca === "nutrir" ? SUBTITULOS_NUTRIR : undefined} />
      ) : null}
      {marcaDeAgua ? marca === "nutrir" ? <MarcaDeAguaNutrir /> : <MarcaDeAgua /> : null}
      {mostrarGuias ? <Guias /> : null}
    </AbsoluteFill>
  );
};

// Duración y tamaño según formato y voz real (si ya hay sincronía).
export const calcularMetadatos: CalculateMetadataFunction<VideoProps> = ({ props }) => {
  const f = canal.formatos[props.formato === "largo" ? "largo" : "short"];
  const linea = calcularLineaDeTiempo(props.escenas, props.sincronia, f.fps);
  return {
    durationInFrames: linea.total,
    width: f.ancho,
    height: f.alto,
    fps: f.fps,
    defaultOutName: props.id,
  };
};
