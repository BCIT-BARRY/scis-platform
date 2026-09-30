# Changelog

All notable changes to the SCIS Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Production: https://scis-platform-steel.vercel.app/

## [Unreleased]

### Added

- `Format` quality gate: Prettier
- `Typecheck` quality gate: TypeScript
- `Test` quality gate: Vitest unit and component tests
- `SCIS E2E` workflow: `E2E` quality gate, Playwright with axe accessibility checks, on promotion to `main` and manual
- `SCIS Promotion` workflow: `Promotion source` quality gate, `main` PRs from `dev` only
- Dependabot for npm packages and GitHub Actions

### Changed

- `SCIS CI` workflow: each quality gate as its own job behind the aggregate `Validate` quality gate
- `SCIS CI` workflow: PRs to `dev` only, no push runs
- `SCIS CI`, `SCIS E2E` and `SCIS Promotion` workflows: actions pinned to commit SHAs, minimal token permissions
- Node.js pinned to 24 via `engines`

### Fixed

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