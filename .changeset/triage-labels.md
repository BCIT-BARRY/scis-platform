---
"scis-platform": patch
---

Added: issue forms require a priority and an area, and `SCIS Issue Labels` turns the answers into labels
Added: `Labels` check fails PRs to `dev` without one priority label and one area label
Changed: Dependabot PRs are assigned to the maintainer and skip `@types/node` major updates, since the runtime stays on Node.js 24
Changed: label sync keeps labels set by hand on PRs that reference no issue
