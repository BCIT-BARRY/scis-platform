---
"scis-platform": patch
---

### Security

- Public forms and sign up now carry a hidden trap field and a minimum fill time that turn bots away
- Form posts are limited per address and per email, stored in the database, and fail with a plain message
- Edits to a published initiative stay live, flag it for staff review and alert admins
- A changed city on an initiative is looked up on the map again
- Each person can have at most 3 proposals under review at a time
- Organizers can send one supporter update per initiative per hour
- A supporter is promoted to organizer only after the proposal is saved
