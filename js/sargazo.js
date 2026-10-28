/* Plaza de la Luna — sargassum monitor card.
   Renders the verified bulletin snapshot from assets/sargazo-data.json
   (canonical staging: C:\Hana\plaza-de-la-luna\sargazo\sargazo-data.json).
   The card always shows the published field date; it never invents readings. */
(function () {
  'use strict';
  var DATA = null;
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }
  function pick(o, base) { return o ? (lang() === 'en' ? (o[base + '_en'] || o[base + '_es']) : (o[base + '_es'] || o[base + '_en'])) : ''; }
  function fmtDate(iso) {
    var d = new Date(String(iso) + 'T12:00:00');
    if (isNaN(d.getTime())) return String(iso || '');
    try { return d.toLocaleDateString(lang() === 'en' ? 'en-US' : 'es-DO', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(iso); }
  }
  function guideFor(cat) {
    var G = { none: ['Buen día de playa', 'A good beach day'], low: ['Buen día de playa', 'A good beach day'],
      warning: ['Playa posible — algo de sargazo en la orilla', 'Beach possible — some seaweed at the shoreline'],
      medium: ['Precaución hoy: arribazones probables', 'Caution today: beachings likely'],
      high: ['Día difícil de playa: acumulaciones importantes', 'Rough beach day: heavy accumulations expected'] };
    var g = G[cat] || G.low;
    return lang() === 'en' ? g[1] : g[0];
  }
  function renderBanner(c) {
    var ban = document.getElementById('sarBanner');
    if (!ban || !c || !c.sir_category) return;
    var key = 'pdl_sar_' + c.sir_category + '_' + c.field_date;
    var dismissed = false;
    try { dismissed = sessionStorage.getItem('pdl_sar_dismissed') === key; } catch (e) {}
    if (dismissed) {
      ban.style.display = 'none';
      document.documentElement.style.setProperty('--sarh', '0px');
      return;
    }
    ban.style.display = '';
    document.documentElement.style.setProperty('--sarh', '40px');
    ban.classList.remove('sar-pending');
    ban.className = 'sar-banner ban-' + c.sir_category;
    set('sarBanLevel', pick(c, 'level'));
    set('sarBanGuide', '· ' + guideFor(c.sir_category));
    set('sarBanDate', fmtDate(c.field_date));
    var d = new Date(String(c.field_date) + 'T12:00:00');
    var short = '';
    try { short = d.toLocaleDateString(lang() === 'en' ? 'en-US' : 'es-DO', { day: 'numeric', month: 'short' }); } catch (e) { short = String(c.field_date); }
    set('sarBanDateShort', short);
    var ageDays = Math.floor((Date.now() - d.getTime()) / 86400000);
    ban.classList.toggle('sar-stale', ageDays > 2);
    var x = document.getElementById('sarBanX');
    if (x && !x._pdlBound) {
      x._pdlBound = true;
      x.addEventListener('click', function () {
        try { sessionStorage.setItem('pdl_sar_dismissed', key); } catch (e) {}
        ban.style.display = 'none';
        document.documentElement.style.setProperty('--sarh', '0px');
      });
    }
    var link = document.getElementById('sarBanLink');
    if (link && !link._pdlBound) {
      link._pdlBound = true;
      link.addEventListener('click', function (ev) {
        var target = document.getElementById('sargazo');
        if (!target) return;
        if (target.offsetParent === null && target.getClientRects().length === 0) {
          var brand = document.querySelector('#siteNav a[href="#inicio"], #siteNav .brand, #siteNav .logo');
          if (brand) { ev.preventDefault(); brand.click(); setTimeout(function () { target.scrollIntoView({ behavior: 'smooth' }); }, 450); }
        }
      });
    }
  }
  function set(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }
  function render() {
    if (!DATA) return;
    var c = DATA.current || {};
    var lvl = document.getElementById('sarLevel');
    if (lvl) { lvl.textContent = pick(c, 'level') || '—'; lvl.className = 'sar-lvl sar-lvl-' + (c.sir_category || 'unknown'); }
    set('sarDate', fmtDate(c.field_date));
    set('sarNote', pick(c, 'note'));
    var o = DATA.outlook || {};
    set('sarTrend', pick(o, 'trend'));
    set('sarOutlookDate', o.bulletin_date ? '(' + fmtDate(o.bulletin_date) + ')' : '');
    renderBanner(c);
    var hist = document.getElementById('sarHist');
    if (hist) {
      hist.innerHTML = (DATA.history || []).map(function (h) {
        var tx = lang() === 'en' ? (h.text_en || h.text_es) : (h.text_es || h.text_en);
        return '<div class="sar-hitem"><strong>' + String(h.period || '') + '</strong><p>' + String(tx || '') + '</p><span>' + String(h.source || '') + '</span></div>';
      }).join('');
    }
  }
  function boot() {
    fetch('assets/sargazo-data.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d; render(); })
      .catch(function () { /* unreachable: card keeps its honest empty state */ });
    new MutationObserver(function () { render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
