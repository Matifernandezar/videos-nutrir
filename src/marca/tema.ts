// Design system de «Nutrir · Productos Naturales • Salta» (@nutrir.salta).
// Única fuente de colores, tipografía y zonas seguras: el motor, el kit y las escenas toman todo de acá.
//
// Regla de uso:
// - ESCENAS: claras (fondo marfil, texto verde bosque).
// - PAUSAS científicas: oscuras (verde bosque nocturno + partículas doradas, texto marfil) → `FondoPausa` del kit.
// - TARJETAS, chips y placas: siempre marfil con texto bosque y borde de color (se leen en los dos contextos).
// - Subtítulos: texto marfil con contorno y banda verde noche; la palabra activa en ocre.
import canal from "../../config/canal.json";

export const MARCA = {
  nombre: canal.nombre,
  nombreCorto: canal.nombreCorto,
  usuario: canal.usuario,
  ciudad: canal.ciudad,
  personaje: canal.personaje.nombre,
};

// Colores exactos del logo.
export const NUTRIR = {
  marfil: "#FAF5E8", // fondo claro / tarjetas
  bosque: "#2F4722", // primario / textos oscuros
  oliva: "#5E7A38", // secundario botánico
  ocre: "#C7944A", // acento cálido / palabra activa
  bosqueNoche: "#182612", // fondo de las pausas científicas
} as const;

// Tonos derivados del logo (para roles que el logo no cubre). Los acentos son tonos intermedios:
// se leen con contraste ≥ 3:1 tanto sobre marfil como sobre el verde noche.
export const DERIVADO = {
  marfilAlto: "#FFFCF3", // brillo del fondo
  marfilHondo: "#EFE5CC", // sombra del fondo / tarjeta secundaria
  bosqueHondo: "#0F190B", // borde de la viñeta en pausas
  brote: "#7A9A45", // verde brote (marca sobre oscuro)
  terracota: "#C2603F", // mito / alerta
  agua: "#4F8078", // diagramas neutros
  ciruela: "#8A6A90", // tercera serie de datos
  miel: "#E2BC7E", // ocre claro: brillos y partículas sobre oscuro
  salvia: "#C5CFAE", // texto secundario sobre oscuro
} as const;

export const COLOR = {
  // Fondos de escena (claros)
  fondo: NUTRIR.marfil,
  fondoAlto: DERIVADO.marfilAlto,
  fondoMatiz: DERIVADO.marfilHondo,
  panel: "rgba(47,71,34,0.06)",
  panelFuerte: "rgba(250,245,232,0.97)", // tarjetas y chips
  borde: "rgba(47,71,34,0.22)",
  // Pausas (oscuro)
  pausa: NUTRIR.bosqueNoche,
  // Texto
  tinta: NUTRIR.bosque, // sobre claro y dentro de tarjetas
  tintaSuave: NUTRIR.oliva,
  tintaOscura: NUTRIR.bosqueNoche,
  tintaClara: NUTRIR.marfil, // sobre oscuro (pausas, subtítulos)
  tintaClaraSuave: DERIVADO.salvia,
  // Marca
  primario: NUTRIR.bosque,
  secundario: NUTRIR.oliva,
  acento: NUTRIR.ocre,
  // Acentos semánticos (los nombres se mantienen para que el kit y los video.json sigan funcionando)
  lima: NUTRIR.oliva, // dato clave / positivo
  ambar: NUTRIR.ocre, // matiz / precaución / destacado
  coral: DERIVADO.terracota, // mito / alerta
  turquesa: DERIVADO.brote, // marca
  celeste: DERIVADO.agua, // diagrama / neutro
  violeta: DERIVADO.ciruela,
} as const;

export type Acento = "lima" | "coral" | "ambar" | "celeste" | "turquesa" | "violeta";

export const colorAcento = (a: Acento | undefined, porDefecto: Acento = "lima"): string =>
  COLOR[a ?? porDefecto];

// "#RRGGBB" → "r,g,b" (para rgba(...) con opacidad variable).
export const rgb = (hex: string) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(",");
};

const luminancia = (hex: string) => {
  const h = hex.replace("#", "");
  if (h.length !== 6) return 0.5;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const esClaro = (hex: string) => luminancia(hex) > 0.4;
// Texto que mejor se lee sobre un relleno de color (marfil o verde noche).
export const tintaSobre = (fondo: string) => {
  const l = luminancia(fondo);
  const conMarfil = (luminancia(NUTRIR.marfil) + 0.05) / (l + 0.05);
  const conNoche = (l + 0.05) / (luminancia(NUTRIR.bosqueNoche) + 0.05);
  return conMarfil >= conNoche ? COLOR.tintaClara : COLOR.tintaOscura;
};

// Sombra de texto para texto claro sobre imagen u oscuro, y halo suave para texto oscuro sobre claro.
export const SOMBRA_TEXTO = "0 5px 0 rgba(15,25,11,0.4), 0 0 26px rgba(15,25,11,0.55)";
export const SOMBRA_TEXTO_SOBRE_CLARO = "0 3px 0 rgba(255,252,243,0.9), 0 0 22px rgba(255,252,243,0.75)";
export const sombraPara = (color: string) => (esClaro(color) ? SOMBRA_TEXTO : SOMBRA_TEXTO_SOBRE_CLARO);

// Zonas seguras. En Shorts/Reels la interfaz tapa la franja inferior y el lateral derecho.
export const zonas = (ancho: number, alto: number) => {
  const vertical = alto > ancho;
  if (vertical) {
    const k = ancho / 1080;
    return {
      vertical,
      k,
      lateral: Math.round(80 * k),
      lateralDerechoUI: Math.round(150 * k), // botones de me gusta / comentar
      superior: Math.round(170 * k),
      tituloAlto: Math.round(470 * k),
      escenarioArriba: Math.round(640 * k),
      escenarioAbajo: Math.round(1500 * k),
      subtitulosCentroY: Math.round(1330 * k),
      inferiorUI: Math.round(400 * k), // franja con título/canal de la plataforma
    };
  }
  const k = alto / 1080;
  return {
    vertical,
    k,
    lateral: Math.round(110 * k),
    lateralDerechoUI: Math.round(110 * k),
    superior: Math.round(80 * k),
    tituloAlto: Math.round(200 * k),
    escenarioArriba: Math.round(260 * k),
    escenarioAbajo: Math.round(860 * k),
    subtitulosCentroY: Math.round(930 * k),
    inferiorUI: Math.round(60 * k),
  };
};

// Tamaños mínimos de texto (escala con el ancho/alto de la composición).
export const TIPO = {
  titulo: 104,
  tituloMin: 84,
  subtitulo: 64,
  etiqueta: 46,
  apoyo: 44,
  nota: 34,
};
