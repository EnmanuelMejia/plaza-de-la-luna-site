/* ============================================================
   PLAZA DE LA LUNA — Interactive 3D Building Model (pdl-3d)
   Data-driven from the unit registry (unit-registry.json).
   Schematic massing visualization — registered data is real,
   geometry arrangement is illustrative.
   Self-contained: requires three.min.js (r128 UMD) loaded first.
   Embed: <div id="pdl-3d"></div> + pdl-3d.css + three.min.js + this file.
   Optional: window.PDL3D_UNITS = [...] inline data, or call
   PDL3D.init(el, { dataUrl, lang, mode, floor }).
   URL params (verification/demo): ?pdl-mode=day|dusk ?pdl-floor=all|1|2|3
   ?pdl-select=A301 ?pdl-lang=es|en ?pdl-still=1
   Deep link: ?unit=301 | ?unit=L4 | #unit=301 | #unit=L4
   (also opts.unit) — opens with that unit selected, framed,
   panel open with its 3D floor plan.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- i18n ---------------- */
  var I18N = {
    es: {
      title: 'Plaza de la Luna',
      subtitle: 'Modelo interactivo del edificio',
      schematic: 'Modelo esquemático — arquitectura basada en la fotografía aérea del propietario · datos registrales reales',
      allFloors: 'Todas',
      floor: 'Planta',
      day: 'Día',
      dusk: 'Atardecer',
      hint: 'Arrastra para girar · Pellizca o rueda para acercar · Toca una unidad',
      typeRes: 'Residencia',
      typeLocal: 'Local comercial',
      level: 'Nivel',
      area: 'Superficie registrada',
      pct: 'Participación de condominio',
      status: 'Estado',
      occupant: 'Ocupante / Negocio',
      stNegocio: 'Negocio operando',
      stVacante: 'Vacante — disponible',
      stResidencia: 'Residencia',
      stTbd: 'Por confirmar',
      tbd: 'Por confirmar',
      close: 'Cerrar',
      plan3d: 'Plano 3D',
      planNote: 'Distribución esquemática del tipo — no es el plano arquitectónico oficial',
      regData: 'Datos registrales',
      boundaries: 'Colindancias — descripción registral',
      north: 'Norte', south: 'Sur', east: 'Este', west: 'Oeste',
      above: 'Encima', below: 'Debajo',
      commonAreas: 'Áreas comunes',
      ctxTitle: 'Ubicación en el conjunto',
      ctxNote: 'La unidad seleccionada se resalta en dorado; los colores siguen la leyenda de estado.',
      planType: 'Tipo de plano',
      viewUnit: 'Ver modelo 3D interactivo',
      uvNote: 'Interior esquemático — superficie, nivel y estructura según datos registrales; plano oficial pendiente.',
      loading: 'Cargando modelo…',
      errWebgl: 'Este dispositivo no pudo iniciar WebGL. El modelo 3D no está disponible aquí.',
      legendRes: 'Residencias',
      legendNeg: 'Negocios',
      legendVac: 'Vacantes',
      legendTbd: 'Por confirmar'
    },
    en: {
      title: 'Plaza de la Luna',
      subtitle: 'Interactive building model',
      schematic: 'Schematic model — architecture based on the owner\'s aerial photograph · real registry data',
      allFloors: 'All',
      floor: 'Floor',
      day: 'Day',
      dusk: 'Dusk',
      hint: 'Drag to orbit · Pinch or scroll to zoom · Tap a unit',
      typeRes: 'Residence',
      typeLocal: 'Commercial unit',
      level: 'Level',
      area: 'Registered area',
      pct: 'Condominium share',
      status: 'Status',
      occupant: 'Occupant / Business',
      stNegocio: 'Business operating',
      stVacante: 'Vacant — available',
      stResidencia: 'Residence',
      stTbd: 'To be confirmed',
      tbd: 'To be confirmed',
      close: 'Close',
      plan3d: '3D floor plan',
      planNote: 'Schematic layout of the type — not the official architectural plan',
      regData: 'Registry data',
      boundaries: 'Boundaries — registry description',
      north: 'North', south: 'South', east: 'East', west: 'West',
      above: 'Above', below: 'Below',
      commonAreas: 'Common areas',
      ctxTitle: 'Location in the property',
      ctxNote: 'The selected unit is highlighted in gold; colors follow the status legend.',
      planType: 'Plan type',
      viewUnit: 'View interactive 3D model',
      uvNote: 'Schematic interior — area, level and structure per registry data; official plan pending.',
      loading: 'Loading model…',
      errWebgl: 'This device could not start WebGL. The 3D model is unavailable here.',
      legendRes: 'Residences',
      legendNeg: 'Businesses',
      legendVac: 'Vacancies',
      legendTbd: 'To be confirmed'
    }
  };

  /* ---------------- Built-in fallback skeleton ----------------
     Used ONLY if unit-registry.json cannot be fetched. Contains
     confirmed facts only: 19 sectors; master constitutive-table
     areas where read (57.12 m²); everything else null. The real
     registry file replaces this wholesale when present. */
  function skeleton() {
    /* Mirror of the final unit registry (2026-10-17 extraction) —
       fallback only; the live unit-registry.json supersedes it. */
    var L = [
      [1, 95.76, 9.83], [2, 26.00, 2.67], [3, 21.32, 2.19], [4, 26.00, 2.67],
      [5, 57.12, 5.87], [6, 37.23, 3.83], [7, 37.23, 3.82], [8, 57.12, 5.87],
      [9, 24.91, 2.55], [10, 24.91, 2.55], [11, 101.05, 10.37]
    ];
    var A = [
      [201, 57.12, 5.87], [202, 55.73, 5.72], [203, 62.99, 6.46], [204, 57.12, 5.87],
      [301, 57.12, 5.72], [302, 55.73, 5.72], [303, 62.99, 6.46], [304, 57.12, 5.97]
    ];
    var units = [];
    L.forEach(function (r) {
      units.push({ sector: 'Local Comercial No. ' + r[0], type: 'local', level: 1,
        area_m2: r[1], condo_pct: r[2], status: 'unknown', occupant: null });
    });
    A.forEach(function (r) {
      units.push({ sector: 'Apartamento No. ' + r[0], type: 'residencia', level: r[0] < 300 ? 2 : 3,
        area_m2: r[1], condo_pct: r[2],
        status: r[0] === 301 ? 'occupied' : 'unknown',
        occupant: null });
    });
    return units;
  }

  /* ---------------- Data normalization ---------------- */
  function normStatus(u) {
    var s = String(u.status || u.estado || '').toLowerCase();
    if (/vac/.test(s)) return 'vacante';
    if (/negocio|operando|business|ocupado.*comer/.test(s)) return 'negocio';
    if (/residencia|residence/.test(s)) return 'residencia';
    if (u.type === 'residencia') return 'residencia';
    return 'por-confirmar';
  }
  function normalize(raw) {
    return (raw || []).map(function (u) {
      var type = String(u.type || u.tipo || '').toLowerCase();
      if (!/local/.test(type) && !/resid/.test(type)) {
        type = /^a/i.test(String(u.code || u.sector || '')) ? 'residencia' : 'local';
      } else {
        type = /local/.test(type) ? 'local' : 'residencia';
      }
      var num = parseInt(String(u.code || u.sector || '').replace(/\D/g, ''), 10);
      var rawLevel = u.level != null ? u.level : u.nivel;
      var level = null;
      if (typeof rawLevel === 'number') level = rawLevel;
      else if (rawLevel != null) {
        var ls = String(rawLevel).toLowerCase();
        if (/primera|planta\s*1|^1$/.test(ls)) level = 1;
        else if (/segunda|planta\s*2|^2$/.test(ls)) level = 2;
        else if (/tercera|planta\s*3|^3$/.test(ls)) level = 3;
        else if (!isNaN(+ls)) level = +ls;
      }
      if (!level && num) level = type === 'local' ? 1 : (num >= 300 ? 3 : 2);
      var out = {
        sector: u.sector || u.name || ('Unidad ' + (u.code || '')),
        code: u.code || (type === 'local' ? 'L' + num : 'A' + num),
        num: isNaN(num) ? 0 : num,
        type: type,
        level: level || 1,
        area: (u.area_m2 != null ? +u.area_m2 : (u.area != null ? +u.area : null)),
        pct: (u.condo_pct != null ? +u.condo_pct : (u.pct != null ? +u.pct : null)),
        occupant: u.occupant || u.ocupante || null,
        /* dimension-ready: populated from the plano de división
           (dimensions: {width_m, depth_m}) the moment it arrives;
           null until then, and the layout falls back to areas. */
        dims: (u.dimensions && typeof u.dimensions === 'object')
          ? { w: +u.dimensions.width_m || +u.dimensions.width || null,
              d: +u.dimensions.depth_m || +u.dimensions.depth || null }
          : { w: null, d: null },
        /* official layout facts (LAYOUT-TABLE.md): cardinal boundaries
           + above/below where the prose states them; null = not stated */
        layout: (u.layout && typeof u.layout === 'object') ? u.layout : null,
        status: null
      };
      out.status = normStatus({ status: u.status || u.estado, type: type });
      return out;
    }).sort(function (a, b) {
      if (a.level !== b.level) return a.level - b.level;
      if (a.type !== b.type) return a.type === 'local' ? -1 : 1;
      return a.num - b.num;
    });
  }

  /* ---------------- Script base path ---------------- */
  function scriptBase() {
    var tags = document.getElementsByTagName('script'), i, src;
    for (i = 0; i < tags.length; i++) {
      src = tags[i].src || '';
      if (/pdl-3d\.js($|\?)/.test(src)) return src.replace(/[^\/]*$/, '');
    }
    return '';
  }
  function qp(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }
  /* Deep link: ?unit=301 | ?unit=L4 | #unit=301 | #unit=L4 */
  function unitParam() {
    var m = /[?&]unit=([^&]*)/.exec(window.location.search) ||
            /[#&]unit=([^&]*)/.exec(window.location.hash || '');
    return m ? decodeURIComponent(m[1]) : null;
  }
  function matchUnit(units, key) {
    if (!key) return null;
    var k = String(key).toUpperCase().replace(/[\s_\-.]/g, '');
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      var cands = [u.code, String(u.num), String(u.sector || '').replace(/\s/g, ''),
        u.type === 'local' ? 'LOCAL' + u.num : 'APT' + u.num,
        u.type === 'local' ? 'LOCALCOMERCIALNO' + u.num : 'APARTAMENTONO' + u.num];
      for (var j = 0; j < cands.length; j++)
        if (String(cands[j]).toUpperCase().replace(/[\s_\-.]/g, '') === k) return u;
    }
    return null;
  }

  /* ---------------- Module init ---------------- */
  function init(container, opts) {
    opts = opts || {};
    if (typeof container === 'string') container = document.getElementById(container);
    if (!container) return null;
    var base = scriptBase();
    var lang = opts.lang || qp('pdl-lang') || container.getAttribute('data-lang') || 'es';
    if (!I18N[lang]) lang = 'es';
    var T = I18N[lang];
    var mode = opts.mode || qp('pdl-mode') || 'dusk';
    if (mode !== 'day') mode = 'dusk';
    var still = qp('pdl-still') === '1' || !!opts.still;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    container.classList.add('pdl3d');
    container.innerHTML =
      '<div class="pdl3d-loading">' + T.loading + '</div>' +
      '<div class="pdl3d-ui pdl3d-ui-top">' +
        '<div class="pdl3d-brand"><div class="pdl3d-moon"></div>' +
          '<div><h3>' + T.title + '</h3><p>' + T.subtitle + '</p></div></div>' +
        '<div class="pdl3d-lang" role="group" aria-label="Language">' +
          '<button type="button" data-lang="es"' + (lang === 'es' ? ' class="on"' : '') + '>ES</button>' +
          '<button type="button" data-lang="en"' + (lang === 'en' ? ' class="on"' : '') + '>EN</button></div>' +
      '</div>' +
      '<div class="pdl3d-ui pdl3d-ui-controls">' +
        '<div class="pdl3d-seg" data-role="floors">' +
          '<button type="button" data-floor="all">' + T.allFloors + '</button>' +
          '<button type="button" data-floor="1">' + T.floor + ' 1</button>' +
          '<button type="button" data-floor="2">' + T.floor + ' 2</button>' +
          '<button type="button" data-floor="3">' + T.floor + ' 3</button>' +
        '</div>' +
        '<button type="button" class="pdl3d-modebtn" data-role="mode"></button>' +
      '</div>' +
      '<div class="pdl3d-ui pdl3d-legend">' +
        '<span><i style="background:#e9dfc9"></i>' + T.legendRes + '</span>' +
        '<span><i style="background:#12806e"></i>' + T.legendNeg + '</span>' +
        '<span><i style="background:#c6a15b"></i>' + T.legendVac + '</span>' +
        '<span><i style="background:#5f7d80"></i>' + T.legendTbd + '</span>' +
      '</div>' +
      '<div class="pdl3d-ui pdl3d-note">' + T.schematic + '</div>' +
      '<div class="pdl3d-ui pdl3d-hint">' + T.hint + '</div>' +
      '<div class="pdl3d-tip" hidden></div>' +
      '<aside class="pdl3d-panel" hidden></aside>';

    var tip = container.querySelector('.pdl3d-tip');
    var panel = container.querySelector('.pdl3d-panel');
    var modeBtn = container.querySelector('[data-role="mode"]');
    var floorSeg = container.querySelector('[data-role="floors"]');

    function loadData(cb) {
      if (opts.units) return cb(normalize(opts.units));
      if (window.PDL3D_UNITS) return cb(normalize(window.PDL3D_UNITS));
      var url = opts.dataUrl || (base + 'unit-registry.json');
      if (window.fetch) {
        fetch(url, { credentials: 'same-origin' }).then(function (r) {
          if (!r.ok) throw new Error('registry ' + r.status);
          return r.json();
        }).then(function (j) {
          cb(normalize(j.units || j.data || j));
        }).catch(function () { cb(normalize(skeleton())); });
      } else {
        cb(normalize(skeleton()));
      }
    }

    loadData(function (units) {
      var loading = container.querySelector('.pdl3d-loading');
      if (loading) loading.parentNode.removeChild(loading);
      build(container, units);
    });

    /* ============ 3D build ============ */
    function build(root, units) {
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      } catch (e) {
        var d = document.createElement('div');
        d.className = 'pdl3d-loading';
        d.textContent = T.errWebgl;
        root.appendChild(d);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.domElement.className = 'pdl3d-canvas';
      root.insertBefore(renderer.domElement, root.firstChild);

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);

      /* --- orbit state (custom controls: rotate / pinch / pan) --- */
      var target = new THREE.Vector3(0, 3.8, 0);
      var sph = { theta: 0.72, phi: 1.14, radius: 47 };
      var goal = { theta: sph.theta, phi: sph.phi, radius: sph.radius, tx: target.x, ty: target.y, tz: target.z };
      var lastInteract = 0;

      /* --- lights --- */
      var hemi = new THREE.HemisphereLight(0xbfd9de, 0x2a2018, 0.6);
      scene.add(hemi);
      var sun = new THREE.DirectionalLight(0xffffff, 1.1);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -34; sun.shadow.camera.right = 34;
      sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34;
      sun.shadow.camera.far = 160;
      sun.shadow.bias = -0.0006;
      scene.add(sun);
      var entryGlow = new THREE.PointLight(0xffbe78, 0.0, 26, 2);
      entryGlow.position.set(0, 2.4, -0.2);
      scene.add(entryGlow);

      /* --- canvas texture helpers --- */
      function crescentTexture(color, ring) {
        var c = document.createElement('canvas'); c.width = c.height = 256;
        var g = c.getContext('2d');
        g.clearRect(0, 0, 256, 256);
        if (ring) {
          g.strokeStyle = color; g.lineWidth = 7;
          g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke();
        }
        g.fillStyle = color;
        g.beginPath(); g.arc(112, 128, 74, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = 'destination-out';
        g.beginPath(); g.arc(152, 106, 62, 0, Math.PI * 2); g.fill();
        var tx = new THREE.CanvasTexture(c); tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false;
        return tx;
      }

      /* --- environment --- */
      var groundMat = new THREE.MeshStandardMaterial({ color: 0x14333a, roughness: 1 });
      var ground = new THREE.Mesh(new THREE.CircleGeometry(105, 48), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      var streetMat = new THREE.MeshStandardMaterial({ color: 0x0d2329, roughness: 1 });
      var street = new THREE.Mesh(new THREE.PlaneGeometry(130, 9), streetMat);
      street.rotation.x = -Math.PI / 2;
      street.position.set(0, 0.01, 16.5);
      street.receiveShadow = true;
      scene.add(street);

      var moonTexIvory = crescentTexture('#f3ead2', false);
      var moon = new THREE.Mesh(
        new THREE.PlaneGeometry(9, 9),
        new THREE.MeshBasicMaterial({ map: moonTexIvory, transparent: true, depthWrite: false })
      );
      moon.position.set(-46, 34, -70);
      scene.add(moon);

      /* palms (stylized low-poly) */
      var trunkMat = new THREE.MeshStandardMaterial({ color: 0x54432e, roughness: 1 });
      var frondMat = new THREE.MeshStandardMaterial({ color: 0x1e5c46, roughness: 0.9 });
      function palm(x, z, h, lean) {
        var grp = new THREE.Group();
        var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.17, h, 6), trunkMat);
        trunk.position.y = h / 2;
        trunk.rotation.z = lean;
        trunk.castShadow = true;
        grp.add(trunk);
        var crown = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.7, 7), frondMat);
        crown.scale.y = 0.38;
        crown.position.set(Math.sin(lean) * -h * 0.5 + lean * h * 0.55, h + 0.25, 0);
        crown.castShadow = true;
        grp.add(crown);
        grp.position.set(x, 0, z);
        scene.add(grp);
      }
      /* palms: cluster on the central green (the U courtyard) + corners */
      palm(-9, 4.5, 7.5, 0.10); palm(7, 5.5, 8.5, -0.08); palm(10.5, 1.0, 6.5, 0.14);
      palm(-5, 6.8, 7.8, -0.12); palm(2.5, 0.6, 6.2, 0.06);
      palm(-24, 13.5, 6.8, 0.05); palm(25, 14.5, 7.6, -0.06); palm(-27, -14, 8.8, 0.09);
      palm(28, -16, 7.2, -0.1); palm(17, -24, 6.4, 0.04);
      /* dense tropical foliage masses around the lot (per the aerial) */
      var folMat = new THREE.MeshStandardMaterial({ color: 0x2c6e3e, roughness: 1 });
      var folMat2 = new THREE.MeshStandardMaterial({ color: 0x1f552e, roughness: 1 });
      [[-30, -16, 7], [30, -18, 8], [-36, -4, 6], [36, 0, 7], [0, -24, 9], [-18, -22, 6],
       [20, -23, 7], [-38, 12, 6], [38, 14, 6], [12, -26, 6], [-12, -25, 7]].forEach(function (f, i) {
        var blob = new THREE.Mesh(new THREE.IcosahedronGeometry(f[2], 1), i % 2 ? folMat : folMat2);
        blob.position.set(f[0], f[2] * 0.55, f[1]);
        blob.scale.y = 0.72;
        blob.castShadow = true;
        scene.add(blob);
      });

      /* --- building: OFFICIAL arrangement ---
         Source of truth: unit-registry/LAYOUT-TABLE.md (constitutive
         certificate DESCRIPCIÓN prose; the verification lane's table
         governs — discrepancies resolve to it). ONE footprint,
         38 × 16.4 m. Planta 1 is a U opening SOUTH onto the calle
         pública around the central green: west arm S→N L1–L2–L3–L4,
         north arm W→E L5–L6–[common services]–L7–L8, east arm
         N→S L9–L10–L11. Plantas 2/3: a single row along the north
         (201–202–203–204 / 301–302–303–304, exactly stacked),
         furnished faces toward the green. Materials/roof forms
         still follow the owner's aerial photograph.
         Dimension-ready: exact plano dimensions (unit.dims)
         replace the area-proportional lengths per run when the
         registry carries them — no code change. */
      var FLOOR_H = { 1: 3.8, 2: 3.05, 3: 3.05 };
      var floorY = { 1: 0, 2: FLOOR_H[1] + 0.28, 3: FLOOR_H[1] + 0.28 + FLOOR_H[2] + 0.28 };
      var TOP = floorY[3] + FLOOR_H[3];
      var PLATE_W = 38, PLATE_D = 16.4;
      var ROW_D = 7.0;                              /* arm / row depth */
      var Z_S = PLATE_D / 2;                        /* +8.2 (street edge) */
      var Z_N = -PLATE_D / 2 + ROW_D;               /* -1.2 (arms' north edge) */
      var Z_ROW = -(PLATE_D / 2 - ROW_D / 2);       /* -4.7 (north strip center) */
      var X_ARM_W = -(PLATE_W / 2 - ROW_D / 2);     /* -15.5 */
      var X_ARM_E = -X_ARM_W;                       /* +15.5 */
      var COMMON_W = 3.2;                           /* common-services gap, north arm */
      var layouts = {};

      var building = new THREE.Group();
      scene.add(building);

      /* --- architecture from the owner's aerial photograph ---
         White stucco walls, terracotta tile hip roofs, a central
         stair tower, lower commercial roofs in front, dark-wood
         balcony railings, glossy light-tile balcony floors. */
      var wallMat = new THREE.MeshStandardMaterial({ color: 0xf1ece0, roughness: 0.95 });
      var tileMat = new THREE.MeshStandardMaterial({ color: 0x6e2c1b, roughness: 0.95, side: THREE.DoubleSide });
      var woodMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.8 });

      function makeHipRoof(w, d, h, mat) {
        var rx = Math.max(0.1, (w - d) / 2);
        var hw = w / 2, hd = d / 2;
        var A = [-hw, 0, -hd], B = [hw, 0, -hd], C = [hw, 0, hd], D = [-hw, 0, hd];
        var R1 = [-rx, h, 0], R2 = [rx, h, 0];
        var tris = [D, C, R2, D, R2, R1, B, A, R1, B, R1, R2, A, D, R1, C, B, R2];
        var pos = [];
        tris.forEach(function (v) { pos.push(v[0], v[1], v[2]); });
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.computeVertexNormals();
        var mesh = new THREE.Mesh(g, mat);
        mesh.castShadow = true; mesh.receiveShadow = true;
        return mesh;
      }

      computeLayouts();

      /* floor slabs: full ground plate + north-strip slabs above */
      function addSlab(w, d, x, y, z, floorTag) {
        var slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, d), wallMat.clone());
        slab.position.set(x, y, z);
        slab.castShadow = true; slab.receiveShadow = true;
        slab.userData.floor = floorTag; slab.userData.kind = 'slab';
        building.add(slab);
        return slab;
      }
      addSlab(PLATE_W + 0.7, PLATE_D + 0.7, 0, 0.02, 0, 1);
      addSlab(PLATE_W + 0.7, ROW_D + 0.7, 0, floorY[2] - 0.14, Z_ROW, 2);
      addSlab(PLATE_W + 0.7, ROW_D + 0.7, 0, floorY[3] - 0.14, Z_ROW, 3);

      /* the central green inside the U (área verde central) */
      var greenMat = new THREE.MeshStandardMaterial({ color: 0x2e6b3e, roughness: 1 });
      var green = new THREE.Mesh(new THREE.PlaneGeometry(23.6, 9.2), greenMat);
      green.rotation.x = -Math.PI / 2;
      green.position.set(0, 0.175, (Z_N + Z_S) / 2);
      green.receiveShadow = true;
      building.add(green);

      /* red-tile hip roofs over the two single-story arms (ridge
         along each arm), per the aerial's lower commercial roofs */
      [X_ARM_W, X_ARM_E].forEach(function (ax) {
        var armRoof = makeHipRoof(Z_S - Z_N + 1.6, ROW_D + 1.6, 1.9, tileMat.clone());
        armRoof.rotation.y = Math.PI / 2;
        armRoof.position.set(ax, FLOOR_H[1], (Z_N + Z_S) / 2);
        armRoof.userData.floor = 1; armRoof.userData.kind = 'slab';
        building.add(armRoof);
      });

      /* residence roof over the north row */
      var mainRoof = makeHipRoof(PLATE_W + 1.8, ROW_D + 1.8, 2.6, tileMat.clone());
      mainRoof.position.set(0, TOP, Z_ROW);
      mainRoof.userData.floor = 3; mainRoof.userData.kind = 'slab';
      building.add(mainRoof);
      /* cross-gable dormers on the row roof's south slope */
      [-PLATE_W / 4, PLATE_W / 4].forEach(function (gx) {
        var dz = Z_ROW + ROW_D / 2 - 1.55;
        var dbody = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.7, 2.2), wallMat.clone());
        dbody.position.set(gx, TOP + 0.30 + 0.85, dz);
        dbody.castShadow = true;
        dbody.userData.floor = 3; dbody.userData.kind = 'slab';
        building.add(dbody);
        var droof = makeHipRoof(5.4, 3.0, 1.15, tileMat.clone());
        droof.position.set(gx, TOP + 0.30 + 1.7, dz);
        droof.userData.floor = 3; droof.userData.kind = 'slab';
        building.add(droof);
        var dwin = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0),
          new THREE.MeshStandardMaterial({ color: 0x2e2a26, roughness: 0.4 }));
        dwin.position.set(gx, TOP + 0.30 + 0.9, dz + 1.11);
        building.add(dwin);
      });

      /* common-services block in the north arm — baños, oficinas,
         escaleras e ingreso per the certificate prose: a muted,
         non-sector volume between Local 6 and Local 7 */
      var common = new THREE.Mesh(new THREE.BoxGeometry(COMMON_W - 0.14, FLOOR_H[1] - 0.16, ROW_D - 0.15),
        new THREE.MeshStandardMaterial({ color: 0x8f887a, roughness: 0.95, transparent: true, opacity: 1 }));
      common.position.set(0, FLOOR_H[1] / 2, Z_ROW);
      common.castShadow = true; common.receiveShadow = true;
      common.userData.floor = 1; common.userData.kind = 'slab';
      building.add(common);
      (function () {
        var c = document.createElement('canvas'); c.width = 512; c.height = 112;
        var g = c.getContext('2d');
        g.fillStyle = 'rgba(6,32,38,0.88)';
        g.beginPath(); g.arc(56, 56, 52, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(212, 28, 200, -Math.PI / 2, Math.PI / 2); g.fill();
        g.fillStyle = '#e9dfc9';
        g.font = '600 44px Inter, system-ui, sans-serif';
        g.textBaseline = 'middle';
        g.fillText(T.commonAreas.toUpperCase(), 118, 58);
        var tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
        var lbl = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.72),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
        lbl.position.set(0, 2.3, Z_ROW + ROW_D / 2 + 0.06);
        building.add(lbl);
      })();

      /* central stair tower over the common-services zone (the
         prose puts the escaleras there), rising past the row roof */
      var towerX = 0;
      var tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, TOP + 2.9, 4.0), wallMat.clone());
      tower.position.set(towerX, (TOP + 2.9) / 2, Z_ROW);
      tower.castShadow = true; tower.receiveShadow = true;
      building.add(tower);
      var towerCap = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.3, 4.5), wallMat.clone());
      towerCap.position.set(towerX, TOP + 3.05, Z_ROW);
      towerCap.castShadow = true;
      building.add(towerCap);
      var tank = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 12),
        new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.7 }));
      tank.position.set(towerX, TOP + 3.65, Z_ROW);
      tank.castShadow = true;
      building.add(tank);

      /* entrance (ingreso) on the common block's courtyard face +
         moon-mark sign on the stair tower */
      var entry = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.0, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x0b2226, roughness: 0.4, metalness: 0.2 }));
      entry.position.set(0, 1.5, Z_ROW + ROW_D / 2 + 0.12);
      building.add(entry);
      var entryRoof = makeHipRoof(8.0, 3.0, 0.9, tileMat);
      entryRoof.position.set(0, 3.15, Z_ROW + ROW_D / 2 + 0.7);
      building.add(entryRoof);
      var signTex = crescentTexture('#c6a15b', true);
      var sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2),
        new THREE.MeshBasicMaterial({ map: signTex, transparent: true }));
      sign.position.set(towerX, TOP + 2.0, Z_ROW + 2.06);
      building.add(sign);

      /* --- unit materials (per unit clone for fade/select) --- */
      var STATUS_COLORS = {
        'residencia': 0xe9dfc9,
        'negocio': 0x12806e,
        'vacante': 0xc6a15b,
        'por-confirmar': 0x5f7d80
      };
      var winDayMat = new THREE.MeshBasicMaterial({ color: 0x39525c });
      var winDuskMat = new THREE.MeshBasicMaterial({ color: 0xffc978 });
      var frameMat = new THREE.MeshStandardMaterial({ color: 0x2e2a26, roughness: 0.6 });
      var glassMat = new THREE.MeshStandardMaterial({ color: 0x102e33, roughness: 0.25, metalness: 0.35 });
      var balcMat = new THREE.MeshStandardMaterial({ color: 0xe9e3d3, roughness: 0.35 });
      var awningMat = new THREE.MeshStandardMaterial({ color: 0x9e2b25, roughness: 0.9 });
      /* white stucco bodies per the aerial; status reads on the band */
      var BODY_COLORS = { 'residencia': 0xf6f3ec, 'local': 0xefe9dc };

      function addBand(u, cx, y, z, w, bh, rotY) {
        var bm = new THREE.MeshStandardMaterial({
          color: STATUS_COLORS[u.status], roughness: 0.55, transparent: true, opacity: 1
        });
        var band = new THREE.Mesh(new THREE.BoxGeometry(w, bh || 0.34, 0.07), bm);
        band.position.set(cx, y, z);
        if (rotY) band.rotation.y = rotY;
        building.add(band);
        return bm;
      }

      var unitMeshes = [];
      var byFloor = { 1: [], 2: [], 3: [] };

      /* Official arrangement — constitutive certificate DESCRIPCIÓN
         prose (unit-registry/LAYOUT-TABLE.md governs): Planta 1 is
         a U opening SOUTH around the central green — west arm
         S→N L1–L2–L3–L4, north arm W→E L5–L6–[common services]–
         L7–L8, east arm N→S L9–L10–L11. Plantas 2/3: a single row
         along the north, W→E 201–202–203–204 / 301–302–303–304,
         stacked exactly (30x over 20x). Lengths along each run are
         proportional to the registered area — or the exact plano
         dimensions when every unit in the run carries them
         (unit.dims, dimension-ready). Every unit's furnished face
         looks toward the green (arms) or south over the green
         (apartment row). Adopted from the layout-verification
         lane's staged correction, merged with this module's
         feature set (deep link, per-unit views, legend). */
      function layoutOfficial(lv, list) {
        var byNum = {};
        list.forEach(function (u) { byNum[u.num] = u; });
        var placed = [];
        function pick(nums) {
          return nums.map(function (n) { return byNum[n]; }).filter(Boolean);
        }
        function run(units, horiz, fixed, e0, e1, face, gapAfter) {
          var known = units.map(function (u) { return u.area; }).filter(function (a) { return a; });
          var avg = known.length ? known.reduce(function (a, b) { return a + b; }, 0) / known.length : 50;
          var gaps = (units.length - 1) * 0.14 + (gapAfter || []).reduce(function (a, b) { return a + b; }, 0);
          var usable = Math.abs(e1 - e0) - gaps;
          var dir = Math.sign(e1 - e0), cur = e0;
          var allDim = units.every(function (u) {
            return u.dims && (horiz ? u.dims.w : u.dims.d);
          });
          var weights = units.map(function (u) { return u.area || avg; });
          var total = weights.reduce(function (a, b) { return a + b; }, 0);
          units.forEach(function (u, i) {
            var len = allDim ? (horiz ? u.dims.w : u.dims.d) : usable * weights[i] / total;
            var cross = allDim ? (horiz ? (u.dims.d || ROW_D) : (u.dims.w || ROW_D)) : ROW_D;
            var c = cur + dir * len / 2;
            placed.push({ u: u, x: horiz ? c : fixed, z: horiz ? fixed : c,
              w: horiz ? len : cross, d: horiz ? cross : len, face: face });
            cur += dir * (len + 0.14 + (gapAfter && gapAfter[i] ? gapAfter[i] : 0));
          });
        }
        if (lv === 1) {
          run(pick([1, 2, 3, 4]), false, X_ARM_W, Z_S, Z_N, 'E');
          run(pick([5, 6, 7, 8]), true, Z_ROW, -PLATE_W / 2, PLATE_W / 2, 'S', [0, COMMON_W]);
          run(pick([9, 10, 11]), false, X_ARM_E, Z_N, Z_S, 'W');
        } else {
          var base = lv === 2 ? 200 : 300;
          run(pick([base + 1, base + 2, base + 3, base + 4]), true, Z_ROW, -PLATE_W / 2, PLATE_W / 2, 'S');
        }
        return placed;
      }

      function computeLayouts() {
        [1, 2, 3].forEach(function (lv) {
          layouts[lv] = layoutOfficial(lv, units.filter(function (u) { return u.level === lv; }));
        });
      }

      [1, 2, 3].forEach(function (lv) {
        layouts[lv].forEach(function (p) {
          var u = p.u;
          var h = FLOOR_H[lv];
          var mat = new THREE.MeshStandardMaterial({
            color: BODY_COLORS[u.type], roughness: 0.92, metalness: 0.02,
            transparent: true, opacity: 1
          });
          var m = new THREE.Mesh(new THREE.BoxGeometry(p.w, h - 0.16, p.d), mat);
          m.position.set(p.x, floorY[lv] + h / 2, p.z);
          m.castShadow = true; m.receiveShadow = true;
          m.userData.unit = u;
          m.userData.place = p;
          m.userData.baseY = m.position.y;
          building.add(m);
          unitMeshes.push(m);
          byFloor[lv].push(m);

          /* facade treatment on the unit's official face (toward
             the central green, per the layout table) */
          var nx = p.face === 'E' ? 1 : p.face === 'W' ? -1 : 0;
          var nz = p.face === 'S' ? 1 : p.face === 'N' ? -1 : 0;
          var rotY = Math.atan2(nx, nz);
          var faceLen = nz !== 0 ? p.w : p.d;
          var ax = p.x + nx * (p.w / 2), az = p.z + nz * (p.d / 2);
          var tx = nz !== 0 ? 1 : 0, tz = nx !== 0 ? 1 : 0;
          if (u.type === 'local' && lv === 1) {
            /* storefront glass + the status band doubles as the sign band */
            var glass = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(faceLen - 0.7, 6.5), 2.5), glassMat);
            glass.position.set(ax + nx * 0.03, 1.35, az + nz * 0.03);
            glass.rotation.y = rotY;
            building.add(glass);
            m.userData.bandMat = addBand(u, ax + nx * 0.05, 3.02, az + nz * 0.05, Math.min(faceLen - 0.5, 7.5), 0.55, rotY);
            /* arm locales: mirror the sign band on the outer face
               so status reads from the street side too */
            if (p.face === 'E' || p.face === 'W') {
              addBand(u, p.x - nx * (p.w / 2 + 0.05), 3.02, p.z - nz * (p.d / 2 + 0.05),
                Math.min(faceLen - 0.5, 7.5), 0.55, rotY);
            }
          } else {
            /* status identity band along the top of the face */
            m.userData.bandMat = addBand(u, ax + nx * 0.05, floorY[lv] + h - 0.35, az + nz * 0.05, Math.min(faceLen - 0.35, 9), 0.34, rotY);
            /* windows with dark frames (per the aerial) */
            var nw = Math.max(1, Math.round(faceLen / 3.4));
            for (var wi = 0; wi < nw; wi++) {
              var off = nw === 1 ? 0 : (wi - (nw - 1) / 2) * (faceLen / (nw + 0.4));
              var wx = ax + tx * off, wz = az + tz * off;
              var wy = floorY[lv] + h * 0.58;
              var frame = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.62), frameMat);
              frame.position.set(wx + nx * 0.06, wy, wz + nz * 0.06);
              frame.rotation.y = rotY;
              building.add(frame);
              var win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.35), winDuskMat);
              win.position.set(wx + nx * 0.095, wy, wz + nz * 0.095);
              win.rotation.y = rotY;
              win.userData.isWindow = true;
              building.add(win);
            }
            if (u.type === 'residencia') {
              /* balcony: glossy light-tile slab + dark-wood slat
                 railing, in a group oriented to the official face */
              var bw = Math.min(faceLen - 1, 5.6);
              var bgrp = new THREE.Group();
              bgrp.position.set(p.x, floorY[lv], p.z);
              bgrp.rotation.y = rotY;
              var bz = (nz !== 0 ? p.d : p.w) / 2 + 0.55;
              var balc = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.12, 1.1), balcMat);
              balc.position.set(0, 1.02, bz);
              balc.castShadow = true;
              bgrp.add(balc);
              var rail = new THREE.Group();
              [0.98, 0.64, 0.32].forEach(function (ry) {
                var bar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.09, 0.05), woodMat);
                bar.position.set(0, ry, 0);
                rail.add(bar);
              });
              [-bw / 2 + 0.04, 0, bw / 2 - 0.04].forEach(function (px) {
                var post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.0, 0.07), woodMat);
                post.position.set(px, 0.5, 0);
                rail.add(post);
              });
              rail.position.set(0, 1.08, bz + 0.52);
              bgrp.add(rail);
              building.add(bgrp);
              /* red fabric awning on the left section, as in the photograph */
              if (p.face === 'S' && p.x < -PLATE_W / 4) {
                var awn = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.05, 1.0), awningMat);
                awn.rotation.x = -0.42;
                awn.position.set(ax, floorY[lv] + h * 0.86, az + 0.55);
                building.add(awn);
              }
            }
          }
        });
      });

      /* north marker — the layout table's cardinal boundaries put
         north at -z (the parcel edge behind the north row) */
      (function () {
        var ag = new THREE.Group();
        var shaft = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 3.4),
          new THREE.MeshBasicMaterial({ color: 0xc6a15b }));
        shaft.position.z = -0.6;
        ag.add(shaft);
        var head = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.9, 4),
          new THREE.MeshBasicMaterial({ color: 0xc6a15b }));
        head.rotation.x = -Math.PI / 2;
        head.rotation.y = Math.PI / 4;
        head.position.z = -2.75;
        ag.add(head);
        ag.position.set(PLATE_W / 2 + 5.5, 0.06, -2);
        scene.add(ag);
        var c = document.createElement('canvas'); c.width = c.height = 128;
        var g = c.getContext('2d');
        g.fillStyle = '#c6a15b';
        g.font = '700 84px Georgia, serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('N', 64, 68);
        var ntex = new THREE.CanvasTexture(c); ntex.minFilter = THREE.LinearFilter; ntex.generateMipmaps = false;
        var nlbl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7),
          new THREE.MeshBasicMaterial({ map: ntex, transparent: true }));
        nlbl.rotation.x = -Math.PI / 2;
        nlbl.position.set(PLATE_W / 2 + 5.5, 0.07, 1.6);
        scene.add(nlbl);
      })();

      /* selection outline + hover outline */
      function outline(color, lw) {
        var g = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
        var l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: color }));
        l.visible = false;
        scene.add(l);
        return l;
      }
      var selBox = outline(0xffd970);
      var hovBox = outline(0xffffff);
      function fitOutline(box, mesh) {
        var s = mesh.scale, p = mesh.position;
        box.scale.set(mesh.geometry.parameters.width + 0.14, mesh.geometry.parameters.height + 0.14, mesh.geometry.parameters.depth + 0.14);
        box.position.copy(p);
        box.visible = true;
      }

      /* --- mode (day / dusk) --- */
      var MODES = {
        dusk: { bg: 0x062a33, fog: 0x062a33, hemiSky: 0x9db8c4, hemiGround: 0x1c2a26, hemiI: 0.5,
                sunColor: 0xffb066, sunI: 1.05, sunPos: [-30, 16, 22], ground: 0x1d3a2a, street: 0x101d18,
                expo: 1.12, glow: 0.85, moon: true },
        day: { bg: 0xa9d3dc, fog: 0xa9d3dc, hemiSky: 0xe8f6f9, hemiGround: 0x6d7a4a, hemiI: 0.85,
               sunColor: 0xfff2dd, sunI: 1.22, sunPos: [24, 38, 18], ground: 0x77a05c, street: 0x8f947f,
               expo: 1.0, glow: 0.0, moon: false }
      };
      function applyMode(m) {
        mode = m;
        var M = MODES[m];
        scene.background = new THREE.Color(M.bg);
        scene.fog = new THREE.Fog(M.fog, 95, 190);
        hemi.color.setHex(M.hemiSky); hemi.groundColor.setHex(M.hemiGround); hemi.intensity = M.hemiI;
        sun.color.setHex(M.sunColor); sun.intensity = M.sunI;
        sun.position.set(M.sunPos[0], M.sunPos[1], M.sunPos[2]);
        groundMat.color.setHex(M.ground);
        streetMat.color.setHex(M.street);
        renderer.toneMappingExposure = M.expo;
        entryGlow.intensity = M.glow;
        moon.visible = M.moon;
        building.traverse(function (o) {
          if (o.userData.isWindow) o.material = (m === 'dusk' ? winDuskMat : winDayMat);
        });
        modeBtn.innerHTML = (m === 'dusk' ? '☀ ' + T.day : '☾ ' + T.dusk);
      }

      /* --- floor isolation --- */
      var floorSel = qp('pdl-floor') || 'all';
      function applyFloor(f) {
        floorSel = f;
        floorSeg.querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('on', b.getAttribute('data-floor') === String(f));
        });
        unitMeshes.forEach(function (m) {
          var on = (f === 'all' || m.userData.unit.level === +f);
          m.userData.ghost = !on;
          m.material.opacity = on ? 1 : 0.07; /* snap: correct on the very first frame */
          if (m.userData.bandMat) m.userData.bandMat.opacity = m.material.opacity;
        });
        building.children.forEach(function (o) {
          if (o.userData.kind === 'slab') {
            var on = (f === 'all' || o.userData.floor === +f || (f !== 'all' && o.userData.floor < +f));
            o.userData.ghostSlab = !on;
            if (!o.userData.matCloned) { o.material = o.material.clone(); o.userData.matCloned = true; }
            o.material.transparent = true;
            o.material.opacity = on ? 1 : 0.1;
          }
        });
      }
      floorSeg.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        applyFloor(b.getAttribute('data-floor'));
        lastInteract = performance.now();
      });
      modeBtn.addEventListener('click', function () {
        applyMode(mode === 'dusk' ? 'day' : 'dusk');
        lastInteract = performance.now();
      });
      container.querySelector('.pdl3d-lang').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var nl = b.getAttribute('data-lang');
        if (nl === lang) return;
        /* rebuild UI in the new language, preserving 3D state */
        var parent = container.parentNode;
        var fresh = document.createElement('div');
        fresh.id = container.id; fresh.className = container.className.replace('pdl3d', '').trim();
        parent.insertBefore(fresh, container);
        parent.removeChild(container);
        init(fresh, { lang: nl, mode: mode, units: units, dataUrl: opts.dataUrl });
      });

      /* --- info panel --- */
      var selected = null;
      function fmt(n, dec) { return n == null ? null : (+n).toFixed(dec == null ? 2 : dec); }
      function statusLabel(s) {
        return s === 'negocio' ? T.stNegocio : s === 'vacante' ? T.stVacante :
               s === 'residencia' ? T.stResidencia : T.stTbd;
      }
      /* 3D floor plan per DISTINCT registered area (same table as
         pdl-plans.js): the plan's floor area equals the unit's
         registered m² — L1 (95.76) and L3 (21.32) read differently
         at a glance. */
      var AREA_PLANS = [
        { kind: 'res', area: 57.12, id: 'res-57', es: 'Residencia A', en: 'Residence A' },
        { kind: 'res', area: 55.73, id: 'res-56', es: 'Residencia B', en: 'Residence B' },
        { kind: 'res', area: 62.99, id: 'res-63', es: 'Residencia C', en: 'Residence C' },
        { kind: 'loc', area: 101.05, id: 'loc-101', es: 'Local A', en: 'Commercial A' },
        { kind: 'loc', area: 95.76, id: 'loc-96', es: 'Local B', en: 'Commercial B' },
        { kind: 'loc', area: 57.12, id: 'loc-57', es: 'Local C', en: 'Commercial C' },
        { kind: 'loc', area: 37.23, id: 'loc-37', es: 'Local D', en: 'Commercial D' },
        { kind: 'loc', area: 26.00, id: 'loc-26', es: 'Local E', en: 'Commercial E' },
        { kind: 'loc', area: 24.91, id: 'loc-25', es: 'Local F', en: 'Commercial F' },
        { kind: 'loc', area: 21.32, id: 'loc-21', es: 'Local G', en: 'Commercial G' }
      ];
      function planClass(u) {
        var kind = u.type === 'local' ? 'loc' : 'res';
        var best = null, bd = 1e9;
        AREA_PLANS.forEach(function (d) {
          if (d.kind !== kind) return;
          var diff = Math.abs(d.area - (u.area || 0));
          if (diff < bd) { bd = diff; best = d; }
        });
        return best;
      }
      /* Per-unit view overlay: interactive 3D plan (pdl-plans.js)
         + 3D location context + status legend. */
      var uv = document.createElement('div');
      uv.className = 'pdl3d-uv'; uv.hidden = true;
      uv.innerHTML = '<button type="button" class="pdl3d-uv-close" aria-label="' + T.close + '">×</button>' +
        '<div class="pdl3d-uv-grid"><div class="pdl3d-uv-body"></div>' +
        '<aside class="pdl3d-uv-side"><h5>' + T.ctxTitle + '</h5><div class="pdl3d-uv-ctx"></div>' +
        '<p class="pdl3d-uv-note">' + T.ctxNote + '</p>' +
        '<div class="pdl3d-uv-legend">' +
        '<div><i style="background:#12806e"></i>' + T.stNegocio + '</div>' +
        '<div><i style="background:#c6a15b"></i>' + T.stVacante + '</div>' +
        '<div><i style="background:#e9dfc9"></i>' + T.stResidencia + '</div>' +
        '<div><i style="background:#5f7d80"></i>' + T.stTbd + '</div>' +
        '</div></aside></div>';
      root.appendChild(uv);
      var uvBody = uv.querySelector('.pdl3d-uv-body');
      var uvCtl = null;
      uv.querySelector('.pdl3d-uv-close').addEventListener('click', function () { uv.hidden = true; });

      var ctxRenderer = null, ctxRAF = 0, ctxTarget = null;
      function buildContext(u) {
        var host = uv.querySelector('.pdl3d-uv-ctx');
        host.innerHTML = '';
        if (ctxRAF) cancelAnimationFrame(ctxRAF);
        if (ctxRenderer) ctxRenderer.dispose();
        var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        ctxRenderer = renderer;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.domElement.className = 'pdl3d-ctx-canvas';
        host.appendChild(renderer.domElement);
        var scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight(0xdfeaf0, 0x223830, 0.9));
        var dl = new THREE.DirectionalLight(0xfff2dd, 0.9);
        dl.position.set(20, 30, 14);
        scene.add(dl);
        [[PLATE_W, PLATE_D, 0, FLOOR_H[1]], [PLATE_W, ROW_D, Z_ROW, TOP]].forEach(function (b) {
          var wire = new THREE.Mesh(new THREE.BoxGeometry(b[0], b[3], b[1]),
            new THREE.MeshBasicMaterial({ color: 0x3d6a72, wireframe: true, transparent: true, opacity: 0.35 }));
          wire.position.set(0, b[3] / 2, b[2]);
          scene.add(wire);
        });
        var STATUS_HEX = { 'negocio': 0x12806e, 'vacante': 0xc6a15b, 'residencia': 0xe9dfc9, 'por-confirmar': 0x5f7d80 };
        unitMeshes.forEach(function (m) {
          var un = m.userData.unit, p = m.userData.place;
          var isT = un === u;
          var mat = new THREE.MeshStandardMaterial({
            color: STATUS_HEX[un.status], roughness: 0.8,
            transparent: !isT, opacity: isT ? 1 : 0.5,
            emissive: isT ? 0xc6a15b : 0x000000, emissiveIntensity: isT ? 0.45 : 0
          });
          var box = new THREE.Mesh(new THREE.BoxGeometry(p.w, FLOOR_H[un.level] - 0.16, p.d), mat);
          box.position.copy(m.position);
          scene.add(box);
          if (isT) ctxTarget = box;
        });
        var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
        var w = host.clientWidth || 280, h = host.clientHeight || 230;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        var theta = 0.72;
        (function loop() {
          ctxRAF = requestAnimationFrame(loop);
          if (uv.hidden) return;
          theta += 0.0035;
          var R = 54;
          camera.position.set(R * Math.sin(1.12) * Math.sin(theta), R * Math.cos(1.12), R * Math.sin(1.12) * Math.cos(theta));
          camera.lookAt(0, 4, 0);
          if (ctxTarget) ctxTarget.material.emissiveIntensity = 0.4 + 0.25 * Math.sin(performance.now() * 0.004);
          renderer.render(scene, camera);
        })();
      }

      function openUnitView(u) {
        if (!window.PDLPlans) return;
        uv.hidden = false;
        var nu = window.PDLPlans.normUnit(u);
        var def = window.PDLPlans.defForUnit(nu);
        if (!uvCtl) uvCtl = window.PDLPlans.init(uvBody, { lang: lang, unit: u });
        else if (def) uvCtl.show(def, nu);
        buildContext(u);
      }

      function openPanel(u) {
        var pc = planClass(u);
        var plan = 'plans/plan-' + pc.id + '.png';
        var planAlt = T.plan3d + ' · ' + (lang === 'es' ? pc.es : pc.en) + ' · ' + pc.area.toFixed(2) + ' m² — ' + T.planNote;
        var rows = '';
        rows += '<div><dt>' + T.level + '</dt><dd>' + T.floor + ' ' + u.level + '</dd></div>';
        rows += '<div><dt>' + T.area + '</dt><dd>' + (u.area != null ? fmt(u.area) + ' m²' : T.tbd) + '</dd></div>';
        if (u.pct != null) rows += '<div><dt>' + T.pct + '</dt><dd>' + fmt(u.pct) + ' %</dd></div>';
        rows += '<div><dt>' + T.status + '</dt><dd>' + statusLabel(u.status) + '</dd></div>';
        rows += '<div><dt>' + T.planType + '</dt><dd>' + (lang === 'es' ? pc.es : pc.en) + '</dd></div>';
        /* official layout facts (LAYOUT-TABLE.md): what adjoins the
           unit on each side + above/below where the prose states
           them. Unstated facts render NO row — nothing invented. */
        if (u.layout) {
          var LL = u.layout[lang] || u.layout.es || {};
          rows += '<div class="pdl3d-sub"><dt>' + T.boundaries + '</dt><dd></dd></div>';
          if (LL.n) rows += '<div><dt>' + T.north + '</dt><dd>' + LL.n + '</dd></div>';
          if (LL.s) rows += '<div><dt>' + T.south + '</dt><dd>' + LL.s + '</dd></div>';
          if (LL.e) rows += '<div><dt>' + T.east + '</dt><dd>' + LL.e + '</dd></div>';
          if (LL.w) rows += '<div><dt>' + T.west + '</dt><dd>' + LL.w + '</dd></div>';
          if (LL.above) rows += '<div><dt>' + T.above + '</dt><dd>' + LL.above + '</dd></div>';
          if (LL.below) rows += '<div><dt>' + T.below + '</dt><dd>' + LL.below + '</dd></div>';
        }
        /* Privacy rule (owner): no personal names in public views.
           Occupant/business names render ONLY for commercial units;
           residences always present as "Residencia". */
        if (u.occupant && u.type === 'local') rows += '<div><dt>' + T.occupant + '</dt><dd>' + u.occupant + '</dd></div>';
        panel.innerHTML =
          '<button type="button" class="pdl3d-close" aria-label="' + T.close + '">×</button>' +
          '<p class="pdl3d-panel-code">' + u.sector + '</p>' +
          '<h4>' + (u.type === 'local' ? T.typeLocal : T.typeRes) + '</h4>' +
          '<p class="pdl3d-regtag">' + T.regData + '</p>' +
          '<dl>' + rows + '</dl>' +
          '<div class="pdl3d-plan" role="img" aria-label="' + planAlt + '" style="background-image:url(\'' + base + 'assets/' + plan + '\')"></div>' +
          '<p class="pdl3d-plan-cap">' + planAlt + '</p>' +
          '<button type="button" class="pdl3d-unitbtn">▦ ' + T.viewUnit + '</button>';
        panel.hidden = false;
        panel.querySelector('.pdl3d-close').addEventListener('click', closePanel);
        var ub = panel.querySelector('.pdl3d-unitbtn');
        if (!window.PDLPlans) ub.style.display = 'none';
        else ub.addEventListener('click', function () { openUnitView(u); });
      }
      function closePanel() {
        panel.hidden = true;
        selected = null;
        selBox.visible = false;
        unitMeshes.forEach(function (m) { m.material.emissive.setHex(0x000000); });
      }
      panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });

      function select(mesh) {
        unitMeshes.forEach(function (m) { m.material.emissive.setHex(0x000000); });
        selected = mesh;
        if (!mesh) { selBox.visible = false; panel.hidden = true; return; }
        mesh.material.emissive.setHex(0x33270a);
        fitOutline(selBox, mesh);
        openPanel(mesh.userData.unit);
      }

      /* --- picking + controls --- */
      var ray = new THREE.Raycaster();
      var ptr = new THREE.Vector2();
      var pointers = {};
      var dragDist = 0, downAt = 0, panning = false, pinchD = 0;

      function setPtr(e) {
        var r = renderer.domElement.getBoundingClientRect();
        ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      }
      function pick(e) {
        setPtr(e);
        ray.setFromCamera(ptr, camera);
        var hits = ray.intersectObjects(unitMeshes.filter(function (m) { return !m.userData.ghost; }), false);
        return hits.length ? hits[0].object : null;
      }
      var el = renderer.domElement;
      el.style.touchAction = 'none';
      el.addEventListener('pointerdown', function (e) {
        pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        dragDist = 0; downAt = performance.now();
        panning = (e.button === 2 || e.shiftKey);
        el.setPointerCapture(e.pointerId);
        lastInteract = performance.now();
      });
      el.addEventListener('pointermove', function (e) {
        var p = pointers[e.pointerId];
        if (!p) {
          if (e.pointerType === 'mouse') {
            var hov = pick(e);
            if (hov && hov !== selected) { fitOutline(hovBox, hov); el.style.cursor = 'pointer'; }
            else { hovBox.visible = false; el.style.cursor = hov ? 'pointer' : 'grab'; }
            if (hov) {
              tip.hidden = false;
              tip.textContent = hov.userData.unit.sector;
              var r = root.getBoundingClientRect();
              tip.style.left = (e.clientX - r.left + 14) + 'px';
              tip.style.top = (e.clientY - r.top + 10) + 'px';
            } else tip.hidden = true;
          }
          return;
        }
        var dx = e.clientX - p.x, dy = e.clientY - p.y;
        dragDist += Math.abs(dx) + Math.abs(dy);
        var ids = Object.keys(pointers);
        if (ids.length === 2) {
          pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
          var a = pointers[ids[0]], b = pointers[ids[1]];
          var d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pinchD) goal.radius = Math.max(14, Math.min(80, goal.radius * (pinchD / d)));
          pinchD = d;
        } else if (panning) {
          var s = goal.radius * 0.0016;
          var fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
          var right = new THREE.Vector3().crossVectors(fwd, camera.up).normalize();
          var up2 = new THREE.Vector3().crossVectors(right, fwd).normalize();
          goal.tx -= dx * s * right.x; goal.tz -= dx * s * right.z;
          goal.tx -= dy * s * up2.x; goal.tz -= dy * s * up2.z;
          goal.tx = Math.max(-22, Math.min(22, goal.tx));
          goal.tz = Math.max(-16, Math.min(16, goal.tz));
          p.x = e.clientX; p.y = e.clientY;
        } else {
          goal.theta -= dx * 0.0052;
          goal.phi = Math.max(0.18, Math.min(1.45, goal.phi - dy * 0.0042));
          p.x = e.clientX; p.y = e.clientY;
        }
        lastInteract = performance.now();
      });
      function endPtr(e) {
        var wasDrag = dragDist > 7;
        delete pointers[e.pointerId];
        if (Object.keys(pointers).length < 2) pinchD = 0;
        if (!wasDrag && performance.now() - downAt < 500 && e.type === 'pointerup') {
          var hit = pick(e);
          if (hit) select(hit); else select(null);
        }
        tip.hidden = true;
        lastInteract = performance.now();
      }
      el.addEventListener('pointerup', endPtr);
      el.addEventListener('pointercancel', endPtr);
      el.addEventListener('wheel', function (e) {
        e.preventDefault();
        goal.radius = Math.max(14, Math.min(80, goal.radius * (e.deltaY > 0 ? 1.12 : 0.89)));
        lastInteract = performance.now();
      }, { passive: false });
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });

      /* --- sizing --- */
      function resize() {
        var w = root.clientWidth || 640, h = root.clientHeight || 420;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      if (window.ResizeObserver) new ResizeObserver(resize).observe(root);
      window.addEventListener('resize', resize);
      resize();

      applyMode(mode);
      applyFloor(floorSel);
      /* deep link: ?unit= / #unit= / opts.unit / legacy ?pdl-select= */
      var deepUnit = null;
      var preKey = unitParam() || qp('pdl-select') || opts.unit;
      if (preKey) {
        var found = unitMeshes.filter(function (m) { return matchUnit([m.userData.unit], preKey); })[0];
        if (found) {
          deepUnit = found.userData.unit;
          select(found);
          goal.tx = found.position.x; goal.ty = found.position.y; goal.tz = found.position.z;
          goal.radius = 13.5; goal.phi = 1.05;
          lastInteract = performance.now();
          if (qp('pdl-uv') === '1' || opts.unitView) openUnitView(deepUnit);
        }
      }

      /* --- render loop (paused off-screen) --- */
      var running = true;
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (en) { running = en[0].isIntersecting; }, { threshold: 0.02 }).observe(root);
      }
      var clock = new THREE.Clock();
      renderer.setAnimationLoop(function () {
        if (!running) return;
        var t = clock.getElapsedTime();
        /* idle auto-rotate */
        if (!RM && !still && !deepUnit && performance.now() - lastInteract > 4500 && Object.keys(pointers).length === 0) {
          goal.theta += 0.0016;
        }
        /* ease camera (snap under prefers-reduced-motion) */
        sph.theta += (goal.theta - sph.theta) * (RM ? 1 : 0.08);
        sph.phi += (goal.phi - sph.phi) * (RM ? 1 : 0.08);
        sph.radius += (goal.radius - sph.radius) * (RM ? 1 : 0.1);
        target.x += (goal.tx - target.x) * (RM ? 1 : 0.1);
        target.y += (goal.ty - target.y) * (RM ? 1 : 0.1);
        target.z += (goal.tz - target.z) * (RM ? 1 : 0.1);
        camera.position.set(
          target.x + sph.radius * Math.sin(sph.phi) * Math.sin(sph.theta),
          target.y + sph.radius * Math.cos(sph.phi),
          target.z + sph.radius * Math.sin(sph.phi) * Math.cos(sph.theta)
        );
        camera.lookAt(target);
        /* vacant pulse + floor ghost fade */
        unitMeshes.forEach(function (m) {
          var ghost = m.userData.ghost;
          var targetOp = ghost ? 0.07 : 1;
          m.material.opacity += (targetOp - m.material.opacity) * 0.15;
          if (m.userData.bandMat) {
            /* vacant units pulse on their identity band */
            var pulse = m.userData.unit.status === 'vacante' && !ghost;
            m.userData.bandMat.emissive.setHex(0xc6a15b);
            m.userData.bandMat.emissiveIntensity = pulse ? (RM ? 0.85 : 0.6 + 0.4 * Math.sin(t * 2.4)) : 0;
            m.userData.bandMat.opacity = m.material.opacity;
          }
          if (m !== selected) m.material.emissiveIntensity = 0;
          if (selected === m) fitOutline(selBox, m);
        });
        building.children.forEach(function (o) {
          if (o.userData.kind === 'slab' && o.material.transparent) {
            var to = o.userData.ghostSlab ? 0.1 : 1;
            o.material.opacity += (to - o.material.opacity) * 0.15;
          }
        });
        renderer.render(scene, camera);
      });

      return { scene: scene, renderer: renderer, select: select, applyMode: applyMode, applyFloor: applyFloor };
    }
  }

  /* ---------------- public API + lazy auto-init ---------------- */
  window.PDL3D = { init: init, version: '1.0.0' };

  function autoInit() {
    var el = document.getElementById('pdl-3d');
    if (!el || el.getAttribute('data-pdl3d-done')) return;
    if (!window.THREE) { return; }
    var start = function () {
      if (el.getAttribute('data-pdl3d-done')) return;
      el.setAttribute('data-pdl3d-done', '1');
      init(el, {});
    };
    /* already in/near the viewport -> init now (also covers headless
       captures, where IntersectionObserver may never deliver a frame) */
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    if (r.top < vh + 240 && r.bottom > -240) { start(); return; }
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { io.disconnect(); start(); }
      }, { rootMargin: '240px' });
      io.observe(el);
    } else {
      start();
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
})();
