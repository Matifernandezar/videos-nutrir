#!/usr/bin/env python3
"""Junta los PNG de una carpeta en una sola hoja de contactos con el número de cuadro (revisión en UNA lectura).
Uso: python3 scripts/hoja-cuadros.py <carpeta_con_png> <salida.png> [columnas=8]"""
import os, sys
from PIL import Image, ImageDraw

carpeta, salida = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8
num = lambda f: int(f.split("-")[-1][:-4])
fs = sorted((f for f in os.listdir(carpeta) if f.endswith(".png")), key=num)
W, H = 270, 480
hoja = Image.new("RGB", (W * cols, H * ((len(fs) + cols - 1) // cols)), "white")
for i, f in enumerate(fs):
    im = Image.open(os.path.join(carpeta, f)).resize((W, H))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 44, 15], fill="black")
    d.text((3, 2), str(num(f)), fill="yellow")
    hoja.paste(im, ((i % cols) * W, (i // cols) * H))
hoja.save(salida)
print(f"{len(fs)} cuadros → {salida}")
