"""Icone dell'app sulla schermata Home: python3 demo/icone.py
Un quadrato pieno del colore del marchio con l'iniziale bianca (iPhone arrotonda gli angoli da solo).
Scrive assets/app-<slug>-180.png (iPhone), -192 e -512 (manifest)."""
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
APPS = [('kore', 'K', '#fe4042'), ('zencolor', 'Z', '#0f527a')]
for slug, letter, col in APPS:
    for size in (180, 192, 512):
        im = Image.new('RGB', (size, size), col); d = ImageDraw.Draw(im)
        f = ImageFont.truetype(FONT, int(size * .56))
        d.text((size / 2, size / 2), letter, font=f, fill='white', anchor='mm')
        im.save(os.path.join(ROOT, 'assets', f'app-{slug}-{size}.png'), optimize=True)
    print('ok', slug)
