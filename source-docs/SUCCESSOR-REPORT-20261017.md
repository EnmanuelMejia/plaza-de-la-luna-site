# Plaza de la Luna — Successor Pass Report (2026-10-17, ~16:05–16:25 EDT)

Site: C:\Hana\plaza-de-la-luna\ (P920) · Live: https://plazadelaluna.com
Backup before this pass: backup-20261017-160624

## 1. Maps trio — DONE, live, verified
Location section now carries a "Cómo llegar / Get directions" block (below the drive-time cards, above the OSM embed, which stays):
- Google Maps: https://www.google.com/maps/dir/?api=1&destination=18.4279366%2C-69.4099935
- Apple Maps: https://maps.apple.com/?daddr=18.4279366,-69.4099935
- Waze: https://waze.com/ul?ll=18.4279366,-69.4099935&navigate=yes
Resolution verified per platform: Apple → 200, final URL maps.apple.com/directions?destination=<pin>; Waze → 200, final waze.com/live-map/directions?navigate=yes&to=ll.<pin>; Google → resolves in a real browser (headless Edge, P920) to a directions route ending at the pin, page title "Your location to Plaza Luna, CHHR+52P, Playa Juan Dolio 21000, Dominican Republic - Google Maps" (datacenter curl gets a 403 bot response on /maps/dir — the link itself is the canonical api=1 form and browser-verified).
A captioned Autovía del Este banner photo (street pack) was added under the map.

## 2. Media-pack integration — DONE for all landed assets
- Street set (9 Commons images, metadata.json in media-pack/street): full site-pipeline derivatives (480/768/1200/1600 × AVIF/WebP/JPG) → new gallery subsection "El camino a la Luna / The Road to the Luna" (6 figures, honest captions; the "roadside entrance" photo is captioned as what it actually shows — the Guayacanes town entrance from the Autovía) + the Location banner. Credits in footer with authors/licenses (Максим Улитин CC BY 3.0; Markocortesa2 CC BY 4.0; Ll1324 CC0).
- 3D logo (media-pack/logo): front render integrated in the footer brand block (512/1024 srcset). Spin video not yet landed (frames only).
- Entrance-sign treatment (media-pack/sign): composited 3D-logo-on-sign master integrated in the main gallery, captioned as a brand treatment over the owner's real photo. Note: the sign is photographed edge-on at night, so the logo reads subtly; sign-detail-crop.jpg in the pack shows it closer.
- Surroundings (media-pack/surroundings): the 4 genuinely new assets integrated as gallery subsection "San Pedro y su malecón / San Pedro and Its Malecón": Malecón de SPM (Magserie23, CC BY-SA 4.0), Catedral San Pedro Apóstol + Monumento a los Padres Patrios (Mariordo, CC BY-SA 4.0), Dominican coconut sweets (MabelLemoniel, CC BY-SA 4.0) — credits verified from the Commons file pages via API and printed in the footer. Duplicates of already-live beach/street images were NOT re-added.
- NOT landed yet (media lane): services bucket empty (no Farmacia Carol / supermarket asset); 9 surroundings candidates failed on Wikimedia HTTP 429 (malecón aerials ×2, malecón waves, SPM sunset, cathedral front, Deligné + Cultura monuments, Edificio Morey, Calle Sánchez, Higuamo bridge); 2 motion videos exist in the pack (public-beach 1280/1920, beachfront-strip 1920) but duplicate the existing gallery videos' subjects.

## 3. Defect found + fixed: stale-asset version pin
First render checks showed the new ES/EN keys NOT applying: browsers were executing the OLD app.js. Root cause: index.html pins assets with ?v=20261017r5 and Cloudflare caches versioned static URLs (max-age 14400) — the r5 cache entry predated the edit. Fix per the site's own convention: bumped app.js → r6 (then r7 when it changed again) and styles.css → r6 in index.html. After the bump, rendered EN reads "Get directions", "Guayacanes entrance from the Autovía del Este", "The Road to the Luna" — proven in-page. RULE FOR ALL FUTURE PASSES: any edit to a versioned asset MUST bump its ?v= tag in index.html or the change silently does not reach visitors.

## 4. Verification (rendered, live)
- i18n guard: zero raw keys visible in ES and EN (every [data-i18n] element's rendered text ≠ its key), both language passes.
- Dark default: fresh profile → data-theme="dark", body bg rgb(8,28,29). ES default on fresh profile.
- Media: all 21 <img> on the page load (naturalWidth > 0 after scroll); responsive selection picks AVIF at correct widths.
- Portal click-through: demo login (residente@plazadelaluna.do / demo123) → dashboard renders, balance RD$ 8,925 (seeded demo ledger), pay + admin panels screenshotted.
- Zero console errors (bench4 run).

## 5. Benchmark scorecard (pdl_bench.mjs, identical harness; desktop 1600×900 unless noted)
Emotions URL = hodelpa.com Emotions page (measured 15:35), Cap Cana = capcana.com (15:48), PDL post-edit (16:15).

| Category | PDL | Cap Cana | Emotions | Verdict |
|---|---|---|---|---|
| LCP (ms) | 2,416 | 17,668 | 11,080 | PDL ahead of both |
| LCP mobile 390 (ms) | 2,092 | 17,012 | 3,788 | ahead of both |
| TTFB (ms) | 1,640 | 16,311 | 9,329 | ahead of both |
| Total page KB | 4,404 | 5,849 | 2,841 | ahead of Cap; Emo lighter but 76 requests + 11.1 s LCP |
| Requests | 26 | 25 | 76 | ≈tie Cap; ahead Emo |
| OG / Twitter meta | 11 / 4 | 10 / 1 | 6 / 0 | ahead of both |
| JSON-LD entities | 3 (@graph) | 3 blocks | 2 blocks | tie Cap; ahead Emo |
| Title / description (chars) | 51 / 146 | 27 / 146 | 49 / 127 | ahead |
| Alt coverage | 100% | 100% | 96% | tie Cap; ahead Emo |
| Srcset coverage | 94% | 0% | 0% | ahead of both |
| Hero media | 1920×1080 WebM + 1600 AVIF | none detected (478×850 portrait video) | none | ahead |
| Security headers | 6/6, CSP enforcing | 5 present, CSP report-only, no Permissions-Policy | fewer (prior pass) | ahead of Cap |
| Sitemap / robots | 200 / 200 | 301 / 200 | 200 / 200 (corrected) | tie |
| Console errors | 0 | 0 | 1 | ahead Emo; tie Cap |
| Rendered words | 1,079 | 2,742 | 583 | BEHIND Cap Cana — structural: a 6,200-acre destination portal vs one residential community; PDL ahead of Emo. Not chased with padding (truth rule). |
| Small tap targets | 23/40 (58%) | 43/74 (58%) | 26/52 (50%) | tie Cap; ahead Emo |
| Functionality | Resident portal: HOA pay/ledger, docs, passes, listings, commercial, broadcasts (demo mode) | Booking + real-estate portal | Hotel booking | Different structure; PDL wins its own task class |

## 6. Evidence set (C:\Hana\plaza-de-la-luna\shots\)
s3-hero-desktop.png (dark, ES), s2-hero-tablet.png, s2-hero-mobile.png, s2-location-desktop.png, s2-location-mobile.png, s2-location-en.png, s2-gallery-road-desktop.png, s3-gallery-zone.png, s3-footer-logo.png, s2-portal-dashboard.png, s2-portal-pay.png, s2-portal-admin.png, s3-bench-hero-desktop/mobile.png + bench4 JSONs (C:\Hana\bench4_pdl_*.json, bench_cap_*.json, bench_emo_1600.json, bench2_emo_390.json).

## 7. Owner-only gap list (facts only the owner can confirm)
1. On-site amenities truth: pool? gym? 24/7 security/gate staff? assigned/visitor parking? clubhouse/playground? beach-access arrangement? — NONE are published today (truth audit removed every unevidenced claim). Owner confirms → they get listed.
2. Real HOA economics: monthly dues + late-fee policy (portal demo runs on seeded RD$8,500/mo + 5%).
3. Association payment identity: RNC + real bank accounts (Popular/Banreservas/BHD/Scotiabank/Caribe are «placeholders» in js/config.js) + Azul/CardNet merchant contracts + Stripe/PayPal accounts → payments stay in labeled demo mode until supplied.
4. Broadcast providers: Twilio (SMS) and SMTP/Resend (email) credentials — broadcasts currently log "not sent — provider not configured", honestly.
5. Administration email + office hours: site shows administracion@plazadelaluna.do and Lun–Sáb 8:00–5:00, both marked "(provisional)" in the copy.
6. Commercial reality: real business directory entries (names, local #, hours, contacts) + real vacancies (local #, m², rent) — sections live; content is demo-marked samples managed in the portal admin.
7. Real property photography: no aerial/drone, daytime exterior, pool/common-area or unit-interior photos exist in any searched library or licensed source; OneDrive (gucciv12) still unsearched — rclone token expired, owner re-auth on the P920 unlocks it. A 10-minute on-site shoot closes this permanently.
8. Physical entrance sign: does it (or should it) carry the 3D logo physically? The site image is a labeled brand-treatment composite.
9. Residences facts: number of buildings/units, year built, unit mix, HOA rules — none published today.
10. Testimonials: none published (samples removed by the truth audit); real resident quotes required to restore.
11. Owner-only platform items: click the ICANN verification email (domain suspension risk until clicked); Google Search Console verification in his Google session; decide P920 auto-start for server + tunnel (no auto-start configured — a reboot takes the site down until relaunch).
