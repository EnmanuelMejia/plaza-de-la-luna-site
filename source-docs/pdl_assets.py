from PIL import Image, ImageDraw
import os

ROOT = r'C:\Hana\plaza-de-la-luna'
SRC  = os.path.join(ROOT, 'assets-src')
PUB  = os.path.join(ROOT, 'public')
IMG  = os.path.join(PUB, 'assets', 'img')
AST  = os.path.join(PUB, 'assets')
os.makedirs(IMG, exist_ok=True)
os.makedirs(AST, exist_ok=True)

def load(name):
    im = Image.open(os.path.join(SRC, name))
    print(name, im.format, im.size, im.mode)
    return im.convert('RGB')

beach2 = load('beach2.jpg')
beach1 = load('beach1.jpg')
aerial = load('aerial.jpg')

beach2.save(os.path.join(IMG, 'juan-dolio-beach-2.jpg'), quality=88)
beach1.save(os.path.join(IMG, 'juan-dolio-beach-1.jpg'), quality=88)
aerial.save(os.path.join(IMG, 'costa-aerea.jpg'), quality=88)

# --- OG image 1200x630: center crop of the real Juan Dolio beach (Beach 2) ---
W, H = 1200, 630
w, h = beach2.size
scale = max(W / w, H / h)
im = beach2.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
x = (im.width - W) // 2
y = (im.height - H) // 2
im.crop((x, y, x + W, y + H)).save(os.path.join(AST, 'og-image.jpg'), quality=85)
print('og-image.jpg', Image.open(os.path.join(AST, 'og-image.jpg')).size)

# --- Favicon set: moon mark (teal disc + gold crescent, same geometry as the brand SVG) ---
TEAL = (12, 59, 60)      # #0C3B3C
GOLD = (198, 161, 91)    # #C6A15B

def moon(size, full_bleed=False):
    S = size * 4  # supersample
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if full_bleed:
        d.rectangle([0, 0, S, S], fill=TEAL + (255,))
        cx, cy, r = S // 2, S // 2, int(S * 0.34)
    else:
        cx, cy, r = S // 2, S // 2, int(S * 0.42)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=TEAL + (255,))
    # gold crescent: gold circle carved by an offset teal circle
    gr = int(r * 0.62)
    gx, gy = cx + int(r * 0.12), cy
    d.ellipse([gx - gr, gy - gr, gx + gr, gy + gr], fill=GOLD + (255,))
    cr = int(gr * 0.82)
    kx, ky = gx + int(gr * 0.42), gy - int(gr * 0.30)
    d.ellipse([kx - cr, ky - cr, kx + cr, ky + cr], fill=TEAL + (255,))
    return im.resize((size, size), Image.LANCZOS)

moon(32).save(os.path.join(AST, 'favicon-32.png'))
moon(180, full_bleed=True).convert('RGB').save(os.path.join(AST, 'apple-touch-icon.png'))
ico = moon(256)
ico.save(os.path.join(PUB, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])

svg = """<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='42' fill='#0C3B3C'/><path d='M63 28a26 26 0 1 0 14 38A21 21 0 0 1 63 28z' fill='#C6A15B'/></svg>"""
open(os.path.join(AST, 'favicon.svg'), 'w', encoding='utf-8').write(svg)
print('favicons done')

# --- robots.txt + sitemap.xml (single public page: the SPA) ---
robots = "User-agent: *\nAllow: /\n\nSitemap: https://plazadelaluna.com/sitemap.xml\n"
open(os.path.join(PUB, 'robots.txt'), 'w', encoding='utf-8').write(robots)
sitemap = """<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://plazadelaluna.com/</loc>
    <lastmod>2026-10-17</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
"""
open(os.path.join(PUB, 'sitemap.xml'), 'w', encoding='utf-8').write(sitemap)
print('robots + sitemap done')
print('ASSETS_OK')
