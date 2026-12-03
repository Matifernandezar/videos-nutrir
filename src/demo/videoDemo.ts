// Video de demostración del sistema (sin afirmaciones de salud): sirve para ver
// todos los tipos de escena en Studio antes de producir un video real.
import type { VideoProps } from "../video/tipos";

export const VIDEO_DEMO: VideoProps = {
  id: "demo-sistema",
  formato: "short",
  mostrarSubtitulos: true,
  mostrarGuias: false,
  escenas: [
    {
      id: "gancho",
      tipo: "gancho",
      narracion: "¿Cómo se arma un Short que explica un dato de salud sin inventar nada?",
      titulo: "¿CÓMO SE ARMA UN *SHORT* CON DATOS REALES?",
      acento: "lima",
      ilustracion: "lupa",
      personaje: { pose: "sorprendida", expresion: "sorprendida", lado: "derecha" },
    },
    {
      id: "proceso",
      tipo: "explicacion",
      narracion: "Primero se investiga en fuentes confiables, después se escribe el guion y al final se graba la voz.",
      titulo: "EL *PROCESO*",
      pasos: [
        { ilustracion: "lupa", etiqueta: "Fuentes", entraEn: "investiga" },
        { ilustracion: "interrogacion", etiqueta: "Guion", entraEn: "guion" },
        { ilustracion: "check", etiqueta: "Voz", entraEn: "voz", acento: "lima" },
      ],
    },
    {
      id: "comparar",
      tipo: "comparacion",
      narracion: "Un dato sin fuente no entra. Un dato con fuente sí.",
      titulo: "¿ENTRA O NO *ENTRA*?",
      izquierda: { etiqueta: "Sin fuente", ilustracion: "cruz", tono: "alerta", entraEn: "sin" },
      derecha: { etiqueta: "Con fuente", ilustracion: "check", tono: "positivo", entraEn: "con fuente" },
    },
    {
      id: "matiz",
      tipo: "matiz",
      narracion: "Y si la evidencia es poca, se dice claramente.",
      texto: "Si la evidencia es *limitada*, el video lo dice.",
      evidencia: "limitado",
      fuente: "ejemplo de demostración",
    },
    {
      id: "cierre",
      tipo: "cierre",
      narracion: "Pedí un tema y lo armamos.",
      texto: "Pedí un *tema* y lo armamos",
      cta: "Seguí para más datos",
    },
  ],
};
