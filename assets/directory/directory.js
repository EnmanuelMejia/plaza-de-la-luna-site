/* Plaza de la Luna — area directory + things-to-do guide renderer.
   Single sources of truth: directory-data.json (verified area businesses and
   activities; every rendered field traces to a fetched public source, noted in
   each entry's private _source field, which is never rendered) and
   unit-registry.json (the plaza's own commercial spaces, rendered generically
   with the same confirm-states as the Locales section). Nothing is hardcoded:
   if a category has no verified entry, its filter chip never appears. */
(function () {
  'use strict';
  var DIR = null, REG = null, DIR_ERR = false;
  var WA = (window.PLAZA_CONFIG && window.PLAZA_CONFIG.owner && window.PLAZA_CONFIG.owner.whatsapp) || 'https://wa.me/18092584867';
  var state = { dir: { cat: 'all', q: '' }, act: { cat: 'all', q: '' } };
  var CAT_ORDER = ['restaurantes', 'supermercados', 'farmacia-salud', 'belleza', 'servicios', 'deportes', 'hoteles', 'hogar'];
  var ACT_ORDER = ['golf', 'agua-pesca', 'aventura', 'playa', 'familia', 'cultura'];

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }
  function t(es, en) { return lang() === 'en' ? en : es; }
  function pick(o) { if (!o) return ''; return lang() === 'en' ? (o.en || o.es || '') : (o.es || o.en || ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function telHref(p) { return 'tel:' + String(p || '').replace(/[^+\d]/g, ''); }

  function catLabel(id) { var c = DIR && DIR.categories && DIR.categories[id]; return c ? pick(c) : id; }
  function actLabel(id) { var c = DIR && DIR.activityCategories && DIR.activityCategories[id]; return c ? pick(c) : id; }
  function zoneLabel(id) { var z = DIR && DIR.zones && DIR.zones[id]; return z ? pick(z) : id; }

  function plazaCards() {
    if (!REG) return [];
    return REG.filter(function (u) { return u.type === 'local'; }).map(function (u) {
      var n = (String(u.sector).match(/(\d+)\s*$/) || [])[1] || '';
      var name = lang() === 'en' ? 'Retail Space No. ' + n : u.sector;
      var level = u.level;
      if (lang() === 'en') { if (/Primera/i.test(level)) level = 'Level 1'; else if (/Segunda/i.test(level)) level = 'Level 2'; else if (/Tercera/i.test(level)) level = 'Level 3'; }
      var area = Number(u.area_m2).toFixed(2) + ' m²';
      var desc;
      if (u.status === 'vacant') desc = t('Local disponible para alquiler. Términos con la administración / propietario.', 'Retail space available for rent. Terms with the administration / owner.');
      else if (u.occupant) desc = t('Negocio operando, confirmado por la administración.', 'Business operating, confirmed by the administration.');
      else desc = t('Espacio comercial de la plaza. La administración aún no ha confirmado el negocio que lo ocupa.', 'Commercial space at the plaza. The administration has not yet confirmed the business operating here.');
      var msg = t('Hola, me interesa el ', 'Hello, I am interested in ') + name + ' (' + area + ') ' + t('de Plaza de la Luna', 'at Plaza de la Luna');
      return {
        kind: 'plaza', cat: 'plaza', name: name,
        zoneLine: zoneLabel('plaza') + ' · ' + level,
        desc: desc, meta: area,
        search: norm(name + ' ' + desc + ' plaza local comercial'),
        actions: '<a class="dirc-btn dirc-btn-wa" target="_blank" rel="noopener" href="' + WA + '?text=' + encodeURIComponent(msg) + '">' + t('Disponibilidad por WhatsApp', 'Availability on WhatsApp') + '</a>'
      };
    });
  }

  function bizCard(b) {
    var acts = '';
    if (b.phone) acts += '<a class="dirc-btn dirc-btn-call" href="' + telHref(b.phone) + '">' + t('Llamar', 'Call') + '</a>';
    if (b.maps) acts += '<a class="dirc-btn" target="_blank" rel="noopener" href="' + esc(b.maps) + '">' + t('Cómo llegar', 'Directions') + '</a>';
    if (b.web) acts += '<a class="dirc-btn" target="_blank" rel="noopener" href="' + esc(b.web) + '">' + t('Sitio web', 'Website') + '</a>';
    if (b.instagram) acts += '<a class="dirc-btn" target="_blank" rel="noopener" href="' + esc(b.instagram) + '">Instagram</a>';
    var xl = b.activity ? '<a class="dirc-xlink" href="#act-' + esc(b.activity) + '">' + t('Ver la actividad', 'See the activity') + ' →</a>' : '';
    return '<article class="dirc-card" id="biz-' + esc(b.id) + '" data-cat="' + esc(b.category) + '">' +
      '<p class="dirc-cat">' + esc(catLabel(b.category)) + '</p>' +
      '<h3 class="dirc-name">' + esc(b.name) + '</h3>' +
      '<p class="dirc-zone">' + esc(zoneLabel(b.zone) + (b.where ? ' · ' + b.where : '')) + '</p>' +
      '<p class="dirc-desc">' + esc(pick(b.desc)) + '</p>' +
      (b.hours ? '<p class="dirc-hours"><span>' + t('Horario', 'Hours') + '</span> ' + esc(pick(b.hours)) + '</p>' : '') +
      (acts ? '<div class="dirc-actions">' + acts + '</div>' : '') + xl + '</article>';
  }

  function plazaCardHTML(c) {
    return '<article class="dirc-card dirc-plaza" data-cat="plaza">' +
      '<p class="dirc-cat">' + esc(zoneLabel('plaza')) + '</p>' +
      '<h3 class="dirc-name">' + esc(c.name) + '</h3>' +
      '<p class="dirc-zone">' + esc(c.zoneLine) + '</p>' +
      '<p class="dirc-desc">' + esc(c.desc) + '</p>' +
      '<p class="dirc-hours"><span>' + t('Superficie registral', 'Registered area') + '</span> ' + esc(c.meta) + '</p>' +
      '<div class="dirc-actions">' + c.actions + '</div></article>';
  }

  function actCard(a) {
    var acts = '';
    if (a.phone) acts += '<a class="dirc-btn dirc-btn-call" href="' + telHref(a.phone) + '">' + t('Llamar', 'Call') + '</a>';
    if (a.maps) acts += '<a class="dirc-btn" target="_blank" rel="noopener" href="' + esc(a.maps) + '">' + t('Cómo llegar', 'Directions') + '</a>';
    var xl = a.business ? '<a class="dirc-xlink" href="#biz-' + esc(a.business) + '">' + t('Ver la ficha en el Directorio', 'See it in the Directory') + ' →</a>' : '';
    return '<article class="dirc-card" id="act-' + esc(a.id) + '" data-cat="' + esc(a.category) + '">' +
      '<p class="dirc-cat">' + esc(actLabel(a.category)) + '</p>' +
      '<h3 class="dirc-name">' + esc(pick(a.name)) + '</h3>' +
      (a.note ? '<p class="dirc-zone">' + esc(pick(a.note)) + '</p>' : '') +
      '<p class="dirc-desc">' + esc(pick(a.desc)) + '</p>' +
      (acts ? '<div class="dirc-actions">' + acts + '</div>' : '') + xl + '</article>';
  }

  function chipsHTML(kind, items, order, labelFn) {
    var st = state[kind];
    var present = {};
    items.forEach(function (it) { present[it.cat] = (present[it.cat] || 0) + 1; });
    var html = '<button type="button" class="dirc-chip' + (st.cat === 'all' ? ' is-active' : '') + '" data-chip="all" data-kind="' + kind + '">' + t('Todos', 'All') + ' <span class="dirc-n">' + items.length + '</span></button>';
    order.forEach(function (cid) {
      if (!present[cid]) return;
      html += '<button type="button" class="dirc-chip' + (st.cat === cid ? ' is-active' : '') + '" data-chip="' + cid + '" data-kind="' + kind + '">' + esc(labelFn(cid)) + ' <span class="dirc-n">' + present[cid] + '</span></button>';
    });
    if (kind === 'dir' && present['plaza']) {
      html += '<button type="button" class="dirc-chip' + (st.cat === 'plaza' ? ' is-active' : '') + '" data-chip="plaza" data-kind="dir">' + esc(zoneLabel('plaza')) + ' <span class="dirc-n">' + present['plaza'] + '</span></button>';
    }
    return html;
  }

  function toolsHTML(kind, ph) {
    return '<div class="dirc-tools"><div class="dirc-chips" role="group" aria-label="' + esc(ph) + '"></div>' +
      '<input type="search" class="dirc-search" data-search="' + kind + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '"></div>';
  }

  function applyFilter(kind, items) {
    var st = state[kind];
    var q = norm(st.q);
    return items.filter(function (it) {
      if (st.cat !== 'all' && it.cat !== st.cat) return false;
      if (q && it.search.indexOf(q) === -1) return false;
      return true;
    });
  }

  function renderDir() {
    var host = document.getElementById('pdl-directory');
    if (!host) return;
    if (DIR_ERR) { host.innerHTML = '<p class="center narrow dirc-fallback">' + t('El directorio no está disponible en este momento.', 'The directory is unavailable right now.') + '</p>'; return; }
    if (!DIR) return;
    var plaza = plazaCards();
    var items = DIR.businesses.map(function (b) {
      return { cat: b.category, html: bizCard(b), search: norm(b.name + ' ' + pick(b.desc) + ' ' + catLabel(b.category) + ' ' + zoneLabel(b.zone) + ' ' + (b.where || '')) };
    }).concat(plaza.map(function (c) { return { cat: 'plaza', html: plazaCardHTML(c), search: c.search }; }));
    if (!host.querySelector('[data-grid="dir"]')) {
      host.innerHTML = toolsHTML('dir', t('Buscar negocios y servicios…', 'Search businesses & services…')) +
        '<div class="cards-grid dirc-grid" data-grid="dir"></div>' +
        '<p class="dirc-empty" data-empty="dir" hidden>' + t('Sin resultados para tu búsqueda.', 'No results for your search.') + '</p>' +
        '<p class="dirc-count" data-count="dir"></p>' +
        '<div class="dirc-cta"><h3>' + t('¿Tienes un negocio en la zona?', 'Run a local business?') + '</h3>' +
        '<p>' + t('Escríbenos por WhatsApp para incluir tu negocio en este directorio.', 'Message us on WhatsApp to add your business to this directory.') + '</p>' +
        '<a class="btn btn-gold" target="_blank" rel="noopener" href="' + WA + '?text=' + encodeURIComponent(t('Hola, quiero incluir mi negocio en el directorio de Plaza de la Luna.', 'Hello, I would like to list my business in the Plaza de la Luna directory.')) + '">' + t('Escribir por WhatsApp', 'Message on WhatsApp') + '</a></div>';
    }
    host.querySelector('.dirc-chips').innerHTML = chipsHTML('dir', items, CAT_ORDER, catLabel);
    var inp = host.querySelector('[data-search="dir"]');
    if (inp) { inp.placeholder = t('Buscar negocios y servicios…', 'Search businesses & services…'); if (inp.value !== state.dir.q) inp.value = state.dir.q; }
    var shown = applyFilter('dir', items);
    host.querySelector('[data-grid="dir"]').innerHTML = shown.map(function (i) { return i.html; }).join('');
    host.querySelector('[data-empty="dir"]').hidden = shown.length > 0;
    host.querySelector('[data-count="dir"]').textContent = shown.length + (lang() === 'en' ? (shown.length === 1 ? ' result' : ' results') : (shown.length === 1 ? ' resultado' : ' resultados'));
  }

  function renderAct() {
    var host = document.getElementById('pdl-todo');
    if (!host) return;
    if (DIR_ERR) { host.innerHTML = '<p class="center narrow dirc-fallback">' + t('La guía no está disponible en este momento.', 'The guide is unavailable right now.') + '</p>'; return; }
    if (!DIR) return;
    var items = DIR.activities.map(function (a) {
      return { cat: a.category, html: actCard(a), search: norm(pick(a.name) + ' ' + pick(a.desc) + ' ' + actLabel(a.category) + ' ' + pick(a.note)) };
    });
    if (!host.querySelector('[data-grid="act"]')) {
      host.innerHTML = toolsHTML('act', t('Buscar actividades…', 'Search activities…')) +
        '<div class="cards-grid dirc-grid" data-grid="act"></div>' +
        '<p class="dirc-empty" data-empty="act" hidden>' + t('Sin resultados para tu búsqueda.', 'No results for your search.') + '</p>' +
        '<p class="dirc-count" data-count="act"></p>';
    }
    host.querySelector('.dirc-chips').innerHTML = chipsHTML('act', items, ACT_ORDER, actLabel);
    var inp = host.querySelector('[data-search="act"]');
    if (inp) { inp.placeholder = t('Buscar actividades…', 'Search activities…'); if (inp.value !== state.act.q) inp.value = state.act.q; }
    var shown = applyFilter('act', items);
    host.querySelector('[data-grid="act"]').innerHTML = shown.map(function (i) { return i.html; }).join('');
    host.querySelector('[data-empty="act"]').hidden = shown.length > 0;
    host.querySelector('[data-count="act"]').textContent = shown.length + (lang() === 'en' ? (shown.length === 1 ? ' result' : ' results') : (shown.length === 1 ? ' resultado' : ' resultados'));
  }

  var lastLang = null;
  function render() {
    var L = lang();
    if (lastLang !== null && L !== lastLang) {
      ['pdl-directory', 'pdl-todo'].forEach(function (id) { var h = document.getElementById(id); if (h) h.innerHTML = ''; });
    }
    lastLang = L;
    renderDir(); renderAct();
  }

  function wire(host) {
    if (!host || host.__dircWired) return;
    host.__dircWired = true;
    host.addEventListener('click', function (e) {
      var chip = e.target && e.target.closest ? e.target.closest('[data-chip]') : null;
      if (!chip) return;
      var kind = chip.getAttribute('data-kind');
      state[kind].cat = chip.getAttribute('data-chip');
      if (kind === 'dir') renderDir(); else renderAct();
    });
    host.addEventListener('input', function (e) {
      var inp = e.target && e.target.closest ? e.target.closest('[data-search]') : null;
      if (!inp) return;
      var kind = inp.getAttribute('data-search');
      state[kind].q = inp.value;
      if (kind === 'dir') renderDir(); else renderAct();
    });
  }

  function boot() {
    wire(document.getElementById('pdl-directory'));
    wire(document.getElementById('pdl-todo'));
    var hostEl = document.getElementById('pdl-directory');
    var src = (hostEl && hostEl.getAttribute('data-data')) || 'directory-data.json';
    fetch(src, { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) { DIR = d; render(); })
      .catch(function () { DIR_ERR = true; render(); });
    fetch('unit-registry.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) { REG = d; renderDir(); })
      .catch(function () { /* registry unreachable: plaza spaces stay out rather than showing invented data */ });
    new MutationObserver(function () { render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
