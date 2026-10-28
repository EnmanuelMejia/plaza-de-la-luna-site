# Plaza de la Luna — Website Source (Origin)

Private source mirror of the Plaza de la Luna property website (plazadelaluna.com),
recovered from the P920 workstation origin tree (`C:\Hana\plaza-de-la-luna\public` —
the tree served by the origin on port 8899) and uploaded 2026-10-28 under the estate
GitHub charter (owner order: all projects to GitHub, private).

Plaza de la Luna is the owner's personal property asset in Guayacanes, Juan Dolio,
San Pedro de Macorís, Dominican Republic. This repository is a source backup of the
property's own website. It is not a commercial listing.

Layout:
- Site pages, styles, scripts and media at the repository root (the served origin tree).
- `source-docs/` — build reports and helper scripts from the origin working directory.

Exclusions (local-only remainders):
- Four hero video files exceed GitHub's 100 MB per-file limit and cannot ride this
  route without Git LFS: `assets/video/property-hero2_5120.mp4`,
  `assets/video/property-hero2-hdr_5120.mp4`, `assets/video/property-hero2_2560.mp4`,
  `assets/video/property-hero2_5120.webm`.
- `js/config.js` was excluded by the pre-push secret scan (payment-processor
  credential-assignment fields; the file remains in the origin tree only).
- The wider origin working tree (raw aerial frame sequences, dated backup folders,
  QA verification artifacts, owner media masters — ~145 GB) is not part of the site
  source and remains on the host.
