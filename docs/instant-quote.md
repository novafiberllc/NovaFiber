# NovaFiber Instant Quote

## Files

- `src/app/instant-quote/page.js` provides metadata and the `/instant-quote` page.
- `src/app/components/instant-quote/` contains the wizard UI.
- `src/app/api/instant-quote/route.js` validates and recalculates submissions.
- `src/lib/instant-quote-config.mjs` is the single source of service IDs, variants and starting prices.
- `src/lib/instant-quote.mjs` contains calculation and contact-validation functions shared by client, server and tests.
- `src/lib/appointment-config.mjs` contains the temporary appointment schedule and business timezone.
- `src/lib/appointment-scheduling.mjs` filters and validates appointment requests in `America/Chicago`.
- `src/lib/quote-submission.mjs` selects DEMO/LIVE behavior and is the adapter boundary for a future provider.

## Pricing and calculations

All money is stored as integer USD cents. Each priced line is `unitPriceCents × quantity`; the estimate adds only priced lines. A `null` unit price means manual review and is never displayed as `$0`.

Edit prices or add a service in `src/lib/instant-quote-config.mjs`. Use stable IDs, add its variants, then add any service-specific controls to `ServiceDetails.jsx`. The homepage and service-page price displays read from this same configuration.

## Service area

The city list comes from `src/lib/service-area.js`, shared with `/service-area`. An exact city-list match indicates the general service area only. ZIP codes receive format validation, not invented geographic verification. Unlisted cities remain eligible for manual review.

## Submission modes

Set `QUOTE_SUBMISSION_MODE=demo` locally and in Vercel Preview. DEMO mode validates contact data and service identifiers on the server, recalculates the estimate and returns a test ID. It does not send email, persist personal data or fire `generate_lead`.

Production without an explicit mode safely returns `not_configured`. Setting `QUOTE_SUBMISSION_MODE=live` still returns `not_configured` until `submitLiveQuote()` in `src/lib/quote-submission.mjs` is connected to a real provider.

## Appointment schedule

The preferred appointment is optional. If either the date or time window is entered, both must be valid. The client filters past dates and already-started same-day slots; the API repeats the check at submission time. Time conversion uses `America/Chicago`, including daylight-saving changes.

The current Monday-Friday, 9:00 AM-4:00 PM schedule in `src/lib/appointment-config.mjs` is a **temporary demo configuration**, not confirmed business availability. Saturday and Sunday are closed in the demo configuration so weekday/weekend behavior can be verified. Before live launch, the NovaFiber owner must confirm:

- operating days and appointment windows;
- weekend availability;
- minimum booking lead time;
- blackout dates and holidays.

After confirmation, update the centralized config and set `isConfirmed` to `true` only when the displayed schedule matches actual operations.

For LIVE mode, choose an email provider, implement delivery in the adapter, configure the recipient and API key as server-only environment variables, add durable idempotency/rate limiting and consider persistent lead storage or a queue. Email alone does not guarantee recoverability. The adapter should support attachments later; the current UI deliberately keeps the existing SMS/WhatsApp photo workflow instead of presenting a fake upload.

## Analytics

The wizard uses the existing `trackEvent` utility for `quote_start`, `quote_step_completed` and `quote_price_viewed`. Events contain no contact details. UTM values are retained in `sessionStorage` without PII. `generate_lead` and Meta Lead are reserved for a genuinely accepted LIVE request.

## Local testing

1. Copy safe values from `.env.example` into the local environment if needed.
2. Run `npm run dev` and open `http://localhost:3000/instant-quote`.
3. Verify a preselection such as `/instant-quote?service=mattress-cleaning`.
4. Complete all six steps, submit only from Review, and confirm the final screen says no request was submitted or emailed.
5. Run `npm test`, `npm run lint` and `npm run build`.

## Current demo limitations

- No email provider, database, durable idempotency store, rate limiter or anti-spam service is connected.
- No files are uploaded; photo CTAs continue to use the existing SMS/WhatsApp workflow.
- ZIP codes are format-validated only, and final availability always requires review.
- Appointment availability uses a temporary demo schedule that requires owner confirmation before live launch.
