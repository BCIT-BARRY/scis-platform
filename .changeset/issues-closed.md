---
"scis-platform": patch
---

Changed: board moves and label sync read `Closes`, `Fixes` and `Resolves #N` as well as `Refs #N`
Changed: the PR template starts with `Closes #`
Changed: Vercel deploys only `dev` and `main`, so feature, release cut and Dependabot branches build no preview
Removed: outdated production link from the CHANGELOG.md header
Changed: 0.1.0 and 0.2.0 headings carry their cut time, read from the commits that wrote them
