"""Icona di Orbita sulla schermata Home e nella scheda del browser: python3 demo/icone.py
La O di Orbita è un pianeta, con l'anello e la luna dell'orbita ReThink, bianco su nero (la «E» di demo/icone-proposte).
iPhone arrotonda gli angoli da solo. Scrive assets/app-orbita-180.png (iPhone), -192 e -512 (manifest), -32 (scheda)."""
import math, os
from PIL import Image, ImageDraw, ImageChops
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 2048; c = S / 2; BG, FG = '#111111', '#ffffff'

def ann(a, b, w):  # anello ellittico pieno
    m = Image.new('L', (S, S), 0); d = ImageDraw.Draw(m)
    d.ellipse((c - a, c - b, c + a, c + b), fill=255); d.ellipse((c - a + w, c - b + w, c + a - w, c + b - w), fill=0); return m

def half(top):
    m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).rectangle((0, 0, S, c) if top else (0, c, S, S), fill=255); return m

a, b, w, R, g = S * .46, S * .15, S * .032, S * .27, S * .022
im = Image.new('RGB', (S, S), BG)
im.paste(FG, mask=ImageChops.multiply(ann(a, b, w), half(True)))                   # l'anello, dietro
d = ImageDraw.Draw(im); d.ellipse((c - R, c - R, c + R, c + R), fill=FG)            # il pianeta: la O
r = R * .5; d.ellipse((c - r, c - r, c + r, c + r), fill=BG)
im.paste(BG, mask=ImageChops.multiply(ann(a + g, b + g, w + 2 * g), half(False)))  # un filo scuro lo stacca
im.paste(FG, mask=ImageChops.multiply(ann(a, b, w), half(False)))                   # l'anello, davanti
t = .18 * 2 * math.pi; x, y = c + (a - w / 2) * math.cos(t), c + (b - w / 2) * math.sin(t); r1 = S * .05; r0 = r1 + g
d.ellipse((x - r0, y - r0, x + r0, y + r0), fill=BG); d.ellipse((x - r1, y - r1, x + r1, y + r1), fill=FG)  # la luna
t = .62 * 2 * math.pi; x, y = c + (a - w / 2) * math.cos(t), c + (b - w / 2) * math.sin(t); r1 = S * .026
d.ellipse((x - r1, y - r1, x + r1, y + r1), fill=FG)                                 # una piccola, dietro
im = im.rotate(22, resample=Image.BICUBIC, fillcolor=BG)
for size in (32, 180, 192, 512):
    im.resize((size, size), Image.LANCZOS).save(os.path.join(ROOT, 'assets', f'app-orbita-{size}.png'), optimize=True)
print('ok')
