---
"scis-platform": patch
---

### Fixed

- Names must be 2 to 60 letters, with no repeated junk like "aaaa" and no symbols or numbers
- Initiative names, cities, updates, messages and notes reject empty looking text and long runs of one character
- Hidden and zero width characters are stripped from every text field
- Passwords can no longer be only spaces, be the same as the email, or run past 72 bytes
- Emails are limited to 254 characters
- Canadian postal codes reject letters the postal service never uses
- Accounts created straight through Supabase get a cleaned name, capped at 60 characters
