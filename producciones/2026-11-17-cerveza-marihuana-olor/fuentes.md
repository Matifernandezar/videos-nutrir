# Fuentes — ¿Por qué algunas cervezas huelen igual que la marihuana?

Consultadas el 2026-11-17 (texto completo vía la API oficial de NCBI, `eutils`). Las fuentes [F1] y [F2] vienen del prompt del usuario; [F3] y [F4] se agregaron para respaldar la parte de la cerveza.

| ID | Fuente | Tipo | Qué respalda | Nivel |
|----|--------|------|--------------|-------|
| [F1] | Oswald I.W.H., Ojeda M.A., Pobanz R.J., Koby K.A. et al. «Identification of a New Family of Prenylated Volatile Sulfur Compounds in Cannabis Revealed by Comprehensive Two-Dimensional Gas Chromatography». *ACS Omega*, 2021. https://pmc.ncbi.nlm.nih.gov/articles/PMC8638000/ | Estudio de laboratorio (GC×GC) | Se atribuía el aroma a los terpenos; con cromatografía bidimensional encontraron compuestos de azufre prenilados; el 3-metil-2-buteno-1-tiol (preniltiol) es el odorante principal; sube en las últimas semanas de la floración y es máximo en el curado; huele aun muy diluido; es el mismo compuesto de la cerveza «skunked» | Demostrado (estudio original) |
| [F2] | Koziel J.A. et al. «“Skunky” Cannabis: Environmental Odor Troubleshooting and the “Need-for-Speed”». *ACS Omega*, 2022. https://pmc.ncbi.nlm.nih.gov/articles/PMC9201892/ | Artículo de perspectiva | El olor «skunky» se había atribuido por error a «terpenos skunky»; dos grupos independientes (Koziel y Oswald, 2021) lo vincularon al 3-MBT | Moderado (revisión/perspectiva) |
| [F3] | Pratap-Singh A. et al. «Effect of UV Filters during the Application of Pulsed Light to Reduce *Lactobacillus brevis* Contamination and 3-Methylbut-2-ene-1-thiol Formation…». *Foods*, 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC9955924/ | Estudio experimental | El «lightstruck» de la cerveza es la formación de 3-MBT por fotodegradación de los iso-α-ácidos (compuestos del lúpulo); umbral sensorial 2–7 ng/L | Demostrado |
| [F4] | Fox G. et al. «Variation in quality of grains used in malting and brewing». *Frontiers in Plant Science*, 2023. https://pmc.ncbi.nlm.nih.gov/articles/PMC10291334/ | Revisión | El 3-MBT («lightstruck») aparece en cerveza expuesta a la luz; se forma por reacción entre ácidos del lúpulo y riboflavina | Moderado |
| [P1] | Heyerick A. et al. «Unraveling the mechanism of the lightstruck flavor of beer» (PDF en ResearchGate, link del prompt) | Estudio | Rango de luz 350–500 nm y protección del vidrio ámbar | **Sin leer** (ResearchGate no es accesible desde este entorno); dato del prompt |

## Notas de lectura
- [F1] «there is little evidence that they [terpenoids] provide the characteristic “skunk-like” aroma of cannabis» · «the compound 3-methyl-2-butene-1-thiol was identified as the primary odorant» · «concentrations of these compounds increase substantially during the last weeks of the flowering stage, reach a maximum during curing, and then drop after just one week of storage» · «intense, sulfuric, skunky aroma even in extremely dilute concentrations» · «detected in beer previously and is the primary compound leading to the flavor and aroma of “skunked beer”».
- [F2] «its cause has been historically misassigned to unspecified “skunky terpenes”». Ojo: el prompt citaba este artículo con otro título («…and the 3-methyl-2-butene-1-thiol Link»); el título real es el de la tabla.
- [F3] «formation of 3-methylbut-2-ene-1-thiol (3-MBT) upon the photodegradation of iso-α-acids» · «extremely low sensory threshold of 2–7 ng/L».
- [F4] «3-methyl-2-butene-1-thiol (associated with “lightstruck” flavor) … caused by a reaction between hop α-acids and riboflavin».

## Guion frase por frase
- «la misma molécula» → [F1] (dice explícitamente que es el compuesto de la cerveza «skunked»).
- «Durante años se creyó… solo de los terpenos» → [F1][F2].
- «en dos mil veintiuno… cromatógrafo… preniltiol» → [F1] (GC×GC, 2021). [F2] aclara que otro grupo (Koziel) llegó a lo mismo también en 2021: «un equipo científico» es correcto.
- «lo detecta en cantidades microscópicas» → [F1] («extremely dilute») y [F3] (2–7 ng/L).
- «se dispara justo al final de la floración y durante el curado» → [F1].
- «el lúpulo y el cannabis son primos botánicos, de la misma familia» → ambos son Cannabaceae (dato botánico básico; no hace falta cita).
- «los rayos rompen un compuesto del lúpulo y lo combinan con azufre, fabricando… preniltiol» → [F3][F4]. Simplificación aceptable: intervienen la riboflavina y una fuente de azufre de la cerveza.
- «luz… de la heladera» → se entiende como la heladera exhibidora con tubo de luz (almacén, súper). Las fuentes leídas hablan de luz/UV en general, no de heladeras.
- «la mayoría de las cervezas usan vidrio marrón… que bloquea esa luz; las verdes o transparentes dejan pasar más rayos» → dato del prompt [P1] (no leído) y conocimiento cervecero general; **no verificado en esta sesión**. «La mayoría» no tiene cifra que lo respalde.

## Cifras y carteles en pantalla
- «2021» (año del estudio [F1]); «350–500 nm» viene del prompt [P1] (sin verificar).
- El cromatograma y la curva de la planta son **esquemáticos**: no reproducen datos reales (sin ejes con números).
- Botellas con diseño genérico (verde con etiqueta ovalada y estrella; transparente con etiqueta azul y dorada y lima; ámbar): **sin nombres ni logos de marcas**.
