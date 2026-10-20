# Changelog

All notable changes to the SCIS Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0] - 2026-10-19 @ 21:47 PDT

### Added

- Sign up, log in and password reset pages on Supabase Auth
- Dashboard and profile for signed in members
- Link previews with branded images for every page and initiative
- App icons, web manifest, sitemap and robots rules
- Organization structured data for search engines

### Changed

- Security notices link to the password reset page

### Removed

- Unused starter images

### Fixed

- Header Log in and Get started no longer render faded
- Email footer address and contact copy no longer turn into default blue links in Gmail
- The release cut commit is authored by the token owner again, so its squash merge has no bot co-author

## [0.3.0] - 2026-10-19 @ 20:57 PDT

### Added

- Design tokens, type scale and layout shell
- Header, mobile menu, footer and development banner
- Shared UI components for page headers, forms and status tags
- Motion that respects reduced motion settings
- Docs/design.md design reference
- Supabase security notification templates for password, email, phone, sign in method and verification changes
- Data layer with memory and Postgres repositories behind one interface
- Drizzle schema and migrations for Supabase Postgres, with row level security on every table and no table access through the public API
- Supabase Auth sessions, Stripe checkout webhook, Resend email and Google Maps geocoding
- `pnpm db:migrate`, `pnpm db:seed` and local Supabase scripts
- `.env.example` listing every service variable
- Home, how it works, incubator, membership, events, about, contact and legal pages
- Initiatives browse with map and list, search and initiative detail with stage track
- Support, contribute and offer help flows with confirmations
- Resources library and start an initiative page
- Not found and error pages
- Google Maps view for initiatives with a schematic map when no key is set
- CHANGELOG.md version headings carry the cut time in Victoria, and every version links to its compare view
- Transactional email with HTML and plain text, a shared branded layout and an address per message type
- Contact form acknowledgement to the visitor
- Idempotency keys on contribution receipts
- Supabase Auth email templates in `supabase/templates`
- Supporter update emails sent in batches with a `List-Unsubscribe` header and a footer line on how to stop them
- Issue forms require a priority and an area, and `SCIS Issue Labels` turns the answers into labels
- `Labels` check fails PRs to `dev` without one priority label and one area label
- PRs to `dev` take the type, priority and area labels of the issues they reference, or a type label from the PR title when they reference none

### Changed

- Board moves an issue to In Progress only when a PR to `dev` references it, not when the issue is assigned
- Emails use the site design with a receipt summary, copy for each message and dark mode support
- Board moves and label sync read `Closes`, `Fixes` and `Resolves #N` as well as `Refs #N`
- The PR template starts with `Closes #`
- Vercel deploys only `dev` and `main`, so feature, release cut and Dependabot branches build no preview
- 0.1.0 and 0.2.0 headings carry their cut time, read from the commits that wrote them
- The release cut PR opens and updates with its final body, without the default changesets text
- Cut and ship PRs open with Summary, What changed, Issues closed and Test plan sections, the `release` label and the repository owner assigned
- Cut PR title reads `chore(release): cut x.y.z on dev` and ship PR title reads `chore(release): ship x.y.z to main`
- Issue forms are named SCIS Bug report, SCIS Feature request and SCIS Task
- `EMAIL_DOMAIN` replaces `EMAIL_FROM` and sender addresses are derived from it
- Production requires `RESEND_API_KEY`, `EMAIL_DOMAIN` and `SCIS_CONTACT_EMAIL`
- One email address supports an initiative once and is counted once
- The contact form sends one acknowledgement per address every 24 hours
- Emails no longer turn text typed by visitors into links or echo visitor names in acknowledgements
- Receipts show the Vancouver date and the same reference as the confirmation page
- Supabase Auth emails are limited to one per 60 seconds and passwords need 8 characters
- Dependabot skips `@types/node` major updates, since the runtime stays on Node.js 24
- Label sync keeps labels set by hand on PRs that reference no issue
- `SCIS Board` skips the release cut PR, PR edits that leave the body unchanged, and PRs closed without merging
- Vercel builds no preview for release cut and Dependabot branches

### Removed

- Outdated production link from the CHANGELOG.md header

### Security

- HTTP security headers and a Content Security Policy on every route, `X-Powered-By` removed
- `next` 16.3.8 and patched `sharp` and `source-map-js`; Postgres connections require TLS off localhost
- Production on Vercel refuses to start without database, Supabase Auth and Stripe settings
- Site Admin is granted only after email confirmation; webhook records paid sessions only and retries unknown initiatives

## [0.2.0] - 2026-09-30 @ 01:06 PDT

### Added

- `SCIS Board` workflow moving issues across Backlog, In Progress, In Staging and In Production
- Issue forms for bug reports, feature requests and tasks
- PR template with issue reference and test plan
- `P0` to `P3` priority and `area` labels documented
- `Format` quality gate with Prettier
- `Typecheck` quality gate with TypeScript
- `Test` quality gate with Vitest unit and component tests
- `SCIS E2E` workflow with the `E2E` quality gate, Playwright and axe, on promotion to `main` and manual runs
- Dependabot for npm packages and GitHub Actions
- Release flow with `SCIS Release Cut`, `SCIS Release Ship` and `SCIS Release Tag` workflows
- `Changeset` quality gate
- Keep a Changelog sections generated from changesets
- `pnpm changeset` shows the line format and checks new changesets

### Changed

- `SCIS CI` workflow runs each quality gate as its own job behind the aggregate `Validate` quality gate
- `SCIS CI` workflow runs on PRs to `dev` only, no push runs
- Workflow actions pinned to commit SHAs with minimal token permissions
- Node.js pinned to 24 via `engines`

### Fixed

- Cut PR title shows the version and the body shows only its release notes

## [0.1.0] - 2026-09-23 @ 21:38 PDT

### Added

- Initial SCIS platform foundation
- Next.js, React, and TypeScript application
- pnpm package management
- ESLint validation
- GitHub Actions CI workflow
- Protected `dev` and `main` branch workflow
- Vercel staging and production deployment pipeline
- Initial SCIS platform page
- SCIS site and Open Graph metadata

[0.4.0]: https://github.com/BCIT-BARRY/scis-platform/compare/0.3.0...0.4.0
[0.3.0]: https://github.com/BCIT-BARRY/scis-platform/compare/0.2.0...0.3.0
[0.2.0]: https://github.com/BCIT-BARRY/scis-platform/compare/0.1.0...0.2.0
[0.1.0]: https://github.com/BCIT-BARRY/scis-platform/releases/tag/0.1.0
