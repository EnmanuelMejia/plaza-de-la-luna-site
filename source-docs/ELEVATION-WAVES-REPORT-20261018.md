# ELEVATION WAVES — Implementation Report (2026-10-18)

**Scope executed:** ELEVATION-AUDIT.md findings F-1…F-5, footer rebuild (§16), portal top-offset (§17), on the P920 master tree `C:\Hana\plaza-de-la-luna\public`. **Not deployed** — the edge fold-in + styles `?v=` re-pin are the parent's step (the `20261018cine1` pin was left untouched, per brief). Cinematic hero files, hero markup and hero CSS locks (aspect-ratio 5120/3414, `.hero-video`, `.hero-scroll`, badge radius) were not touched.
**Backup of the pre-wave tree:** `C:\Hana\plaza-de-la-luna\backups\backup-20261018-elevation-pre\` (8 files, byte-verified originals).

## Verification method (read first)

`pdl_verify.mjs` and `elev_shots.mjs` target the **live** URL, which does not carry these edits until the parent deploys. All verdicts below were therefore produced with local-origin variants pointed at the P920 master tree (`http://127.0.0.1:8899/`, the same `public\` tree the parent will fold): `verify\pdl_verify_local.mjs`, `elevation\elev_shots_local.mjs` (writes `audit-shots-waves\` + `audit-metrics-waves-20261018.json`; the Phase-1 baseline is preserved as `audit-shots-waves-baseline\` + `audit-metrics-waves-baseline.json`), plus a targeted measurement probe `elevation\elev_probe.mjs`. The stock scripts are unmodified; the parent should re-run stock `pdl_verify.mjs` after the edge deploy for the live verdict. All browser profiles were wiped before the final runs so no stale CSS could be read from cache (one early probe did read a cached radio.css; the corrected value was confirmed on fresh profiles).

**Baselines (unedited tree, same local harness):** verify DEFECTS 0 (32 warnings, all G3); probe — navInnerW 1280 vs containerW 1180, Portal CTA at x 2066–2225 on a 1920 viewport (clipped, `fullyVisible=false`), every nav link 91px tall (3-line wraps), portal heading clearance **−71px**, `.dir-card` background transparent, HDR badge color `rgb(237,231,214)`, dir/arch/sar headings in Inter, radio `--pdlr-gold` `#c9a227`, login-card radius 24px, footer 3 columns (526/263/263), no back-to-top.

## F-1 — Undefined CSS variables defined (`css/styles.css`)

Added to `:root`: `--serif:'Playfair Display',Georgia,serif` · `--paper:#F3EDDC` (the value the `.arch-h` fallback already declared) · `--gold-lt:#E3C98F` (the site's sanctioned light-gold tint, = `--gold-soft`) · `--panel:#FFFFFF`; and `--panel:#0D2829` in `:root[data-theme="dark"]` (= the dark `--card`).
**Proof (computed styles, all configs):** `.dir-h`, `.arch-h`, `.sar-lvl` font-family Inter → `"Playfair Display", Georgia, serif`; `.dir-card` background `rgba(0,0,0,0)` → `rgb(13,40,41)` dark / `rgb(255,255,255)` light (opaque in both themes); `.hero-hdr-badge` color `rgb(237,231,214)` → `rgb(227,201,143)` (gold). **VERIFIED.**

## F-2 — One gold: #C6A15B

- `css/styles.css`: directory hover/open/link `#c9a227` → `var(--gold)`; plan-SVG strokes `#C9A227` → `#C6A15B`; `var(--gold,#C9A227)` fallbacks → `var(--gold)`; all `rgba(201,162,39,*)` / `rgba(201,162,75,*)` → `rgba(198,161,91,*)`; plan badge `#C9A24B` → `var(--gold)`.
- `assets/radio/radio.css`: `--pdlr-gold:#c9a227` → `#C6A15B`; `--pdlr-gold2:#e8c766` → `#E3C98F`; `--pdlr-line` and three gradient/background rgba → `rgba(198,161,91,*)`.
- `assets/3d/pdl-3d.css` (incl. the moon SVG data-URI `%23c9a227`), `assets/3d/pdl-plans.css`: all `#c9a227` → `#C6A15B`; light tints `#e8cf7a` / `#f0d48a` → `#E3C98F`; rgba → `198,161,91`.
- JS presentation constants (same module gold, rendered on the page): `assets/3d/pdl-3d.js` 10 literals (legend swatches, crescent texture, `vacante` status/material colors), `assets/3d/pdl-plans.js` 4, `assets/radio/radio.js` 1 + visualizer `GOLD 0xe8c766` ×3 → `0xE3C98F`. Byte sizes unchanged (same-length swaps); `node --check` passes on all three.
- **Proof:** computed `--pdlr-gold` on `.pdlr` = `#C6A15B` (fresh profiles, all configs); full-tree grep for `c9a227` returns exactly **one** intentional remainder: `.alert-strip.alert-amarilla{background:#c9a227}` in styles.css — that is the COE yellow-alert **semantic** color, not brand gold (the local-info module documents COE verde/amarilla/roja as "never remapped"). Left as-is deliberately; flagged here for the parent's awareness.
**VERIFIED** (with the one documented exception).

## F-3 — One grid + Portal CTA never clipped (`css/styles.css`)

- `.nav-inner` max-width **1280px → 1180px** = `.container`; the F-4 step scales both to 1560px together (below).
- Layout: `.nav-inner` becomes `flex-wrap:wrap` with `gap:10px 28px` — row 1 = brand + actions (`.nav-actions{margin-left:auto}`), row 2 = `.nav-links` (`order:3; flex:1 1 100%`, centered). Links: `white-space:nowrap`, font `.92rem → .88rem`, gap `26px → 6px 10px`, horizontal padding 14px → 5px (nav-scoped; targets stay ≥44px in both dimensions), vertical padding raised to 12px so link boxes measure ≥44px tall; `#navPortalBtn{white-space:nowrap}`; `.brand{min-height:44px}`.
- **Why two rows:** the bar carries 14 links whose measured single-line min-content is ≈1,233px at original sizes (≈987px after slimming) plus brand ≈220px and actions ≈356px — a single row inside the unified 1180px grid is geometrically impossible without wrapping link text (the audit's H2 defect) or clipping the CTA (H1). The two-row, grid-contained header is the minimal layout satisfying F-3/H1/H2 at once.
- **Proof (final probe):** desk 1920×1080 — navInnerW **1180** = containerW **1180**; CTA rect `{l:1324, t:57, r:1526, b:101, w:202, h:44}`, `fullyVisible=true` (baseline: r=2225, clipped); all links single-line (heights 43–47px, one sub-row). UW 5120×1440 — navInnerW **1560** = containerW **1560**; CTA `r:3316`, fully visible. Rendered captures (`audit-shots-waves\desk\21-portal-pay.png`) show the full bar and CTA. **VERIFIED.**

## F-4 — Large-screen scale step (`css/styles.css`, appended block)

`@media (min-width:2400px)`: `html{font-size:19px}` (every rem-based surface scales ×1.1875 — site, portal, radio and local-info are rem-based), `.container{max-width:1560px}`, `#siteNav .nav-inner{max-width:1560px}`, `.section{padding:128px 0}`, module wrappers `#pdl-radio,#pdl-plans,#pdl-sargazo3d{max-width:1560px}` (were capped at 1060px), `.portal-main{max-width:1280px}`, `.hero-content{max-width:1080px}` + `.hero-sub{max-width:760px}` (keeps the scaled hero title on one line; hero media/aspect untouched), footer rows → 1560px.
**Proof (UW 5120×1440):** containerW 1180 → **1560**; eyebrow 11.52px → **13.68px**; section h2 41.6px → **49.4px**; hero h1 99.2px → **117.8px**. Note: the 3D/plans modules' internal UI text is px-based and does not scale with the root step (their frames widen via the wrapper); chrome quieting is §9 section-pass work, outside this brief. **VERIFIED.**

## F-5 — Radius scale (`css/styles.css` + module CSS)

Scale tokens added to `:root`: `--r-xs:4px` · `--r-sm:8px` · `--r-md:14px` · `--radius:18px` (existing token = the large step). Mapping: 3/4px → xs; 6/7/8/9/10px → sm; 12/14px → md; 16/18/24px → `--radius`. **71 literals tokenized**: styles.css 29, radio.css 12, local-info.css 7, pdl-3d.css 10, pdl-plans.css 5, pdl-sargazo3d.css 8 (directory.css already rode `var(--radius)` — untouched). Notable: login card 24px → `var(--radius)` (probe: **24px → 18px**, checklist P3). Shape-exempt by design: `999px` pills, `50%` circles, `0`. Excluded under the hero lock: `.hero-scroll` 14px/2px and `.hero-hdr-badge` 6px literals remain (hero-region rules untouched). **VERIFIED** by grep census (no other numeric radii remain outside the exempt classes).

## Footer rebuild — §16 (`index.html` + `css/styles.css`)

- Grid `2fr 1fr 1fr` → **`1.5fr 1fr 1fr 1.2fr`** with a new **Contacto** column: published address lines (Plaza de la Luna · Juan Dolio, San Pedro de Macorís · República Dominicana), WhatsApp `+1 (809) 258-4867` (wa.me/18092584867), Facebook (Luis's published profile), Ubicación link — every string previously published on the site; **no hours** (unconfirmed) and no invented data.
- Explorar / Residentes / Contacto links restructured into `<ul class="foot-links">` with even 44px flex rows — every original anchor keeps its exact href/data attributes/text; the tap-patch mini-grid chunkiness is gone.
- **Back-to-top** added (`.foot-toprow`, "↑ Inicio", `data-scroll="inicio"`, reuses the existing `nav.home` i18n key — no JS dictionary change).
- Attributions: all four `.foot-credits` paragraphs + the sargazo credit line preserved **verbatim**, now wrapped in `.foot-credits-row` (container-aligned, hairline top border, quiet .78rem muted) instead of running full-width. Their links carry `min-height:44px` inline-flex targets (see Residuals for the one trade-off).
- FT5: footer logo video/img get a soft ivory radial halo + circular mask so the dark 3D mark reads at rest.
- **The Interstitium Labs credit paragraph is byte-identical** to the pre-wave markup (asserted programmatically before/after the edit; the live text was re-read in every probe: "Creado por Interstitium Labs" → https://interstitiumlabs.dev).
- **Proof:** computed `grid-template-columns` desk = `319.141px 212.766px 212.766px 255.328px` (4 tracks filling the 1180 grid, no center void), UW = `440.422/293.609/293.625/352.344`; credits count = 4; back-to-top present; captures `audit-shots-waves\{desk,uw}\18-footer.png` + `19-footer-bottom.png`. **VERIFIED.**

## Portal — §17 (`css/styles.css`)

- Top offset: new token `--navpad:144px`; `.portal-shell` padding-top `74px` → `calc(var(--navpad) + var(--sarh,0px))`; `.portal-side` sticky `top`/`height` rebased on the same token. Tablet (≤1020px, where the links row wraps taller): 196px basis for both shell and sidebar. Mobile (≤760px): padding-top `66px` → `calc(136px + var(--sarh,0px))` (the mobile header measures ~122–128px after the nav rebuild).
- **Proof (final probe):** desk — header bottom 175, first panel heading top 222 → **clearance +47px** (baseline −71px); sidebar top 184 ≥ 175; pay panel heading likewise +47 ("Pagar mantenimiento (HOA)" fully below the header in captures). Pixel — sidebar top 176 ≥ header bottom 172. Portal overflowX 0; demo login + all 14 tabs render at desk and Pixel (elev_shots portal tour).
- Active tab: solid gold fill → **ivory surface + gold hairline + gold label** (checklist P2): `background:var(--paper); color:var(--gold); box-shadow:inset 0 0 0 1px var(--gold)` — computed `bg rgb(243,237,220)`, `color rgb(198,161,91)` ✓. Panel fade `.35s → .55s`; tab transitions `.15s → .45s` (slow-ease). Login-card radius handled under F-5 (24 → 18). Demo honesty labels untouched. **VERIFIED.**

## Guard + harness verdicts (final tree)

- **`pdl_verify` (local variant): DEFECTS 0** — warnings 6, all G3 "first-load failed, retry OK" (the known transient class; baseline had 32 of the same). G19 privacy: `hits: []`, `exposed: []` — clean. G21 radio 48/48 rendered, 0 non-HTTPS streams. G22 directory 20 businesses + 11 locales / 31 cards; G23 10 activities; G20 utilities 7 providers — all modules intact.
- **Gtaps: 201 targets, badCount 2** (baseline 197/0 — see Residuals).
- **elev_shots (local variant), final tree — desk + uw rows** (all 7 configs in `audit-metrics-waves-20261018.json`):

| config | overflowX | navInnerW | containerW | hero intrinsic | footer cols | portal |
|---|---|---|---|---|---|
| uw 5120×1440 | **0** | 1560 | 1560 | 5120×3414 | 4 tracks | — |
| desk 1920×1080 | **0** | 1180 | 1180 | 1920×1280 | 4 tracks | login OK, 14 tabs |
| tab 768×1024 | **0** | 768 | 768 | 1920×1280 | 4 tracks | — |
| pix 412×915 | **0** | 412 | 412 | 854×570 | stacked | login OK, 14 tabs |

Hero geometry is unchanged everywhere (per-tier intrinsic sizes identical to baseline) — the hero lock held.

## Changed files under `public\` (for the edge fold-in)

| path | bytes (was) |
|---|---|
| `index.html` | **120,293** (119,287) |
| `css/styles.css` | **47,962** (44,948) |
| `assets/radio/radio.css` | **8,377** (8,288) |
| `assets/radio/radio.js` | **37,665** (37,665 — content-only gold swap) |
| `assets/local-info/local-info.css` | **6,932** (6,881) |
| `assets/3d/pdl-3d.css` | **8,633** (8,555) |
| `assets/3d/pdl-3d.js` | **61,257** (61,257 — content-only gold swap) |
| `assets/3d/pdl-plans.css` | **3,835** (3,799) |
| `assets/3d/pdl-plans.js` | **34,013** (34,013 — content-only gold swap) |
| `assets/3d/pdl-sargazo3d.css` | **6,877** (6,816) |

All ten are pre-existing paths (covered by the existing attribution file — no new paths); none is in the oversized/bridged set (all ≪ 25 MiB), so the Worker's oversized list needs no change. `assets/directory/directory.css` was audited and needed no change. **Reminder for the deploy step:** re-pin `styles.css?v=` (left at `20261018cine1` here per brief).

## Residuals / honest notes

1. **Gtaps badCount 2** (from a baseline of 0): two inline attribution hyperlinks inside credits-row sentences measure **29px and 42px wide × 44px tall**. Their heights meet the 44px rule; their widths are the intrinsic width of short link text ("Kille", "Ll1324"-class) at the quiet .78rem credits size. At baseline they passed only incidentally, because the credits ran at full body size — the "wall of text" §16 ordered rebuilt. Padding them to 44px wide would put visible gaps inside attribution sentences. The verify harness records them as guard data; **defects remain 0**. Flagged for the parent's re-audit decision rather than hidden.
2. **One `#c9a227` remains** — the COE alert-strip yellow (semantic alert color, see F-2). If the parent wants a literal zero-grep, it can be swapped to `#C6A15B` in one line, at the cost of remapping an alert color.
3. **Attempted-not-verified:** none — every briefed fix (F-1…F-5, §16, §17) carries computed-style or rect-level proof above. Items the brief did not include were left alone and are NOT claimed here: F-6 rhythm, F-7 button flattening, F-8 reveal (audit marks it UNVERIFIED — do not fix blind), radio dialect beyond gold (§6 cyan accent), 3D chrome quieting (§9), sargazo light-theme cards (§13), Promociones content (owner-gated).
4. Verification ran against the local master-tree origin, not the live edge (which still serves the pre-wave tree until the parent's deploy + purge + pin bump). Live re-verification with the stock scripts is the parent's post-deploy step.
