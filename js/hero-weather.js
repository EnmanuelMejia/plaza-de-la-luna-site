/* Plaza de la Luna — hero × meteorology layer.
   Consumes the local-info module's weather JSON (schema pdl-local-info/1,
   hero-weather block). If the data is unavailable, stale (>3 h) or malformed,
   the hero plays PLAIN: no layer, no readout — conditions are never invented.
   Canvas/CSS only; DPR-capped; pauses off-screen and on hidden tabs;
   prefers-reduced-motion disables the animated layer (static grade only). */
(function () {
  'use strict';
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var url = hero.getAttribute('data-weather') || 'assets/local-info.json';
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var state = { data: null, raf: 0, running: false, t0: 0, glow: 0, nextGlow: 0 };

  var WORDS = {
    es: { clear: 'Despejado', partly: 'Parcialmente nublado', cloudy: 'Nublado', rain: 'Lluvia', storm: 'Tormenta', fog: 'Niebla', calm: 'calma', breeze: 'brisa', windy: 'viento', strong: 'viento fuerte', chip: 'Clima ahora en Juan Dolio' },
    en: { clear: 'Clear', partly: 'Partly cloudy', cloudy: 'Cloudy', rain: 'Rain', storm: 'Storm', fog: 'Fog', calm: 'calm', breeze: 'breeze', windy: 'windy', strong: 'strong wind', chip: 'Weather now in Juan Dolio' }
  };
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }

  function fresh(d) {
    if (!d || d.state === 'unavailable') return false;
    var ts = d.observed_at || d.updated_at || d.ts || null;
    if (!ts) return false;
    var t = Date.parse(ts);
    if (isNaN(t)) return false;
    return (Date.now() - t) <= 3 * 3600 * 1000 && (Date.now() - t) > -600000;
  }
  function norm(raw) {
    if (!raw) return null;
    var d = raw.hero_weather || raw['hero-weather'] || raw.weather || raw;
    if (!d || typeof d !== 'object') return null;
    var cond = String(d.condition_class || d.condition || '').toLowerCase();
    if (['clear', 'partly', 'cloudy', 'rain', 'storm', 'fog'].indexOf(cond) < 0) return null;
    var phase = String(d.sun_phase || d.phase || '').toLowerCase();
    if (['dawn', 'day', 'golden', 'dusk', 'night'].indexOf(phase) < 0) phase = (d.is_day === false) ? 'night' : 'day';
    var wind = String(d.wind_class || '').toLowerCase();
    if (['calm', 'breeze', 'windy', 'strong'].indexOf(wind) < 0) {
      var kmh = Number(d.wind_kmh || d.wind || 0);
      wind = kmh >= 40 ? 'strong' : kmh >= 22 ? 'windy' : kmh >= 8 ? 'breeze' : 'calm';
      d._kmh = kmh || null;
    } else if (d.wind_kmh) d._kmh = Number(d.wind_kmh);
    return { condition: cond, phase: phase, wind: wind, temp_c: (d.temp_c != null ? Number(d.temp_c) : null), kmh: d._kmh || null,
             observed_at: d.observed_at || d.updated_at || raw.updated_at || null, state: d.state || raw.state || 'ok' };
  }

  var gradeEl = null, canvas = null, ctx = null, chip = null, blobs = [], drops = [];
  function buildLayers(d) {
    gradeEl = document.createElement('div');
    gradeEl.className = 'hw-grade';
    gradeEl.setAttribute('aria-hidden', 'true');
    hero.appendChild(gradeEl);
    applyGrade(d);
    if (!RM && (d.condition !== 'clear')) {
      canvas = document.createElement('canvas');
      canvas.className = 'hw-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      hero.appendChild(canvas);
      ctx = canvas.getContext('2d');
      sizeCanvas();
      seed(d);
    }
    chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'hw-chip';
    chip.addEventListener('click', function () {
      var p = document.querySelector('[data-hw-panel]') || document.getElementById('info-local') || document.getElementById('ubicacion');
      if (p) p.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    });
    hero.appendChild(chip);
    renderChip(d);
  }
  function applyGrade(d) {
    if (!gradeEl) return;
    var g = '';
    if (d.phase === 'dawn') g = 'background:linear-gradient(180deg,rgba(255,166,118,.16),rgba(255,140,90,.05) 55%,rgba(20,30,60,.10));';
    else if (d.phase === 'golden') g = 'background:linear-gradient(180deg,rgba(255,166,66,.20),rgba(255,140,50,.06) 55%,rgba(30,20,50,.08));';
    else if (d.phase === 'dusk') g = 'background:linear-gradient(180deg,rgba(255,120,70,.12),rgba(40,30,70,.10) 60%,rgba(8,14,34,.20));';
    else if (d.phase === 'night') g = 'background:linear-gradient(180deg,rgba(5,12,32,.36),rgba(5,10,26,.22) 60%,rgba(3,8,20,.40));';
    if (d.condition === 'cloudy') g += 'background-color:rgba(52,64,78,.14);';
    if (d.condition === 'rain') g += 'background-color:rgba(38,50,66,.20);backdrop-filter:saturate(.82);';
    if (d.condition === 'storm') g += 'background-color:rgba(16,20,38,.30);';
    if (d.condition === 'fog') g += 'background-color:rgba(190,200,205,.16);';
    gradeEl.setAttribute('style', g);
  }
  function renderChip(d) {
    if (!chip) return;
    var W = WORDS[lang()];
    var parts = [];
    if (d.temp_c != null && !isNaN(d.temp_c)) parts.push(Math.round(d.temp_c) + '°C');
    parts.push(W[d.condition] || d.condition);
    parts.push(d.kmh ? Math.round(d.kmh) + ' km/h' : (W[d.wind] || d.wind));
    chip.textContent = parts.join(' · ');
    chip.setAttribute('aria-label', W.chip + ': ' + parts.join(', '));
  }
  function sizeCanvas() {
    if (!canvas) return;
    var r = hero.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(2, Math.round(r.width * dpr));
    canvas.height = Math.max(2, Math.round(r.height * dpr));
  }
  function seed(d) {
    blobs = []; drops = [];
    var W = canvas.width, H = canvas.height;
    var windF = { calm: 0.3, breeze: 0.7, windy: 1.25, strong: 2.1 }[d.wind] || 0.7;
    if (d.condition === 'cloudy' || d.condition === 'partly' || d.condition === 'storm') {
      var n = d.condition === 'partly' ? 4 : 7;
      for (var i = 0; i < n; i++) blobs.push({ x: Math.random() * W, y: Math.random() * H * 0.75, r: (0.16 + Math.random() * 0.22) * W, s: (6 + Math.random() * 10) * windF, dark: d.condition !== 'partly' || i % 2 === 0 });
    }
    if (d.condition === 'fog') {
      for (var j = 0; j < 5; j++) blobs.push({ x: Math.random() * W, y: H * (0.25 + Math.random() * 0.6), r: (0.3 + Math.random() * 0.3) * W, s: (3 + Math.random() * 5) * windF, fog: true });
    }
    if (d.condition === 'rain' || d.condition === 'storm') {
      var area = W * H, cnt = Math.min(150, Math.max(36, Math.round(area / 26000)));
      if (window.innerWidth < 700) cnt = Math.round(cnt * 0.45);
      for (var k = 0; k < cnt; k++) drops.push({ x: Math.random() * W, y: Math.random() * H, l: 11 + Math.random() * 13, v: 520 + Math.random() * 320 });
    }
    state.t0 = performance.now();
    state.nextGlow = state.t0 + 5000 + Math.random() * 6000;
  }
  function frame(now) {
    if (!state.running) return;
    var d = state.data;
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var dt = Math.min(0.05, (now - state.t0) / 1000); state.t0 = now;
    var windF = { calm: 0.3, breeze: 0.7, windy: 1.25, strong: 2.1 }[d.wind] || 0.7;
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      b.x += b.s * dt * 6;
      if (b.x - b.r > W) b.x = -b.r;
      var gr = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      if (b.fog) { gr.addColorStop(0, 'rgba(205,214,218,0.10)'); gr.addColorStop(1, 'rgba(205,214,218,0)'); }
      else if (b.dark) { gr.addColorStop(0, 'rgba(24,32,44,0.16)'); gr.addColorStop(1, 'rgba(24,32,44,0)'); }
      else { gr.addColorStop(0, 'rgba(255,246,225,0.10)'); gr.addColorStop(1, 'rgba(255,246,225,0)'); }
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
    }
    if (drops.length) {
      ctx.strokeStyle = 'rgba(190,214,235,0.42)';
      ctx.lineWidth = Math.max(1, W / 1400);
      ctx.beginPath();
      for (var k = 0; k < drops.length; k++) {
        var p = drops[k];
        p.y += p.v * dt; p.x += p.v * dt * 0.18 * windF;
        if (p.y > H) { p.y = -p.l; p.x = Math.random() * W; }
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.l * 0.18, p.y + p.l);
      }
      ctx.stroke();
    }
    if (d.condition === 'storm') {
      if (now > state.nextGlow) { state.glow = 1; state.nextGlow = now + 7000 + Math.random() * 8000; }
      if (state.glow > 0) {
        state.glow = Math.max(0, state.glow - dt * 1.4);
        var a = Math.sin(Math.min(1, state.glow) * 3.1416) * 0.10;
        var gg = ctx.createRadialGradient(W * 0.5, 0, 0, W * 0.5, 0, H * 0.8);
        gg.addColorStop(0, 'rgba(210,220,255,' + a.toFixed(3) + ')'); gg.addColorStop(1, 'rgba(210,220,255,0)');
        ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
      }
    }
    state.raf = requestAnimationFrame(frame);
  }
  function setRun(on) {
    if (!canvas) return;
    if (on && !state.running) { state.running = true; state.t0 = performance.now(); state.raf = requestAnimationFrame(frame); }
    if (!on && state.running) { state.running = false; cancelAnimationFrame(state.raf); }
  }

  fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (raw) {
    var d = norm(raw);
    if (!d || d.state === 'unavailable' || !fresh(d)) return; /* plain hero */
    state.data = d;
    buildLayers(d);
    if (canvas) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { setRun(es[0].isIntersecting && !document.hidden); }, { threshold: 0.02 }).observe(hero);
      } else setRun(true);
      document.addEventListener('visibilitychange', function () { setRun(!document.hidden); });
      var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { sizeCanvas(); seed(d); }, 220); });
    }
    new MutationObserver(function () { renderChip(d); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }).catch(function () { /* plain hero */ });
})();
