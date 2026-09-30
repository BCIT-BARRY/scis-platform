---
"scis-platform": minor
---

Added: `Format` quality gate with Prettier
Added: `Typecheck` quality gate with TypeScript
Added: `Test` quality gate with Vitest unit and component tests
Added: `SCIS E2E` workflow with the `E2E` quality gate, Playwright and axe, on promotion to `main` and manual runs
Added: Dependabot for npm packages and GitHub Actions
Changed: `SCIS CI` workflow runs each quality gate as its own job behind the aggregate `Validate` quality gate
Changed: `SCIS CI` workflow runs on PRs to `dev` only, no push runs
Changed: workflow actions pinned to commit SHAs with minimal token permissions
Changed: Node.js pinned to 24 via `engines`
