import type { Caption } from "@remotion/captions";
import type { Acento } from "../marca/tema";
import type { Expresion, Pose } from "../personajes/Lupe";

export type Formato = "short" | "largo";

// `entraEn`: palabra (o frase corta) de la narración de ESA escena que dispara la aparición.
// Si no se encuentra, se usa `entraEnFraccion` (0 a 1 de la escena).
export type Disparador = {
  entraEn?: string;
  entraEnFraccion?: number;
};

export type PersonajeEnEscena = {
  pose?: Pose;
  expresion?: Expresion;
  mirar?: "frente" | "izquierda" | "derecha" | "arriba" | "abajo";
  lado?: "izquierda" | "centro" | "derecha";
  oculto?: boolean;
};

export type Elemento = Disparador & {
  ilustracion: string; // nombre del catálogo (src/ilustraciones/catalogo.json)
  etiqueta?: string;
  acento?: Acento;
};

// Transición con la que ENTRA una escena (la escena anterior sale con la misma, para que se lea como un solo movimiento).
export type Transicion = "corte" | "barrido" | "destello" | "zoom";

export type EscenaBase = {
  id: string;
  transicion?: Transicion; // pisa la transición general del video para la entrada de esta escena
  narracion: string; // texto exacto que se locuta en esta escena
  personaje?: PersonajeEnEscena;
};

export type EscenaGancho = EscenaBase & {
  tipo: "gancho";
  titulo: string; // admite *palabra* destacada
  acento?: Acento;
  ilustracion?: string;
  dato?: string; // cifra o frase corta grande opcional (ej: "8 vasos?")
};

export type EscenaExplicacion = EscenaBase & {
  tipo: "explicacion";
  titulo?: string;
  acento?: Acento;
  pasos: Elemento[]; // 1 a 4 elementos conectados con flechas
  conectar?: boolean; // dibujar flechas entre pasos (por defecto sí)
  acercarA?: Disparador & { paso: number }; // zoom sobre un paso
};

export type LadoComparacion = Disparador & {
  etiqueta: string;
  ilustracion: string;
  valor?: number; // 0 a 100 para la barra
  textoValor?: string; // lo que se muestra (ej: "≈ 95 mg")
  nota?: string;
  tono?: "positivo" | "alerta" | "neutro";
};

export type EscenaComparacion = EscenaBase & {
  tipo: "comparacion";
  titulo?: string;
  izquierda: LadoComparacion;
  derecha: LadoComparacion;
};

export type NivelEvidencia = "demostrado" | "moderado" | "limitado" | "insuficiente";

export type EscenaMatiz = EscenaBase & {
  tipo: "matiz";
  titulo?: string; // por defecto "OJO"
  texto: string; // admite *palabra*
  evidencia: NivelEvidencia;
  fuente?: string; // crédito breve en pantalla (ej: "OMS, 2023")
};

export type EscenaCierre = EscenaBase & {
  tipo: "cierre";
  texto: string; // conclusión, admite *palabra*
  cta?: string;
  mostrarAviso?: boolean;
};

// Escena con animación a medida (personajes actuando, esquemas). `componente` = clave en src/especiales.
export type EscenaAnimada = EscenaBase & {
  tipo: "animada";
  componente: string;
  subtitulos?: "abajo" | "medio" | "ocultos";
};

export type Escena =
  | EscenaAnimada
  | EscenaGancho
  | EscenaExplicacion
  | EscenaComparacion
  | EscenaMatiz
  | EscenaCierre;

export type TipoEscena = Escena["tipo"];

export type Sincronia = {
  hash: string;
  metodo: "transcripcion" | "alineacion-api" | "estimado";
  duracionSeg: number;
  escenas: { id: string; inicioSeg: number; finSeg: number }[];
  subtitulos: Caption[];
};

export type VideoProps = {
  id: string;
  formato: Formato;
  escenas: Escena[];
  sincronia?: Sincronia | null;
  audio?: string | null; // archivo dentro de recursos/ (ej: "narracion.mp3")
  mostrarSubtitulos?: boolean;
  mostrarGuias?: boolean;
  reemplazosSubtitulos?: { de: string; a: string }[]; // ej: "te hache ce" se lee "THC" en pantalla
  pausas?: { enSeg: number; duracionSeg: number }[];
  marcaDeAgua?: boolean; // logo del canal + usuario arriba a la izquierda durante todo el video
  marca?: "nutrir"; // identidad: sin esto, Plato Lógico; "nutrir" = Nutrir · @nutrir.salta (paleta, marca de agua y subtítulos)
  // Acabado de imagen sobre todo el video (viñeta + grano fino). true = valores por defecto.
  acabado?: boolean | { vineta?: number; grano?: number };
  modoUnificado?: boolean; // película continua: sin placas «PARTE X» ni avisos de cierre de cada episodio
  subtitulosBanda?: boolean; // subtítulos sobre banda oscura semitransparente (2–4 palabras por línea)
  // Transición general entre escenas (las escenas pueden pisarla con `transicion`). Sin esto: corte con un leve golpe de cámara.
  transiciones?: boolean | Transicion;
  segmentosAudio?: { desdeSeg: number; hastaSeg: number; enSeg: number }[]; // lo arma construirProps
};
