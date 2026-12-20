# NovaFiber Instant Quote

## Files

- `src/app/instant-quote/page.js` provides metadata and the `/instant-quote` page.
- `src/app/components/instant-quote/` contains the wizard UI.
- `src/app/api/instant-quote/route.js` validates and recalculates submissions.
- `src/lib/pricing.mjs` is the single source of service IDs, grouped items, starting prices and price suffixes used by the homepage, service pages and instant quote.
- `src/lib/instant-quote-config.mjs` derives the calculator service and variant configuration from the shared pricing catalog.
- `src/lib/instant-quote.mjs` contains calculation and contact-validation functions shared by client, server and tests.
- `src/lib/appointment-config.mjs` contains the temporary appointment schedule and business timezone.
- `src/lib/appointment-scheduling.mjs` filters and validates appointment requests in `America/Chicago`.
- `src/lib/quote-submission.mjs` selects DEMO/LIVE behavior, formats the owner notification and submits LIVE requests to Formspree.

## Pricing and calculations

All money is stored as integer USD cents. Each priced line is `unitPriceCents × quantity`; the estimate adds only priced lines. A `null` unit price means manual review and is never displayed as `$0`.

The estimate shows the priced services subtotal, any adjustment needed to reach the $120 order minimum, and the resulting starting total. When some prices require review, the adjustment is provisional. For requests with only unpriced services, the minimum is shown and the adjustment is determined after review.

Edit prices or add a service in `src/lib/pricing.mjs`. Use stable service and item IDs and preserve the grouped sections used by the homepage and calculator. The instant quote configuration is derived from this catalog. Add service-specific controls to `ServiceDetails.jsx` only when the service needs details beyond quantity and notes.

## Service area

The city list comes from `src/lib/service-area.js`, shared with `/service-area`. An exact city-list match indicates the general service area only. ZIP codes receive format validation, not invented geographic verification. Unlisted cities remain eligible for manual review.

## Submission modes

Set `QUOTE_SUBMISSION_MODE=demo` locally and in Vercel Preview. DEMO mode validates contact data and service identifiers on the server, recalculates the estimate and returns a test ID. It does not send email, persist personal data or fire `generate_lead`.

Production without an explicit mode safely returns `not_configured`. LIVE mode requires both variables below:

```env
QUOTE_SUBMISSION_MODE=live
FORMSPREE_FORM_ID=YOUR_FORM_ID
```

Use only the identifier from `https://formspree.io/f/YOUR_FORM_ID`, not the full URL. The adapter rejects blank, placeholder and malformed IDs. `FORMSPREE_FORM_ID` is server-only and must not use a `NEXT_PUBLIC_` prefix. If LIVE is selected without a valid ID, the API returns `not_configured` and never shows confirmation.

`.env.example` is documentation only and is not loaded by Next.js. For local use, copy the variable names to `.env.local`, enter the real values there, and restart `npm run dev` or `npm run start`. In Vercel, add the values under Project Settings → Environment Variables, select the intended environments, and redeploy. Enter `live` without surrounding quotes; the adapter also strips accidental matching quotes and whitespace defensively.

The browser always posts to `POST /api/instant-quote`. That route validates the JSON request, checks service IDs and quantities, validates contact and appointment fields, recalculates all prices from the server configuration, creates the request ID and then invokes the adapter. The Formspree endpoint is never exposed through the React component.

The Formspree request uses `application/x-www-form-urlencoded` with `Accept: application/json`. It also sends NovaFiber's canonical `Origin` and `/instant-quote` `Referer`, which allows Formspree's Restrict to Domain check to recognize the server-originated submission. It contains searchable named fields plus a full plain-text `message`. The adapter checks the HTTP status and a valid JSON response. It uses a ten-second timeout and never retries automatically.

### Formspree payload

The named fields include:

- request ID, server submission time in `America/Chicago`, LIVE mode, source, page URL and service-area status;
- customer name, phone, optional email, city, ZIP, preferred contact method, requested date/time and optional notes;
- every service line as separate indexed fields with variant, quantity, unit starting price, line starting price and service-specific details;
- priced subtotal, minimum order, any estimated minimum adjustment, starting total, USD currency, manual-pricing items and pricing disclaimer;
- stored UTM source, medium, campaign, content and term when present;
- `subject`, using `NovaFiber Instant Quote — From $… — Name` or `Price Review Required` when nothing has a starting price;
- `message`, with request, customer, appointment, itemized services, price summary, notes, service-area and marketing sections.

An optional valid customer email is sent in Formspree's standard `email` field so notifications can use it as Reply-To. No made-up email is sent when the field is empty. Target Email remains controlled by the Formspree Dashboard.

### Error behavior

- invalid browser data returns validation errors without calling Formspree;
- a missing or invalid Form ID returns `not_configured`;
- Formspree 4xx rejection keeps the user on Review;
- HTTP 429 shows a wait-and-contact message;
- HTTP 5xx and network failures show a temporary delivery error;
- timeout or an invalid success response is treated as an ambiguous result: the UI does not show success and warns that the request may already have been accepted;
- there is no automatic retry after an ambiguous result.

The submit button and an in-flight ref prevent concurrent clicks in one browser session. There is no durable server-side idempotency store, so retries from another process or browser cannot be guaranteed unique. Provider-error logs contain the request ID, error category, provider status and duration, but not customer contact data or the message body.

## Appointment schedule

The preferred appointment is optional. If either the date or time window is entered, both must be valid. The client filters past dates and already-started same-day slots; the API repeats the check at submission time. Time conversion uses `America/Chicago`, including daylight-saving changes.

The schedule in `src/lib/appointment-config.mjs` offers one-hour windows every day from 9:00 AM to 7:00 PM Chicago time. Customers request a preferred time and NovaFiber confirms availability. Before live launch, the NovaFiber owner must confirm the following.

- operating days and appointment windows;
- weekend availability;
- minimum booking lead time;
- blackout dates and holidays.

After confirmation, update the centralized config and set `isConfirmed` to `true` only when the displayed schedule matches actual operations.

The current UI deliberately keeps the existing SMS/WhatsApp photo workflow instead of presenting a fake upload. Formspree email notification does not by itself guarantee permanent lead recoverability; the Dashboard submission record should be included in operating procedures.

## Analytics

The wizard uses the existing `trackEvent` utility for `quote_start`, `quote_step_completed` and `quote_price_viewed`. Events contain no contact details. UTM values are retained in `sessionStorage` without PII. `generate_lead` fires once, directly after the API confirms an accepted LIVE Formspree request, with currency, estimated value, item count and manual-pricing status. DEMO and failed/ambiguous submissions never generate the lead event. No Meta Pixel ID is configured, so no fictitious Meta Lead event is emitted.

## Formspree Dashboard setup

1. Open the already-created Formspree form and copy its Form Endpoint/Form ID from the Integration page.
2. Confirm the endpoint has the form-ID format `https://formspree.io/f/FORM_ID`; do not use a legacy email-address endpoint.
3. In form settings, verify the Target Email is the intended NovaFiber owner address and that the recipient address is verified.
4. Confirm email notifications are enabled and review spam/notification folders during the controlled test.
5. Review any required-field or workflow rules. Customer email is optional in NovaFiber, so Formspree must not require it.
6. Review Formshield/reCAPTCHA and spam settings. If using Formspree's `_gotcha` honeypot or custom rules later, test them with the server-side adapter before launch.
7. Check the current plan's monthly submission limit and alerting.
8. If Restrict to Domain is enabled, configure `novafiber.org` without a protocol and verify the submission appears in Inbox rather than Spam. The server adapter supplies the canonical NovaFiber `Origin` and `Referer` for this check.
9. Do not enable an autoresponder for this task. Owner notifications are required; customer autoresponses are a separate product decision.

## Vercel configuration

1. In Vercel, open Project Settings → Environment Variables.
2. Add `QUOTE_SUBMISSION_MODE=demo` to Development and Preview.
3. Add `FORMSPREE_FORM_ID` to the environments where controlled LIVE testing is intended.
4. Keep Production in DEMO or unconfigured mode until the owner has completed the checklist below.
5. After approval, set `QUOTE_SUBMISSION_MODE=live` for Production and redeploy. Environment changes do not alter an already-running deployment.
6. Never add the Form ID to `NEXT_PUBLIC_*`, source files or client components. No Formspree API key is required for submissions.

## Local testing

1. Copy `.env.example` to a local `.env.local`, replace the placeholder there, and keep `.env.local` untracked. Editing `.env.example` alone does not configure Next.js.
2. Run `npm run dev` and open `http://localhost:3000/instant-quote`.
3. Verify a preselection such as `/instant-quote?service=mattress-cleaning`.
4. In DEMO, complete all six steps, submit only from Review, and confirm the final screen says no request was submitted or emailed.
5. Run `npm test`, `npm run lint` and `npm run build`.

Automated tests mock `fetch`; they never contact Formspree. They cover the endpoint and payload, optional email, server-derived prices, manual-pricing items, UTM values, subject formatting, success, rejection, 429, 500, invalid responses, missing configuration and timeout behavior.

### Controlled LIVE test

Do not perform this test without the user's explicit approval because it creates a real external submission and notification.

1. Confirm the Formspree Dashboard and Vercel/local variables above.
2. Set `QUOTE_SUBMISSION_MODE=live` and the real `FORMSPREE_FORM_ID`, then start or redeploy Next.js.
3. Open `/instant-quote`, select multiple services including a priced item and, optionally, Pet Stain & Odor Removal.
4. Configure quantities and confirm the displayed estimate.
5. Enter clearly labeled test contact details, then review every field on step 5.
6. Submit once and verify the success/error UI. On timeout, do not immediately resubmit; check the Dashboard first.
7. In Formspree Dashboard → Submissions, verify all named fields and the complete `message`.
8. Verify the Target Email received the owner notification and that Reply-To uses the optional test email when supplied.
9. Confirm `generate_lead` appears only for an accepted LIVE response and only once.
10. Repeat with a mocked provider error and confirm the wizard stays on Review, preserves data and emits no lead event.

If the website shows an accepted request but no notification email arrives, first locate the Request ID in Formspree Dashboard → Submissions. Check Inbox, Spam and Over Limit. A Spam entry usually indicates a Restrict to Domain or filtering issue; an Over Limit entry is stored without sending notifications until it is reprocessed. If the submission is in Inbox, verify the Target Email, notification workflow, recipient verification, mailbox spam/quarantine and Formspree's recipient unblock status. An accepted submission confirms Formspree intake, not downstream inbox delivery.

## Before advertising launch

- confirm the real appointment schedule and set `appointmentConfig.isConfirmed` only after it matches operations;
- complete the controlled LIVE acceptance test and verify notification delivery with the recipient;
- verify Formspree plan limits, spam settings and the behavior of any domain restriction;
- decide whether durable rate limiting, server-side idempotency and a secondary lead store/queue are required for campaign volume;
- monitor the Formspree Dashboard as the source of accepted submissions rather than relying only on inbox delivery.

## Remaining limitations

- There is no durable idempotency store or distributed rate limiter. The client prevents concurrent clicks, but a serverless in-memory map is not presented as production-wide protection.
- Formspree's own spam filtering remains the provider layer. CAPTCHA/Turnstile was not added because it would require a separate UX, credentials and deployment decision.
- No files are uploaded; photo CTAs continue to use the existing SMS/WhatsApp workflow.
- ZIP codes are format-validated only, and final availability always requires review.
- Appointment availability uses a temporary demo schedule that requires owner confirmation before live launch.
