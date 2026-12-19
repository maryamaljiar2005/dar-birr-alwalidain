# يولّد أيقونات وشاشة البداية لتطبيق أندرويد من لوجو الحضانة
import sys, os
from PIL import Image, ImageDraw
logo = Image.open(sys.argv[1]).convert('RGB')
res = sys.argv[2]
DENS = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}

def fit(size, frac, bg):
    im = Image.new('RGBA', (size, size), bg)
    s = round(size * frac)
    im.paste(logo.resize((s, s), Image.LANCZOS), ((size - s) // 2, (size - s) // 2))
    return im

for d, k in DENS.items():
    folder = os.path.join(res, f'mipmap-{d}')
    n = round(48 * k)
    sq = fit(n, 0.92, (255, 255, 255, 255))
    mask = Image.new('L', (n, n), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, n - 1, n - 1), radius=n // 6, fill=255)
    sq.putalpha(mask); sq.save(os.path.join(folder, 'ic_launcher.png'))
    rd = fit(n, 0.80, (255, 255, 255, 255))
    m2 = Image.new('L', (n, n), 0); ImageDraw.Draw(m2).ellipse((0, 0, n - 1, n - 1), fill=255)
    rd.putalpha(m2); rd.save(os.path.join(folder, 'ic_launcher_round.png'))
    f = round(108 * k)
    fit(f, 0.74, (255, 255, 255, 255)).save(os.path.join(folder, 'ic_launcher_foreground.png'))

SPL = {'mdpi': (320, 480), 'hdpi': (480, 800), 'xhdpi': (720, 1280), 'xxhdpi': (960, 1600), 'xxxhdpi': (1280, 1920)}
def splash(w, h):
    im = Image.new('RGB', (w, h), (255, 255, 255))
    s = round(min(w, h) * 0.45)
    im.paste(logo.resize((s, s), Image.LANCZOS), ((w - s) // 2, (h - s) // 2))
    return im
for d, (w, h) in SPL.items():
    splash(w, h).save(os.path.join(res, f'drawable-port-{d}', 'splash.png'))
    splash(h, w).save(os.path.join(res, f'drawable-land-{d}', 'splash.png'))
splash(480, 800).save(os.path.join(res, 'drawable', 'splash.png'))
print('ok')
