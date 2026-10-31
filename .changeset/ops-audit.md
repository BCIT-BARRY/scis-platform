---
"scis-platform": minor
---

### Added

- Audit logging of page views, clicks, device details and IP address for each visit, stored for devops and security review
- Logging is skipped when the browser sends Do Not Track or Global Privacy Control
- Query strings, tokens and email addresses are removed before anything is stored

### Security

- Typed input values are never recorded, and any page area can opt out with data-ops-ignore
