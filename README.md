# BhumiMap
Independent free, non-commercial India land-service guidance application. Next.js, TypeScript, Tailwind CSS and Leaflet. This version has **zero approved and verified land-service connections**. An official source page is not a confirmed API connection. Blue Marble imagery from NASA GIBS is real government satellite imagery, not plot-level cadastral data; no fake land boundaries or results are supplied.

## Run locally
npm ci
npm test
npm run build
npm start

## Independent database
Apply `supabase/migrations/202612240001_bhumimap.sql` only in the new dedicated Supabase project. Requires PostGIS and RLS. Configure server-only `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` in Vercel, never public variables or committed files. No citizen credentials, Aadhaar, OTP or payment information is collected. Until DB is available, the app fails closed.

## Connection verification
Each jurisdiction has a registry module. An adapter may register a probe only after written permission, a documented endpoint and a test result independently matched to the official portal. The evidence includes source, permission, proof and verification timestamp. Daily Hobby cron /api/check validates only registered, permitted probes and disables failed or stale results. No scraping or calls to unapproved government websites. The evidence table is private and RLS-enabled.

Sources: [NIC BhuNaksha](https://bhunaksha.nic.in/bhunaksha/implementationstatus.jsp), [DILRMP](https://dilrmp.gov.in/dashboard), [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/). Source terms and access limitations appear in the registry.
