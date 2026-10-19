---
"scis-platform": patch
---

Changed: `SCIS Board` skips the release cut PR, PR edits that leave the body unchanged, and PRs closed without merging
Changed: Vercel builds no preview for release cut and Dependabot branches
Added: PRs to `dev` take the type, priority and area labels of the issues they reference, or a type label from the PR title when they reference none
