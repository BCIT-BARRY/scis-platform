---
"scis-platform": minor
---

Added: transactional email with HTML and plain text, a shared branded layout and an address per message type
Added: contact form acknowledgement to the visitor
Added: idempotency keys on contribution receipts
Added: Supabase Auth email templates in `supabase/templates`
Changed: `EMAIL_DOMAIN` replaces `EMAIL_FROM` and sender addresses are derived from it
Added: supporter update emails sent in batches with a `List-Unsubscribe` header and a footer line on how to stop them
Changed: production requires `RESEND_API_KEY`, `EMAIL_DOMAIN` and `SCIS_CONTACT_EMAIL`
Changed: one email address supports an initiative once and is counted once
Changed: the contact form sends one acknowledgement per address every 24 hours
Changed: emails no longer turn text typed by visitors into links or echo visitor names in acknowledgements
Changed: receipts show the Vancouver date and the same reference as the confirmation page
Changed: Supabase Auth emails are limited to one per 60 seconds and passwords need 8 characters
