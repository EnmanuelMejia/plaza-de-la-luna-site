/* Plaza de la Luna — seaweed 3D monitor bootstrap.
   The module's own auto-init sets its _pdlswInit flag before calling init(),
   whose guard then returns without building (lane bug, reported). This site
   bootstrap clears the stale flag and initializes explicitly with the
   canonical data contract — the same sargazo-data.json the banner reads. */
(function () {
  'use strict';
  function boot() {
    var el = document.getElementById('pdl-sargazo3d');
    if (!el || !window.PDLSargazo3D) return;
    if (el._pdlswInit && !el._pdlswCtl) { try { delete el._pdlswInit; } catch (e) { el._pdlswInit = false; } }
    window.PDLSargazo3D.init(el, {
      dataUrl: 'assets/sargazo-data.json',
      baseUrl: 'assets/img/coast-base.jpg',
      mapBase: ''
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
