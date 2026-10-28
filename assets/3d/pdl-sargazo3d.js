/* Plaza de la Luna — Monitor de Sargazo 3D / 3D Sargassum Monitor.
   Interactive 3D coastal view of the DR south coast around Juan Dolio.
   Base imagery: Esri World Imagery (attribution: Esri, Maxar, Earthstar
   Geographics). Risk layer: NOAA CoastWatch / AOML Sargassum Inundation
   Risk (SIR v1.5), rendered ONLY from sargazo-data.json (schema
   pdl-sargazo/1) — the same contract the banner and monitor card read.
   The band is the published field's REGIONAL coastal classification
   (each SIR coastal pixel summarizes a 50–100 km neighborhood); no
   synthetic mats, no pinpoint density is drawn or implied.
   Requires: three.min.js (r128, self-hosted) loaded before this file. */
(function () {
  'use strict';

  /* ---------- geography constants (Esri base texture registration) ---------- */
  var EXT = { W: -70.45, E: -68.80, S: 18.02, N: 18.88 };   // texture extent (deg)
  var TEX_W = 2048, TEX_H = 1125;                            // coast-base.jpg px
  var PLANE_W = 100, PLANE_D = 100 * TEX_H / TEX_W;          // world units
  /* Offshore band centerline, traced on the stitched Esri base (build/coast-lines.json) */
  var RIBBON = [[-70.45,18.386],[-70.351,18.3826],[-70.2602,18.3628],[-70.2025,18.3723],
    [-70.12,18.3877],[-70.0293,18.4118],[-69.9385,18.4222],[-69.856,18.423],[-69.79,18.4247],
    [-69.724,18.3989],[-69.6613,18.3714],[-69.6085,18.3903],[-69.5508,18.38],[-69.4847,18.38],
    [-69.427,18.3903],[-69.3528,18.4024],[-69.295,18.4136],[-69.2373,18.4041],[-69.1713,18.3938],
    [-69.0887,18.386],[-69.0062,18.3791],[-68.9237,18.3748],[-68.8412,18.3697],[-68.8,18.3619]];
  var CITIES = [
    { es: 'Santo Domingo', en: 'Santo Domingo', lng: -69.955, lat: 18.478, min: 0 },
    { es: 'Boca Chica', en: 'Boca Chica', lng: -69.608, lat: 18.466, min: 620 },
    { es: 'San Pedro de Macorís', en: 'San Pedro de Macorís', lng: -69.298, lat: 18.462, min: 0 },
    { es: 'La Romana', en: 'La Romana', lng: -68.968, lat: 18.442, min: 620 }
  ];
  var BANNER_HEX = { green: '#35a852', yellow: '#f2c230', orange: '#ef8f2e', red: '#e23b2e' };
  var SCALE_ORDER = ['none_reported', 'low', 'warning', 'medium', 'high'];

  var STR = {
    es: { title: 'Monitor de sargazo en 3D', legend: 'Riesgo de arribazón — SIR', current: 'Actual',
      level: 'Nivel del sector', sirCat: 'Categoría SIR', obs: 'Observación', trend: 'Tendencia',
      guide: 'Qué significa para la playa', also: 'También en esta costa', method: 'Método',
      source: 'Fuente', outlookSrc: 'Perspectiva', history: 'Historial de boletines',
      loading: 'Cargando el campo satelital…', fail: 'No se pudo cargar el boletín verificado; no se muestra ningún nivel sin datos.',
      hint: 'Arrastra para girar · rueda o pellizca para acercar', plaza: 'Plaza de la Luna · Juan Dolio',
      fieldCap: 'Campo SIR publicado (Antillas Mayores)', baseAttr: 'Base satelital' },
    en: { title: '3D Sargassum Monitor', legend: 'Beaching risk — SIR', current: 'Current',
      level: 'Sector level', sirCat: 'SIR category', obs: 'Observation', trend: 'Trend',
      guide: 'What it means for the beach', also: 'Also on this coast', method: 'Method',
      source: 'Source', outlookSrc: 'Outlook', history: 'Bulletin history',
      loading: 'Loading the satellite field…', fail: 'The verified bulletin could not be loaded; no level is shown without data.',
      hint: 'Drag to orbit · scroll or pinch to zoom', plaza: 'Plaza de la Luna · Juan Dolio',
      fieldCap: 'Published SIR field (Greater Antilles)', baseAttr: 'Satellite base' }
  };
  var GUIDE = { /* plain-language beach guidance per SIR category (same copy as the site banner) */
    none_reported: ['Buen día de playa', 'A good beach day'],
    low: ['Buen día de playa', 'A good beach day'],
    warning: ['Playa posible — algo de sargazo en la orilla', 'Beach possible — some seaweed at the shoreline'],
    medium: ['Precaución hoy: arribazones probables', 'Caution today: beachings likely'],
    high: ['Día difícil de playa: acumulaciones importantes', 'Rough beach day: heavy accumulations expected']
  };

  function mercX(lng) { return (lng + 180) / 360; }
  function mercY(lat) { var r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2; }
  var MX0 = mercX(EXT.W), MX1 = mercX(EXT.E), MY0 = mercY(EXT.N), MY1 = mercY(EXT.S);
  function worldOf(lng, lat) {
    var fx = (mercX(lng) - MX0) / (MX1 - MX0);
    var fy = (mercY(lat) - MY0) / (MY1 - MY0);
    return { x: (fx - 0.5) * PLANE_W, z: (fy - 0.5) * PLANE_D, fx: fx, fy: fy };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function reducedMotion() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  function init(el, opts) {
    if (el._pdlswInit) return el._pdlswCtl; /* one instance per container */
    el._pdlswInit = true;
    opts = opts || {};
    var dataUrl = opts.dataUrl || 'sargazo-data.json';
    var baseUrl = opts.baseUrl || 'assets/coast-base.jpg';
    var lang = opts.lang || (document.documentElement.lang === 'en' ? 'en' : 'es');
    var still = !!opts.still;
    var DATA = null, loadFailed = false;

    el.innerHTML =
      '<div class="pdlsw-wrap">' +
        '<div class="pdlsw-stage">' +
          '<div class="pdlsw-gl"></div>' +
          '<div class="pdlsw-labels"></div>' +
          '<div class="pdlsw-legend"><h4></h4><div class="pdlsw-leg-rows"></div><p class="pdlsw-leg-meta"></p></div>' +
          '<div class="pdlsw-hint"></div>' +
          '<div class="pdlsw-attr"></div>' +
          '<div class="pdlsw-loading"><span></span></div>' +
          '<div class="pdlsw-fallback" hidden><img alt=""><p></p></div>' +
        '</div>' +
        '<aside class="pdlsw-panel"></aside>' +
        '<div class="pdlsw-history"><h4></h4><div class="pdlsw-hist-row"></div></div>' +
      '</div>';
    /* container-driven layout: narrow containers stack even on wide viewports */
    var wrapEl = el.querySelector('.pdlsw-wrap');
    function fitWrap() { var w = el.clientWidth || 0; wrapEl.classList.toggle('pdlsw-narrow', w > 0 && w < 900); }
    if (window.ResizeObserver) new ResizeObserver(fitWrap).observe(el);
    fitWrap();
    var stage = el.querySelector('.pdlsw-stage');
    var glBox = el.querySelector('.pdlsw-gl');
    var labelsBox = el.querySelector('.pdlsw-labels');
    var legendBox = el.querySelector('.pdlsw-legend');
    var panel = el.querySelector('.pdlsw-panel');
    var histBox = el.querySelector('.pdlsw-history');
    var loadingEl = el.querySelector('.pdlsw-loading');
    var fallbackEl = el.querySelector('.pdlsw-fallback');
    function T() { return STR[lang] || STR.es; }
    function pick(o, base) { return !o ? '' : (lang === 'en' ? (o[base + '_en'] || o[base + '_es'] || '') : (o[base + '_es'] || o[base + '_en'] || '')); }
    function fmtDate(iso) {
      var d = new Date(String(iso) + 'T12:00:00');
      if (isNaN(d.getTime())) return String(iso || '');
      try { return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-DO', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(iso); }
    }
    function catColor(cat) {
      var sm = (DATA && DATA.scale_map) || {};
      var row = sm[cat];
      return (row && BANNER_HEX[row.banner_color]) || '#8fa3a8';
    }

    /* ---------------- text / panel rendering (all data from the JSON) ---------------- */
    function renderTexts() {
      var t = T();
      el.querySelector('.pdlsw-hint').textContent = t.hint;
      el.querySelector('.pdlsw-attr').textContent = t.baseAttr + ': Esri, Maxar, Earthstar Geographics · NOAA CoastWatch / AOML + USF';
      loadingEl.querySelector('span').textContent = t.loading;
      legendBox.querySelector('h4').textContent = t.legend;
      histBox.querySelector('h4').textContent = t.history;
      if (!DATA) {
        if (loadFailed) renderPanelFail();
        else panel.innerHTML = '<h3>' + esc(t.title) + '</h3><p class="pdlsw-note">' + esc(t.loading) + '</p>';
        histBox.style.display = 'none';
        return;
      }
      var c = DATA.current || {}, sm = DATA.scale_map || {}, cat = c.sir_category || '';
      /* legend rows from scale_map */
      legendBox.querySelector('.pdlsw-leg-rows').innerHTML = SCALE_ORDER.map(function (k) {
        var r = sm[k]; if (!r) return '';
        var lab = lang === 'en' ? (r.site_en || r.site_es) : (r.site_es || r.site_en);
        return '<div class="pdlsw-leg-row' + (k === cat ? ' is-current' : '') + '">' +
          '<i style="background:' + (BANNER_HEX[r.banner_color] || '#8fa3a8') + '"></i><span>' + esc(lab) + '</span>' +
          (k === cat ? '<b>' + esc(t.current) + '</b>' : '') + '</div>';
      }).join('');
      legendBox.querySelector('.pdlsw-leg-meta').textContent =
        pick(c, 'observation_label') + ': ' + fmtDate(c.observation_date || c.field_date) + ' · ' + (c.source_name || '');
      /* detail panel */
      var o = DATA.outlook || {};
      var mapRel = String(c.map_image || '');
      var mapUrl = opts.mapBase ? opts.mapBase + mapRel.split('/').pop() : mapRel;
      var g = GUIDE[cat] || GUIDE.low;
      var html = '';
      html += '<h3>' + esc(t.title) + '</h3><p class="pdlsw-sector">' + esc(pick(DATA.sector, 'name')) + '</p>';
      html += '<div class="pdlsw-level"><i style="background:' + catColor(cat) + '"></i><div>' +
        '<span class="pdlsw-level-lab">' + esc(t.level) + '</span>' +
        '<strong>' + esc(pick(c, 'level') || '—') + '</strong>' +
        '<span class="pdlsw-sircat">' + esc(t.sirCat) + ': ' + esc(cat || '—') + ' · ' + esc(fmtDate(c.field_date)) + '</span></div></div>';
      html += '<p class="pdlsw-guide"><b>' + esc(t.guide) + ':</b> ' + esc(lang === 'en' ? g[1] : g[0]) + '</p>';
      if (pick(c, 'also_present')) html += '<p class="pdlsw-also"><b>' + esc(t.also) + ':</b> ' + esc(pick(c, 'also_present')) + '</p>';
      if (pick(c, 'note')) html += '<p class="pdlsw-note">' + esc(pick(c, 'note')) + '</p>';
      html += '<dl class="pdlsw-dl">' +
        '<dt>' + esc(t.obs) + '</dt><dd>' + esc(pick(c, 'observation_label')) + ' — ' + esc(fmtDate(c.observation_date || c.field_date)) + '</dd>' +
        '<dt>' + esc(t.trend) + '</dt><dd>' + esc(pick(o, 'trend')) + (o.bulletin_date ? ' (' + esc(fmtDate(o.bulletin_date)) + ')' : '') + '</dd></dl>';
      if (pick(o, 'summary')) html += '<p class="pdlsw-sum">' + esc(pick(o, 'summary')) + '</p>';
      if (mapUrl) html += '<figure class="pdlsw-fig"><img src="' + esc(mapUrl) + '" alt="' + esc(t.fieldCap) + '" loading="lazy">' +
        '<figcaption>' + esc(c.map_credit || t.fieldCap) + '</figcaption></figure>';
      if (c.sampling && c.sampling.method) html += '<p class="pdlsw-method"><b>' + esc(t.method) + ':</b> ' + esc(c.sampling.method) + '</p>';
      html += '<p class="pdlsw-disc">' + esc(pick(DATA, 'disclaimer')) + '</p>';
      html += '<p class="pdlsw-src">' + esc(t.source) + ': ' +
        (c.source_url ? '<a href="' + esc(c.source_url) + '" target="_blank" rel="noopener">' + esc(c.source_name || c.source_url) + '</a>' : esc(c.source_name || '')) +
        (o.source_url ? '<br>' + esc(t.outlookSrc) + ': <a href="' + esc(o.source_url) + '" target="_blank" rel="noopener">' + esc(o.source_name || o.source_url) + '</a>' : '') + '</p>';
      panel.innerHTML = html;
      /* history strip */
      histBox.querySelector('.pdlsw-hist-row').innerHTML = (DATA.history || []).map(function (h) {
        var tx = lang === 'en' ? (h.text_en || h.text_es) : (h.text_es || h.text_en);
        return '<div class="pdlsw-hitem"><strong>' + esc(h.period || '') + '</strong><p>' + esc(tx || '') + '</p><span>' + esc(h.source || '') + '</span></div>';
      }).join('');
      histBox.style.display = (DATA.history && DATA.history.length) ? '' : 'none';
      if (scene) { scene.setRibbonColor(catColor(cat)); }
    }
    function renderPanelFail() {
      panel.innerHTML = '<h3>' + esc(T().title) + '</h3><p class="pdlsw-fail">' + esc(T().fail) + '</p>';
      histBox.style.display = 'none';
    }

    /* ---------------- 3D scene ---------------- */
    var scene = null;
    function buildScene() {
      if (typeof THREE === 'undefined') return null;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      } catch (e) { return null; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x0a2f34, 1);
      glBox.appendChild(renderer.domElement);
      var sc = new THREE.Scene();
      sc.fog = new THREE.Fog(0x0a2f34, 150, 300);
      var cam = new THREE.PerspectiveCamera(42, 1, 0.1, 600);
      sc.add(new THREE.AmbientLight(0xffffff, 0.75));
      var dl = new THREE.DirectionalLight(0xfff2d8, 0.7); dl.position.set(-40, 80, 30); sc.add(dl);

      /* base imagery diorama */
      var tex = new THREE.TextureLoader().load(baseUrl, function () { loadingEl.style.display = 'none'; },
        undefined, function () { showFallback(); });
      tex.anisotropy = 4;
      var ground = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_D),
        new THREE.MeshBasicMaterial({ map: tex }));
      ground.rotation.x = -Math.PI / 2;
      sc.add(ground);
      var plinth = new THREE.Mesh(new THREE.BoxGeometry(PLANE_W + 3, 1.8, PLANE_D + 3),
        new THREE.MeshStandardMaterial({ color: 0x0d3a3e, roughness: 0.9 }));
      plinth.position.y = -0.95; sc.add(plinth);
      var seaFloor = new THREE.Mesh(new THREE.PlaneGeometry(700, 700),
        new THREE.MeshBasicMaterial({ color: 0x08262b }));
      seaFloor.rotation.x = -Math.PI / 2; seaFloor.position.y = -1.9; sc.add(seaFloor);

      /* risk band (color set from the JSON once loaded) */
      function ribbonMesh(halfWidth, y, opacity, lngRange) {
        var pts = RIBBON.map(function (p) { var w = worldOf(p[0], p[1]); return new THREE.Vector3(w.x, y, w.z); });
        var curve = new THREE.CatmullRomCurve3(pts);
        var SEG = 240, samples = curve.getSpacedPoints(SEG);
        var lngs = samples.map(function (v) {
          var fx = v.x / PLANE_W + 0.5;
          return EXT.W + (fx * (EXT.E - EXT.W)); /* approx inverse (x is Mercator-linear) */
        });
        var pos = [], uv = [], idx = [];
        for (var i = 0; i <= SEG; i++) {
          var p = samples[i];
          var tan = curve.getTangent(i / SEG); tan.y = 0; tan.normalize();
          var nx = -tan.z, nz = tan.x;
          pos.push(p.x + nx * halfWidth, y, p.z + nz * halfWidth, p.x - nx * halfWidth, y, p.z - nz * halfWidth);
          uv.push(i / SEG, 1, i / SEG, 0);
          if (i < SEG) { var a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        /* alpha profile painted on a canvas: length x cross-section */
        var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128;
        var cx = cv.getContext('2d');
        var img = cx.createImageData(1024, 128);
        for (var X = 0; X < 1024; X++) {
          var u = X / 1023, lng = lngs[Math.min(SEG, Math.round(u * SEG))];
          var inRange = !lngRange || (lng >= lngRange[0] && lng <= lngRange[1]);
          var endFade = Math.min(1, Math.min(u, 1 - u) / 0.035);
          var la = inRange ? endFade : 0;
          for (var Y = 0; Y < 128; Y++) {
            var v = Y / 127;
            var cross = Math.pow(Math.sin(Math.PI * v), 0.65);
            var a = Math.round(255 * la * cross);
            var k = (Y * 1024 + X) * 4;
            img.data[k] = 255; img.data[k + 1] = 255; img.data[k + 2] = 255; img.data[k + 3] = a;
          }
        }
        cx.putImageData(img, 0, 0);
        var alphaTex = new THREE.CanvasTexture(cv);
        var mat = new THREE.MeshBasicMaterial({ color: 0x8fa3a8, transparent: true, opacity: opacity,
          alphaMap: alphaTex, depthWrite: false, side: THREE.DoubleSide });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.renderOrder = 2;
        sc.add(mesh);
        return mat;
      }
      var plaza = (DATA && DATA.current && DATA.current.sampling) || { sector_lat: 18.4279366, sector_lng: -69.4099935 };
      var pLng = (DATA && DATA.sector && DATA.sector.lng) || plaza.sector_lng || -69.4099935;
      var pLat = (DATA && DATA.sector && DATA.sector.lat) || plaza.sector_lat || 18.4279366;
      var bandMat = ribbonMesh(1.5, 0.55, 0.62, null);
      var glowMat = ribbonMesh(3.1, 0.5, 0.30, null);
      var coreMat = ribbonMesh(0.9, 0.62, 0.95, [pLng - 0.5, pLng + 0.5]);

      /* plaza marker */
      var pw = worldOf(pLng, pLat);
      var marker = new THREE.Group();
      var disc = new THREE.Mesh(new THREE.CircleGeometry(1.45, 40),
        new THREE.MeshBasicMaterial({ color: 0xc6a15b, transparent: true, opacity: 0.9, depthWrite: false }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.6; marker.add(disc);
      var ringGeo = new THREE.RingGeometry(1.5, 1.78, 48);
      var rings = [];
      for (var ri = 0; ri < 2; ri++) {
        var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xc6a15b, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 0.6; ring.userData.phase = ri * 0.5;
        marker.add(ring); rings.push(ring);
      }
      var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 8.5, 10, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xc6a15b, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      beam.position.y = 4.8; marker.add(beam);
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14),
        new THREE.MeshStandardMaterial({ color: 0xc6a15b, emissive: 0x8a6d2f, roughness: 0.35, metalness: 0.4 }));
      head.position.y = 9.1; marker.add(head);
      marker.position.set(pw.x, 0, pw.z);
      sc.add(marker);

      /* projected HTML labels */
      var chipData = [{ pos: new THREE.Vector3(pw.x, 9.9, pw.z), plaza: true, es: T().plaza, en: T().plaza }];
      CITIES.forEach(function (c) { var w = worldOf(c.lng, c.lat); chipData.push({ pos: new THREE.Vector3(w.x, 1.2, w.z), es: c.es, en: c.en, min: c.min }); });
      var chips = chipData.map(function (c) {
        var d = document.createElement('div');
        d.className = 'pdlsw-chip' + (c.plaza ? ' is-plaza' : '');
        d.textContent = lang === 'en' ? c.en : c.es;
        labelsBox.appendChild(d);
        return { el: d, c: c };
      });

      /* camera + custom orbit controls */
      var RM = reducedMotion() || still;
      var view = { theta: -0.10, phi: 1.05, radius: 60, tx: 9, tz: 1 };
      var goal = { theta: view.theta, phi: view.phi, radius: view.radius, tx: view.tx, tz: view.tz };
      var interacted = false;
      function applyCam() {
        var sp = Math.sin(view.phi), y = Math.cos(view.phi);
        cam.position.set(view.tx + view.radius * sp * Math.sin(view.theta), view.radius * y,
          view.tz + view.radius * sp * Math.cos(view.theta));
        cam.lookAt(view.tx, 0, view.tz);
      }
      var pointers = {}, pinchD = 0;
      var cv = renderer.domElement;
      cv.style.touchAction = 'none';
      cv.addEventListener('pointerdown', function (e) { pointers[e.pointerId] = { x: e.clientX, y: e.clientY }; interacted = true; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', function (e) {
        var p = pointers[e.pointerId]; if (!p) return;
        var dx = e.clientX - p.x, dy = e.clientY - p.y;
        var ids = Object.keys(pointers);
        if (ids.length === 1) {
          if (e.shiftKey || e.buttons === 4 || e.buttons === 2) {
            goal.tx = Math.max(-35, Math.min(40, goal.tx - dx * 0.09));
            goal.tz = Math.max(-16, Math.min(20, goal.tz - dy * 0.09));
          } else {
            goal.theta = Math.max(-1.0, Math.min(1.0, goal.theta - dx * 0.005));
            goal.phi = Math.max(0.5, Math.min(1.32, goal.phi - dy * 0.004));
          }
        }
        p.x = e.clientX; p.y = e.clientY;
        if (ids.length === 2) {
          var a = pointers[ids[0]], b = pointers[ids[1]];
          var d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinchD > 0) goal.radius = Math.max(26, Math.min(130, goal.radius * pinchD / d));
          pinchD = d;
        }
      });
      function release(e) { delete pointers[e.pointerId]; if (!Object.keys(pointers).length) pinchD = 0; }
      cv.addEventListener('pointerup', release);
      cv.addEventListener('pointercancel', release);
      cv.addEventListener('wheel', function (e) { e.preventDefault(); interacted = true;
        goal.radius = Math.max(26, Math.min(130, goal.radius * (e.deltaY > 0 ? 1.12 : 0.89))); }, { passive: false });
      cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

      var inView = false, raf = null, t0 = performance.now();
      function frame(now) {
        raf = requestAnimationFrame(frame);
        if (!inView || document.hidden) return;
        var t = (now - t0) / 1000;
        if (!interacted && !RM) goal.theta += 0.00016 * 16.7;
        var k = RM ? 1 : 0.085;
        view.theta += (goal.theta - view.theta) * k;
        view.phi += (goal.phi - view.phi) * k;
        view.radius += (goal.radius - view.radius) * k;
        view.tx += (goal.tx - view.tx) * k;
        view.tz += (goal.tz - view.tz) * k;
        applyCam();
        if (!RM) {
          var ph = (t * 0.45) % 1;
          rings.forEach(function (r) {
            var p = (ph + r.userData.phase) % 1;
            var s = 1 + p * 0.9;
            r.scale.set(s, s, 1);
            r.material.opacity = 0.75 * (1 - p);
          });
          bandMat.opacity = 0.62 + 0.06 * Math.sin(t * 0.6);
          coreMat.opacity = 0.95;
        } else {
          rings.forEach(function (r, i) { if (i === 0) { r.scale.set(1.3, 1.3, 1); r.material.opacity = 0.8; } else { r.material.opacity = 0; } });
        }
        renderer.render(sc, cam);
        /* labels */
        var w = glBox.clientWidth, h = glBox.clientHeight;
        chips.forEach(function (ch) {
          if (ch.c.min && w < ch.c.min) { ch.el.style.display = 'none'; return; }
          var v = ch.c.pos.clone().project(cam);
          if (v.z > 1 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05) { ch.el.style.display = 'none'; return; }
          ch.el.style.display = '';
          ch.el.style.transform = 'translate(-50%,-135%) translate(' + ((v.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-v.y * 0.5 + 0.5) * h).toFixed(1) + 'px)';
        });
      }
      function baseRadius() {
        var w = glBox.clientWidth || 640, h = glBox.clientHeight || 420, a = w / h;
        if (w < 560) return 84;            /* phones: widen so the sector reads whole */
        if (a >= 2.4) return 47;           /* ultrawide: sit closer */
        if (a >= 1.9) return 53;
        return 60;
      }
      function resize() {
        var w = glBox.clientWidth || 640, h = glBox.clientHeight || 420;
        renderer.setSize(w, h, false);
        cam.aspect = w / h; cam.updateProjectionMatrix();
        if (!interacted) {
          goal.radius = view.radius = baseRadius();
          if (w < 560) { goal.tx = view.tx = pw.x - 2; goal.tz = view.tz = pw.z + 2; }
        }
      }
      if (window.ResizeObserver) new ResizeObserver(resize).observe(glBox);
      window.addEventListener('resize', resize);
      resize(); applyCam();
      raf = requestAnimationFrame(frame);
      return {
        setInView: function (v) { inView = v; },
        setRibbonColor: function (hex) {
          var col = new THREE.Color(hex);
          bandMat.color.copy(col); glowMat.color.copy(col); coreMat.color.copy(col);
        },
        relabel: function () {
          chips.forEach(function (ch) { ch.el.textContent = lang === 'en' ? ch.c.en : ch.c.es; });
          var pz = chips[0]; if (pz) pz.el.textContent = T().plaza;
        },
        destroy: function () { if (raf) cancelAnimationFrame(raf); renderer.dispose(); }
      };
    }
    function showFallback() {
      glBox.style.display = 'none';
      labelsBox.style.display = 'none';
      legendBox.style.display = 'none';
      loadingEl.style.display = 'none';
      var c = (DATA && DATA.current) || {};
      var mapRel = String(c.map_image || '');
      var url = opts.mapBase ? opts.mapBase + mapRel.split('/').pop() : mapRel;
      var img = fallbackEl.querySelector('img');
      if (url) img.src = url;
      img.alt = T().fieldCap;
      fallbackEl.querySelector('p').textContent = c.map_credit || T().fieldCap;
      fallbackEl.hidden = false;
    }

    /* ---------------- boot: data first (single source), then scene ---------------- */
    renderTexts();
    var started = false;
    function start() {
      if (started) return; started = true;
      scene = buildScene();
      if (!scene) { showFallback(); renderTexts(); return; }
      renderTexts();
      if (scene.relabel) scene.relabel();
    }
    fetch(dataUrl, { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d; renderTexts(); })
      .catch(function () { DATA = null; loadFailed = true; renderPanelFail(); })
      .then(function () {
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
              if (e.isIntersecting) start();
              if (scene) scene.setInView(e.isIntersecting);
            });
          }, { rootMargin: '200px' });
          io.observe(stage);
        } else { start(); if (scene) scene.setInView(true); }
      });
    new MutationObserver(function () {
      var l = document.documentElement.lang === 'en' ? 'en' : 'es';
      if (l !== lang) { lang = l; renderTexts(); if (scene && scene.relabel) scene.relabel(); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    var ctl = {
      setLang: function (l) { if (l === 'es' || l === 'en') { lang = l; renderTexts(); if (scene && scene.relabel) scene.relabel(); } },
      refresh: function () { return fetch(dataUrl, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { DATA = d; renderTexts(); if (scene && scene.relabel) scene.relabel(); }); }
    };
    el._pdlswCtl = ctl;
    return ctl;
  }

  window.PDLSargazo3D = { init: init };
  /* auto-init a bare #pdl-sargazo3d container (embed convenience) */
  function auto() {
    var el = document.getElementById('pdl-sargazo3d');
    if (el && !el._pdlswInit) {
      el._pdlswInit = true;
      init(el, { dataUrl: el.getAttribute('data-url') || 'assets/sargazo-data.json',
        baseUrl: el.getAttribute('data-base') || 'assets/coast-base.jpg',
        mapBase: el.getAttribute('data-map-base') || '' });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
