/* Plaza de la Luna — COE alert strip (site header, under the seaweed banner).
   Renders ONLY when data.alerts.strip.active is true in assets/local-info.json
   (the pdl-local-info/1 contract). COE level colors are used as published
   (verde / amarilla / roja) — never remapped. When inactive, renders nothing. */
(function () {
  'use strict';
  fetch('assets/local-info.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var s = d && d.alerts && d.alerts.strip;
    if (!s || s.active !== true) return;
    var en = document.documentElement.lang === 'en';
    var bar = document.createElement('div');
    bar.className = 'alert-strip alert-' + String(s.level || '').toLowerCase();
    bar.setAttribute('role', 'alert');
    var lvl = document.createElement('strong');
    lvl.className = 'alert-lvl';
    lvl.textContent = (en ? 'COE alert · ' : 'Alerta COE · ') + String(s.level || '').toUpperCase();
    var ttl = document.createElement('span');
    ttl.className = 'alert-title';
    ttl.textContent = s.title || '';
    bar.appendChild(lvl);
    bar.appendChild(ttl);
    if (s.issued) {
      var dt = document.createElement('span');
      dt.className = 'alert-date';
      try { dt.textContent = new Date(s.issued).toLocaleDateString(en ? 'en-US' : 'es-DO', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { dt.textContent = ''; }
      bar.appendChild(dt);
    }
    if (s.source_url) {
      var a = document.createElement('a');
      a.href = s.source_url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = en ? 'COE source' : 'Fuente COE';
      bar.appendChild(a);
    }
    document.body.appendChild(bar);
    document.documentElement.classList.add('alert-on');
  }).catch(function () { /* no strip without data */ });
})();
