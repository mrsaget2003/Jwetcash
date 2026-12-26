# -*- coding: utf-8 -*-
"""Boutons image des jeux rapides (public/images/jeux/*.webp), 840 x 512.

Visuels d'attente composes a partir de nos propres icones 3D
(public/images/3D_Icon_dynamic) et des couleurs de la charte. Aucun visuel
d'un autre site. Remplacer un fichier par un autre du meme nom suffit.

    python docs/assets-src/jeux/make-placeholders.py
"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H, S = 840, 512, 2
ICO = 'public/images/3D_Icon_dynamic/3d/3dicons-%s-dynamic-color.png'
OUT = 'public/images/jeux/%s.webp'

ARDOISE, CREUX = '#16222D', '#0B1016'
ORANGE, SARCELLE = '#E8491C', '#2E9C94'


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def fond(c1=ARDOISE, c2=CREUX):
    y, x = np.mgrid[0:H, 0:W]
    t = (x / W) * .42 + (y / H) * .58
    a, b = np.array(rgb(c1), float), np.array(rgb(c2), float)
    return Image.fromarray((a * (1 - t[..., None]) + b * t[..., None]).astype('uint8'), 'RGB')


def halo(img, cx, cy, r, couleur, force=.5):
    y, x = np.mgrid[0:H, 0:W]
    m = np.clip(1 - np.sqrt(((x - cx) / r) ** 2 + ((y - cy) / r) ** 2), 0, 1) ** 2 * force
    arr = np.asarray(img, float)
    c = np.array(rgb(couleur), float)
    out = arr + (255 - arr) * (c / 255)[None, None, :] * m[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype('uint8'), 'RGB')


def calque():
    return Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))


def pose(fnd, haut):
    haut = haut.resize((W, H), Image.LANCZOS)
    img = fnd.convert('RGBA')
    img.alpha_composite(haut)
    return img


def icone(img, nom, taille, cx, cy, angle=0):
    ic = Image.open(ICO % nom).convert('RGBA').resize((taille, taille), Image.LANCZOS)
    if angle:
        ic = ic.rotate(angle, Image.BICUBIC, expand=True)
    ombre = Image.new('RGBA', ic.size, (0, 0, 0, 0))
    ombre.putalpha(ic.getchannel('A').point(lambda v: int(v * .55)))
    ombre = ombre.filter(ImageFilter.GaussianBlur(14))
    img.alpha_composite(ombre, (cx - ic.width // 2, cy - ic.height // 2 + 16))
    img.alpha_composite(ic, (cx - ic.width // 2, cy - ic.height // 2))


def poser(img, obj, cx, cy):
    """Colle un calque RGBA avec son ombre portee."""
    ombre = Image.new('RGBA', obj.size, (0, 0, 0, 0))
    ombre.putalpha(obj.getchannel('A').point(lambda v: int(v * .5)))
    ombre = ombre.filter(ImageFilter.GaussianBlur(13))
    img.alpha_composite(ombre, (cx - obj.width // 2, cy - obj.height // 2 + 18))
    img.alpha_composite(obj, (cx - obj.width // 2, cy - obj.height // 2))


POINTS = {2: [(.29, .29), (.71, .71)],
          5: [(.27, .27), (.73, .27), (.5, .5), (.27, .73), (.73, .73)]}


def de(valeur, taille, corps, point, angle):
    """Un de : carre en squircle approche, coins arrondis, points centres."""
    k, t = 3, taille * 3
    im = Image.new('RGBA', (t, t), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, t - 1, t - 1], radius=int(t * .26), fill=corps)
    lum = Image.new('RGBA', (t, t), (0, 0, 0, 0))          # lumiere douce en haut
    ImageDraw.Draw(lum).rounded_rectangle([0, 0, t - 1, int(t * .55)], radius=int(t * .26),
                                          fill=(255, 255, 255, 26))
    lum.putalpha(Image.composite(lum.getchannel('A'), Image.new('L', (t, t), 0),
                                 im.getchannel('A').point(lambda v: 255 if v > 200 else 0)))
    im.alpha_composite(lum.filter(ImageFilter.GaussianBlur(t * .04)))
    d = ImageDraw.Draw(im)
    for px, py in POINTS[valeur]:
        r = t * .085
        d.ellipse([px * t - r, py * t - r, px * t + r, py * t + r], fill=point)
    im = im.resize((taille, taille), Image.LANCZOS)
    return im.rotate(angle, Image.BICUBIC, expand=True)


def ecrire(img, nom):
    img.convert('RGB').save(OUT % nom, 'WEBP', quality=84, method=6)
    print(nom, Image.open(OUT % nom).size, round(len(open(OUT % nom, 'rb').read()) / 1024, 1), 'Ko')


def avyate():
    """Avyate : la courbe du multiplicateur monte, la fusee la tire."""
    f = halo(fond(), 600, 170, 430, ORANGE, .42)
    c = calque()
    d = ImageDraw.Draw(c)
    pts = []
    for i in range(121):
        t = i / 120
        x = 70 + t * 600
        y = 460 - (t ** 2.1) * 300
        pts.append((x * S, y * S))
    aire = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    ImageDraw.Draw(aire).polygon([(pts[0][0], H * S)] + pts + [(pts[-1][0], H * S)],
                                 fill=rgb(ORANGE) + (70,))
    fondu = Image.linear_gradient('L').resize((W * S, H * S)).point(lambda v: 255 - v)
    aire.putalpha(Image.fromarray(
        (np.asarray(aire.getchannel('A'), float) * (np.asarray(fondu, float) / 255) ** 1.6).astype('uint8')))
    c.alpha_composite(aire)
    d.line(pts, fill=rgb(ORANGE) + (235,), width=7 * S, joint='curve')
    for i in range(0, 110, 14):                      # jalons sur la courbe
        x, y = pts[i]
        d.ellipse([x - 5 * S, y - 5 * S, x + 5 * S, y + 5 * S], fill=(255, 255, 255, 70))
    img = pose(f, c)
    icone(img, 'rocket', 300, 690, 150, -8)
    return img


def dyaman():
    """Min Dyaman : la grille des 25 cases, le diamant devant."""
    f = halo(fond(), 585, 250, 400, SARCELLE, .40)
    c = calque()
    d = ImageDraw.Draw(c)
    cote, ecart, x0, y0 = 62, 12, 60, 80
    for r in range(5):
        for col in range(5):
            x, y = x0 + col * (cote + ecart), y0 + r * (cote + ecart)
            box = [x * S, y * S, (x + cote) * S, (y + cote) * S]
            plein = (r, col) in [(0, 1), (2, 3), (3, 0)]
            d.rounded_rectangle(box, radius=18 * S, fill=rgb(SARCELLE) + ((46,) if plein else (16,)),
                                outline=rgb(SARCELLE) + ((190,) if plein else (80,)), width=2 * S)
            if plein:                                    # diamant trouve
                mx, my, h = (x + cote / 2) * S, (y + cote / 2) * S, 15 * S
                d.polygon([(mx, my - h), (mx + h, my), (mx, my + h), (mx - h, my)],
                          fill=rgb(SARCELLE) + (235,))
    img = pose(f, c)
    icone(img, 'cube', 300, 600, 250, 12)
    return img


def rapid():
    """De Rapid : deux des, et les traits de vitesse derriere."""
    f = halo(fond(), 500, 250, 410, ORANGE, .34)
    c = calque()
    d = ImageDraw.Draw(c)
    for y, lg, al in [(188, 150, 70), (256, 220, 105), (330, 170, 60)]:   # traits de vitesse
        d.rounded_rectangle([70 * S, y * S, (70 + lg) * S, (y + 8) * S], radius=4 * S,
                            fill=(255, 255, 255, al))
    img = pose(f, c)
    poser(img, de(5, 190, rgb(ORANGE) + (255,), (19, 26, 34, 255), -13), 395, 315)
    poser(img, de(2, 216, (238, 242, 248, 255), (19, 26, 34, 235), 11), 600, 230)
    return img


if __name__ == '__main__':
    ecrire(avyate(), 'avyate')
    ecrire(dyaman(), 'min-dyaman')
    ecrire(rapid(), 'de-rapid')
