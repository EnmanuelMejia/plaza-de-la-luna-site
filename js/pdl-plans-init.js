/* Plaza de la Luna — standalone per-unit 3D plans explorer (Planos section).
   External file (site CSP bans inline scripts). Data: the 3D modules' own
   privacy-scrubbed registry extract. */
(function () {
  'use strict';
  function boot() {
    var host = document.getElementById('pdl-plans');
    if (!host || !window.PDLPlans) return;
    fetch('assets/3d/unit-registry.json').then(function (r) { return r.json(); }).then(function (raw) {
      var units = (raw.units || raw).map(window.PDLPlans.normUnit);
      if (!units.length) return;
      var lang = document.documentElement.lang === 'en' ? 'en' : 'es';
      var ctl = window.PDLPlans.init(host, { lang: lang, registryUrl: 'assets/3d/unit-registry.json' });
      var picker = document.getElementById('pdlPlansPicker');
      units.forEach(function (u, i) {
        var b = document.createElement('button');
        b.type = 'button';
        if (i === 0) b.className = 'on';
        b.textContent = u.code;
        b.addEventListener('click', function () {
          picker.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          ctl.show(window.PDLPlans.defForUnit(u), u);
        });
        picker.appendChild(b);
      });
      ctl.show(window.PDLPlans.defForUnit(units[0]), units[0]);
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
