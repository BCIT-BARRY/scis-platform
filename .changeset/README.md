# SCIS Changesets

Release notes for the SCIS Platform. One changeset per change, merged into `CHANGELOG.md` at release.

## Rules

- Requirement: every PR to `dev` MUST include a changeset.
- Exemptions: Dependabot PRs.
- No release note: `pnpm changeset --empty`.
- Location: `.changeset/<slug>.md`, for example `.changeset/self-host-fonts.md`.
- Count: one or more changesets per PR.
- `CHANGELOG.md`: MUST NOT be edited by hand. The cut PR writes it.

## Create

1. Run: `pnpm changeset`.
2. Package: `scis-platform`.
3. Bump: `patch`, `minor` or `major`.
4. Summary prompt: any one line.
5. Edit the new file into the format below.
6. Check: `node scripts/release/scis-changelog.mjs --check`.

## Format

```md
---
"scis-platform": patch
---

### Fixed

- Builds no longer fail when Google Fonts is unreachable
```

- Frontmatter: `"scis-platform": patch`, `minor` or `major`.
- Headings: `### Added`, `### Changed`, `### Deprecated`, `### Removed`, `### Fixed`, `### Security`.
- Heading order in the file: any. Release notes use the order above.
- Entries: one `- ` bullet per change, under a heading.
- Entry text: the outcome a user sees, no trailing period.
- Capitalization: first letter capitalized automatically at release.

## Bumps

| Bump    | Use for                                       |
| ------- | --------------------------------------------- |
| `patch` | Fixes, copy changes, internal changes         |
| `minor` | New features, new pages, new behaviour        |
| `major` | Breaking changes to URLs, data or public APIs |

- Release version: the highest bump across all pending changesets.

## Rejected

| Input                                  | Error                                     |
| -------------------------------------- | ----------------------------------------- |
| `Fixed: text` lines                    | must be a "- " bullet under a ### heading |
| Bullet with no heading above it        | must be a "- " bullet under a ### heading |
| Unknown heading, for example `### Add` | must be ### followed by a known group     |
| Bump with no bullets                   | bump needs at least one entry             |
| Missing `---` frontmatter              | missing frontmatter                       |

## CI

| Check             | Job         | Command                                           |
| ----------------- | ----------- | ------------------------------------------------- |
| Changeset present | `Changeset` | `pnpm changeset status`                           |
| Changeset format  | `Changeset` | `node scripts/release/scis-changelog.mjs --check` |

## Release

| Step | Workflow            | Result                                                         |
| ---- | ------------------- | -------------------------------------------------------------- |
| Cut  | `SCIS Release Cut`  | Changesets consumed, `CHANGELOG.md` and `package.json` updated |
| Ship | `SCIS Release Ship` | Ship PR from `dev` to `main`                                   |
| Tag  | `SCIS Release Tag`  | Git tag and GitHub Release from the `CHANGELOG.md` section     |

## Files

- Parser: `scripts/release/scis-changelog.mjs`.
- `pnpm changeset` wrapper: `scripts/release/scis-changeset.mjs`.
- Config: `.changeset/config.json`.
