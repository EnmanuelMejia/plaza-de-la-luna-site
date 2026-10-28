/* Plaza de la Luna — unit registry renderer.
   Single source of truth: unit-registry.json (public projection of the constitutive
   unit registry at unit-registry/unit-registry.json; personal fields stripped).
   Renders the floorplan directory, the residences strip, the commercial spaces
   grid and registry-flagged vacancy offers. Nothing is hardcoded here: every
   sector, area and count comes from the registry file at runtime. */
(function () {
  'use strict';
  var DATA = null;
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }
  function t(es, en) { return lang() === 'en' ? en : es; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(sector) { var m = String(sector).match(/(\d+)\s*$/); return m ? m[1] : ''; }
  function name(u) {
    var n = num(u.sector);
    if (lang() === 'en') return (u.type === 'local' ? 'Retail Space No. ' : 'Apartment No. ') + n;
    return u.sector;
  }
  function level(u) {
    if (lang() === 'en') {
      if (/Primera/i.test(u.level)) return 'Level 1';
      if (/Segunda/i.test(u.level)) return 'Level 2';
      if (/Tercera/i.test(u.level)) return 'Level 3';
    }
    return u.level;
  }
  function area(u) { return Number(u.area_m2).toFixed(2) + ' m²'; }
  function code(u) { var n = num(u.sector); return (u.type === 'local' ? 'L' : 'A') + n; }
  function statusLabel(u) {
    if (u.type === 'local') {
      if (u.status === 'vacant') return t('Disponible para alquiler', 'Available for rent');
      if (u.occupant) return t('Negocio operando', 'Business operating');
      return t('Por confirmar', 'To be confirmed');
    }
    return t('Residencia', 'Residence');
  }
  function planSVG(u) {
    var a = Number(u.area_m2) || 50;
    var side = Math.sqrt(a);
    var W = Math.max(56, Math.round(side * 15));
    var H = Math.max(46, Math.round(side * 11));
    var fs = Math.max(8, Math.min(11, W * 0.068));
    function room(x, y, w, h, label, cls) {
      if (w < 12 || h < 9) return '';
      var f2 = Math.min(fs, Math.max(6.5, (w - 4) / (label.length * 0.60)));
      var fit = (label.length * f2 * 0.60 > w - 4) ? ' textLength="' + (w - 4) + '" lengthAdjust="spacingAndGlyphs"' : '';
      return '<g class="up-room ' + (cls || '') + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + f2 * 0.35) + '" font-size="' + f2.toFixed(1) + '"' + fit + '>' + esc(label) + '</text></g>';
    }
    var inner = '';
    if (u.type === 'local') {
      var vh = Math.max(11, Math.round(H * 0.17));
      var mw = W - Math.max(20, Math.round(W * 0.30));
      var ah = Math.round((H - vh) * 0.55);
      inner += room(0, 0, mw, H - vh, t('Área de ventas', 'Sales area'));
      inner += room(mw, 0, W - mw, ah, t('Almacén', 'Storage'));
      inner += room(mw, ah, W - mw, (H - vh) - ah, t('Baño', 'Bathroom'));
      inner += room(0, H - vh, W, vh, t('Vitrina', 'Storefront'), 'up-balc-r');
    } else {
      var bh = Math.max(11, Math.round(H * 0.16));
      var lw = Math.round(W * 0.52);
      var rh = H - bh;
      var s1 = Math.round(rh * 0.58);
      var c1 = Math.round(rh * 0.34);
      var b1 = Math.round(rh * 0.26);
      inner += room(0, 0, lw, s1, t('Sala', 'Living room'));
      inner += room(0, s1, lw, rh - s1, t('Hab. 2', 'Bedroom 2'));
      inner += room(lw, 0, W - lw, c1, t('Cocina', 'Kitchen'));
      inner += room(lw, c1, W - lw, b1, t('Baño', 'Bathroom'));
      inner += room(lw, c1 + b1, W - lw, rh - c1 - b1, t('Hab. 1', 'Bedroom 1'));
      inner += room(0, rh, W, bh, t('Balcón', 'Balcony'), 'up-balc-r');
    }
    return '<div class="dir-plan"><svg class="unit-plan-svg" viewBox="-4 -4 ' + (W + 8) + ' ' + (H + 8) + '" role="img" aria-label="' +
      esc(t('Áreas registrales reales · distribución interior esquemática', 'Real registered areas · schematic interior layout')) + '">' +
      '<rect class="up-plate" x="-4" y="-4" width="' + (W + 8) + '" height="' + (H + 8) + '"/><rect class="up-out" x="0" y="0" width="' + W + '" height="' + H + '"/>' +
      inner +
      '</svg><span class="dir-code">' + esc(code(u)) + '</span></div>';
  }
  function card(u) {
    return '<article class="dir-card unit-card" data-code="' + code(u) + '" tabindex="0" role="button" aria-label="' + esc(name(u)) + ' — ' + esc(t('ver plano 3D', 'view 3D plan')) + '">' + planSVG(u) + '<h5>' + esc(name(u)) + '</h5><p class="dir-area">' + area(u) + '</p><p class="dir-meta">' +
      esc(level(u)) + ' · ' + esc(statusLabel(u)) + '</p><p class="dir-open">' + t('Ver plano 3D', 'View 3D plan') + ' →</p></article>';
  }
  function render() {
    if (!DATA) return;
    var res = DATA.filter(function (u) { return u.type === 'residencia'; });
    var loc = DATA.filter(function (u) { return u.type === 'local'; });
    function set(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
    set('dirResGrid', res.map(card).join(''));
    set('dirComGrid', loc.map(card).join(''));
    var vac = loc.filter(function (u) { return u.status === 'vacant'; });
    var vgEl = document.getElementById('regVacGrid');
    if (vgEl) vgEl.style.display = vac.length ? '' : 'none';
    set('regVacGrid', vac.map(function (u) {
      var msg = t('Hola, me interesa el ', 'Hello, I am interested in ') + name(u) + ' (' + area(u) + ') ' +
        t('de Plaza de la Luna', 'at Plaza de la Luna');
      return '<article class="amen-card reveal in"><div><h3>' + esc(name(u)) + ' — ' + area(u) + '</h3>' +
        '<p class="dir-meta">' + t('Local disponible para alquiler. Términos con la administración / propietario.', 'Retail space available for rent. Terms with the administration / owner.') + '</p>' +
        '<a class="btn btn-gold" target="_blank" rel="noopener" href="https://wa.me/18092584867?text=' + encodeURIComponent(msg) + '">' +
        t('Consultar por WhatsApp', 'Inquire on WhatsApp') + '</a></div></article>';
    }).join(''));
    var total = DATA.reduce(function (s, u) { return s + Number(u.area_m2); }, 0);
    var levels = {}; DATA.forEach(function (u) { levels[u.level] = 1; });
    function chip(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }
    chip('statRes', res.length + t(' residencias', ' residences'));
    chip('statCom', loc.length + t(' locales comerciales', ' commercial spaces'));
    chip('statLev', Object.keys(levels).length + t(' niveles', ' levels'));
    var tot = document.getElementById('statTot');
    if (tot) { tot.textContent = total.toFixed(2) + t(' m² registrados', ' m² registered'); tot.style.display = ''; }
  }
  function openUnit(code) {
    try { history.replaceState(null, '', '#unit=' + code + '&pdl-uv=1'); } catch (e) {}
    var host = document.getElementById('pdl-3d');
    if (!host) return;
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var fresh = document.createElement('div');
    fresh.id = 'pdl-3d';
    fresh.setAttribute('style', host.getAttribute('style') || '');
    fresh.setAttribute('data-lang', lang);
    host.replaceWith(fresh);
    var tries = 0;
    (function boot() {
      if (window.PDL3D && window.THREE) { window.PDL3D.init(fresh, { unit: code, unitView: true, lang: lang }); return; }
      if (++tries < 40) setTimeout(boot, 250);
    })();
  }

  document.addEventListener('click', function (e) {
    var tEl = e.target && e.target.closest ? e.target.closest('.unit-card') : null;
    if (tEl) openUnit(tEl.getAttribute('data-code'));
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('unit-card')) {
      e.preventDefault(); openUnit(e.target.getAttribute('data-code'));
    }
  });
  function boot() {
    fetch('unit-registry.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d; window.PDL_REGISTRY = d; render(); var dm = /[#?&]unit=([A-Za-z0-9]+)/.exec((location.search || '') + (location.hash || ''));
      if (dm) { var dcode = dm[1].toUpperCase(); if (/^\d+$/.test(dcode)) dcode = 'A' + dcode;
        if (/pdl-uv=1/.test((location.search || '') + (location.hash || ''))) setTimeout(function () { openUnit(dcode); }, 700);
        else setTimeout(function () { var hh = document.getElementById('pdl-3d'); if (hh) hh.scrollIntoView(); }, 700); } })
      .catch(function () { /* registry unreachable: sections stay empty rather than showing invented data */ });
    new MutationObserver(function () { render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
