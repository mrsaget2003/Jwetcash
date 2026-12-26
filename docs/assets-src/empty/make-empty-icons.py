"""Icônes 3D des états vides (public/images/empty/*.webp, 192 px = 2x l'affichage de 96 px).
Source : public/images/3D_Icon_dynamic/3d/ (3dicons, licence CC0). Relancer : python make-empty-icons.py"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / 'public/images/3D_Icon_dynamic/3d'
OUT = ROOT / 'public/images/empty'
MAP = {  # nom de sortie : icône source
    'coupon': 'file-text',   # coupon vide
    'open': 'clock',         # aucun pari en cours
    'history': 'target',     # aucun pari placé / historique vide
    'wallet': 'wallet',      # aucune transaction
    'favorites': 'star',     # aucun favori
    'search': 'explorer',    # aucun résultat (sports, recherche, FAQ)
    'calendar': 'calendar',  # aucun match programmé
    'lost': 'map-pin',       # page introuvable
}
OUT.mkdir(parents=True, exist_ok=True)
for out, src in MAP.items():
    im = Image.open(SRC / f'3dicons-{src}-dynamic-color.png').convert('RGBA')
    im = im.crop(im.getbbox())                      # retire la marge transparente
    s = max(im.size); sq = Image.new('RGBA', (s, s)); sq.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    sq.resize((192, 192), Image.LANCZOS).save(OUT / f'{out}.webp', 'WEBP', quality=86, method=6)
    print(out, (OUT / f'{out}.webp').stat().st_size, 'o')
