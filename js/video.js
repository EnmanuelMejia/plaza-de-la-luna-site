/* Plaza de la Luna — real-motion pieces.
   Hero = hero-2 (property aerial 2): ONE full-frame family at the master
   still's native aspect (WS0) — main video object-fit: contain over an
   ambient blurred-cover backdrop of the same video; width-picked tiers;
   HDR family only for HDR-capable clients (dynamic-range + 10-bit codec
   probe), WebM preferred on SDR, per-tier frame-0 posters, spatial
   ambience behind a user toggle (never autoplays with sound).
   Section videos keep the generic data-vid ladder. Reduced-motion / save-data:
   poster only. */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  /* ---------- generic section videos ---------- */
  function tier(video) {
    var cap = video && video.dataset && video.dataset.maxtier ? parseInt(video.dataset.maxtier, 10) : 1920;
    var w = Math.min((window.innerWidth || 1280) * (window.devicePixelRatio || 1), cap);
    if (w <= 1000) return '854';
    if (w <= 1500) return '1280';
    if (w <= 2200) return '1920';
    return '2560';
  }
  function srcFor(stem, video) {
    var v = document.createElement('video');
    var webm = v.canPlayType && v.canPlayType('video/webm; codecs="vp9"') !== '';
    return 'assets/video/' + stem + '-' + tier(video) + (webm ? '.webm' : '.mp4');
  }
  function arm(video) {
    if (!video || video.dataset.armed) return;
    video.dataset.armed = '1';
    video.src = srcFor(video.dataset.vid, video);
    video.load();
  }

  /* ---------- hero-2: full-frame family (WS0, owner order 2026-10-17) ----------
     One family at the master still's native ~3:2 aspect — no crop cuts.
     The main video renders with object-fit: contain over an ambient
     backdrop (the same video, object-fit: cover, blurred + darkened), so
     the ENTIRE photograph — sign, both buildings, lot edges — is visible
     on every screen shape, superwide to portrait phone. Tier selection
     is a width pick from this single family. HDR only when the
     capability probe passes; the HDR badge shows only when an HDR
     encode is the applied source. Universal motion floor = the smallest
     full-frame MP4. Reduced-motion / save-data: poster only (the poster
     IS frame 0 = the entire photograph). */
  function pickTier() {
    var need = (window.innerWidth || 1280) * Math.min(window.devicePixelRatio || 1, 2.6);
    if (need <= 1100) return '854';
    if (need <= 1500) return '1280';
    if (need <= 2150) return '1920';
    if (need <= 3400) return '2560';
    return '5120';
  }
  var HDR_TIERS = { '5120': 1, '2560': 1, '1920': 1 };
  function hdrSrc(t) {
    if (!HDR_TIERS[t]) return null;
    if (!window.matchMedia || !window.matchMedia('(dynamic-range: high)').matches) return null;
    var v = document.createElement('video');
    if (v.canPlayType && v.canPlayType('video/mp4; codecs="av01.0.08M.10.0.112.09.16.09.0"')) return 'assets/video/property-hero2-hdr_' + t + '_av1.mp4';
    if (v.canPlayType && v.canPlayType('video/mp4; codecs="hvc1.1.6.L150.90"')) return 'assets/video/property-hero2-hdr_' + t + '.mp4';
    if (t !== '5120' && v.canPlayType && v.canPlayType('video/webm; codecs="vp9.2"')) return 'assets/video/property-hero2-hdr_' + t + '.webm';
    return null;
  }
  function armHero(hero) {
    var t = pickTier();
    hero.poster = 'assets/video/property-hero2_poster_' + t + '.jpg';
    hero.muted = true;
    var bg = document.getElementById('heroVideoBg');
    if (reduced || saveData) {
      /* poster-only states: strip autoplay + sources, keep the full-frame
         poster visible (the .on class lifts the video layer's opacity) */
      hero.removeAttribute('autoplay');
      hero.removeAttribute('src');
      hero.querySelectorAll('source').forEach(function (s) { s.remove(); });
      hero.classList.add('on');
      hero.load();
      if (bg) bg.remove();
      return;
    }
    var src = hdrSrc(t);
    var badge = document.getElementById('heroHdrBadge');
    var srcIsHdr = !!src;
    if (!src) {
      var v = document.createElement('video');
      var webm = v.canPlayType && v.canPlayType('video/webm; codecs="vp9"') !== '';
      src = 'assets/video/property-hero2_' + t + (webm ? '.webm' : '.mp4');
    }
    hero.dataset.armed = '1';
    hero.addEventListener('canplay', function () { hero.classList.add('on'); });
    var FLOOR = 'assets/video/property-hero2_854.mp4';
    function setBg(s) {
      if (!bg) return;
      bg.src = s; bg.load();
      var bp = bg.play && bg.play(); if (bp && bp.catch) bp.catch(function () {});
    }
    function tryPlay() {
      var p = hero.play && hero.play();
      if (p && p.catch) p.catch(function () {
        if ((hero.currentSrc || '').indexOf('property-hero2_854.') < 0) { hero.src = FLOOR; hero.load(); setBg(FLOOR); tryPlay(); }
        else {
          var kick = function () { document.removeEventListener('pointerdown', kick); var q = hero.play(); if (q && q.catch) q.catch(function () {}); };
          document.addEventListener('pointerdown', kick);
        }
      });
    }
    if ((hero.currentSrc || '').indexOf(src) < 0 && hero.getAttribute('src') !== src) { hero.src = src; hero.load(); }
    setBg(src);
    /* HDR badge shows only when the HDR encode is the applied source. */
    if (badge && srcIsHdr && (hero.getAttribute('src') === src || (hero.currentSrc || '').indexOf('-hdr_') >= 0)) badge.hidden = false;
    tryPlay();
  }

  /* ---------- spatial ambience toggle (user-gated, persisted) ---------- */
  function initSound() {
    var btn = document.getElementById('heroSound'), au = document.getElementById('heroAmb');
    if (!btn || !au) return;
    var on = false, fadeT = null;
    function fade(to, done) {
      clearInterval(fadeT);
      var from = au.volume, t0 = performance.now();
      fadeT = setInterval(function () {
        var k = Math.min(1, (performance.now() - t0) / 1100);
        au.volume = from + (to - from) * k;
        if (k >= 1) { clearInterval(fadeT); if (done) done(); }
      }, 60);
    }
    function start() {
      if (on) return;
      on = true;
      btn.setAttribute('aria-pressed', 'true'); btn.classList.add('on');
      try { localStorage.setItem('pdlHeroSound', '1'); } catch (e) {}
      au.volume = 0;
      var p = au.play && au.play();
      if (p && p.then) p.then(function () { fade(0.9); }).catch(function () { fade(0.9); });
      else fade(0.9);
    }
    function stop() {
      if (!on) return;
      on = false;
      btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('on');
      try { localStorage.setItem('pdlHeroSound', '0'); } catch (e) {}
      fade(0, function () { au.pause(); });
    }
    btn.addEventListener('click', function () { if (on) stop(); else start(); });
    var saved = null;
    try { saved = localStorage.getItem('pdlHeroSound'); } catch (e) {}
    if (saved === '1') {
      btn.setAttribute('aria-pressed', 'true'); btn.classList.add('on');
      var kick = function () {
        document.removeEventListener('pointerdown', kick);
        document.removeEventListener('keydown', kick);
        start();
      };
      document.addEventListener('pointerdown', kick);
      document.addEventListener('keydown', kick);
    }
  }

  function init() {
    var hero = document.getElementById('heroVideo');
    if (hero) armHero(hero);
    initSound();
    var rest = document.querySelectorAll('video[data-vid]:not(#heroVideo)');
    if ('IntersectionObserver' in window && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            arm(e.target);
            var pp = e.target.play && e.target.play();
            if (pp && pp.catch) pp.catch(function () {});
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '300px' });
      rest.forEach(function (v) { io.observe(v); });
    } else {
      rest.forEach(function (v) { v.setAttribute('controls', 'controls'); });
    }
  }
  function armOwn() {
    document.querySelectorAll('video.own-vid').forEach(function (v) {
      var cell = v.closest('.gal-cell');
      if (!cell) return;
      v.addEventListener('play', function () { cell.classList.add('playing'); });
      v.addEventListener('pause', function () { cell.classList.remove('playing'); });
      v.addEventListener('ended', function () { cell.classList.remove('playing'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armOwn);
  else armOwn();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
