# BhumiMap
Independent free, non-commercial India land-service guidance application. Next.js, TypeScript, Tailwind CSS and Leaflet. This version has **zero approved and verified land-service connections**. An official source page is not a confirmed API connection. Blue Marble imagery from NASA GIBS is real government satellite imagery, not plot-level cadastral data; no fake land boundaries or results are supplied.

## Run locally
npm ci
npm test
npm run build
npm start

## Independent database
Apply `supabase/migrations/202612240001_bhumimap.sql` only in the new dedicated Supabase project. Requires PostGIS and RLS. Configure server-only `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `CRON_SECRET` in Vercel, never public variables or committed files. No citizen credentials, Aadhaar, OTP or payment information is collected. Until DB is available, the app fails closed.

## Connection verification
Each jurisdiction has a registry module. An adapter may register a probe only after written permission, a documented endpoint and a test result independently matched to the official portal. The evidence includes source, permission, proof and verification timestamp. Daily Hobby cron /api/check validates only registered, permitted probes and disables failed or stale results. No scraping or calls to unapproved government websites. The evidence table is private and RLS-enabled.

Sources: [NIC BhuNaksha](https://bhunaksha.nic.in/bhunaksha/implementationstatus.jsp), [DILRMP](https://dilrmp.gov.in/dashboard), [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/). Source terms and access limitations appear in the registry.

## West Bengal open-data pilot
The map uses 41,188 village features from the National Water Data Portal / Survey of India, May 2025 release, downloaded and hashed on 24 December 2026. District files are gzip-compressed and integrity checked against `lib/wb-manifest.json`. `scripts/prepare_wb.py` recreates the derived navigation-only layers from the exact archived source. The 25 m simplification and four-decimal coordinate rounding are **not** legal or surveyed property boundaries. No owner details are loaded. The UI guides users to official portals rather than submitting requests. The local document viewer creates temporary browser object URLs only and does not upload files. API Setu candidates are listed separately, never as connected services.

## India-wide higher-detail map
National state/UT and district navigation uses the open NWDP / Survey of India data. All source and derived hashes are tracked in `lib/admin-manifest.json`. EOxCloudless 2025 provides an explicitly licensed non-commercial Copernicus Sentinel-2 background (~10 m native; overzoom does not create more detail), with NASA GIBS as an overview alternative. See `docs/map-source-audit.md` for reuse and parcel dataset prospects. Official boundaries, village layers and imagery are separate from live land-record access.

Street mode uses OpenStreetMap Standard raster tiles for non-authoritative navigation only, with the owner’s explicit approval and subject to the OSMF tile usage policy. Green Survey of India state/district boundaries are separate, authoritative navigation overlays; any lines or labels within the community basemap are not authoritative. Satellite mode uses EOxCloudless 2025 (~10m native); NASA overview is an alternative.
