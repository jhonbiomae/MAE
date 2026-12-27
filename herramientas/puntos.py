#!/usr/bin/env python3
# Convierte los dibujos de img/plan/ en puntos y los guarda en img/plan/puntos.json. Correr al agregar o cambiar un dibujo.
# Asi el celular no tiene que leer las imagenes: en iPhone algunas salian vacias y faltaban dibujos en la portada.
# Cada punto son tres bytes: columna, fila y tamano (la oscuridad de su celda). Rejilla de 150 columnas, filas pares corridas media celda.
import base64, glob, json, os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "plan"); O = {}
for f in sorted(glob.glob(D + "/*.png")):
    i = Image.open(f).convert("RGBA"); b = Image.new("RGBA", i.size, "white"); b.alpha_composite(i); p = b.convert("L").resize((600, 480), Image.LANCZOS).load(); L = bytearray()
    for r in range(120):
        for q in range(149):
            x = q * 4 + r % 2 * 2; s = sum(255 - p[x + a, r * 4 + c] for a in range(4) for c in range(4)) / 4080
            if s > .07: L += bytes((q, r, 255 if s > .9 else round(255 * s ** .8)))
    k = os.path.basename(f)[:-4]; O[k] = base64.b64encode(L).decode(); print(k, len(L) // 3)
json.dump(O, open(D + "/puntos.json", "w"), separators=(",", ":"))
