/*!
 * Plaza de la Luna — Interactive 3D Floor Plans (pdl-plans.js)
 * ============================================================
 * Embed contract (single div + module JS/CSS; Three.js self-hosted):
 *
 *   <link rel="stylesheet" href="pdl-plans.css">
 *   <div id="pdl-plans"></div>
 *   <script src="three.min.js"></script>
 *   <script src="pdl-plans.js"></script>
 *
 * Options:  PDLPlans.init(el, { lang:'es'|'en', plan:'res-57',
 *             unit:{...}, code:'A301', units:[...], dataUrl:'...' })
 * Auto-init: any <div id="pdl-plans"> or [data-pdl-plans] on load.
 * Deep link: ?unit=301 | ?unit=L4 | #unit=301 | #unit=L4 selects
 *            that unit's plan + data panel when unit data is present.
 *
 * SCALE: every plan's floor area EQUALS its registered area —
 * width = sqrt(area x aspect), depth = area / width, by construction.
 * Areas + structure are registry data (datos registrales); the
 * interior arrangement is schematic until the official sheets land.
 * Privacy: registry data only; residence occupants never render.
 */
(function (global) {
  'use strict';

  /* ---------------- i18n ---------------- */
  var I18N = {
    es: {
      floor: 'Planta', area: 'Superficie registrada', pct: 'Participación',
      status: 'Estado', occupant: 'Negocio', planArea: 'Superficie del plano',
      registry: 'datos registrales',
      note: 'Interior esquemático — superficie y estructura según datos registrales; plano oficial pendiente.',
      hint: 'Arrastra para girar · pellizca o usa la rueda para acercar',
      reset: 'Restablecer vista', close: 'Cerrar',
      typeRes: 'Residencia', typeLocal: 'Local comercial',
      stNegocio: 'Negocio operando', stVacante: 'Vacante',
      stResidencia: 'Residencia', stTbd: 'Por confirmar',
      legend: 'Leyenda', lgStatus: 'Estado de la unidad', lgRooms: 'Ambientes — colores del plano',
      lgScale: 'Escala del plano', lgOrient: 'Orientación', lgProv: 'Procedencia de los datos',
      boundaries: 'Colindancias — descripción registral',
      north: 'Norte', south: 'Sur', east: 'Este', west: 'Oeste', above: 'Encima', below: 'Debajo',
      lgOrientTx: 'El frente del plano mira a la calle (locales) o al patio de palmas (residencias); el fondo es la parte trasera. La flecha dorada marca el norte según los linderos registrales de la unidad.',
      lgProvTx: 'Superficies, nivel y estructura: datos registrales. Distribución interior: esquemática, hasta recibir los planos oficiales.',
      rooms: { living: 'Sala–Comedor', kitchen: 'Cocina', bed2: 'Hab. 2', bath: 'Baño',
               bed1: 'Hab. principal', balcony: 'Balcón', studio: 'Estudio',
               sales: 'Área de ventas', storage: 'Almacén', office: 'Oficina', front: 'FRENTE',
               vitrina: 'Vitrina' }
    },
    en: {
      floor: 'Level', area: 'Registered area', pct: 'Condo share',
      status: 'Status', occupant: 'Business', planArea: 'Plan floor area',
      registry: 'registry data',
      note: 'Schematic interior — area and structure per registry data; official plan pending.',
      hint: 'Drag to orbit · pinch or scroll to zoom',
      reset: 'Reset view', close: 'Close',
      typeRes: 'Residence', typeLocal: 'Commercial unit',
      stNegocio: 'Business operating', stVacante: 'Vacant',
      stResidencia: 'Residence', stTbd: 'To be confirmed',
      legend: 'Legend', lgStatus: 'Unit status', lgRooms: 'Rooms — plan colors',
      lgScale: 'Plan scale', lgOrient: 'Orientation', lgProv: 'Data provenance',
      boundaries: 'Boundaries — registry description',
      north: 'North', south: 'South', east: 'East', west: 'West', above: 'Above', below: 'Below',
      lgOrientTx: 'The plan front faces the street (commercial units) or the palm courtyard (residences); the back is the rear. The gold arrow marks north per the unit\'s registry boundaries.',
      lgProvTx: 'Areas, level and structure: registry data. Interior layout: schematic, until the official plans arrive.',
      rooms: { living: 'Living–Dining', kitchen: 'Kitchen', bed2: 'Bedroom 2', bath: 'Bathroom',
               bed1: 'Primary Bedroom', balcony: 'Balcony', studio: 'Study',
               sales: 'Sales Area', storage: 'Storage', office: 'Office', front: 'FRONT',
               vitrina: 'Storefront' }
    }
  };

  /* ---------------- plan definitions (registered areas) ---------------- */
  var PLAN_DEFS = [
    { id: 'res-57', kind: 'res', area: 57.12, aspect: 1.58, studio: false, cls: { es: 'Residencia A', en: 'Residence A' } },
    { id: 'res-56', kind: 'res', area: 55.73, aspect: 1.58, studio: false, cls: { es: 'Residencia B', en: 'Residence B' } },
    { id: 'res-63', kind: 'res', area: 62.99, aspect: 1.58, studio: true,  cls: { es: 'Residencia C', en: 'Residence C' } },
    { id: 'loc-101', kind: 'loc', area: 101.05, aspect: 1.65, prog: 'full', cls: { es: 'Local A', en: 'Commercial A' } },
    { id: 'loc-96',  kind: 'loc', area: 95.76,  aspect: 1.65, prog: 'full', cls: { es: 'Local B', en: 'Commercial B' } },
    { id: 'loc-57',  kind: 'loc', area: 57.12,  aspect: 1.58, prog: 'mid',  cls: { es: 'Local C', en: 'Commercial C' } },
    { id: 'loc-37',  kind: 'loc', area: 37.23,  aspect: 1.48, prog: 'mid',  cls: { es: 'Local D', en: 'Commercial D' } },
    { id: 'loc-26',  kind: 'loc', area: 26.00,  aspect: 1.45, prog: 'small', cls: { es: 'Local E', en: 'Commercial E' } },
    { id: 'loc-25',  kind: 'loc', area: 24.91,  aspect: 1.45, prog: 'small', cls: { es: 'Local F', en: 'Commercial F' } },
    { id: 'loc-21',  kind: 'loc', area: 21.32,  aspect: 1.40, prog: 'mini',  cls: { es: 'Local G', en: 'Commercial G' } }
  ];
  function defById(id) {
    for (var i = 0; i < PLAN_DEFS.length; i++) if (PLAN_DEFS[i].id === id) return PLAN_DEFS[i];
    return null;
  }
  function defForUnit(u) {
    if (!u || u.area == null) return null;
    var kind = u.type === 'local' ? 'loc' : 'res';
    var best = null, bd = 1e9;
    PLAN_DEFS.forEach(function (d) {
      if (d.kind !== kind) return;
      var diff = Math.abs(d.area - u.area);
      if (diff < bd) { bd = diff; best = d; }
    });
    return bd < 0.6 ? best : null;
  }
  function planDims(def) {
    var w = Math.sqrt(def.area * def.aspect);
    return { w: w, d: def.area / w }; /* w x d == registered area */
  }

  /* ---------------- interior specs (fractions of the plan) ---------------- */
  function resSpec(studio) {
    var walls = [
      [0.60, 0, 0.60, 0.40], [0.60, 0.55, 0.60, 0.86],
      [0.34, 0, 0.34, 0.38],
      [0.34, 0.38, 0.42, 0.38], [0.52, 0.38, 0.60, 0.38],   /* door gap into Hab. 2 */
      [0.02, 0.38, 0.32, 0.38, 0.5],                        /* open-kitchen counter line */
      [0.44, 0, 0.44, 0.20], [0.44, 0.20, 0.60, 0.20],
      [0.82, 0, 0.82, 0.10], [0.82, 0.20, 0.82, 0.30],      /* ensuite door gap */
      [0.82, 0.30, 1, 0.30]
    ];
    if (studio) walls.push([0.60, 0.30, 0.82, 0.30]);
    var furn = [
      { f: [0.15, 0.70], s: [2.3, 0.95], h: 0.55, m: 'teal' },
      { f: [0.15, 0.565], s: [1.2, 0.6], h: 0.3, m: 'wood' },
      { f: [0.44, 0.68], s: [1.5, 0.9], h: 0.45, m: 'wood' },
      { f: [0.375, 0.68], s: [0.4, 0.4], h: 0.5, m: 'darkwood' }, { f: [0.505, 0.68], s: [0.4, 0.4], h: 0.5, m: 'darkwood' },
      { f: [0.44, 0.585], s: [0.4, 0.4], h: 0.5, m: 'darkwood' }, { f: [0.44, 0.775], s: [0.4, 0.4], h: 0.5, m: 'darkwood' },
      { f: [0.17, 0.035], s: [3.0, 0.65], h: 0.9, m: 'grey' },
      { f: [0.018, 0.17], s: [0.65, 2.2], h: 0.9, m: 'grey' },
      { f: [0.315, 0.09], s: [0.7, 0.7], h: 1.8, m: 'white' },
      { f: [0.79, 0.55], s: [1.6, 2.05], h: 0.5, m: 'white' },
      { f: [0.79, 0.55], s: [1.6, 1.1], h: 0.58, m: 'gold' },
      { f: [0.685, 0.42], s: [0.45, 0.45], h: 0.45, m: 'wood' }, { f: [0.895, 0.42], s: [0.45, 0.45], h: 0.45, m: 'wood' },
      { f: [0.615, 0.62], s: [0.5, 2.2], h: 1.5, m: 'wood' },
      { f: [0.53, 0.20], s: [1.3, 1.9], h: 0.5, m: 'white' },
      { f: [0.53, 0.20], s: [1.3, 0.95], h: 0.58, m: 'teal' },
      { f: [0.885, 0.10], s: [0.55, 0.8], h: 0.45, m: 'white' },
      { f: [0.395, 0.09], s: [0.5, 0.7], h: 0.45, m: 'white' },
      { f: [0.20, 0.93], s: [0.55, 0.55], h: 0.6, m: 'darkwood' }, { f: [0.30, 0.93], s: [0.55, 0.55], h: 0.6, m: 'darkwood' },
      { f: [0.93, 0.93], s: [0.5, 0.5], h: 0.8, m: 'plant' }
    ];
    if (studio) furn.push({ f: [0.71, 0.13], s: [1.6, 0.7], h: 0.5, m: 'wood' },
                          { f: [0.71, 0.13], s: [0.45, 0.45], h: 0.5, m: 'dark' });
    var labels = [
      [0.28, 0.80, 'living'], [0.16, 0.24, 'kitchen'], [0.52, 0.36, 'bed2'],
      [0.52, 0.115, 'bath'], [0.79, 0.80, 'bed1'], [0.905, 0.155, 'bath'], [0.55, 0.935, 'balcony']
    ];
    if (studio) labels.push([0.71, 0.155, 'studio']);
    var zones = [
      { f: [0.30, 0.62], s: [0.60, 0.48], c: 0xc9a25e },
      { f: [0.17, 0.19], s: [0.34, 0.38], c: 0x5d7d94 },
      { f: [0.47, 0.19], s: [0.26, 0.38], c: 0x8cab8d },
      { f: [0.80, 0.58], s: [0.40, 0.56], c: 0xbaa87e },
      { f: [0.52, 0.10], s: [0.16, 0.20], c: 0x68a7b8 },
      { f: [0.91, 0.15], s: [0.18, 0.30], c: 0x68a7b8 }
    ];
    if (studio) zones.push({ f: [0.71, 0.15], s: [0.22, 0.30], c: 0x8cab87 });
    return { walls: walls, furn: furn, labels: labels, zones: zones };
  }
  function locSpec(prog) {
    var o = { full:  { alm: [0.70, 0.36], ofi: [0.26, 0.34], ban: [0.44, 0.58, 0.22], shelves: [0.56, 0.73] },
              mid:   { alm: [0.72, 0.34], ofi: [0.24, 0.30], ban: [0.46, 0.58, 0.20], shelves: [0.60] },
              small: { alm: null, ofi: null, ban: [0.78, 1.0, 0.30], shelves: [0.58] },
              mini:  { alm: null, ofi: null, ban: [0.78, 1.0, 0.32], shelves: [] } }[prog];
    var walls = [];
    if (o.alm) walls.push([o.alm[0], 0, o.alm[0], o.alm[1] - 0.13], [o.alm[0], o.alm[1], 1, o.alm[1]]);
    if (o.ofi) walls.push([o.ofi[0], 0, o.ofi[0], o.ofi[1] - 0.11], [0, o.ofi[1], o.ofi[0], o.ofi[1]]);
    if (o.ban) walls.push([o.ban[0], 0, o.ban[0], o.ban[2]],
      [o.ban[0], o.ban[2], o.ban[0] + 0.05, o.ban[2]], [o.ban[0] + 0.12, o.ban[2], o.ban[1], o.ban[2]],
      [o.ban[1], 0, o.ban[1], o.ban[2]]);
    var furn = [];
    o.shelves.forEach(function (fz) {
      furn.push({ f: [0.32, fz], s: [3.0, 0.55], h: 1.5, m: 'wood' });
      furn.push({ f: [0.63, fz], s: [3.0, 0.55], h: 1.5, m: 'wood' });
    });
    furn.push({ f: [0.5, 0.90], s: [2.6, 0.7], h: 0.95, m: 'dark' });
    if (o.alm) {
      furn.push({ f: [0.90, 0.10], s: [1.1, 1.1], h: 1.1, m: 'card' });
      furn.push({ f: [0.90, 0.10], s: [0.9, 0.9], h: 1.75, m: 'card' });
      furn.push({ f: [0.79, 0.24], s: [1.0, 1.0], h: 0.8, m: 'card' });
    }
    if (o.ofi) {
      furn.push({ f: [0.11, 0.12], s: [1.5, 0.7], h: 0.5, m: 'wood' });
      furn.push({ f: [0.11, 0.12], s: [0.45, 0.45], h: 0.5, m: 'dark' });
    }
    if (o.ban) furn.push({ f: [(o.ban[0] + o.ban[1]) / 2, 0.09], s: [0.5, 0.7], h: 0.45, m: 'white' });
    var labels = [[0.47, 0.42, 'sales'], [0.5, 0.925, 'vitrina']];
    if (o.alm) labels.push([(o.alm[0] + 1) / 2, o.alm[1] / 2 + 0.03, 'storage']);
    if (o.ofi) labels.push([o.ofi[0] / 2, o.ofi[1] / 2 + 0.03, 'office']);
    if (o.ban) labels.push([(o.ban[0] + o.ban[1]) / 2, o.ban[2] / 2 + 0.05, 'bath']);
    var zones = [{ f: [0.5, 0.5], s: [1, 1], c: 0x8d8578 },
                 { f: [0.5, 0.9325], s: [1, 0.135], c: 0x93b3c4 }];
    if (o.alm) zones.push({ f: [(o.alm[0] + 1) / 2, o.alm[1] / 2], s: [1 - o.alm[0], o.alm[1]], c: 0xb0823f });
    if (o.ofi) zones.push({ f: [o.ofi[0] / 2, o.ofi[1] / 2], s: [o.ofi[0], o.ofi[1]], c: 0x8cab87 });
    if (o.ban) zones.push({ f: [(o.ban[0] + o.ban[1]) / 2, o.ban[2] / 2], s: [o.ban[1] - o.ban[0], o.ban[2]], c: 0x68a7b8 });
    return { walls: walls, furn: furn, labels: labels, zones: zones };
  }
  function specFor(def) { return def.kind === 'res' ? resSpec(def.studio) : locSpec(def.prog); }

  /* ---------------- scene builder ---------------- */
  function buildPlanScene(def, lang, unit) {
    var T = I18N[lang], dims = planDims(def), W = dims.w, D = dims.d, spec = specFor(def);
    var MAT = {
      wall: new THREE.MeshStandardMaterial({ color: 0xf2eee3, roughness: 0.95 }),
      wallIn: new THREE.MeshStandardMaterial({ color: 0xe3dac4, roughness: 0.95 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x8a6844, roughness: 0.85 }),
      darkwood: new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.8 }),
      teal: new THREE.MeshStandardMaterial({ color: 0x2e6f6a, roughness: 0.9 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xc6a15b, roughness: 0.7 }),
      white: new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.6 }),
      grey: new THREE.MeshStandardMaterial({ color: 0x9aa0a0, roughness: 0.7 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x3c3c3c, roughness: 0.7 }),
      card: new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 1 }),
      plant: new THREE.MeshStandardMaterial({ color: 0x2e7d46, roughness: 1 }),
      glass: new THREE.MeshBasicMaterial({ color: 0x9fd3dd, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
    };
    function X(fx) { return (fx - 0.5) * W; }
    function Z(fz) { return (fz - 0.5) * D; }
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a2e35);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x445544, 0.95));
    var sun = new THREE.DirectionalLight(0xfff2dd, 0.85);
    sun.position.set(8, 16, 7);
    scene.add(sun);

    var slab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.18, D + 0.6),
      new THREE.MeshStandardMaterial({ color: 0x0e3a3f, roughness: 1 }));
    slab.position.y = -0.09;
    scene.add(slab);
    var floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, D),
      new THREE.MeshStandardMaterial({ color: def.kind === 'res' ? 0xc7ad82 : 0x9d968a, roughness: 0.9 }));
    floor.position.y = 0.03;
    scene.add(floor);
    /* room-type zone tints (see the module legend) */
    (spec.zones || []).forEach(function (zn, i) {
      var zm = new THREE.Mesh(new THREE.BoxGeometry(zn.s[0] * W, 0.012, zn.s[1] * D),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(zn.c).convertSRGBToLinear() })); /* flat = renders exactly the legend swatch color */
      zm.position.set(X(zn.f[0]), 0.072 + i * 0.0012, Z(zn.f[1]));
      scene.add(zm);
    });
    if (def.kind === 'res') {
      var bf = new THREE.Mesh(new THREE.BoxGeometry(W, 0.07, D * 0.14),
        new THREE.MeshStandardMaterial({ color: 0xe9e3d3, roughness: 0.35 }));
      bf.position.set(0, 0.035, Z(0.93));
      scene.add(bf);
    }
    var WH = 1.15;
    function wall(x1, z1, x2, z2, h, t, mat) {
      var len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 0.01) return;
      var m = new THREE.Mesh(new THREE.BoxGeometry(len, h, t), mat);
      m.position.set((x1 + x2) / 2, h / 2 + 0.06, (z1 + z2) / 2);
      m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      scene.add(m);
    }
    wall(X(0), Z(0), X(1), Z(0), WH, 0.16, MAT.wall);
    wall(X(0), Z(0), X(0), Z(1), WH, 0.16, MAT.wall);
    wall(X(1), Z(0), X(1), Z(1), WH, 0.16, MAT.wall);
    if (def.kind === 'res') {
      wall(X(0.02), Z(0.86), X(0.40), Z(0.86), WH, 0.05, MAT.glass);
      wall(X(0.60), Z(0.86), X(0.98), Z(0.86), WH, 0.05, MAT.glass);
      wall(X(0), Z(0.995), X(1), Z(0.995), 0.45, 0.05, MAT.darkwood);
    } else {
      wall(X(0), Z(1), X(0.06), Z(1), WH, 0.16, MAT.wall);
      wall(X(0.94), Z(1), X(1), Z(1), WH, 0.16, MAT.wall);
      wall(X(0.06), Z(1), X(0.44), Z(1), WH, 0.05, MAT.glass);
      wall(X(0.56), Z(1), X(0.94), Z(1), WH, 0.05, MAT.glass);
      wall(X(0.44), Z(1), X(0.56), Z(1), 0.25, 0.05, MAT.glass);
    }
    spec.walls.forEach(function (s) { wall(X(s[0]), Z(s[1]), X(s[2]), Z(s[3]), s[4] || WH, 0.11, MAT.wallIn); });
    spec.furn.forEach(function (f) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(f.s[0], f.h, f.s[1]), MAT[f.m]);
      m.position.set(X(f.f[0]), 0.06 + f.h / 2, Z(f.f[1]));
      scene.add(m);
    });
    spec.labels.concat([[0.5, 1.05, 'front']]).forEach(function (l, li) {
      var text = T.rooms[l[2]] || l[2];
      var c = document.createElement('canvas'); c.width = 512; c.height = 128;
      var g = c.getContext('2d');
      /* shrink-to-fit: the text NEVER overflows its pill */
      var fs = 54;
      g.font = 'bold ' + fs + 'px Inter, Arial, sans-serif';
      while (g.measureText(text).width > 400 && fs > 22) {
        fs -= 2;
        g.font = 'bold ' + fs + 'px Inter, Arial, sans-serif';
      }
      var tw = g.measureText(text).width;
      var pw = Math.min(492, tw + 64);
      g.fillStyle = 'rgba(245,239,226,0.97)';
      g.beginPath();
      if (g.roundRect) g.roundRect((512 - pw) / 2, 18, pw, 92, 46); else g.rect((512 - pw) / 2, 18, pw, 92);
      g.fill();
      g.strokeStyle = 'rgba(16,51,58,0.5)'; g.lineWidth = 3;
      g.beginPath();
      if (g.roundRect) g.roundRect((512 - pw) / 2, 18, pw, 92, 46); else g.rect((512 - pw) / 2, 18, pw, 92);
      g.stroke();
      g.fillStyle = '#10333a';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, 256, 66);
      var tx = new THREE.CanvasTexture(c);tx.minFilter = THREE.LinearFilter;tx.generateMipmaps = false;
      var wM = Math.min(4.6, W * 0.62, Math.max(2.5, 0.85 + text.length * 0.24));
      var p = new THREE.Mesh(new THREE.PlaneGeometry(wM, wM / 4),
        new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
      p.rotation.x = -Math.PI / 2;
      /* staggered heights: adjacent labels never stack or clip */
      p.position.set(X(l[0]), 1.30 + (li % 3) * 0.18, Z(l[1]));
      scene.add(p);
    });
    /* north arrow — direction from the unit's official face
       (LAYOUT-TABLE.md): apartments + north-arm locales face
       south; west-arm locales face east; east-arm locales west.
       Local plan axes: front edge = the unit's face side. */
    (function () {
      var face = 'S';
      if (unit && unit.type === 'local') face = unit.num <= 4 ? 'E' : unit.num <= 8 ? 'S' : 'W';
      var dir = face === 'S' ? [0, -1] : face === 'E' ? [1, 0] : [-1, 0];
      var ag = new THREE.Group();
      var gold = new THREE.MeshBasicMaterial({ color: 0xc6a15b });
      var shaft = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.85), gold);
      shaft.position.z = 0.18;
      ag.add(shaft);
      var head = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.62, 4), gold);
      head.rotation.x = Math.PI / 2;
      head.rotation.y = Math.PI / 4;
      head.position.z = -0.52;
      ag.add(head);
      ag.rotation.y = Math.atan2(-dir[0], -dir[1]);
      ag.position.set(dir[0] !== 0 ? dir[0] * (W / 2 + 0.85) : W / 2 - 0.75,
                      0.10,
                      dir[1] !== 0 ? dir[1] * (D / 2 + 0.85) : -D / 2 + 0.75);
      scene.add(ag);
      var nc = document.createElement('canvas'); nc.width = nc.height = 128;
      var ng = nc.getContext('2d');
      ng.fillStyle = '#c6a15b';
      ng.font = '700 82px Georgia, serif';
      ng.textAlign = 'center'; ng.textBaseline = 'middle';
      ng.fillText('N', 64, 68);
      var ntx = new THREE.CanvasTexture(nc); ntx.minFilter = THREE.LinearFilter; ntx.generateMipmaps = false;
      var np = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62),
        new THREE.MeshBasicMaterial({ map: ntx, transparent: true, depthWrite: false }));
      np.rotation.x = -Math.PI / 2;
      np.position.set(ag.position.x + dir[0] * 0.95, 0.10, ag.position.z + dir[1] * 0.95);
      scene.add(np);
    })();
    return { scene: scene, dims: dims };
  }

  /* ---------------- unit data (registry-shaped) ---------------- */
  function normUnit(u) {
    if (!u) return null;
    var type = String(u.type || '').toLowerCase();
    type = /local/.test(type) ? 'local' : 'residencia';
    var num = parseInt(String(u.code || u.sector || '').replace(/\D/g, ''), 10);
    var lv = u.level;
    if (typeof lv !== 'number') {
      var s = String(lv || '').toLowerCase();
      lv = /primera/.test(s) ? 1 : /segunda/.test(s) ? 2 : /tercera/.test(s) ? 3 : (+s || (type === 'local' ? 1 : (num >= 300 ? 3 : 2)));
    }
    var st = String(u.status || '').toLowerCase();
    var status = /negocio|operating|business/.test(st) ? 'negocio'
      : /vacan/.test(st) ? 'vacante'
      : /resid/.test(st) || type === 'residencia' && /occupied/.test(st) ? 'residencia' : 'por-confirmar';
    if (type === 'residencia' && status === 'por-confirmar' && /occupied/.test(st)) status = 'residencia';
    return {
      sector: u.sector || u.name || '', code: u.code || (type === 'local' ? 'L' + num : 'A' + num),
      num: num, type: type, level: lv,
      area: u.area_m2 != null ? +u.area_m2 : (u.area != null ? +u.area : null),
      pct: u.condo_pct != null ? +u.condo_pct : (u.pct != null ? +u.pct : null),
      occupant: u.occupant || null, status: status,
      layout: (u.layout && typeof u.layout === 'object') ? u.layout : null
    };
  }
  function matchCode(units, key) {
    if (!key) return null;
    var k = String(key).toUpperCase().replace(/[\s_\-.]/g, '');
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      var cands = [u.code, String(u.num), u.sector.replace(/\s/g, ''),
        u.type === 'local' ? 'LOCAL' + u.num : 'APT' + u.num,
        u.type === 'local' ? 'LOCALCOMERCIALNO' + u.num : 'APARTAMENTONO' + u.num];
      for (var j = 0; j < cands.length; j++)
        if (String(cands[j]).toUpperCase().replace(/[\s_\-.]/g, '') === k) return u;
    }
    return null;
  }
  function unitParam() {
    var m = /[?&]unit=([^&]*)/.exec(window.location.search) ||
            /[#&]unit=([^&]*)/.exec(window.location.hash || '');
    return m ? decodeURIComponent(m[1]) : null;
  }
  function qp(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function scriptBase() {
    var tags = document.getElementsByTagName('script'), i, src;
    for (i = 0; i < tags.length; i++) {
      src = tags[i].src || '';
      if (/pdl-plans\.js($|\?)/.test(src)) return src.replace(/[^\/]*$/, '');
    }
    return '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------------- module ---------------- */
  function init(el, opts) {
    opts = opts || {};
    var lang = opts.lang || qp('pdl-lang') ||
      (window.location.hash.match(/pdl-lang=(es|en)/) || [])[1] || 'es';
    if (!I18N[lang]) lang = 'es';
    var T = I18N[lang];
    el.classList.add('pdlp');
    el.innerHTML =
      '<div class="pdlp-head">' +
        '<div class="pdlp-title"><h3></h3><p class="pdlp-sub"></p></div>' +
        '<div class="pdlp-lang" role="group"><button type="button" data-lang="es">ES</button><button type="button" data-lang="en">EN</button></div>' +
      '</div>' +
      '<div class="pdlp-chips"></div>' +
      '<div class="pdlp-layout" hidden></div>' +
      '<button type="button" class="pdlp-legendbtn">▤ ' + T.legend + '</button>' +
      '<div class="pdlp-legend" hidden></div>' +
      '<div class="pdlp-stage"></div>' +
      '<div class="pdlp-foot"><span class="pdlp-hint">' + T.hint + '</span>' +
      '<button type="button" class="pdlp-reset">' + T.reset + '</button></div>' +
      '<p class="pdlp-note">' + T.note + '</p>';

    el.querySelector('.pdlp-legendbtn').addEventListener('click', function () {
      var lg = el.querySelector('.pdlp-legend');
      lg.hidden = !lg.hidden;
    });
    var stage = el.querySelector('.pdlp-stage');
    var state = { def: null, unit: null, renderer: null, scene: null, raf: null };

    function setHead() {
      var h3 = el.querySelector('.pdlp-title h3');
      var sub = el.querySelector('.pdlp-sub');
      var chips = el.querySelector('.pdlp-chips');
      var u = state.unit, def = state.def;
      h3.textContent = u ? u.sector : (def ? def.cls[lang] : '');
      sub.textContent = def ? (T.planArea + ': ' + def.area.toFixed(2) + ' m² (' + T.registry + ') · ' +
        planDims(def).w.toFixed(2) + ' × ' + planDims(def).d.toFixed(2) + ' m') : '';
      var c = '';
      function chip(k, v) { return '<span class="pdlp-chip"><em>' + k + '</em>' + esc(v) + '</span>'; }
      if (u) {
        c += chip(lang === 'es' ? 'Tipo de plano' : 'Plan type', def ? def.cls[lang] : '');
        c += chip(T.floor, String(u.level));
        if (u.area != null) c += chip(T.area, u.area.toFixed(2) + ' m²');
        if (u.pct != null) c += chip(T.pct, u.pct.toFixed(2) + ' %');
        c += chip(T.status, u.status === 'negocio' ? T.stNegocio : u.status === 'vacante' ? T.stVacante :
                            u.status === 'residencia' ? T.stResidencia : T.stTbd);
        if (u.occupant && u.type === 'local') c += chip(T.occupant, u.occupant);
      }
      chips.innerHTML = c;
      /* official layout facts for this unit (LAYOUT-TABLE.md) */
      var layEl = el.querySelector('.pdlp-layout');
      if (u && u.layout) {
        var LL = u.layout[lang] || u.layout.es || {};
        var lh = '<span class="pdlp-layhead">' + T.boundaries + '</span>';
        [['n', T.north], ['s', T.south], ['e', T.east], ['w', T.west],
         ['above', T.above], ['below', T.below]].forEach(function (pr) {
          if (LL[pr[0]]) lh += '<span class="pdlp-lay"><b>' + pr[1] + ':</b> ' + esc(LL[pr[0]]) + '</span>';
        });
        layEl.innerHTML = lh;
        layEl.hidden = false;
      } else {
        layEl.hidden = true;
        layEl.innerHTML = '';
      }
      /* legend (identical in every embed) */
      var dims = def ? planDims(def) : null;
      function sw(color, label) {
        return '<span class="pdlp-sw"><i style="background:' + color + '"></i>' + esc(label) + '</span>';
      }
      var lg = '<div class="pdlp-lgcol"><h5>' + T.lgStatus + '</h5>' +
        sw('#12806e', T.stNegocio) + sw('#c6a15b', T.stVacante) +
        sw('#e9dfc9', T.stResidencia) + sw('#5f7d80', T.stTbd) + '</div>';
      lg += '<div class="pdlp-lgcol"><h5>' + T.lgRooms + '</h5>' +
        sw('#c9a25e', T.rooms.living) + sw('#5d7d94', T.rooms.kitchen) +
        sw('#baa87e', T.rooms.bed1) + sw('#8cab8d', T.rooms.bed2) +
        sw('#68a7b8', T.rooms.bath) + sw('#e9e3d3', T.rooms.balcony) +
        sw('#8d8578', T.rooms.sales) + sw('#93b3c4', T.rooms.vitrina) +
        sw('#b0823f', T.rooms.storage) +
        sw('#8cab87', T.rooms.office + ' / ' + T.rooms.studio) + '</div>';
      lg += '<div class="pdlp-lgcol"><h5>' + T.lgScale + ' · ' + T.lgOrient + '</h5>' +
        (dims ? '<p>' + dims.w.toFixed(2) + ' × ' + dims.d.toFixed(2) + ' m = ' + def.area.toFixed(2) + ' m²</p>' : '') +
        '<p>' + T.lgOrientTx + '</p><h5>' + T.lgProv + '</h5><p>' + T.lgProvTx + '</p></div>';
      el.querySelector('.pdlp-legend').innerHTML = lg;
    }

    function show(def, unit) {
      state.def = def; state.unit = unit || null;
      setHead();
      if (state.raf) cancelAnimationFrame(state.raf);
      if (state.renderer) { state.renderer.dispose(); stage.removeChild(state.renderer.domElement); }
      var built = buildPlanScene(def, lang, unit);
      state.scene = built.scene;
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      } catch (e) { stage.textContent = 'WebGL no disponible / WebGL unavailable'; return; }
      state.renderer = renderer;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.domElement.className = 'pdlp-canvas';
      stage.appendChild(renderer.domElement);

      var dims = built.dims, dist = Math.max(dims.w, dims.d);
      var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      var asp0 = stage.clientWidth / Math.max(1, stage.clientHeight);
      var narrow = asp0 < 1.2; /* phone-width stages: near-plan view keeps back-row labels legible */
      var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
      var sph = { theta: 0.65, phi: narrow ? 0.62 : 0.85, radius: dist * (narrow ? 1.67 : 1.55) };
      var goal = { theta: sph.theta, phi: sph.phi, radius: sph.radius, tx: 0, ty: 0, tz: 0 };
      var target = new THREE.Vector3(0, 0, 0);
      var home = JSON.parse(JSON.stringify(goal));
      var pointers = {}, dragDist = 0, pinchD = 0, lastInteract = performance.now();
      var cv = renderer.domElement;
      cv.style.touchAction = 'none';
      function ndc(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
      cv.addEventListener('pointerdown', function (e) {
        cv.setPointerCapture(e.pointerId);
        pointers[e.pointerId] = ndc(e); dragDist = 0; lastInteract = performance.now();
      });
      cv.addEventListener('pointermove', function (e) {
        if (!pointers[e.pointerId]) return;
        var p = ndc(e), prev = pointers[e.pointerId];
        var ids = Object.keys(pointers);
        if (ids.length === 1) {
          var dx = p.x - prev.x, dy = p.y - prev.y;
          dragDist += Math.abs(dx) + Math.abs(dy);
          if (e.buttons === 4 || e.shiftKey) { goal.tx -= dx * 0.01; goal.tz -= dy * 0.01; }
          else { goal.theta -= dx * 0.005; goal.phi = Math.min(1.45, Math.max(0.15, goal.phi - dy * 0.005)); }
        }
        pointers[e.pointerId] = p;
        if (ids.length === 2) {
          var o = pointers[ids[0]] === p ? pointers[ids[1]] : pointers[ids[0]];
          var d = Math.hypot(p.x - o.x, p.y - o.y);
          if (pinchD) goal.radius = Math.min(dist * 3.2, Math.max(dist * 0.5, goal.radius * (pinchD / d)));
          pinchD = d;
        }
        lastInteract = performance.now();
      });
      function release(e) { delete pointers[e.pointerId]; if (!Object.keys(pointers).length) pinchD = 0; lastInteract = performance.now(); }
      cv.addEventListener('pointerup', release);
      cv.addEventListener('pointercancel', release);
      cv.addEventListener('wheel', function (e) {
        e.preventDefault();
        goal.radius = Math.min(dist * 3.2, Math.max(dist * 0.5, goal.radius * (e.deltaY > 0 ? 1.12 : 0.9)));
        lastInteract = performance.now();
      }, { passive: false });
      el.querySelector('.pdlp-reset').onclick = function () {
        goal = JSON.parse(JSON.stringify(home)); lastInteract = performance.now();
      };
      function resize() {
        var w = stage.clientWidth || 640, h = stage.clientHeight || 420;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
      }
      if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
      resize();
      var running = true;
      if (window.IntersectionObserver) new IntersectionObserver(function (en) { running = en[0].isIntersecting; }, { threshold: 0.02 }).observe(el);
      (function loop() {
        state.raf = requestAnimationFrame(loop);
        if (!running) return;
        if (!RM && performance.now() - lastInteract > 5000 && !Object.keys(pointers).length) goal.theta += 0.0022;
        sph.theta += (goal.theta - sph.theta) * (RM ? 1 : 0.09);
        sph.phi += (goal.phi - sph.phi) * (RM ? 1 : 0.09);
        sph.radius += (goal.radius - sph.radius) * (RM ? 1 : 0.12);
        target.x += (goal.tx - target.x) * (RM ? 1 : 0.12); target.z += (goal.tz - target.z) * (RM ? 1 : 0.12);
        camera.position.set(
          target.x + sph.radius * Math.sin(sph.phi) * Math.sin(sph.theta),
          target.y + sph.radius * Math.cos(sph.phi),
          target.z + sph.radius * Math.sin(sph.phi) * Math.cos(sph.theta));
        camera.lookAt(target);
        renderer.render(state.scene, camera);
      })();
    }

    el.querySelector('.pdlp-lang').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var nl = b.getAttribute('data-lang');
      if (nl === lang) return;
      var keep = { def: state.def, unit: state.unit };
      init(el, { lang: nl, plan: keep.def && keep.def.id, unit: keep.unit, units: unitsCache });
    });
    el.querySelectorAll('.pdlp-lang button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === lang);
    });

    /* resolve what to show */
    var unitsCache = opts.units ? opts.units.map(normUnit) : null;
    function resolve(units) {
      var unit = opts.unit ? normUnit(opts.unit) : null;
      if (!unit && (opts.code || unitParam()) && units) unit = matchCode(units, opts.code || unitParam());
      if (!unit && unitParam() && units) unit = matchCode(units, unitParam());
      var def = (opts.plan && defById(opts.plan)) || (unit && defForUnit(unit)) ||
                (units && units[0] && defForUnit(units[0])) || PLAN_DEFS[0];
      if (unit && !def) def = PLAN_DEFS[0];
      show(def, unit);
      return { def: def, unit: unit };
    }
    if (unitsCache) resolve(unitsCache);
    else if (opts.unit || opts.plan) resolve(null);
    else {
      var url = opts.dataUrl || (scriptBase() + 'unit-registry.json');
      fetch(url).then(function (r) { return r.json(); }).then(function (raw) {
        unitsCache = (raw.units || raw).map(normUnit);
        resolve(unitsCache);
      }).catch(function () { resolve(null); });
    }
    return { show: show, resolve: resolve };
  }

  global.PDLPlans = {
    init: init, PLAN_DEFS: PLAN_DEFS, defForUnit: defForUnit,
    defById: defById, planDims: planDims, normUnit: normUnit, matchCode: matchCode
  };
  function auto() {
    var els = document.querySelectorAll('#pdl-plans, [data-pdl-plans]');
    els.forEach(function (el) {
      if (el._pdlpInit) return; el._pdlpInit = true;
      init(el, { plan: el.getAttribute('data-plan') || undefined,
                 code: el.getAttribute('data-unit') || undefined });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})(window);
