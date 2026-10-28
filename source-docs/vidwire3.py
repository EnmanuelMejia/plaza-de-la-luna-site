# vidwire3.py — wire videos against the REAL live index structure + audit final2 leftovers
import io, os, shutil

PUB = r'C:\Hana\plaza-de-la-luna\public'
BK = r'C:\Hana\plaza-de-la-luna\backup-20261017-160500'
os.makedirs(BK, exist_ok=True)
shutil.copyfile(os.path.join(PUB, 'index.html'), os.path.join(BK, 'index.html'))
shutil.copyfile(os.path.join(PUB, 'css', 'styles.css'), os.path.join(BK, 'styles.css'))

def read(rel):
    with io.open(os.path.join(PUB, rel), encoding='utf-8') as f:
        return f.read()

def write(rel, txt):
    with io.open(os.path.join(PUB, rel), 'w', encoding='utf-8', newline='') as f:
        f.write(txt)

idx = read('index.html')
# --- audit leftovers from the final2 pass (report only) ---
print('AUDIT hero srcset has 2560:', 'beach-2-2560' in idx)
import re
m = re.search(r'property="og:image" content="([^"]+)"', idx)
print('AUDIT og:image:', m.group(1) if m else 'none')
print('AUDIT credits Kille:', 'Kille' in idx, '| Fanarchiv:', 'Fanarchiv' in idx)

# --- 1) hero video ---
anchor = '<div class="hero-media">'
assert idx.count(anchor) == 1
hero_vid = ('<div class="hero-media"><video id="heroVideo" class="hero-video" muted loop playsinline '
            'preload="none" poster="assets/video/hero-juan-dolio-bay-poster.jpg" '
            'data-vid="hero-juan-dolio-bay" aria-label="Video: bah\u00eda de Juan Dolio"></video>')
idx = idx.replace(anchor, hero_vid, 1)

# --- 2) gallery video cells (insert before the gallery-grid closing </div>) ---
g = idx.find('id="galeria"')
grid_start = idx.find('gallery-grid', g)
grid_close = idx.find('</div>', grid_start)
assert g > 0 and grid_start > g and grid_close > grid_start
cells = ('<div class="gal-cell"><video class="gal-video" muted loop playsinline preload="none" '
         'poster="assets/video/beach-juan-dolio-poster.jpg" data-vid="beach-juan-dolio" '
         'aria-label="Video: playa de Juan Dolio" title="Video: playa de Juan Dolio"></video>'
         '<span class="gal-cap" data-i18n="gal.vidbeach">Video: la playa de Juan Dolio</span></div>'
         '<div class="gal-cell"><video class="gal-video" muted loop playsinline preload="none" '
         'poster="assets/video/property-entrance-night-poster.jpg" data-vid="property-entrance-night" '
         'aria-label="Video: la plaza de noche" title="Video: la plaza de noche"></video>'
         '<span class="gal-cap" data-i18n="gal.vidnight">Video: la plaza de noche</span></div>')
idx = idx[:grid_close] + cells + idx[grid_close:]

# --- 3) video.js tag + version bump ---
tag = '<script src="js/modules.js?v=20261017r4">'
assert idx.count(tag) == 1
idx = idx.replace(tag, '<script src="js/modules.js?v=20261017r5"></script><script src="js/video.js?v=20261017r5" defer></script>', 1)
idx = idx.replace('?v=20261017r4', '?v=20261017r5')
write('index.html', idx)
print('index wired: heroVideo=%s cells=%d videoJs=%s' % ('heroVideo' in idx, idx.count('gal-cell'), 'js/video.js' in idx))

css = read(r'css\styles.css')
css += """

/* ---- gallery video cells ---- */
.gal-cell{position:relative;border-radius:18px;overflow:hidden;min-height:230px}
.gal-cell .gal-video{position:absolute;inset:0;width:100%;height:100%}
.gal-cap{position:absolute;left:12px;bottom:12px;z-index:2;background:rgba(6,32,29,.74);color:#f7f1e3;padding:5px 12px;border-radius:999px;font-size:.8rem;letter-spacing:.02em}
"""
write(r'css\styles.css', css)
print('css gal-cell added')
print('VIDWIRE3-DONE')
