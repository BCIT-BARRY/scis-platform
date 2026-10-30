---
"scis-platform": patch
---

### Added

- Email alert to Site Admins when an unhandled server error reaches a visitor, at most one per error each hour
- Scheduled check of the live home, login, signup and reset password pages that opens an issue when one fails
- End to end tests now run on pull requests to dev that change app code, and always on releases
