// Paleta de «Ella» y esquemas de luz. Los colores base están pensados con luz neutra; cada esquema de luz
// los tiñe hacia el ambiente de la escena (por ejemplo, el living de noche del canal: azul tinta + lámpara cálida).
const hex = (c: string): [number, number, number] => {
  const h = c.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const aHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
export const mezclar = (a: string, b: string, u: number): string => {
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  return aHex(r1 + (r2 - r1) * u, g1 + (g2 - g1) * u, b1 + (b2 - b1) * u);
};
export const rgba = (c: string, a: number): string => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
};

export type Luz = {
  ambiente: string; // color del ambiente: tiñe todo el personaje
  tinte: number; // 0..1 cuánto tiñe
  nivel: number; // brillo general (1 = sin cambio)
  borde: string; // luz de contorno (contraluz de la ventana, de una pantalla…)
  bordeFuerza: number; // 0..1
  sombraFuerza: number; // 0..1.3 contraste de las sombras propias
};
export const LUZ_NEUTRA: Luz = { ambiente: "#1E2C4C", tinte: 0, nivel: 1, borde: "#DCE6FF", bordeFuerza: 0.35, sombraFuerza: 1 };
// Living de noche: ambiente azul, lámpara cálida a la izquierda, contraluz frío de la ventana.
export const LUZ_NOCHE: Luz = { ambiente: "#243670", tinte: 0.2, nivel: 0.94, borde: "#A9C2FF", bordeFuerza: 0.85, sombraFuerza: 1.15 };
// De día, luz pareja y cálida.
export const LUZ_DIA: Luz = { ambiente: "#FFE7C2", tinte: 0.08, nivel: 1.03, borde: "#FFF4DC", bordeFuerza: 0.45, sombraFuerza: 0.85 };
// Frente a los paneles azules de las pausas (personaje congelado detrás del esquema).
export const LUZ_PANEL: Luz = { ambiente: "#16294A", tinte: 0.3, nivel: 0.9, borde: "#4DD4EC", bordeFuerza: 0.7, sombraFuerza: 1.1 };

// `palidez` 0..1: piel sana → pálida y apagada.
export const paleta = (luz: Luz = LUZ_NEUTRA, palidez = 0.7) => {
  const t = (c: string) => {
    const [r, g, b] = hex(mezclar(c, luz.ambiente, luz.tinte));
    return aHex(r * luz.nivel, g * luz.nivel, b * luz.nivel);
  };
  const piel = (sana: string, palida: string) => t(mezclar(sana, palida, palidez));
  return {
    piel: {
      luz: piel("#F6D2B8", "#F3DDD0"),
      base: piel("#E6B190", "#E2C2B0"),
      media: piel("#D59C7E", "#D0AA9B"),
      sombra: piel("#BF8468", "#BA9087"),
      honda: piel("#9A5F4E", "#96696A"),
      linea: piel("#6B3A2E", "#684048"),
      rubor: piel("#E08A7A", "#D69489"),
      ojera: piel("#B4756C", "#AC7479"),
    },
    pelo: { base: t("#2B1C24"), medio: t("#46323E"), luz: t("#715463"), brillo: t("#9D8AB6"), linea: t("#150D12") },
    top: { luz: t("#C3C8D2"), base: t("#969DA9"), sombra: t("#717888"), honda: t("#555B6B"), linea: t("#2C303C"), ribete: t("#656B7B") },
    pantalon: { luz: t("#535B6F"), base: t("#383E4F"), sombra: t("#292E3B"), honda: t("#1C2029"), linea: t("#11141B"), cordon: t("#CDD2DA") },
    zapa: { luz: t("#FAFBFC"), base: t("#E5E8ED"), sombra: t("#B9C0CC"), suela: t("#D3D8E0"), suelaOsc: t("#8D95A5"), linea: t("#3B4151"), acento: t("#2FBF9B") },
    ojo: {
      esclera: t("#F3EBE6"),
      escleraSombra: t("#D6C3C6"),
      rojo: t("#D9716E"),
      irisExt: t("#3F2618"),
      iris: t("#84532F"),
      irisInt: t("#BD8C4F"),
      pupila: "#120909",
      pestana: t("#22141A"),
      lagrimal: t("#D9968F"),
    },
    labio: { sup: t(mezclar("#B5686B", "#AB7576", palidez)), inf: t(mezclar("#C97B7C", "#BE8887", palidez)), luz: t("#E0B4AD"), linea: t("#6C3940"), boca: t("#35161E"), dientes: t("#EFE7DD"), lengua: t("#C0656E") },
    aro: { base: t("#D9AC4F"), luz: t("#F8E09A"), sombra: t("#9A7230") },
    goma: { base: t("#B6F23E"), sombra: t("#7DAF20") },
    borde: luz.borde,
    bordeFuerza: luz.bordeFuerza,
    sombraFuerza: luz.sombraFuerza,
    brillo: t("#FFF6EA"),
  };
};
export type Paleta = ReturnType<typeof paleta>;
