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
- `main`: production release, PRs from `dev` only, `E2E` quality gate.
- Ship PR merge method: "Create a merge commit" only.

## Quality Gates

| Quality gate | Workflow   | Runs on      | Local command                  |
| ------------ | ---------- | ------------ | ------------------------------ |
| `Format`     | `SCIS CI`  | PR to `dev`  | `pnpm format:check`            |
| `Lint`       | `SCIS CI`  | PR to `dev`  | `pnpm lint`                    |
| `Typecheck`  | `SCIS CI`  | PR to `dev`  | `pnpm typecheck`               |
| `Test`       | `SCIS CI`  | PR to `dev`  | `pnpm test`                    |
| `Build`      | `SCIS CI`  | PR to `dev`  | `pnpm build`                   |
| `Changeset`  | `SCIS CI`  | PR to `dev`  | `pnpm changeset status`        |
| `Validate`   | `SCIS CI`  | PR to `dev`  | none, requires all gates above |
| `E2E`        | `SCIS E2E` | PR to `main` | `pnpm build && pnpm test:e2e`  |

- Manual run: Actions tab, `SCIS E2E`, "Run workflow".
- Formatting fix: `pnpm format`.
- Single suite: `pnpm test:unit`, `pnpm test:component`.
- Unit tests: `*.unit.test.ts`.
- Component tests: `*.component.test.tsx`.
- E2E tests: `e2e/`, run against a production build.
- First E2E run: `pnpm exec playwright install chromium`.

## Releases

| Step         | Who        | Action                                                   |
| ------------ | ---------- | -------------------------------------------------------- |
| 1. Changeset | PR author  | Runs `pnpm changeset`, picks patch, minor or major       |
| 2. Cut       | Maintainer | Merges the cut PR `SCIS Release Cut` keeps open on `dev` |
| 3. Ship      | Maintainer | Merges the ship PR `SCIS Release Ship` opens to `main`   |
| 4. Tag       | Automatic  | `SCIS Release Tag` creates the tag and GitHub Release    |

- Changeset lines: one per change, starting with `Added:`, `Changed:`, `Deprecated:`, `Removed:`, `Fixed:` or `Security:`.
- No release note: `pnpm changeset --empty`.
- Dependabot PRs: no changeset required.
