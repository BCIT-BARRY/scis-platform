# Changelog

All notable changes to the SCIS Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Production: https://scis-platform-steel.vercel.app/

## [0.2.0] - 2026-09-30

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

## [0.1.0] - 2026-09-23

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

[0.2.0]: https://github.com/BCIT-BARRY/scis-platform/compare/0.1.0...0.2.0
[0.1.0]: https://github.com/BCIT-BARRY/scis-platform/releases/tag/0.1.0
