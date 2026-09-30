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

Additional infrastructure and service integrations will be added.

## Requirements

- Node.js 24
- pnpm 12.6.0

## Local Development

```bash
pnpm install
pnpm dev
```

## Branches

- `dev`: default branch, PR target, `Validate` quality gate.
- `main`: production release, PRs from `dev` only, `Promotion source` and `E2E` quality gates.
- Promotion merge method: "Create a merge commit" only.

## Quality Gates

| Quality gate       | Workflow         | Runs on      | Local command                    |
| ------------------ | ---------------- | ------------ | -------------------------------- |
| `Format`           | `SCIS CI`        | PR to `dev`  | `pnpm format:check`              |
| `Lint`             | `SCIS CI`        | PR to `dev`  | `pnpm lint`                      |
| `Typecheck`        | `SCIS CI`        | PR to `dev`  | `pnpm typecheck`                 |
| `Test`             | `SCIS CI`        | PR to `dev`  | `pnpm test`                      |
| `Build`            | `SCIS CI`        | PR to `dev`  | `pnpm build`                     |
| `Validate`         | `SCIS CI`        | PR to `dev`  | none, requires all gates above   |
| `Promotion source` | `SCIS Promotion` | PR to `main` | none, requires head branch `dev` |
| `E2E`              | `SCIS E2E`       | PR to `main` | `pnpm build && pnpm test:e2e`    |

- Manual run: Actions tab, `SCIS E2E`, "Run workflow".
- Formatting fix: `pnpm format`.
- Single suite: `pnpm test:unit`, `pnpm test:component`.
- Unit tests: `*.unit.test.ts`.
- Component tests: `*.component.test.tsx`.
- E2E tests: `e2e/`, run against a production build.
- First E2E run: `pnpm exec playwright install chromium`.
