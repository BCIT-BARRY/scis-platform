# SCIS Platform

Web platform for the Sharing and Circular Innovations Society (SCIS), developed by BCIT Computer Information Technology students as part of ACIT 3900.

## Status

Active development.

## Tech Stack

- Next.js
- React
- TypeScript
- pnpm
- ESLint
- Prettier
- Vitest
- Playwright
- Supabase Postgres and Auth
- Drizzle ORM
- Stripe
- Resend
- Google Maps

## Requirements

- Node.js 24
- pnpm 12.6.0

## Local Development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

- With no services set, data lives in server memory and resets on restart.
- Sample data: `SEED_SAMPLE_DATA=true` in `.env.local`. Development only.

### Database

Requires Docker for the local Supabase stack.

```bash
pnpm supabase:start
pnpm db:migrate
pnpm db:seed
```

- Set `DATABASE_URL` and the Supabase keys printed by `pnpm supabase:start` in `.env.local`.
- User testing: `pnpm db:seed:test` creates six login accounts and their initiatives. See `docs/test-accounts.md`.
- Schema change: edit `lib/db/schema.ts`, then `pnpm db:generate`.
- The app reads and writes only through `DATABASE_URL`. The public Supabase API has no table access.
- Keep "Confirm email" on in Supabase Auth. Emails in `ADMIN_EMAILS` become Site Admins once their email is confirmed.

### Email

Production requires `RESEND_API_KEY`, `EMAIL_DOMAIN` (a domain verified in Resend) and `SCIS_CONTACT_EMAIL`. Addresses come from `lib/email/addresses.ts`.

| Address                 | Sends                                                   |
| ----------------------- | ------------------------------------------------------- |
| `no-reply@EMAIL_DOMAIN` | Account confirmations, initiative notices, contact form |
| `receipts@EMAIL_DOMAIN` | Contribution receipts                                   |
| `support@EMAIL_DOMAIN`  | Reply to address on every message                       |

- Contact form notices to `SCIS_CONTACT_EMAIL` reply to the visitor instead.
- Every message is sent as HTML and plain text and tagged with its category.
- Receipts carry an idempotency key, so webhook retries never send twice.
- A production deploy missing any of the three variables fails the request instead of skipping the email.
- In development without `RESEND_API_KEY`, the app writes emails to the server log.
- The contact form sends one acknowledgement per address every 24 hours. Staff still get every message.
- Supporter update emails are sent in batches of 100. Each carries a signed one click unsubscribe link and `List-Unsubscribe` headers, with `support@EMAIL_DOMAIN` as the mailto fallback.
- The link needs `SESSION_SECRET` in production. Without it the email keeps the mailto only.
- Unsubscribing stores the address in `email_suppressions`, so guests and account holders both stop getting updates.
- Support still turns updates off for anyone who replies with the word unsubscribe.

#### Supabase Auth emails

- Sign up, password reset, security notification and other Supabase Auth emails use the templates in `supabase/templates`.
- Edit the copy in `lib/email/auth-templates.ts` and run `pnpm email:templates`. A test fails if the HTML drifts.
- `supabase/config.toml` applies them to local Supabase only. Its mail viewer catches them.
- The hosted project does not read the repo. Paste each file in the dashboard under Authentication, Email Templates, and copy its subject from `config.toml`.
- Or call the Management API `PATCH /v1/projects/{ref}/config/auth` with the `mailer_subjects_*` and `mailer_templates_*_content` fields, using your own access token.
- No token or secret lives in the repo.
- The hosted project sends them over Resend SMTP from `no-reply@EMAIL_DOMAIN`.
- Local config limits auth emails to one per 60 seconds and requires 8 character passwords, matching the app.

### Payments

Uses a Stripe sandbox while developing. No real money moves.

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook --events checkout.session.completed,checkout.session.async_payment_succeeded,invoice.paid,charge.refunded
```

- Set `STRIPE_SECRET_KEY` (`sk_test_...`, Stripe Dashboard, Developers, API keys) and the `whsec_...` that `stripe listen` prints as `STRIPE_WEBHOOK_SECRET` in `.env.local`.
- Restart `pnpm dev` after changing `.env.local`. Keep `stripe listen` running while testing.
- Test card: `4242 4242 4242 4242`, any future date, any CVC.
- Without `STRIPE_SECRET_KEY`, contributions are recorded as pledges and no card is charged.
- Without `STRIPE_WEBHOOK_SECRET`, one time payments still record from the receipt page, but monthly renewals and refunds do not.
- Comment out `STRIPE_SECRET_KEY` before `pnpm test:e2e`. The E2E tests expect pledge mode.
- Production needs live keys and a live webhook with the same four events at `https://<site>/api/stripe/webhook`.

## Branches

- `dev`: default branch, PR target, `Validate` quality gate.
- `main`: production release, PRs from `dev` only, `E2E` quality gate.
- Ship PR merge method: "Create a merge commit" only.

## Quality Gates

| Quality gate | Workflow     | Runs on      | Local command                  |
| ------------ | ------------ | ------------ | ------------------------------ |
| `Format`     | `SCIS CI`    | PR to `dev`  | `pnpm format:check`            |
| `Lint`       | `SCIS CI`    | PR to `dev`  | `pnpm lint`                    |
| `Typecheck`  | `SCIS CI`    | PR to `dev`  | `pnpm typecheck`               |
| `Test`       | `SCIS CI`    | PR to `dev`  | `pnpm test`                    |
| `Build`      | `SCIS CI`    | PR to `dev`  | `pnpm build`                   |
| `Changeset`  | `SCIS CI`    | PR to `dev`  | `pnpm changeset status`        |
| `Validate`   | `SCIS CI`    | PR to `dev`  | none, requires all gates above |
| `Labels`     | `SCIS Board` | PR to `dev`  | none                           |
| `E2E`        | `SCIS E2E`   | PR to `main` | `pnpm build && pnpm test:e2e`  |

- Manual run: Actions tab, `SCIS E2E`, "Run workflow".
- Formatting fix: `pnpm format`.
- Single suite: `pnpm test:unit`, `pnpm test:component`.
- Unit tests: `*.unit.test.ts`.
- Component tests: `*.component.test.tsx`.
- E2E tests: `e2e/`, run against a production build.
- First E2E run: `pnpm exec playwright install chromium`.
- E2E port: `PORT=3100 pnpm test:e2e`, default 3000.

## Releases

| Step         | Who        | Action                                                   |
| ------------ | ---------- | -------------------------------------------------------- |
| 1. Changeset | PR author  | Runs `pnpm changeset`, picks patch, minor or major       |
| 2. Cut       | Maintainer | Merges the cut PR `SCIS Release Cut` keeps open on `dev` |
| 3. Ship      | Maintainer | Merges the ship PR `SCIS Release Ship` opens to `main`   |
| 4. Tag       | Automatic  | `SCIS Release Tag` creates the tag and GitHub Release    |

- Changeset body: `### Added`, `### Changed`, `### Deprecated`, `### Removed`, `### Fixed` or `### Security` headings, one `- ` bullet per change.
- No release note: `pnpm changeset --empty`.
- Dependabot PRs: no changeset required.

## Issues and Board

Board: [SCIS Platform](https://github.com/users/BCIT-BARRY/projects/8)

| Status        | Moves when                                        |
| ------------- | ------------------------------------------------- |
| Backlog       | Issue opened                                      |
| In Progress   | A PR to `dev` with `Refs #N` or `Closes #N` opens |
| In Staging    | That PR merges to `dev`                           |
| In Production | Release tagged after ship to `main`               |
| Completed     | Maintainer drags the card after production        |

- Issue forms: SCIS Bug report, SCIS Feature request, SCIS Task.
- A PR that completes an issue says `Closes #N`. It links the PR under Development and closes the issue on merge to `dev`.
- A PR with partial work says `Refs #N`.
- Release PRs list the closed issues under Issues closed.
- Priority labels: `P0` critical, `P1` high, `P2` medium, `P3` low.
- Area labels: `area:frontend`, `area:backend`, `area:infra`, `area:docs`.
- Issue forms require both. `SCIS Issue Labels` sets the labels from the answers.
- The `Labels` check requires one priority label and one area label on every PR to `dev`.
- A PR gets them from the issues it references. Add them in the PR sidebar when it references none.
- Dependabot PRs and release PRs are exempt.
