/* Plaza de la Luna - "Informacion local" module (schema pdl-local-info/1).
   Renders ONLY from the JSON produced by fetch_local_info.py.
   No data is invented client-side: missing/stale sections say so plainly.
   Embed: <div id="pdl-local-info" data-data="local-info.json" data-lang="es"></div>
          + local-info.css + this file. See README-EMBED.md.
   Alert strip contract: window.PDLLocalInfo.getAlertStrip() and the
   'pdl:alert-strip' CustomEvent expose data.alerts.strip for the site lane. */
(function () {
  "use strict";

  var I18N = {
    es: {
      title: "Información local", updated: "Actualizado",
      alerts: "Defensa civil y alertas", weather: "Meteorología", rates: "Tipo de cambio",
      news: "Noticias locales y nacionales",
      spmNone: "Sin alertas publicadas por el COE para San Pedro de Macorís",
      spmAlert: "San Pedro de Macorís está bajo alerta {level} del COE",
      checkedOn: "Verificado el {when}", bulletin: "Último boletín del COE",
      provincesUnder: "Provincias bajo alerta según ese boletín",
      verde: "VERDE", amarilla: "AMARILLA", roja: "ROJA",
      tropical: "Sistemas tropicales (titulares del COE)", dcNotices: "Avisos recientes de Defensa Civil",
      unavailable: "Información no disponible en este momento. Última verificación: {when}.",
      stale: "Datos de la última lectura correcta",
      now: "Ahora en Juan Dolio", feels: "Sensación", humidity: "Humedad", wind: "Viento",
      pressure: "Presión", precip: "Precipitación", observed: "Observado",
      official: "Boletines oficiales (INDOMET)", latestBulletin: "Boletín más reciente publicado",
      noSpecial: "Sin boletines especiales vigentes en el feed del INDOMET; el más reciente es:",
      buy: "Compra", sell: "Venta", rateDate: "Tasas de referencia del {date} (BCRD)",
      convBasis: "Conversión con las tasas BCRD mostradas: al vender divisas se aplica la tasa de compra; al comprar divisas, la tasa de venta.",
      convNa: "Conversión no disponible: el BCRD no publica tasa de venta del euro en su tabla de divisas convertibles.",
      cross: "Verificación de mercado (open.er-api.com, tasa media, solo referencia): 1 USD = {v} DOP.",
      local: "Local / Este", national: "Nacional", source: "Fuente",
      cond: { clear: "Despejado", partly: "Parcialmente nublado", cloudy: "Nublado",
              rain: "Lluvia", storm: "Tormenta", fog: "Niebla" },
      heroNote: "El clima mostrado proviene de Open-Meteo (observación satelital/modelo), no de una estación en el lugar."
    },
    en: {
      title: "Local information", updated: "Updated",
      alerts: "Civil defense & alerts", weather: "Weather", rates: "Exchange rates",
      news: "Local & national news",
      spmNone: "No alerts published by the COE for San Pedro de Macorís",
      spmAlert: "San Pedro de Macorís is under a COE {level} alert",
      checkedOn: "Checked {when}", bulletin: "Latest COE bulletin",
      provincesUnder: "Provinces under alert in that bulletin",
      verde: "GREEN", amarilla: "YELLOW", roja: "RED",
      tropical: "Tropical systems (COE headlines)", dcNotices: "Recent Civil Defense notices",
      unavailable: "Information unavailable right now. Last checked: {when}.",
      stale: "Showing the last successful reading",
      now: "Now in Juan Dolio", feels: "Feels like", humidity: "Humidity", wind: "Wind",
      pressure: "Pressure", precip: "Precipitation", observed: "Observed",
      official: "Official bulletins (INDOMET)", latestBulletin: "Most recent bulletin published",
      noSpecial: "No current special bulletins in the INDOMET feed; the latest is:",
      buy: "Buy", sell: "Sell", rateDate: "Reference rates for {date} (Central Bank)",
      convBasis: "Converted with the Central Bank rates shown: selling foreign currency uses the buy rate; buying foreign currency uses the sell rate.",
      convNa: "Conversion unavailable: the Central Bank does not publish a euro sell rate in its convertible-currency table.",
      cross: "Market cross-check (open.er-api.com, mid-rate, reference only): 1 USD = {v} DOP.",
      local: "Local / East", national: "National", source: "Source",
      cond: { clear: "Clear", partly: "Partly cloudy", cloudy: "Cloudy",
              rain: "Rain", storm: "Thunderstorm", fog: "Fog" },
      heroNote: "Weather shown comes from Open-Meteo (satellite/model observation), not an on-site station."
    }
  };

  function icon(cond, isDay, size) {
    size = size || 44;
    var s = 'width="' + size + '" height="' + size + '" viewBox="0 0 48 48" fill="none" ' +
            'stroke="#C6A15B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    var sun = '<circle cx="24" cy="24" r="7" fill="#C6A15B" stroke="none"/>' +
      '<path d="M24 8v4M24 36v4M8 24h4M36 24h4M13 13l3 3M32 32l3 3M35 13l-3 3M16 32l-3 3"/>';
    var moon = '<path d="M32 28A10 10 0 1 1 20 16a8 8 0 0 0 12 12z" fill="#C6A15B" stroke="none"/>';
    var cloud = '<path d="M14 32a6 6 0 1 1 .8-11.9A9 9 0 0 1 32 18a7.5 7.5 0 0 1-1 14z" fill="rgba(247,242,233,.14)"/>';
    var cloudSm = '<path d="M18 34a5.5 5.5 0 1 1 .7-10.9A8 8 0 0 1 34 22a6.5 6.5 0 0 1-1 12z" fill="rgba(247,242,233,.14)"/>';
    switch (cond) {
      case "clear": return "<svg " + s + ">" + (isDay ? sun : moon) + "</svg>";
      case "partly": return "<svg " + s + ">" + (isDay ? '<circle cx="17" cy="16" r="5" fill="#C6A15B" stroke="none"/><path d="M17 5v3M6 16h3M9 8l2 2"/>' : moon) + cloudSm + "</svg>";
      case "cloudy": return "<svg " + s + ">" + cloud + "</svg>";
      case "rain": return "<svg " + s + ">" + cloud + '<path d="M17 38l-1.5 4M25 38l-1.5 4M33 38l-1.5 4" stroke="#9fd0ff"/></svg>';
      case "storm": return "<svg " + s + ">" + cloud + '<path d="M25 34l-4 7h5l-3 6 8-9h-5l3-4z" fill="#f2c019" stroke="none"/></svg>';
      case "fog": return "<svg " + s + ">" + cloud + '<path d="M12 39h24M16 44h20" stroke="#B9C4BC"/></svg>';
      default: return "<svg " + s + ">" + cloud + "</svg>";
    }
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmtAbs(isoStr, lang) {
    if (!isoStr) return "";
    var d = new Date(isoStr);
    if (isNaN(d)) return isoStr;
    return d.toLocaleString(lang === "en" ? "en-US" : "es-DO",
      { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  }

  function relTime(isoStr, lang) {
    if (!isoStr) return "";
    var d = new Date(isoStr), diff = Date.now() - d.getTime();
    var abs = fmtAbs(isoStr, lang);
    var rtf = new Intl.RelativeTimeFormat(lang === "en" ? "en" : "es", { numeric: "auto" });
    var mins = Math.round(diff / 60000), out;
    if (Math.abs(mins) < 60) out = rtf.format(-mins, "minute");
    else if (Math.abs(mins) < 60 * 24) out = rtf.format(-Math.round(mins / 60), "hour");
    else out = rtf.format(-Math.round(mins / 1440), "day");
    return '<time datetime="' + esc(isoStr) + '" title="' + esc(abs) + '">' + esc(out) + "</time>";
  }

  function pHead(title, srcHtml, stale, t) {
    return '<div class="pdl-li__phead"><h3 class="pdl-li__ptitle">' + esc(title) + "</h3>" +
      (stale ? '<span class="pdl-li__stale">' + esc(t.stale) + "</span>" : "") +
      '<span class="pdl-li__src">' + srcHtml + "</span></div>";
  }

  // ------------------------------------------------------------- alerts ----
  function renderAlerts(a, t, lang) {
    if (!a || a.status === "unavailable" || !a.coe) {
      return pHead(t.alerts, "COE", false, t) +
        '<div class="pdl-li__unavail">' + esc(t.unavailable.replace("{when}",
          fmtAbs(a && a.checked_at, lang) || "—")) + "</div>";
    }
    var coe = a.coe, h = pHead(t.alerts, 'COE · <a href="' + esc(coe.source_url) + '" target="_blank" rel="noopener">coe.gob.do</a>', a.stale, t);
    var lvl = coe.spm_level;
    if (lvl) {
      h += '<div class="pdl-li__spm pdl-li__spm--' + lvl + '"><div><strong>' +
        esc(t.spmAlert.replace("{level}", t[lvl])) + "</strong><span>" +
        esc(coe.bulletin_title) + " · " + relTime(coe.bulletin_date, lang) + "</span></div></div>";
    } else {
      h += '<div class="pdl-li__spm pdl-li__spm--none"><div><strong>' + esc(t.spmNone) +
        "</strong><span>" + esc(t.checkedOn.replace("{when}", fmtAbs(a.checked_at, lang))) +
        "</span></div></div>";
    }
    h += '<p class="pdl-li__sub">' + esc(t.bulletin) + "</p>" +
      '<ul class="pdl-li__list"><li><a href="' + esc(coe.bulletin_url) + '" target="_blank" rel="noopener">' +
      "<span>" + esc(coe.bulletin_title) + "</span>" + relTime(coe.bulletin_date, lang) + "</a></li></ul>";
    var any = ["verde", "amarilla", "roja"].some(function (k) { return coe.levels[k] && coe.levels[k].length; });
    if (any) {
      h += '<p class="pdl-li__sub">' + esc(t.provincesUnder) + "</p><div class=\"pdl-li__levels\">";
      ["roja", "amarilla", "verde"].forEach(function (k) {
        var list = coe.levels[k] || [];
        if (list.length) {
          h += '<div class="pdl-li__lvl"><span class="pdl-li__chip pdl-li__chip--' + k + '">' +
            esc(t[k]) + "</span><p>" + esc(list.join(", ")) + "</p></div>";
        }
      });
      h += "</div>";
    }
    if (coe.parse_warning) h += '<p class="pdl-li__note">' + esc(coe.parse_warning) + "</p>";
    if (a.tropical && a.tropical.length) {
      h += '<p class="pdl-li__sub">' + esc(t.tropical) + '</p><ul class="pdl-li__list">';
      a.tropical.forEach(function (it) {
        h += '<li><a href="' + esc(it.url) + '" target="_blank" rel="noopener"><span>' +
          esc(it.title) + "</span></a></li>";
      });
      h += "</ul>";
    }
    if (a.defensa_civil && a.defensa_civil.status === "ok" && a.defensa_civil.items.length) {
      h += '<p class="pdl-li__sub">' + esc(t.dcNotices) + '</p><ul class="pdl-li__list">';
      a.defensa_civil.items.slice(0, 3).forEach(function (it) {
        h += '<li><a href="' + esc(it.url) + '" target="_blank" rel="noopener"><span>' +
          esc(it.title) + "</span></a></li>";
      });
      h += "</ul>";
    }
    return h;
  }

  // ------------------------------------------------------------ weather ----
  function renderWeather(w, t, lang) {
    if (!w || w.status === "unavailable" || !w.current) {
      return pHead(t.weather, "Open-Meteo", false, t) +
        '<div class="pdl-li__unavail">' + esc(t.unavailable.replace("{when}",
          fmtAbs(w && w.fetched_at, lang) || "—")) + "</div>";
    }
    var c = w.current;
    var h = pHead(t.weather, "Open-Meteo", w.stale, t);
    h += '<div class="pdl-li__wxnow">' + icon(c.condition, c.is_day, 56) +
      '<div><div class="pdl-li__wxtemp">' + Math.round(c.temp_c) + '°C</div>' +
      '<div class="pdl-li__wxcond">' + esc(t.now) + " · " + esc(t.cond[c.condition] || "") + "</div></div></div>";
    var dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"];
    var dir = dirs[Math.round(((c.wind_dir_deg % 360) / 22.5)) % 16];
    h += '<div class="pdl-li__wxmeta">' +
      "<div><b>" + esc(t.feels) + "</b>" + Math.round(c.feels_c) + " °C</div>" +
      "<div><b>" + esc(t.humidity) + "</b>" + c.humidity_pct + " %</div>" +
      "<div><b>" + esc(t.wind) + "</b>" + c.wind_kmh + " km/h " + dir + "</div>" +
      "<div><b>" + esc(t.pressure) + "</b>" + c.pressure_hpa + " hPa</div>" +
      "<div><b>" + esc(t.precip) + "</b>" + c.precip_mm + " mm</div>" +
      "<div><b>" + esc(t.observed) + "</b>" + relTime(w.observed_at, lang) + "</div></div>";
    if (w.daily && w.daily.length) {
      h += '<div class="pdl-li__days">';
      w.daily.forEach(function (d) {
        var dn = new Date(d.date + "T12:00:00");
        var name = dn.toLocaleDateString(lang === "en" ? "en-US" : "es-DO", { weekday: "short" });
        h += '<div class="pdl-li__day"><div class="d">' + esc(name) + "</div>" +
          icon(d.condition, true, 26) +
          '<div class="t">' + Math.round(d.t_max) + "° <span>" + Math.round(d.t_min) + "°</span></div>" +
          '<div class="p">' + (d.precip_prob_max == null ? "—" : d.precip_prob_max + "%") + "</div></div>";
      });
      h += "</div>";
    }
    if (w.official && w.official.status === "ok" && w.official.items.length) {
      var it0 = w.official.items[0];
      h += '<p class="pdl-li__sub">' + esc(t.official) + "</p>" +
        '<p class="pdl-li__note">' + esc(t.noSpecial) + "</p>" +
        '<ul class="pdl-li__list"><li><a href="' + esc(it0.url) + '" target="_blank" rel="noopener"><span>' +
        esc(it0.title) + "</span>" + relTime(it0.published, lang) + "</a></li></ul>";
    }
    h += '<p class="pdl-li__note">' + esc(t.heroNote) + "</p>";
    return h;
  }

  // -------------------------------------------------------------- rates ----
  function rateVal(r, cur, kind) {
    if (!r || r.status === "unavailable") return null;
    var row = r[cur.toLowerCase()];
    return row ? row[kind] : null;
  }

  function convert(r, amount, from, to) {
    if (from === to) return amount;
    var dop;
    if (from === "DOP") dop = amount;
    else {
      var compra = rateVal(r, from, "compra");
      if (compra == null) return null;
      dop = amount * compra; // selling foreign currency -> bank buy rate
    }
    if (to === "DOP") return dop;
    var venta = rateVal(r, to, "venta");
    if (venta == null) return null; // buying foreign currency -> bank sell rate
    return dop / venta;
  }

  function renderRates(r, t, lang) {
    if (!r || r.status === "unavailable") {
      return pHead(t.rates, "BCRD", false, t) +
        '<div class="pdl-li__unavail">' + esc(t.unavailable.replace("{when}",
          fmtAbs(r && r.fetched_at, lang) || "—")) + "</div>";
    }
    var h = pHead(t.rates, 'BCRD · <a href="' + esc(r.source_url) + '" target="_blank" rel="noopener">bancentral.gov.do</a>', r.stale, t);
    h += '<p class="pdl-li__note" style="margin:0 0 .6rem">' +
      esc(t.rateDate.replace("{date}", r.rate_date || "")) + "</p>";
    h += '<div class="pdl-li__rates">';
    [["USD", r.usd], ["EUR", r.eur]].forEach(function (pair) {
      var code = pair[0], row = pair[1] || {};
      h += '<div class="pdl-li__rate"><span class="cur">' + code + '</span><span class="vals">' +
        "<span>" + esc(t.buy) + "</span><b>RD$ " +
        (row.compra == null ? "—" : row.compra.toFixed(4)) + "</b></span>" +
        '<span class="vals"><span>' + esc(t.sell) + "</span><b>RD$ " +
        (row.venta == null ? "—" : row.venta.toFixed(4)) + "</b></span></div>";
      if (row.venta_note) h += '<p class="pdl-li__note" style="margin:.1rem 0 0">' + esc(row.venta_note) + "</p>";
    });
    h += "</div>";
    h += '<div class="pdl-li__conv">' +
      '<input type="number" min="0" step="any" value="100" aria-label="Monto / Amount" data-conv-amount>' +
      '<select data-conv-from aria-label="De / From"><option>USD</option><option>EUR</option><option>DOP</option></select>' +
      '<select data-conv-to aria-label="A / To"><option>DOP</option><option>USD</option><option>EUR</option></select>' +
      '<span class="pdl-li__convout" data-conv-out></span></div>' +
      '<p class="pdl-li__note">' + esc(t.convBasis) + "</p>";
    if (r.crosscheck && r.crosscheck.usd_dop) {
      h += '<p class="pdl-li__note">' +
        esc(t.cross.replace("{v}", Number(r.crosscheck.usd_dop).toFixed(2))) + "</p>";
    }
    return h;
  }

  // --------------------------------------------------------------- news ----
  function renderNews(n, t, lang) {
    if (!n || n.status === "unavailable" || !n.items || !n.items.length) {
      return pHead(t.news, "RSS", false, t) +
        '<div class="pdl-li__unavail">' + esc(t.unavailable.replace("{when}",
          fmtAbs(n && n.fetched_at, lang) || "—")) + "</div>";
    }
    var h = pHead(t.news, "RSS", n.stale, t);
    h += '<ul class="pdl-li__list">';
    n.items.forEach(function (it) {
      h += '<li><a href="' + esc(it.url) + '" target="_blank" rel="noopener"><span>' +
        esc(it.title) + ' <em style="color:var(--pdl-gold);font-style:normal">· ' + esc(it.outlet) +
        " · " + esc(it.scope === "local" ? t.local : t.national) + "</em></span>" +
        relTime(it.published, lang) + "</a></li>";
    });
    h += "</ul>";
    return h;
  }

  // --------------------------------------------------------------- init ----
  var LAST_DATA = null;

  function init(el, opts) {
    opts = opts || {};
    var lang = opts.lang || el.getAttribute("data-lang") ||
      (document.documentElement.lang || "es").slice(0, 2);
    if (lang !== "en") lang = "es";
    var t = I18N[lang];
    var url = opts.dataUrl || el.getAttribute("data-data") || "local-info.json";
    el.classList.add("pdl-li");
    fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (data) {
      LAST_DATA = data;
      var strip = (data.alerts && data.alerts.strip) || null;
      document.dispatchEvent(new CustomEvent("pdl:alert-strip", { detail: strip }));
      el.innerHTML =
        '<div class="pdl-li__head"><h2 class="pdl-li__title">' + esc(t.title) + "</h2>" +
        '<span class="pdl-li__updated">' + esc(t.updated) + ": " +
        relTime(data.fetched_at, lang) + "</span></div>" +
        '<div class="pdl-li__grid">' +
        '<section class="pdl-li__panel pdl-li__panel--wide">' + renderAlerts(data.alerts, t, lang) + "</section>" +
        '<section class="pdl-li__panel">' + renderWeather(data.weather, t, lang) + "</section>" +
        '<section class="pdl-li__panel">' + renderRates(data.rates, t, lang) + "</section>" +
        '<section class="pdl-li__panel pdl-li__panel--wide">' + renderNews(data.news, t, lang) + "</section>" +
        "</div>";
      // converter wiring (rates only)
      var amount = el.querySelector("[data-conv-amount]"),
          from = el.querySelector("[data-conv-from]"),
          to = el.querySelector("[data-conv-to]"),
          out = el.querySelector("[data-conv-out]");
      function upd() {
        if (!amount || !from || !to || !out) return;
        var v = convert(data.rates, parseFloat(amount.value) || 0, from.value, to.value);
        out.textContent = v == null ? t.convNa :
          v.toLocaleString(lang === "en" ? "en-US" : "es-DO",
            { style: "currency", currency: to.value, maximumFractionDigits: 2 });
      }
      [amount, from, to].forEach(function (n) {
        if (n) { n.addEventListener("input", upd); n.addEventListener("change", upd); }
      });
      upd();
    }).catch(function () {
      el.innerHTML = '<div class="pdl-li__unavail">' + esc(t.unavailable.replace("{when}", "—")) + "</div>";
    });
  }

  window.PDLLocalInfo = {
    init: init,
    getAlertStrip: function () { return LAST_DATA ? LAST_DATA.alerts.strip : null; },
    getData: function () { return LAST_DATA; }
  };

  document.addEventListener("DOMContentLoaded", function () {
    var el = document.getElementById("pdl-local-info");
    if (el && !el.getAttribute("data-manual")) {
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { init(el); io.disconnect(); } });
        }, { rootMargin: "300px" });
        io.observe(el);
      } else { init(el); }
    }
  });
})();
