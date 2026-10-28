/* =====================================================================
   Plaza de la Luna — "Radio en vivo" module
   Embed contract:
     <div id="pdl-radio" data-stations="stations.json" data-lang="es"></div>
     <link rel="stylesheet" href="radio.css">
     <script src="three.min.js"></script>   (self-hosted, no CDN)
     <script src="radio.js"></script>
   Data: stations.json — every stream probe-verified (see STATIONS.md).

   HONESTY RULES BAKED INTO THIS CODE:
   - The 3D visualizer has TWO strictly separated drivers:
       driveReactive() — real spectrum from an AnalyserNode, ONLY for
         stations whose stream sends CORS headers (Web Audio graph).
       driveAmbient()  — synthesized sine motion for all other stations.
     They are never blended or disguised; the UI badge names the mode.
   - The spatial 3D stage exists only inside the Web Audio graph, so it
     is offered only for graph-routed (CORS) stations — same rule.
   - The featured track ("Guavaberry") is NEVER hosted here: it plays
     through the official YouTube embed (IFrame API, youtube-nocookie
     host) at original tuning. The 432 Hz retune governs radio streams.
   ===================================================================== */
(function () {
  "use strict";

  var RATE_432 = 432 / 440; // 0.98182 — true varispeed retune A4 440->432, tempo -1.8%

  var FEATURED = {
    videoId: "Ql912BYTvdY", // "Guavaberry (2025 Remastered)" — official artist Topic channel
    watchUrl: "https://www.youtube.com/watch?v=Ql912BYTvdY",
    title: "Guavaberry",
    artist: "Juan Luis Guerra"
  };

  var I18N = {
    es: {
      title: "Radio en vivo", featuredBadge: "Tema destacado",
      featuredSub: "Himno de San Pedro de Macorís",
      featuredNote: "El tema destacado suena desde su fuente oficial en YouTube, en su afinación original. La afinación 432 Hz aplica a las emisoras de radio.",
      ytUnavailable: "YouTube no está disponible en este navegador.",
      watchOnYt: "Ver en YouTube",
      nowPlaying: "Sonando ahora", ready: "Elige una emisora para escuchar",
      connecting: "Conectando…", live: "En vivo", paused: "En pausa",
      play: "Reproducir", pause: "Pausar",
      searchPh: "Buscar emisora o ciudad…", allCities: "Todas las ciudades",
      stations: "emisoras verificadas", noResults: "Sin resultados para ese criterio.",
      tune432: "Afinación 432 Hz", tune432sub: "A4=432 · tempo −1,8%",
      tuneOrig: "Afinación original", tuneOrigSub: "A4=440",
      spatial: "Sonido espacial 3D", spatialSub: "Escenario HRTF natural",
      spatialOff: "Solo en emisoras con audio web (CORS)",
      vizLive: "Visualizador en vivo", vizAmbient: "Visualización ambiental",
      volume: "Volumen", capTitle: "Compatible con visualizador en vivo y sonido espacial 3D",
      errPlay: "Esta emisora no respondió. Prueba otra.",
      errHls: "Formato HLS: no reproducible en este navegador (sí en Safari).",
      featuredPlaying: "Tema destacado en reproducción",
      expand: "Ver emisoras", collapse: "Ocultar",
      barFeatured: "♪ Guavaberry", barHint: "Toca ▶ para escuchar"
    },
    en: {
      title: "Live radio", featuredBadge: "Featured track",
      featuredSub: "Anthem of San Pedro de Macorís",
      featuredNote: "The featured track plays from its official YouTube source at original tuning. 432 Hz tuning applies to the radio stations.",
      ytUnavailable: "YouTube is unavailable in this browser.",
      watchOnYt: "Watch on YouTube",
      nowPlaying: "Now playing", ready: "Pick a station to listen",
      connecting: "Connecting…", live: "Live", paused: "Paused",
      play: "Play", pause: "Pause",
      searchPh: "Search station or city…", allCities: "All cities",
      stations: "verified stations", noResults: "No matches for that filter.",
      tune432: "432 Hz tuning", tune432sub: "A4=432 · tempo −1.8%",
      tuneOrig: "Original tuning", tuneOrigSub: "A4=440",
      spatial: "3D spatial sound", spatialSub: "Natural HRTF stage",
      spatialOff: "Only on web-audio (CORS) stations",
      vizLive: "Live visualizer", vizAmbient: "Ambient visual",
      volume: "Volume", capTitle: "Supports the live visualizer and 3D spatial sound",
      errPlay: "That station did not respond. Try another.",
      errHls: "HLS format: not playable in this browser (works in Safari).",
      featuredPlaying: "Featured track playing",
      expand: "Browse stations", collapse: "Hide",
      barFeatured: "♪ Guavaberry", barHint: "Tap ▶ to listen"
    }
  };

  /* ---------------- boot ---------------- */
  var root = document.getElementById("pdl-radio");
  if (!root) return;
  root.classList.add("pdlr");
  var lang = (root.getAttribute("data-lang") || document.documentElement.lang || "es").slice(0, 2);
  if (!I18N[lang]) lang = "es";
  var T = I18N[lang];

  /* Collapsed by default (owner order 2026-10-17): a slim player bar is
     the whole visible module; the full directory/visualizer expands in
     place. The choice persists per session (sessionStorage). */
  var startExpanded = false;
  try { startExpanded = sessionStorage.getItem("pdlr_expanded") === "1"; } catch (e) {}
  root.setAttribute("data-expanded", startExpanded ? "true" : "false");

  root.innerHTML =
    /* Slim bar — always visible */
    '<div class="pdlr-bar">' +
      '<button type="button" class="pdlr-play pdlr-bar-play" id="pdlrBarPlay" aria-pressed="false" aria-label="' + T.play + '">▶</button>' +
      '<div class="pdlr-bar-info"><p class="pdlr-bar-name" id="pdlrBarName">Guavaberry — Juan Luis Guerra</p>' +
      '<p class="pdlr-bar-meta" id="pdlrBarMeta">' + T.barHint + '</p></div>' +
      '<button type="button" class="pdlr-bar-feat" id="pdlrBarFeat" aria-pressed="false">' + T.barFeatured + '</button>' +
      '<button type="button" class="pdlr-expand" id="pdlrExpand" aria-expanded="' + (startExpanded ? "true" : "false") + '" aria-controls="pdlrBody">' +
      '<span class="pdlr-expand-txt">' + (startExpanded ? T.collapse : T.expand) + '</span> <span class="pdlr-chev" aria-hidden="true">▾</span></button>' +
    '</div>' +

    /* Expanded body — everything the module had before, unchanged inside */
    '<div class="pdlr-body" id="pdlrBody"' + (startExpanded ? "" : " hidden") + '>' +
    '<div class="pdlr-head"><h2 class="pdlr-title"><span class="pdlr-moon">◐</span> ' + T.title + ' — República Dominicana</h2>' +
    '<div class="pdlr-lang"><button type="button" data-lang="es" aria-pressed="' + (lang === "es") + '">ES</button>' +
    '<button type="button" data-lang="en" aria-pressed="' + (lang === "en") + '">EN</button></div></div>' +

    /* Featured card — pre-selected default */
    '<section class="pdlr-featured" id="pdlrFeatured" data-selected="true" aria-label="Featured">' +
      '<button type="button" class="pdlr-play" id="pdlrFeatPlay" aria-pressed="false" aria-label="' + T.play + ' — Guavaberry">▶</button>' +
      '<div><span class="pdlr-fbadge">' + T.featuredBadge + '</span>' +
      '<p class="pdlr-ftitle">Guavaberry — Juan Luis Guerra</p>' +
      '<p class="pdlr-fsub">' + T.featuredSub + '</p></div>' +
      '<div class="pdlr-yt" id="pdlrYt"></div>' +
      '<p class="pdlr-fnote">' + T.featuredNote + '</p>' +
    '</section>' +

    '<div class="pdlr-grid">' +
      '<section class="pdlr-now" aria-label="Player">' +
        '<div class="pdlr-vizwrap"><canvas class="pdlr-viz" id="pdlrViz" aria-hidden="true"></canvas>' +
        '<span class="pdlr-vizbadge" id="pdlrVizBadge" data-mode="ambient">' + T.vizAmbient + '</span></div>' +
        '<p class="pdlr-npname" id="pdlrNpName">' + T.ready + '</p>' +
        '<p class="pdlr-npmeta" id="pdlrNpMeta"></p>' +
        '<p class="pdlr-nptech" id="pdlrNpTech"></p>' +
        '<p class="pdlr-status" id="pdlrStatus" role="status"></p>' +
        '<div class="pdlr-transport">' +
          '<button type="button" class="pdlr-play" id="pdlrPlay" aria-pressed="false" aria-label="' + T.play + '" disabled>▶</button>' +
          '<label class="pdlr-vol"><span aria-hidden="true">🔊</span>' +
          '<input type="range" id="pdlrVol" min="0" max="100" value="85" aria-label="' + T.volume + '"></label>' +
        '</div>' +
        '<div class="pdlr-toggles">' +
          '<button type="button" class="pdlr-toggle" id="pdlrTune" aria-pressed="true">' + T.tune432 + '<small>' + T.tune432sub + '</small></button>' +
          '<button type="button" class="pdlr-toggle" id="pdlrSpatial" aria-pressed="false" disabled>' + T.spatial + '<small>' + T.spatialOff + '</small></button>' +
        '</div>' +
      '</section>' +
      '<section aria-label="Stations">' +
        '<div class="pdlr-tools">' +
          '<input type="search" id="pdlrSearch" placeholder="' + T.searchPh + '" aria-label="' + T.searchPh + '">' +
          '<select id="pdlrCity" aria-label="' + T.allCities + '"></select>' +
        '</div>' +
        '<ul class="pdlr-list" id="pdlrList"></ul>' +
        '<p class="pdlr-count" id="pdlrCount"></p>' +
      '</section>' +
    '</div>' +
    '</div>'; /* /.pdlr-body */

  var $ = function (id) { return root.querySelector("#" + id); };
  var els = {
    barPlay: $("pdlrBarPlay"), barName: $("pdlrBarName"), barMeta: $("pdlrBarMeta"),
    barFeat: $("pdlrBarFeat"), expand: $("pdlrExpand"), body: $("pdlrBody"),
    featCard: $("pdlrFeatured"), featPlay: $("pdlrFeatPlay"), yt: $("pdlrYt"),
    viz: $("pdlrViz"), vizBadge: $("pdlrVizBadge"),
    npName: $("pdlrNpName"), npMeta: $("pdlrNpMeta"), npTech: $("pdlrNpTech"),
    status: $("pdlrStatus"), play: $("pdlrPlay"), vol: $("pdlrVol"),
    tune: $("pdlrTune"), spatial: $("pdlrSpatial"),
    search: $("pdlrSearch"), city: $("pdlrCity"), list: $("pdlrList"), count: $("pdlrCount")
  };

  /* ---------------- state ---------------- */
  var S = {
    stations: [], byId: {},
    source: "featured",            // featured is the pre-selected default
    station: null,                 // current radio station object
    routed: "none",                // 'graph' | 'plain' | 'none'
    playing: false, featPlaying: false,
    tune432: true,                 // 432 Hz mode default ON
    spatial: false,
    expanded: startExpanded,       // collapsed by default; per-session choice
    vizMode: "ambient",            // 'reactive' | 'ambient'
    volume: 0.85
  };

  function emit() {
    var detail = {
      source: S.source, stationId: S.station ? S.station.id : null,
      stationName: S.station ? S.station.name : (S.source === "featured" ? "Guavaberry" : null),
      playing: S.playing || S.featPlaying, routed: S.routed,
      vizMode: S.vizMode, tune432: S.tune432, spatial: S.spatial,
      currentTime: activeAudio() ? activeAudio().currentTime : 0,
      vizLevel: Viz.level
    };
    root.dispatchEvent(new CustomEvent("pdlr-state", { detail: detail }));
    syncBar();
    return detail;
  }

  /* ---------------- slim bar (collapsed state) ---------------- */
  function syncBar() {
    if (!els.barPlay) return;
    var playing = S.source === "featured" ? S.featPlaying : S.playing;
    els.barPlay.textContent = playing ? "❚❚" : "▶";
    els.barPlay.setAttribute("aria-pressed", playing ? "true" : "false");
    els.barPlay.setAttribute("aria-label", playing ? T.pause : T.play);
    els.barFeat.setAttribute("aria-pressed", S.source === "featured" && S.featPlaying ? "true" : "false");
    if (S.source === "featured") {
      els.barName.textContent = "Guavaberry — Juan Luis Guerra";
      els.barMeta.textContent = S.featPlaying ? T.featuredPlaying : T.featuredSub;
    } else if (S.station) {
      els.barName.textContent = S.station.name;
      els.barMeta.textContent = [S.station.frequency, S.station.city].filter(Boolean).join(" · ") +
        (S.playing ? " · " + T.live : "");
    }
  }
  function setExpanded(v) {
    S.expanded = v;
    root.setAttribute("data-expanded", v ? "true" : "false");
    els.body.hidden = !v;
    els.expand.setAttribute("aria-expanded", v ? "true" : "false");
    els.expand.querySelector(".pdlr-expand-txt").textContent = v ? T.collapse : T.expand;
    try { sessionStorage.setItem("pdlr_expanded", v ? "1" : "0"); } catch (e) {}
    if (v) { try { window.dispatchEvent(new Event("resize")); } catch (e) {} }
  }
  els.expand.addEventListener("click", function () { setExpanded(!S.expanded); });
  els.barFeat.addEventListener("click", function () {
    if (S.source === "featured" && S.featPlaying) { pauseFeatured(); syncTransport(); emit(); }
    else playFeatured();
  });
  els.barPlay.addEventListener("click", function () {
    if (S.source === "featured") {
      if (S.featPlaying) { pauseFeatured(); syncTransport(); emit(); }
      else playFeatured();
    } else if (S.station) {
      if (S.playing) { pauseRadio(); setStatus(T.paused); syncTransport(); emit(); }
      else playStation(S.station);
    }
  });

  /* ---------------- audio elements ----------------
     Two elements, by design:
     - elGraph: crossOrigin=anonymous, routed through Web Audio (CORS
       stations only). A MediaElementSource can be created only once and
       taints non-CORS playback to silence, so non-CORS stations NEVER
       touch this element.
     - elPlain: direct playback for non-CORS stations (ambient visual). */
  var elGraph = new Audio();
  elGraph.crossOrigin = "anonymous";
  elGraph.preload = "none";
  var elPlain = new Audio();
  elPlain.preload = "none";
  [elGraph, elPlain].forEach(function (el) {
    el.preservesPitch = false;
    if ("mozPreservesPitch" in el) el.mozPreservesPitch = false;
    if ("webkitPreservesPitch" in el) el.webkitPreservesPitch = false;
    el.volume = S.volume;
  });

  function activeAudio() {
    if (S.routed === "graph") return elGraph;
    if (S.routed === "plain") return elPlain;
    return null;
  }
  function applyRate() {
    var r = S.tune432 ? RATE_432 : 1;
    elGraph.playbackRate = r;
    elPlain.playbackRate = r;
  }
  applyRate();

  /* ---------------- Web Audio graph ----------------
     Chain: source -> [dry gain] -------> mix -> headroom(-1 dB) -> analyser -> out
                     [spatial stage] --> mix
     The AnalyserNode is pass-through: it does not modify the audio.
     The -1 dB headroom gain guards against inter-sample clipping when a
     hot stream is resampled by the varispeed retune.
     Spatial stage: channel split -> per-ear HRTF panners at +/-~24 deg
     (a natural speaker stage in front of the listener) + restrained
     low-passed crossfeed (650 Hz, 0.12) so headphones stay natural.
     No echo, no reverb, no gimmicks. */
  var AC = null, analyser = null, dryGain = null, wetGain = null, graphOK = false;
  function initGraph() {
    if (graphOK) return true;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      AC = new Ctx({ latencyHint: "interactive" });
      var src = AC.createMediaElementSource(elGraph);
      var mix = AC.createGain();
      dryGain = AC.createGain(); dryGain.gain.value = 1;
      wetGain = AC.createGain(); wetGain.gain.value = 0;
      var head = AC.createGain(); head.gain.value = 0.891; // -1 dB headroom
      analyser = AC.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.78;

      // spatial stage
      var split = AC.createChannelSplitter(2);
      var gL = AC.createGain(), gR = AC.createGain();
      function panner(x) {
        var p = AC.createPanner();
        p.panningModel = "HRTF";
        p.distanceModel = "inverse"; p.refDistance = 1; p.maxDistance = 12;
        p.positionX.value = x; p.positionY.value = 0.05; p.positionZ.value = -1;
        return p;
      }
      var panL = panner(-0.45), panR = panner(0.45);
      var xfFilterL = AC.createBiquadFilter(); xfFilterL.type = "lowpass"; xfFilterL.frequency.value = 650;
      var xfFilterR = AC.createBiquadFilter(); xfFilterR.type = "lowpass"; xfFilterR.frequency.value = 650;
      var xfGainL = AC.createGain(); xfGainL.gain.value = 0.12;
      var xfGainR = AC.createGain(); xfGainR.gain.value = 0.12;
      var wetSum = AC.createGain(); wetSum.gain.value = 1.12; // panner distance compensation
      var spatialIn = AC.createGain();

      src.connect(dryGain); dryGain.connect(mix);
      src.connect(spatialIn); spatialIn.connect(split);
      split.connect(gL, 0); split.connect(gR, 1);
      gL.connect(panL); gR.connect(panR);
      split.connect(xfFilterL, 0); xfFilterL.connect(xfGainL); xfGainL.connect(panR);
      split.connect(xfFilterR, 1); xfFilterR.connect(xfGainR); xfGainR.connect(panL);
      panL.connect(wetSum); panR.connect(wetSum);
      wetSum.connect(wetGain); wetGain.connect(mix);
      mix.connect(head); head.connect(analyser); analyser.connect(AC.destination);
      graphOK = true;
      return true;
    } catch (e) {
      graphOK = false;
      return false;
    }
  }
  function applySpatial() {
    if (!graphOK || !AC) return;
    var t = AC.currentTime;
    dryGain.gain.setTargetAtTime(S.spatial ? 0 : 1, t, 0.08);
    wetGain.gain.setTargetAtTime(S.spatial ? 1 : 0, t, 0.08);
  }

  /* ---------------- featured track (YouTube IFrame API) ---------------- */
  var ytPlayer = null, ytReady = false, ytApiLoading = false;
  function loadYtApi(cb) {
    if (window.YT && YT.Player) { cb(); return; }
    if (ytApiLoading) { var iv = setInterval(function () { if (window.YT && YT.Player) { clearInterval(iv); cb(); } }, 200); return; }
    ytApiLoading = true;
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); cb(); };
    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.onerror = function () { ytFail(); };
    document.head.appendChild(tag);
    setTimeout(function () { if (!window.YT || !YT.Player) ytFail(); }, 9000);
  }
  function ytFail() {
    els.yt.innerHTML = '<p class="pdlr-err">' + T.ytUnavailable + ' <a href="' + FEATURED.watchUrl + '" target="_blank" rel="noopener">' + T.watchOnYt + '</a></p>';
  }
  function playFeatured() {
    pauseRadio();
    S.source = "featured";
    S.vizMode = "ambient"; // an iframe's audio is unreachable by Web Audio: never fake reactivity
    updateVizBadge(); updateSpatialAvailability();
    els.featCard.setAttribute("data-selected", "true");
    loadYtApi(function () {
      if (ytPlayer) { ytPlayer.playVideo(); return; }
      ytPlayer = new YT.Player(els.yt, {
        host: "https://www.youtube-nocookie.com",
        videoId: FEATURED.videoId,
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1, vq: "hd1080" },
        events: {
          onReady: function (e) {
            ytReady = true;
            try { e.target.setPlaybackQuality("highres"); } catch (err) {}
            try { e.target.setVolume(Math.round(S.volume * 100)); } catch (err) {}
            e.target.playVideo();
          },
          onStateChange: function (e) {
            if (e.data === YT.PlayerState.PLAYING) {
              try { ytPlayer.setPlaybackQuality("highres"); } catch (err) {}
              S.featPlaying = true;
            } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
              S.featPlaying = false;
            }
            syncTransport(); emit();
          }
        }
      });
    });
    S.featPlaying = true;
    syncTransport(); emit();
  }
  function pauseFeatured() {
    if (ytPlayer && ytReady) { try { ytPlayer.pauseVideo(); } catch (e) {} }
    S.featPlaying = false;
  }

  /* ---------------- radio playback ---------------- */
  function setStatus(txt) { els.status.textContent = txt || ""; }
  function pauseRadio() {
    [elGraph, elPlain].forEach(function (el) { try { el.pause(); } catch (e) {} });
    S.playing = false;
  }
  function stopRadioSrc() {
    [elGraph, elPlain].forEach(function (el) {
      try { el.pause(); el.removeAttribute("src"); el.load(); } catch (e) {}
    });
    S.routed = "none";
  }

  var watchdog = null;
  function startWith(st, el, routed) {
    S.routed = routed;
    if (el.getAttribute("src") !== st.stream) el.src = st.stream;
    el.volume = S.volume;
    el.playbackRate = S.tune432 ? RATE_432 : 1;
    var p = el.play();
    if (p && p.catch) p.catch(function () { if (el === activeAudio()) onPlayError(st); });
    S.playing = true;
    S.vizMode = (routed === "graph") ? "reactive" : "ambient";
    updateVizBadge(); updateSpatialAvailability(); syncTransport(); emit();
    // Watchdog: some servers stall browser CORS-mode requests indefinitely
    // (connection accepted, no usable response, no error event — observed
    // live on Ritmo Hits 91.5, ~19 s of silence). If the graph element has
    // produced nothing after 5 s, fall back to direct playback. (5 s since
    // the 2026-10-18 truth audit: every observed graph success started in
    // <1 s, and stalls still showed zero buffered data at 5 s — the old
    // 7 s only added dead air.)
    if (watchdog) clearTimeout(watchdog);
    if (routed === "graph") {
      watchdog = setTimeout(function () {
        if (S.station === st && S.routed === "graph" && el.currentTime === 0 && el.readyState < 3) {
          onPlayError(st);
        }
      }, 5000);
    }
  }
  function playStation(st) {
    pauseFeatured();
    S.source = "radio";
    st._fellBack = false;
    els.featCard.setAttribute("data-selected", "false");
    S.station = st;
    markCurrentRow();
    els.npName.textContent = st.name;
    els.npMeta.textContent = [st.frequency, st.city, st.genre].filter(Boolean).join(" · ");
    els.npTech.textContent = st.codec + (st.bitrate ? " · " + st.bitrate + " kbps" : "") + (st.hd ? " · HD" : "");
    els.play.disabled = false;
    setStatus(T.connecting);

    if (st.cors_ok && initGraph()) {
      AC.resume().then(function () {
        try { elPlain.pause(); elPlain.removeAttribute("src"); elPlain.load(); } catch (e) {}
        if (AC.state === "running") startWith(st, elGraph, "graph");
        else startWith(st, elPlain, "plain"); // context blocked: stay honest, ambient mode
      });
    } else {
      try { elGraph.pause(); elGraph.removeAttribute("src"); elGraph.load(); } catch (e) {}
      // plain element: no crossOrigin, direct passthrough
      startWith(st, elPlain, "plain");
    }
  }
  function onPlayError(st) {
    // Graceful degradation: some servers answer a probe with CORS headers
    // yet reject real browser CORS playback (observed live: Ritmo Hits
    // 91.5). Retry once on the direct element before declaring failure —
    // the station still plays; visualizer/spatial honestly drop to ambient.
    if (S.routed === "graph" && !st._fellBack) {
      st._fellBack = true;
      S.playing = false;
      setStatus(T.connecting);
      // Fully release the graph element first: small Icecast hosts often
      // allow ONE connection per IP, and the stalled CORS fetch would keep
      // the slot (and starve the fallback) until the server times it out.
      try { elGraph.pause(); elGraph.removeAttribute("src"); elGraph.load(); } catch (e) {}
      startWith(st, elPlain, "plain");
      return;
    }
    S.playing = false;
    S.vizMode = "ambient"; // nothing is sounding: the badge must not claim a live visualizer
    updateVizBadge(); updateSpatialAvailability();
    if (st.format === "HLS") setStatus(T.errHls);
    else setStatus(T.errPlay);
    syncTransport(); emit();
  }
  [elGraph, elPlain].forEach(function (el) {
    el.addEventListener("playing", function () { if (el === activeAudio()) { if (watchdog) clearTimeout(watchdog); S.playing = true; setStatus(T.live); syncTransport(); emit(); } });
    el.addEventListener("waiting", function () { if (el === activeAudio()) setStatus(T.connecting); });
    el.addEventListener("pause", function () { if (el === activeAudio()) { S.playing = false; syncTransport(); emit(); } });
    el.addEventListener("error", function () { if (S.station && el === activeAudio()) onPlayError(S.station); });
  });

  /* ---------------- transport / toggles ---------------- */
  function syncTransport() {
    var playing = S.source === "featured" ? S.featPlaying : S.playing;
    els.play.textContent = playing && S.source === "radio" ? "❚❚" : "▶";
    els.play.setAttribute("aria-pressed", playing && S.source === "radio" ? "true" : "false");
    els.play.setAttribute("aria-label", (playing && S.source === "radio" ? T.pause : T.play));
    els.featPlay.textContent = playing && S.source === "featured" ? "❚❚" : "▶";
    els.featPlay.setAttribute("aria-pressed", playing && S.source === "featured" ? "true" : "false");
    if (S.source === "featured" && S.featPlaying) setStatus(T.featuredPlaying);
    else if (S.source === "featured") setStatus("");
  }
  els.featPlay.addEventListener("click", function () {
    if (S.source === "featured" && S.featPlaying) { pauseFeatured(); syncTransport(); emit(); }
    else playFeatured();
  });
  els.play.addEventListener("click", function () {
    if (!S.station) return;
    if (S.playing) { pauseRadio(); setStatus(T.paused); syncTransport(); emit(); }
    else playStation(S.station);
  });
  els.vol.addEventListener("input", function () {
    S.volume = els.vol.value / 100;
    elGraph.volume = S.volume; elPlain.volume = S.volume;
    if (ytPlayer && ytReady) { try { ytPlayer.setVolume(els.vol.value); } catch (e) {} }
  });
  els.tune.addEventListener("click", function () {
    S.tune432 = !S.tune432;
    applyRate();
    els.tune.setAttribute("aria-pressed", S.tune432 ? "true" : "false");
    els.tune.innerHTML = S.tune432
      ? T.tune432 + "<small>" + T.tune432sub + "</small>"
      : T.tuneOrig + "<small>" + T.tuneOrigsub + "</small>";
    emit();
  });
  function updateSpatialAvailability() {
    var ok = S.source === "radio" && S.routed === "graph";
    els.spatial.disabled = !ok;
    els.spatial.querySelector("small").textContent = ok ? T.spatialSub : T.spatialOff;
    if (!ok && S.spatial) { S.spatial = false; els.spatial.setAttribute("aria-pressed", "false"); applySpatial(); }
  }
  els.spatial.addEventListener("click", function () {
    if (els.spatial.disabled) return;
    S.spatial = !S.spatial;
    els.spatial.setAttribute("aria-pressed", S.spatial ? "true" : "false");
    applySpatial(); emit();
  });

  /* ---------------- language ---------------- */
  root.querySelectorAll(".pdlr-lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("data-lang") === lang) return;
      lang = b.getAttribute("data-lang"); T = I18N[lang];
      location.hash = ""; // labels are rebuilt by re-render below
      rerenderLabels();
      root.querySelectorAll(".pdlr-lang button").forEach(function (x) {
        x.setAttribute("aria-pressed", x.getAttribute("data-lang") === lang ? "true" : "false");
      });
    });
  });
  function rerenderLabels() {
    root.querySelector(".pdlr-title").innerHTML = '<span class="pdlr-moon">◐</span> ' + T.title + ' — República Dominicana';
    root.querySelector(".pdlr-fbadge").textContent = T.featuredBadge;
    root.querySelector(".pdlr-fsub").textContent = T.featuredSub;
    root.querySelector(".pdlr-fnote").textContent = T.featuredNote;
    els.search.placeholder = T.searchPh;
    els.barFeat.textContent = T.barFeatured;
    els.expand.querySelector(".pdlr-expand-txt").textContent = S.expanded ? T.collapse : T.expand;
    syncBar();
    els.tune.innerHTML = (S.tune432 ? T.tune432 + "<small>" + T.tune432sub + "</small>" : T.tuneOrig + "<small>" + T.tuneOrigsub + "</small>");
    els.spatial.childNodes[0].textContent = T.spatial;
    updateSpatialAvailability(); updateVizBadge(); renderList(); syncTransport();
    if (S.station) { els.npName.textContent = S.station.name; }
    else if (S.source !== "featured") els.npName.textContent = T.ready;
  }

  /* ---------------- station list ---------------- */
  function markCurrentRow() {
    els.list.querySelectorAll(".pdlr-station").forEach(function (li) {
      li.setAttribute("aria-current", S.station && li.getAttribute("data-id") === S.station.id ? "true" : "false");
    });
  }
  function renderList() {
    var q = (els.search.value || "").toLowerCase();
    var city = els.city.value || "";
    var shown = 0;
    els.list.innerHTML = "";
    S.stations.forEach(function (st) {
      var hay = (st.name + " " + st.city + " " + (st.genre || "") + " " + (st.frequency || "")).toLowerCase();
      if (q && hay.indexOf(q) === -1) return;
      if (city && st.city !== city) return;
      shown++;
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pdlr-station";
      btn.setAttribute("data-id", st.id);
      btn.setAttribute("aria-current", S.station && S.station.id === st.id ? "true" : "false");
      btn.innerHTML =
        (st.frequency ? '<span class="pdlr-freq">' + st.frequency.replace(" FM", "") + '</span>' : "") +
        '<span class="pdlr-st-main"><span class="pdlr-st-name"></span>' +
        '<span class="pdlr-st-meta"></span></span>' +
        (st.hd ? '<span class="pdlr-hd">HD</span>' : "") +
        (st.cors_ok ? '<span class="pdlr-cap" title="' + T.capTitle + '">3D</span>' : "");
      btn.querySelector(".pdlr-st-name").textContent = st.name;
      btn.querySelector(".pdlr-st-meta").textContent =
        [st.city, st.genre, st.codec + (st.bitrate ? " " + st.bitrate + "k" : "")].filter(Boolean).join(" · ");
      btn.addEventListener("click", function () { playStation(st); });
      li.appendChild(btn);
      els.list.appendChild(li);
    });
    els.count.textContent = shown + " / " + S.stations.length + " " + T.stations + (shown ? "" : " — " + T.noResults);
  }
  els.search.addEventListener("input", renderList);
  els.city.addEventListener("change", renderList);

  /* ---------------- visualizer (Three.js) ----------------
     Two drivers, strictly separated (see header):
       driveReactive: real AnalyserNode spectrum (graph-routed only)
       driveAmbient:  synthesized slow sine field (all other cases)   */
  var Viz = { level: 0 };
  (function initViz() {
    if (!window.THREE) { els.vizBadge.style.display = "none"; return; }
    var canvas = els.viz;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (e) { els.vizBadge.style.display = "none"; return; }
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, 2, 0.1, 100);
    camera.position.set(0, 1.7, 8.4);
    camera.lookAt(0, 0, 0);

    var TEAL = new THREE.Color(0x17b3ab), GOLD = new THREE.Color(0xE3C98F);
    var bars = [], N = 56, R = 3.05;
    var barGeo = new THREE.BoxGeometry(0.15, 1, 0.15);
    barGeo.translate(0, 0.5, 0);
    for (var i = 0; i < N; i++) {
      var m = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: TEAL.clone() }));
      var a = (i / N) * Math.PI * 2;
      m.position.set(Math.cos(a) * R, -1.2, Math.sin(a) * R);
      m.rotation.y = -a;
      m.userData.h = 0.2;
      scene.add(m); bars.push(m);
    }
    var ico = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.08, 1),
      new THREE.MeshBasicMaterial({ color: 0xE3C98F, wireframe: true, transparent: true, opacity: 0.85 }));
    scene.add(ico);
    var core = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0x0e7c7b, transparent: true, opacity: 0.35 }));
    scene.add(core);
    var ring = new THREE.Mesh(
      new THREE.RingGeometry(R - 0.25, R + 0.25, 72),
      new THREE.MeshBasicMaterial({ color: 0xc6a15b, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -1.22;
    scene.add(ring);
    var pGeo = new THREE.BufferGeometry();
    var pos = new Float32Array(380 * 3);
    for (var j = 0; j < 380; j++) {
      var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), rr = 3.7 + Math.random() * 1.1;
      pos[j * 3] = rr * Math.sin(ph) * Math.cos(th);
      pos[j * 3 + 1] = rr * Math.cos(ph) * 0.72;
      pos[j * 3 + 2] = rr * Math.sin(ph) * Math.sin(th);
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var points = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: 0xE3C98F, size: 0.05, transparent: true, opacity: 0.6, depthWrite: false }));
    scene.add(points);

    var freq = null;
    if (analyser) freq = new Uint8Array(analyser.frequencyBinCount);

    function driveReactive(out) {
      if (!analyser) { driveAmbient(out, 0); return; }
      if (!freq || freq.length !== analyser.frequencyBinCount) freq = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(freq);
      var bass = 0;
      for (var i = 0; i < N; i++) {
        var idx = Math.floor(Math.pow(i / N, 1.6) * freq.length * 0.72) + 2;
        var v = freq[Math.min(idx, freq.length - 1)] / 255;
        out[i] = 0.15 + Math.pow(v, 1.35) * 2.7;
        if (i < 8) bass += v;
      }
      return bass / 8;
    }
    function driveAmbient(out, t) {
      var bass = 0;
      for (var i = 0; i < N; i++) {
        var v = 0.42 + 0.30 * Math.sin(t * 0.9 + i * 0.55) * (0.6 + 0.4 * Math.sin(t * 0.37 + i * 0.9));
        out[i] = 0.15 + v * 1.15;
        if (i < 8) bass += v * 0.5;
      }
      return bass / 8;
    }

    var targets = new Float32Array(N);
    var inView = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0.05 }).observe(canvas);
    }
    function resize() {
      var w = canvas.clientWidth || 600, h = canvas.clientHeight || 230;
      var dpr = Math.min(window.devicePixelRatio || 1, w < 720 ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, true);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    var last = 0;
    (function loop(ts) {
      requestAnimationFrame(loop);
      if (!inView || document.hidden) return;          // pause rendering off-screen / hidden tab
      if (ts - last < 24) return;                       // ~40fps cap: light on mobile
      var t = ts / 1000;
      var bass;
      if (S.vizMode === "reactive" && S.source === "radio" && S.playing) bass = driveReactive(targets);
      else bass = driveAmbient(targets, t);
      var lvl = 0;
      for (var i = 0; i < N; i++) {
        var b = bars[i];
        b.userData.h += (targets[i] - b.userData.h) * 0.35;
        b.scale.y = Math.max(0.06, b.userData.h);
        var n = Math.min(1, b.userData.h / 2.6);
        b.material.color.copy(TEAL).lerp(GOLD, n);
        lvl += b.userData.h;
      }
      Viz.level = Math.round((lvl / N) * 100) / 100;
      ico.rotation.y += 0.0035; ico.rotation.x = Math.sin(t * 0.24) * 0.18;
      var s = 1 + bass * 0.33;
      ico.scale.set(s, s, s); core.scale.set(s, s, s);
      points.rotation.y -= 0.0009;
      renderer.render(scene, camera);
    })(0);
  })();
  function updateVizBadge() {
    els.vizBadge.textContent = S.vizMode === "reactive" ? T.vizLive : T.vizAmbient;
    els.vizBadge.setAttribute("data-mode", S.vizMode);
  }

  /* ---------------- data ---------------- */
  var dataUrl = root.getAttribute("data-stations") || "stations.json";
  fetch(dataUrl).then(function (r) { return r.json(); }).then(function (data) {
    S.stations = data.stations || [];
    S.stations.forEach(function (st) { S.byId[st.id] = st; });
    var cities = [];
    S.stations.forEach(function (st) { if (cities.indexOf(st.city) === -1) cities.push(st.city); });
    cities.sort();
    els.city.innerHTML = '<option value="">' + T.allCities + "</option>" +
      cities.map(function (c) { return '<option value="' + c.replace(/"/g, "&quot;") + '">' + c + "</option>"; }).join("");
    renderList();
    // Preselect the default station (San Pedro de Macorís when available) —
    // selected and cued in the now-playing card, but not autoplayed
    // (browsers forbid audio autoplay; one tap on play starts it).
    var def = S.byId[data.default_station] || S.stations[0];
    if (def) {
      // Default station cued (not autoplayed — browsers forbid it). The
      // featured card remains the selected default above it; pressing the
      // radio play button starts this cued station via playStation().
      S.station = def;
      els.npName.textContent = def.name;
      els.npMeta.textContent = [def.frequency, def.city, def.genre].filter(Boolean).join(" · ");
      els.npTech.textContent = def.codec + (def.bitrate ? " · " + def.bitrate + " kbps" : "") + (def.hd ? " · HD" : "");
      els.play.disabled = false;
      markCurrentRow();
    }
    emit();
  }).catch(function () {
    els.count.innerHTML = '<span class="pdlr-err">stations.json no disponible</span>';
  });

  /* Featured card is the default selection. Only autofocus its play
     control when the module starts expanded — a hidden control must
     never take focus in the collapsed default state. */
  if (startExpanded) { try { els.featPlay.focus({ preventScroll: true }); } catch (e) {} }

  /* Public mini-API (used by the demo page diagnostics; handy for the site) */
  window.PDLRadio = {
    root: root,
    getState: function () { return emit(); },
    playStation: function (id) { if (S.byId[id]) playStation(S.byId[id]); },
    playFeatured: function () { playFeatured(); },
    pause: function () { pauseRadio(); pauseFeatured(); syncTransport(); emit(); }
  };
  updateVizBadge();
  syncTransport();
})();
