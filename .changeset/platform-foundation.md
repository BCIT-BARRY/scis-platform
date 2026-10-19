---
"scis-platform": minor
---

Added: data layer with memory and Postgres repositories behind one interface
Added: Drizzle schema and migrations for Supabase Postgres, with row level security on every table and no table access through the public API
Added: Supabase Auth sessions, Stripe checkout webhook, Resend email and Google Maps geocoding
Added: `pnpm db:migrate`, `pnpm db:seed` and local Supabase scripts
Added: `.env.example` listing every service variable
Security: HTTP security headers and a Content Security Policy on every route, `X-Powered-By` removed
Security: `next` 16.3.8 and patched `sharp` and `source-map-js`; Postgres connections require TLS off localhost
Security: production on Vercel refuses to start without database, Supabase Auth and Stripe settings
Security: Site Admin is granted only after email confirmation; webhook records paid sessions only and retries unknown initiatives
