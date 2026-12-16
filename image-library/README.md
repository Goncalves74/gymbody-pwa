# GymBody Image Library

Independent image catalog, published by the existing GitHub Pages workflow.
No Cloudflare setup or phone configuration is required.

## Maintenance
- Edit `catalog.json`: `index` maps normalized exercise names to source paths, `aliases` maps equivalent names, `codes` maps existing GymBody identifiers.
- Keep the upstream commit pinned. A new source or revision must have explicit redistribution rights and matching exercise/equipment metadata; do not copy arbitrary photos or change an exercise to a similar one.
- `python3 image-library/build.py --check` validates the configuration.
- `python3 image-library/build.py --output /tmp/gymbody-image-library` downloads the pinned archive, copies only listed WebP assets, checks the license, limits size, and generates hashed filenames, `manifest.json`, `coverage.json` and the CC0 license.
- The Pages deploy builds these files in its publication artifact. No generated binary files are committed. A failed build leaves the last successful deployment available.
- Future catalog-only PRs reuse the same workflow; no PWA version bump is required. The application refreshes the manifest when image resolution needs it, at most every 5 minutes, with a cached fallback.
- The resolver preserves local user photos, uses exact identity and aliases, and falls back to existing in-app sources if the central asset is unavailable. PDFs remain exportable with blank image areas if necessary.
- The managed image cache is capped at 5 MiB (payload bytes, not browser overhead); no whole-library download on installation. Existing custom user photos and ordinary browser cache are separate.

## Rights and quality
The mirrored source is Open Exercise Illustrations, CC0-1.0, pinned in catalog.json. Its author describes these as AI-generated and not reviewed by a qualified trainer. Existing mappings and new exact identity matches are not a certification of exercise technique. RepDB is not mirrored: its free license allows in-app use with attribution but prohibits republishing the dataset as a dataset. Preserve existing in-app source attribution. Do not copy Pinterest images without rights.

## Monitoring
The deployment log and public `image-library/coverage.json` report available mappings, file counts, total bytes and missing source paths. Configuration → Biblioteca central de imagens shows current local cache status and provides optional cleanup.
