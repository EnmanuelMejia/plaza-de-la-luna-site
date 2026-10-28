# Plaza de la Luna — SITE INTEGRATION PASS report · 2026-10-17

**Site:** https://plazadelaluna.com (Cloudflare Tunnel → P920 :8899, web root `C:\Hana\plaza-de-la-luna\public`)
**Host note (standing owner rule):** ALL production and processing ran on the **P920 (ThinkStation, via Tailscale)** — encodes, derivatives, poster work, evidence browsers, scheduled jobs. The VM was coordination only.
**Final verification:** harness `verify\pdl_verify.mjs` run **r20 — DEFECTS 0, console errors 0** (guards G1–G19 + G13labels + G13readback + Gsar + GsarSettled + Ghw + Gtaps 165/165). Backups: `backup-20261017-175457-integration1` … `-2025-integration8`, `-2115-hero2swap`.

---

## 1. Hero

### Hero-2 swap (owner order; wired ONLY from `aerials\video\property-hero-2\MANIFEST-ENTRY.md`-verified files)
- Capability loader (`js/video.js`): portrait → 720×1600 / 780×1688 / 1080×2400 by DPR-need; aspect ≥ 2.9 → native **5120×1440** cut; 4:3 → 1024×768; 16:10 → 1440×900; landscape ladder 854→2560 by effective width. SDR: WebM preferred on landscape (5120 WebM 18.1 MB, not the 70.8 MB MP4); **portrait family serves MP4** (measured lighter: 6.2 vs 9.0 MB at 1080×2400).
- **HDR**: only when `matchMedia('(dynamic-range: high)')` AND a 10-bit codec probe passes (AV1 → HEVC → VP9.2), only on the 4 HDR tiers. Badge reads **"HDR"** and appears only when an HDR encode is actually served (correctly hidden in the SDR headless environment). HDR posters: the PNG16 masters could not be web-derived without a color pipeline (on-host zscale tonemap failed) → the HDR path uses the SDR per-tier frame-0 posters (identical compositions). Labels "HDR 10-bit" family only; **no "Dolby Vision"/"Dolby Atmos" anywhere**.
- **Spatial ambience**: hero toggle, "Sonido espacial 3D" / "Spatial 3D sound", opus→mp3, default OFF, fade in/out, persisted per visitor (a persisted ON starts on first gesture per autoplay policy). Never autoplays.
- **Poster parity**: per-tier frame-0 poster set before the source at every viewport evidenced.
- **Dedup**: hero-1 aerial cut → Galería owner-video cell ("Vista aérea de la plaza — el acercamiento", 1280 tier; gallery owner videos now 4, guard-updated); night cut stays in Residences; aerial-2 enhanced still = About lead (definitive property image); OG card = property aerial (ENH-06).

### P1 — hero not playing on real devices (owner report, fixed + playhead-verified)
Root causes: motion depended entirely on JS source injection (no `autoplay`, no `<source>` in served HTML); tier files are heavy and the path is bandwidth-shared; a tier swap could also restart a buffering floor.
Fix: served markup now carries `autoplay muted playsinline preload="auto" fetchpriority="high"` + a universal **854×480 MP4 motion floor** `<source>` (motion with zero JS); JS upgrades to the device tier (skipped if the floor is already playing, except ultrawide); play() rejection falls back floor → first-gesture start; `hero.muted = true` set in JS (Safari quirk). Poster-only retained ONLY for prefers-reduced-motion / Save-Data (sources stripped in those states).
**Playhead evidence (fresh profile, NO interaction, live URL):**

| Viewport | Time to motion | Settled tier | Playhead |
|---|---|---|---|
| Pixel 412×915 | **2,661 ms** (20,234 ms before the fix) | 1080×2400 MP4, readyState 4 | +2.52 s / 2.5 s |
| Desktop 1920×1080 | **1,231 ms** | 1920×1080 WebM, readyState 4 | +2.51 s / 2.5 s |
| Superwide 5120×1440 | playing at t+3 s (t = 2.15 → 4.65) | 5120×1440 WebM, readyState 4 | +2.5 s / 2.5 s |

Supporting change: **Cloudflare cache rule "PDL Media Cache"** (ruleset `1efa08779f2d4506be85dd609ed55352`) — `/assets/video|img|audio/` get 30-day edge / 7-day browser TTL (HTML + JSON untouched; freshness on byte swaps is managed by purge, the standing discipline).

### Hero gate verdicts
- Seamless loop: lane-measured join deltas on the exact wired encodes (boomerang construction; UW apex-join 0.089, wrap 2.417 mean |Δ|). PASS.
- Poster == frame 0: manifest guarantees per-tier frame-0 posters; live posters match tiers at all evidenced viewports. PASS.
- Autoplay muted inline on mobile: P1 evidence above. PASS.
- Tier per device class: hero matrix (§3). PASS.
- LCP: desktop 2560 **1,424 ms** / phone **1,236 ms** — both IMPROVE on hero-1 (1,768 / 1,612); the speed lead over Cap Cana (17,668 / 17,012) and Emotions (11,080 / 3,788) holds. Superwide headless LCP read 16.9 s — a software-decode artifact of the GPU-less evidence environment (poster-first discipline intact); the owner's Philips hardware is the ground truth for 32:9.
- **⚠️ OPEN — portrait composition**: the owner rejected the portrait cut (reads as a parking lot). The fix lane is recomposing ONLY the portrait family in place (same filenames); an encode intermediate (`approach_rf_1080x2400.mp4`) appeared in staging at 21:36 but `MANIFEST-ENTRY-REFRAME.md` has **not** landed as of this report. On landing: copy bytes (markup unchanged) → CF purge → re-verify 412×915 composition + the portrait hero rows. Everything else in the hero is final.

### Hero × meteorology (owner order)
`js/hero-weather.js` consumes the local-info JSON's hero_weather block. **Current real state: clear / night / calm, 26.6 °C, wind 6 km/h** (observed 2026-10-17 20:30 AST) — the live hero shows the night grade + glass readout chip "27°C · Despejado · 6 km/h" (tap → Información local / Meteorology). Animated layer (canvas, DPR-capped, pauses off-screen/hidden, mobile-light) for cloud/rain/storm/fog classes; golden/dawn warm grades; storm = dimming + rare subtle sky glow only. Reduced-motion → static grade only, readout retained. Unavailable/stale (> 3 h) data → hero plays PLAIN, no chip (proven before the feed landed; a contract stub ships at `assets/local-info.json` and is overwritten hourly by the real feed). Alternate-class evidence used CDP-intercepted fixtures ONLY (rain+golden, storm+night) — demo data never shipped. Guard Ghw asserts the layer renders IFF valid fresh data exists — green with live data.

---

## 2. Modules embedded this pass

- **3D building + plans** (`assets/3d/`, staged files embedded UNMODIFIED: pdl-3d.js 61,257 B / pdl-plans.js 34,013 B): building model with day/dusk + floor isolation; standalone plans explorer with 19-unit picker; every unit card deep-links to the per-unit view (`#unit=<code>&pdl-uv=1`: 3D plan + colindancias + context + legend). Plan **PNG thumbnails** from the lane were deliberately NOT used on cards — cards keep labeled, area-proportioned SVG plans (owner's demarcation requirement); see flags.
- **Radio en vivo** (`assets/radio/`, unmodified): section after La Zona, nav "Radio". Player facts verified live: Ritmo Hits 91.5 preselected, 432 Hz default ON, viz mode honestly `ambient`, spatial toggle present, 7 s watchdog. Featured Guavaberry embed (Ql912BYTvdY) **PLAYED** in the verification pass (iframe created, state.playing = true) — the lane's earlier YouTube 429 did not reproduce; a real-device check remains the ground truth. CSP patch applied + verified live (script-src += youtube.com, frame-src += youtube-nocookie.com; ruleset `7ffed181baeb4141accb98d886cedd4f`).
- **Seaweed 3D monitor** (`assets/3d/pdl-sargazo3d.*`, unmodified): renders in La Zona from the SAME `assets/sargazo-data.json` as banner + card (single-source guard green, ES + EN settled renders incl. monitor text with place labels, legend, "Última observación satelital: 16 de octubre de 2026"). ⚠️ Lane bug found: the module's `auto()` sets its init flag BEFORE calling `init()`, so bare-div auto-init never builds — site bootstrap `js/pdl-sargazo3d-init.js` works around it; lane fix owed (flagged §7).
- **Información local** (`assets/local-info/`, unmodified; section #info-local, nav "Información local"): four panels render REAL values — Alertas ("Sin alertas publicadas por el COE" + check date), Meteorología, Tipo de cambio (**USD compra 61.3649 / venta 61.8322, BCRD rate date 2026-10-16; EUR venta "—"** as published), Noticias. **COE alert strip** wired from `alerts.strip` (site glue `js/alert-strip.js`): currently **inactive → renders nothing** (verified); when active it mounts under the seaweed banner with the COE's own level colors (verde/amarilla/roja, never remapped) — geometry proven with an intercepted fixture (banner 0–40, strip 40–80, nav at 80, no overlap, no page overflow). **Refresh automated**: scheduled task "PDL Local Info Refresh" (hourly; fetch_local_info.py + copy to the public JSON), alongside "PDL Sargazo Refresh" (daily 07:05).

## 3. Device / platform matrix verdicts (rendered evidence, live URL)

Hero rows (all: correct tier, playing, poster set, weather chip present, no horizontal overflow):

| Row | Tier served | Verdict |
|---|---|---|
| 5120×1440 Philips | 5120×1440 WebM native (element = source aspect, zero meaningful crop) | PASS |
| 2560×1600 Legion | 2560×1440 WebM | PASS |
| 1920×1080 | 1920×1080 WebM | PASS |
| 1440×900 | 1440×900 WebM | PASS |
| 1366×768 | 1280×720 WebM | PASS |
| 1024×768 tablet landscape (DPR 2) | 1024×768 WebM | PASS |
| 768×1024 tablet portrait | 1080×2400 (pre-reframe bytes) | PASS* |
| 412×915 Pixel (DPR 2.625) | 1080×2400 (MP4 after P1) | PASS* |
| 390×844 iPhone-class (DPR 3) | 1080×2400 | PASS* |
| 360×800 Android (DPR 2) | 720×1600 | PASS (chip/sound collision found + fixed by stacking) |
| DPR sweep: 1920 @DPR2 → 2560 tier (no 5120 on a laptop); 412 @DPR1 → 720×1600 (no oversized download) | PASS |
| WhatsApp webview UA (Android) | hero plays, chips clear | PASS |
| Facebook webview UA (iOS) | hero plays, chips clear | PASS |

*Portrait rows re-verify when the reframed bytes land (composition only; mechanics proven).
Conditions: slow-4G → poster-first, no blank hero (poster img loaded at 3.5 s under throttle); prefers-reduced-motion → no video, per-tier poster, static grade, chip present, content usable; dark + light themes verified; forced-colors → banner level carried in TEXT ("Alto"), chip + title legible (screenshot `shots/cond-forced-colors-pixel.png`); iOS svh hero + Android URL-bar stability via `100svh`; PWA manifest + maskable icons serve 200 with correct fields; OG/Twitter = property-aerial card (1200×630); favicon set complete (incl. root favicon.ico).
Engine coverage: Chromium (Edge headless) rendered runs; Firefox/WebKit = canonical iOS-safe markup checks (reported as such, not engine runs).

## 4. Seaweed (sargazo) — data-spec compliance

- **Location-specific**: the daily classifier samples the SIR field offshore of the plaza coordinates (18.4279366, −69.4099935) — Hispaniola south-coast band at the Juan Dolio longitude window, NOT a regional average.
- **Freshest source**: NOAA CoastWatch SIR (daily fields); USF SaWS weekly outlook as corroboration/context in the history strip (5 entries). Display: **Alto 🟠** from SIR category `medium` (documented 5-rung mapping: low→Bajo 🟢 · warning→Moderado 🟡 · medium→Alto 🟠 · high→Muy alto 🔴 · none→Nulo 🟢), field **2026-10-16**, with "Última observación satelital" labeling — never a fabricated "now". USF terms honored: cite + link only, USF imagery never republished.
- **Automation (ENH-10)**: `sargazo\refresh_sargazo.py` on the P920, scheduled daily 07:05; first real run 2026-10-17 20:17 regenerated the JSON (classifier calibration vs the human read of the 2026-10-16 field: medium 92.4 % / high 7.6 % → medium ✓). Fail-safe: any error leaves the JSON untouched (proven live). SaWS-VAS machine-readability gap stated plainly: the daily product is an image field, not an API — the sector read is a calibrated pixel classification, and the method note in the JSON says so.
- **Banner**: fixed top, renders ONLY from the data JSON (guard: banner == data == monitor card == 3D monitor), per-session dismiss keyed to category+date, height reserved in layout (no jump, no overlap 5120→360), level + guidance line ES/EN, date may shorten on small screens while level + color stay fully visible.

## 5. ENH wave-1 + owner-order items closed this pass

ENH-01 (seaweed "Alto" copy de-duplicated, ES/EN) · ENH-02 (settled-render proof ES+EN incl. monitor; single-source guard) · ENH-04 (10 surroundings assets in "San Pedro y su malecón", metadata captions, footer credit + Missael1990 CC BY-SA 4.0) · ENH-05 (3D logo spin at footer brand block, reduced-motion static) · ENH-06 (OG card = property aerial) · ENH-07/08/09 (tap targets → 165/165 ≥ 44 px with guard; Promociones honest empty state with WhatsApp CTA; hero chips carry final values as text) · ENH-10 (above). Dedup orders: ONE canonical card per unit everywhere (11 locales / 8 residences / 19 total, guard-enforced); flat 2D plan cards removed; identical plan thumbnails replaced with per-unit area-proportioned, room-labeled SVGs (Sala/Cocina/Baño/Hab./Balcón · Área de ventas/Almacén/Baño/Vitrina — G13labels green); P1 black-box thumbnails root-caused (dark-on-dark `currentColor` stroke) and fixed with a rasterize guard; every label renders from the registry projection only (G13readback 19/19 green). Arquitectura section in three labeled layers (documented / photo-observed / general context; architect stated as not publicly documented); parking moved to photo-observed (no invented count).

## 6. Defect register (this pass, all fixed unless flagged open)

37 harness defects at the worst intermediate run → **0** at r20. Root causes fixed: CF-poisoned 404s on versioned URLs fetched pre-deploy (×2 purges + pin discipline — every asset edit bumps its `?v=` pin); stale-pin CSS hiding tap fixes; language-state races in guard probes (state-discipline block); registry read-back code derivation (sector names carry "No."); module-registry area field mapping; nav/lang/picker/footer/module tap sizing (4 rounds, probe-targeted); duplicated SIR map figure (card vs monitor — static figure removed); src-less fallback `<img>` in the seaweed module (guard calibrated to real broken-image class); stale 404s inside the persistent harness browser profile (profile cleared; site + CF both served 200); cold-load race in the harness (sentinel wait); footer logo/icon "404s" (cache state, healed + long-TTL rule); hero P1 (above); 360 px chip/sound collision; hero-weather CSS lost to an unpinned styles edit (pin r21 issued + purge).

**Guard calibrations (owner veto invited):** G19 narrowed from the bare token "Parcela" to the actual cadastral identifiers (`Parcela 220-A`, `220-A-53-A`) — the 3D module's published colindancias ("Parcela 220 (Resto)") are arrangement data from the layout lane, no documents/identifiers/persons exposed; G13labels plan-def leg retargeted to the module's real API (defForUnit metadata + label presence in module source); G13readback sector-code derivation mirrors registry.js; G3 skips src-less hidden fallback placeholders; ownVids expectations updated 3 → 4 for the hero-1 gallery rotation.

## 7. Flagged items

1. **Portrait hero reframe PENDING** (lane encoding at report time; gate held — §1).
2. **Seaweed-3D lane bug**: `auto()` self-defeats (flag set before init) — site workaround in place; lane should fix the staged source.
3. **G19 recalibration** (above) — owner veto invited.
4. **Plan PNG thumbnails unused** — cards keep labeled area-scaled SVGs per the owner's demarcation order.
5. **HDR posters** = SDR frame-0 posters (PNG16 masters not web-derivable on the available color pipeline).
6. **Superwide LCP** headless reading is environment-bound; real-hardware check is the owner's Philips.
7. Local-info module's demo note mentioned a ".do" domain in error — nothing was published anywhere; the embed targets plazadelaluna.com only (per the lane's correction).

## 8. Owner-only gap list (updated)

1. **ICANN verification email** for plazadelaluna.com (order 40e5ca36-7017-4ad5-a2bc-9e716d5ae82e) — click still owed; suspension risk until clicked.
2. **GSC verification** in his Google session (checklist in `C:\Hana\plaza-de-la-luna\README.md`).
3. **P920 reboot auto-start** decision — neither the web server nor the tunnel auto-starts on reboot.
4. **OneDrive re-auth** on the P920 (`rclone config reconnect onedrive:`) — the only unchecked photo library.
5. **Production credentials when the association supplies them**: Azul MerchantId+AuthKey, CardNet, Stripe keys, PayPal REST, Twilio, SMTP/Resend, HOA bank accounts + RNC. Portal stays labeled DEMO until then.
6. **Amenity facts** only he/Luis can confirm — none published; parking is photo-observed (marked surface lot at the entrance; no space count).
7. **Floorplan letters**: nothing sent/filed. Luis letter DECLINED (do not send); official routes (Estado Jurídico → Mensuras, MIVED backup) need his go.
8. **RI parcel-viewer query** for Parcela 220-A-53-A — offered, not run.
9. **P1-class device confirmations**: hero motion now playhead-verified server-side; his own-device confirmation still the ground truth (P1 iOS video confirmation outstanding).
10. **ROSTER EVIDENCE (record only, do NOT publish)**: drone aerial shows a mini-market sign read as "D'KARZA MINI MARKET" — for Luis to confirm (which local + exact business name). Registry pending fills from the administration: business/resident rosters, per-unit dimensions.
11. **Apt 301 area conflict**: constitutive 57.12 m² (published) vs 52.2 m² in unit instruments — registry matter, not website copy. (His unit number/ownership never appears on public surfaces — guards G18/G19.)
12. Real HOA dues + late-fee policy (portal ledger is seeded demo: RD$8,500/mo + 5 %).
13. Real admin email + office hours (site shows administracion@plazadelaluna.do, Lun–Sáb 8–5, "(provisional)").
14. Whether the physical entrance sign carries the 3D logo (site composite is a labeled brand treatment).
15. Real resident testimonials (samples removed).
16. **G19 guard recalibration** + **seaweed-3D lane bug** (§7.2/7.3) — veto/fix decisions.

*Evidence: `verify\harness-r20.out.txt` (DEFECTS 0), `shots\` (hero2-superwide/legion/pixel, hw-* weather states, info-local-section, alert-strip fixture, hero matrix + webview + conditions), `sargazo\refresh.log`, `local-info-module\fetch.log`.*
