# vidwire2.py — wire hero/gallery videos + complete gal.* dictionary entries (UTF-8 safe)
import io, os, shutil, sys

PUB = r'C:\Hana\plaza-de-la-luna\public'
BK = r'C:\Hana\plaza-de-la-luna\backup-20261017-155500'
os.makedirs(BK, exist_ok=True)
for f, rel in [('index.html', 'index.html'), ('styles.css', r'css\styles.css'), ('app.js', r'js\app.js')]:
    shutil.copyfile(os.path.join(PUB, rel), os.path.join(BK, f))

def read(rel):
    with io.open(os.path.join(PUB, rel), encoding='utf-8') as f:
        return f.read()

def write(rel, txt):
    with io.open(os.path.join(PUB, rel), 'w', encoding='utf-8', newline='') as f:
        f.write(txt)

def must(txt, anchor, n=1):
    c = txt.count(anchor)
    assert c == n, 'anchor count %d != %d: %s' % (c, n, anchor[:70])
    return txt

# ---- app.js: complete the gal.* entries in both dictionaries ----
app = read(r'js\app.js')
es_anchor = "'gal.title':'La plaza y su costa',"
es_add = ("'gal.b1':'Playa Juan Dolio','gal.b2':'Playa Juan Dolio \u2014 la costa',"
          "'gal.night':'La plaza de noche \u2014 entrada y estacionamiento',"
          "'gal.vidbeach':'Video: la playa de Juan Dolio','gal.vidnight':'Video: la plaza de noche',")
app = must(app, es_anchor).replace(es_anchor, es_anchor + es_add, 1)
en_anchor = "'gal.title':'The Plaza and Its Coast',"
en_add = ("'gal.b1':'Juan Dolio Beach','gal.b2':'Juan Dolio Beach \u2014 the coast',"
          "'gal.night':'The plaza at night \u2014 entrance and parking',"
          "'gal.vidbeach':'Video: Juan Dolio beach','gal.vidnight':'Video: the plaza at night',")
app = must(app, en_anchor).replace(en_anchor, en_anchor + en_add, 1)
write(r'js\app.js', app)
print('app.js gal keys completed')

# ---- styles.css ----
css = read(r'css\styles.css')
css += """

/* ---- motion pieces (real masters) ---- */
.hero-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.4s ease}
.hero-video.on{opacity:1}
.gal-video{width:100%;height:100%;min-height:230px;object-fit:cover;display:block;background:#0b2b28}
"""
write(r'css\styles.css', css)
print('css extended')

# ---- index.html ----
idx = read('index.html')
idx = must(idx, '<figcaption>Playa Juan Dolio</figcaption>').replace(
    '<figcaption>Playa Juan Dolio</figcaption>',
    '<figcaption data-i18n="gal.b1">Playa Juan Dolio</figcaption>', 1)
b2 = '<figcaption>Playa Juan Dolio \u2014 la costa</figcaption>'
idx = must(idx, b2).replace(b2, '<figcaption data-i18n="gal.b2">Playa Juan Dolio \u2014 la costa</figcaption>', 1)
hero_anchor = '<div class="hero-media">'
hero_vid = ('<div class="hero-media"><video id="heroVideo" class="hero-video" muted loop playsinline '
            'preload="none" poster="assets/video/hero-juan-dolio-bay-poster.jpg" '
            'data-vid="hero-juan-dolio-bay" aria-label="Video: bah\u00eda de Juan Dolio"></video>')
idx = must(idx, hero_anchor).replace(hero_anchor, hero_vid, 1)
fig_tag = '<figcaption data-i18n="gal.night">'
pos = idx.find(fig_tag)
assert pos > 0, 'gal.night figcaption missing'
fig_end = idx.find('</figure>', pos) + len('</figure>')
gal_vids = ('<figure class="reveal"><video class="gal-video" muted loop playsinline preload="none" '
            'poster="assets/video/beach-juan-dolio-poster.jpg" data-vid="beach-juan-dolio" '
            'aria-label="Video: playa de Juan Dolio"></video>'
            '<figcaption data-i18n="gal.vidbeach">Video: la playa de Juan Dolio</figcaption></figure>'
            '<figure class="reveal"><video class="gal-video" muted loop playsinline preload="none" '
            'poster="assets/video/property-entrance-night-poster.jpg" data-vid="property-entrance-night" '
            'aria-label="Video: la plaza de noche"></video>'
            '<figcaption data-i18n="gal.vidnight">Video: la plaza de noche</figcaption></figure>')
idx = idx[:fig_end] + gal_vids + idx[fig_end:]
tag_old = '<script src="js/modules.js?v=20261017r4" defer></script>'
if tag_old in idx:
    idx = idx.replace(tag_old, '<script src="js/modules.js?v=20261017r5" defer></script><script src="js/video.js?v=20261017r5" defer></script>', 1)
else:
    tag_old2 = '<script src="js/modules.js" defer></script>'
    idx = must(idx, tag_old2).replace(tag_old2, '<script src="js/modules.js?v=20261017r5" defer></script><script src="js/video.js?v=20261017r5" defer></script>', 1)
idx = idx.replace('?v=20261017r4', '?v=20261017r5')
write('index.html', idx)
print('index: heroVideo=%s galVideos=%d videoJs=%s' % ('heroVideo' in idx, idx.count('gal-video'), 'js/video.js' in idx))
print('VIDWIRE2-DONE')
