import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateEstimate,
  normalizeQuoteItems,
  validateContact,
  validateQuoteConfiguration,
} from "../src/lib/instant-quote.mjs";
import {
  getAppointmentStartInstant,
  getAvailableAppointmentSlots,
  validateAppointmentRequest,
} from "../src/lib/appointment-scheduling.mjs";
import { buildQuoteReviewData } from "../src/lib/quote-review.mjs";
import {
  createQuoteSelectionState,
  getFirstUnconfiguredService,
  getServiceSelectedQuantity,
  normalizeInitialService,
  setQuoteItemQuantity,
  setQuoteServiceDetail,
  toggleQuoteService,
} from "../src/lib/quote-selection.mjs";
import {
  buildFormspreeFields,
  getFormspreeEndpoint,
  getQuoteSubmissionMode,
  submitLiveQuote,
  submitQuote,
} from "../src/lib/quote-submission.mjs";
import { serviceAreaCities } from "../src/lib/service-area.js";
import { quoteServices } from "../src/lib/instant-quote-config.mjs";

function createLiveQuotePayload({ email = "alex@example.com" } = {}) {
  return {
    requestId: "NQ-ABC12345",
    clientSubmissionId: "11111111-2222-4333-8444-555555555555",
    submissionMode: "live",
    estimate: calculateEstimate([
      { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 },
      { serviceId: "upholstery-cleaning", variantId: "club-chair", quantity: 2 },
      { serviceId: "pet-stain-odor-removal", variantId: "treatment", quantity: 1 },
    ]),
    contact: {
      fullName: "Alex Customer",
      phone: "331-555-0123",
      email,
      city: "Bolingbrook",
      zipCode: "60440",
      contactPreference: "text",
      preferredAppointmentDate: "2027-01-04",
      preferredTimeSlot: "10:00-11:00",
      notes: "Call on arrival",
    },
    serviceDetails: {
      "couch-sofa-cleaning": { notes: "Light fabric" },
      "pet-stain-odor-removal": {
        surface: "carpet",
        problem: "odors",
        notes: "Near entry",
      },
    },
    serviceAreaStatus: "listed_general_service_area",
    attribution: {
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "winter-cleaning",
    },
    pageUrl: "https://novafiber.org/instant-quote",
    submittedAt: "2026-11-24T18:30:00.000Z",
  };
}

function mockFormspreeResponse(status, data, { rawBody } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => rawBody ?? JSON.stringify(data),
  };
}

test("keeps service-area city options in alphabetical order", () => {
  const collator = new Intl.Collator("en-US", { sensitivity: "base" });
  const independentlySorted = [...serviceAreaCities].sort((firstCity, secondCity) =>
    collator.compare(firstCity, secondCity),
  );

  assert.deepEqual(serviceAreaCities, independentlySorted);
  assert.equal(serviceAreaCities[0], "Addison");
  assert.equal(serviceAreaCities.at(-1), "Wheaton");
});

test("starts with no selected services or quote items", () => {
  const state = createQuoteSelectionState();
  assert.deepEqual(state.selectedServices, []);
  assert.deepEqual(state.items, []);
});

test("finds the first selected service that still needs an item", () => {
  const selectedServices = [
    "couch-sofa-cleaning",
    "mattress-cleaning",
    "carpet-cleaning",
  ];
  const items = [
    { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 },
    { serviceId: "carpet-cleaning", variantId: "room", quantity: 2 },
  ];

  assert.equal(
    getFirstUnconfiguredService(selectedServices, items),
    "mattress-cleaning",
  );
  assert.equal(
    getFirstUnconfiguredService(
      selectedServices,
      [
        ...items,
        { serviceId: "mattress-cleaning", variantId: "queen", quantity: 1 },
      ],
    ),
    "",
  );
});

test("sums selected quantities for an accordion service status", () => {
  const items = [
    { serviceId: "carpet-cleaning", variantId: "room", quantity: 2 },
    { serviceId: "carpet-cleaning", variantId: "steps", quantity: 3 },
    { serviceId: "mattress-cleaning", variantId: "queen", quantity: 1 },
  ];

  assert.equal(getServiceSelectedQuantity("carpet-cleaning", items), 5);
  assert.equal(getServiceSelectedQuantity("upholstery-cleaning", items), 0);
});

test("selects services without adding quote items and only prices explicit quantities", () => {
  let state = createQuoteSelectionState();
  state = toggleQuoteService(state, "couch-sofa-cleaning");
  assert.deepEqual(state.selectedServices, ["couch-sofa-cleaning"]);
  assert.deepEqual(state.items, []);

  state = toggleQuoteService(state, "mattress-cleaning");
  assert.deepEqual(state.selectedServices, [
    "couch-sofa-cleaning",
    "mattress-cleaning",
  ]);
  assert.deepEqual(state.items, []);
  assert.equal(validateQuoteConfiguration(state.selectedServices, state.items).isValid, false);

  state = setQuoteItemQuantity(state, "couch-sofa-cleaning", "straight-3-seat-sofa", 1);
  state = setQuoteItemQuantity(state, "mattress-cleaning", "queen", 1);
  assert.equal(validateQuoteConfiguration(state.selectedServices, state.items).isValid, true);
  assert.equal(calculateEstimate(state.items).pricedSubtotalCents, 26000);

  state = toggleQuoteService(state, "couch-sofa-cleaning");
  assert.deepEqual(state.selectedServices, ["mattress-cleaning"]);
  assert.deepEqual(
    state.items.map((item) => item.serviceId),
    ["mattress-cleaning"],
  );
  assert.equal(calculateEstimate(state.items).pricedSubtotalCents, 14000);
});

test("removing an empty service lets the remaining configured service continue", () => {
  let state = createQuoteSelectionState("upholstery-cleaning");
  state = setQuoteItemQuantity(state, "upholstery-cleaning", "ottoman", 1);
  state = toggleQuoteService(state, "mattress-cleaning");
  state = setQuoteServiceDetail(state, "mattress-cleaning", "notes", "Extra details");
  assert.equal(validateQuoteConfiguration(state.selectedServices, state.items).isValid, false);

  state = toggleQuoteService(state, "mattress-cleaning");
  assert.deepEqual(state.selectedServices, ["upholstery-cleaning"]);
  assert.deepEqual(state.serviceDetails, {});
  assert.equal(validateQuoteConfiguration(state.selectedServices, state.items).isValid, true);
  assert.equal(calculateEstimate(state.items).minimumAdjustmentCents, 7500);
});

test("reselecting a removed service starts its quantities at zero again", () => {
  let state = createQuoteSelectionState();
  state = toggleQuoteService(state, "couch-sofa-cleaning");
  state = setQuoteItemQuantity(state, "couch-sofa-cleaning", "loveseat", 2);
  state = toggleQuoteService(state, "couch-sofa-cleaning");
  state = toggleQuoteService(state, "couch-sofa-cleaning");

  assert.deepEqual(state.selectedServices, ["couch-sofa-cleaning"]);
  assert.deepEqual(state.items, []);
});

test("normalizes valid and unknown service URL parameters", () => {
  assert.equal(
    normalizeInitialService("mattress-cleaning"),
    "mattress-cleaning",
  );
  assert.equal(normalizeInitialService("not-a-service"), "");
  const preselectedQuote = createQuoteSelectionState("mattress-cleaning");
  assert.deepEqual(preselectedQuote.selectedServices, ["mattress-cleaning"]);
  assert.deepEqual(preselectedQuote.items, []);
  assert.deepEqual(
    createQuoteSelectionState("not-a-service").selectedServices,
    [],
  );
});

test("keeps different variants unique and updates quantity without duplicates", () => {
  let state = createQuoteSelectionState("couch-sofa-cleaning");
  state = setQuoteItemQuantity(state, "couch-sofa-cleaning", "straight-4-seat-sofa", 1);
  state = setQuoteItemQuantity(
    state,
    "couch-sofa-cleaning",
    "straight-3-seat-sofa",
    2,
  );
  state = setQuoteItemQuantity(
    state,
    "couch-sofa-cleaning",
    "straight-3-seat-sofa",
    3,
  );

  assert.equal(state.items.length, 2);
  assert.equal(
    state.items.find((item) => item.variantId === "straight-3-seat-sofa").quantity,
    3,
  );
  assert.doesNotThrow(() => calculateEstimate(state.items));
});

test("calculates individual sofa and queen mattress regression prices", () => {
  assert.equal(
    calculateEstimate([
      { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 },
    ]).pricedSubtotalCents,
    9900,
  );
  assert.equal(
    calculateEstimate([
      { serviceId: "mattress-cleaning", variantId: "queen", quantity: 1 },
    ]).pricedSubtotalCents,
    14000,
  );
});

test("calculates sofa plus queen mattress", () => {
  const estimate = calculateEstimate([
    { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 },
    { serviceId: "mattress-cleaning", variantId: "queen", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 23900);
  assert.equal(estimate.hasReviewItems, false);
});

test("calculates multiple carpet rooms with integer cents", () => {
  const estimate = calculateEstimate([
    { serviceId: "carpet-cleaning", variantId: "room", quantity: 2 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 8000);
  assert.equal(estimate.minimumAdjustmentCents, 4000);
  assert.equal(estimate.estimatedStartingTotalCents, 12000);
  assert.equal(estimate.lineItems[0].priceSuffix, "per room");
});

test("applies no minimum adjustment when the subtotal meets or exceeds $120", () => {
  for (const quantity of [8, 9]) {
    const estimate = calculateEstimate([
      { serviceId: "carpet-cleaning", variantId: "room", quantity: 2 },
      { serviceId: "upholstery-cleaning", variantId: "upholstered-seat-dining-chair", quantity },
    ]);
    assert.equal(estimate.minimumAdjustmentCents, 0);
    assert.equal(estimate.estimatedStartingTotalCents, 8000 + quantity * 500);
  }
});

test("calculates loveseat plus chair", () => {
  const estimate = calculateEstimate([
    { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 },
    { serviceId: "upholstery-cleaning", variantId: "upholstered-seat-dining-chair", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 10400);
});

test("keeps review-only service out of the priced subtotal", () => {
  const estimate = calculateEstimate([
    { serviceId: "pet-stain-odor-removal", variantId: "treatment", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 0);
  assert.equal(estimate.minimumAdjustmentCents, null);
  assert.equal(estimate.estimatedStartingTotalCents, 12000);
  assert.equal(estimate.hasPricedItems, false);
  assert.equal(estimate.hasReviewItems, true);
  assert.equal(estimate.lineItems[0].lineTotalCents, null);
});

test("marks a mixed estimate as partial", () => {
  const estimate = calculateEstimate([
    { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 },
    { serviceId: "pet-stain-odor-removal", variantId: "treatment", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 9900);
  assert.equal(estimate.minimumAdjustmentCents, 2100);
  assert.equal(estimate.estimatedStartingTotalCents, 12000);
  assert.equal(estimate.hasReviewItems, true);
});

test("rejects unknown variants, duplicates and invalid quantities", () => {
  assert.throws(
    () => normalizeQuoteItems([{ serviceId: "carpet-cleaning", variantId: "fake", quantity: 1 }]),
    /invalid/i,
  );
  assert.throws(
    () => normalizeQuoteItems([
      { serviceId: "carpet-cleaning", variantId: "room", quantity: 1 },
      { serviceId: "carpet-cleaning", variantId: "room", quantity: 1 },
    ]),
    /duplicate/i,
  );
  assert.throws(
    () => normalizeQuoteItems([{ serviceId: "carpet-cleaning", variantId: "room", quantity: -1 }]),
    /quantity/i,
  );
});

test("accepts every shared pricing position in one estimate", () => {
  const items = quoteServices.flatMap((service) =>
    service.variants.map((variant) => ({
      serviceId: service.id,
      variantId: variant.id,
      quantity: 1,
    })),
  );
  const estimate = calculateEstimate(items);

  assert.equal(items.length, 27);
  assert.equal(estimate.lineItems.length, 27);
  assert.equal(estimate.hasReviewItems, true);
  assert.equal(
    estimate.lineItems.find((item) => item.variantId === "steps").unitPriceCents,
    700,
  );
  assert.equal(
    estimate.lineItems.find((item) => item.variantId === "area-rug").unitPriceCents,
    3_500,
  );
});

test("validates common US phone formatting and ZIP+4", () => {
  const result = validateContact({
    fullName: "Alex Customer",
    phone: "+1 (331) 555-0123",
    email: "alex@example.com",
    city: "Bolingbrook",
    zipCode: "60440-1234",
    contactPreference: "text",
  });
  assert.equal(result.isValid, true);
});

test("accepts a manually entered unlisted city and keeps it in the quote review", () => {
  const payload = createLiveQuotePayload();
  const { contact, isValid } = validateContact({
    ...payload.contact,
    city: "  Prestbury  ",
    preferredAppointmentDate: "",
    preferredTimeSlot: "",
  });

  assert.equal(serviceAreaCities.includes("Prestbury"), false);
  assert.equal(isValid, true);
  assert.equal(contact.city, "Prestbury");

  const review = buildQuoteReviewData(payload.estimate, payload.serviceDetails, contact);
  const contactRows = Object.fromEntries(review.contactRows);
  assert.equal(contactRows.City, "Prestbury");
  assert.equal(contactRows["Service Area Verification"], "Manual service-area review required.");
});

test("reports invalid contact fields", () => {
  const result = validateContact({
    fullName: "A",
    phone: "123",
    email: "invalid",
    city: "",
    zipCode: "ABC",
  });
  assert.equal(result.isValid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), [
    "city",
    "email",
    "fullName",
    "phone",
    "zipCode",
  ]);
});

test("validates the selected services and configured quote items together", () => {
  assert.equal(
    validateQuoteConfiguration(
      ["carpet-cleaning"],
      [{ serviceId: "carpet-cleaning", variantId: "room", quantity: 2 }],
    ).isValid,
    true,
  );
  assert.match(
    validateQuoteConfiguration(
      ["carpet-cleaning", "mattress-cleaning"],
      [{ serviceId: "carpet-cleaning", variantId: "room", quantity: 2 }],
    ).error,
    /mattress/i,
  );
  assert.equal(validateQuoteConfiguration([], []).isValid, false);
});

test("returns weekday slots and excludes started same-day windows", () => {
  const now = new Date("2026-01-12T15:30:00.000Z");
  const slots = getAvailableAppointmentSlots("2026-01-12", now);
  assert.equal(slots[0].id, "10:00-11:00");
  assert.equal(slots.at(-1).id, "18:00-19:00");
  assert.equal(slots.some((slot) => slot.id === "09:00-10:00"), false);
});

test("offers and validates appointment windows on Saturday and Sunday", () => {
  const now = new Date("2026-01-12T15:30:00.000Z");
  const weekdaySlotIds = getAvailableAppointmentSlots("2026-01-16", now).map(
    (slot) => slot.id,
  );

  for (const date of ["2026-01-17", "2026-01-18"]) {
    const slots = getAvailableAppointmentSlots(date, now);
    assert.deepEqual(slots.map((slot) => slot.id), weekdaySlotIds);
    assert.equal(validateAppointmentRequest(date, "09:00-10:00", now).isValid, true);
  }
});

test("appointment conversion respects America/Chicago DST", () => {
  assert.equal(
    getAppointmentStartInstant("2026-01-12", "09:00").toISOString(),
    "2026-01-12T15:00:00.000Z",
  );
  assert.equal(
    getAppointmentStartInstant("2026-07-13", "09:00").toISOString(),
    "2026-07-13T14:00:00.000Z",
  );
});

test("appointment request is optional but rejects partial and stale pairs", () => {
  const now = new Date("2026-01-12T15:30:00.000Z");
  assert.equal(validateAppointmentRequest("", "", now).isValid, true);
  assert.equal(
    validateAppointmentRequest("2026-01-13", "", now).isValid,
    false,
  );
  assert.match(
    validateAppointmentRequest("2026-01-12", "09:00-10:00", now).errors
      .preferredTimeSlot,
    /no longer available/i,
  );
});

test("server-style contact validation rechecks appointment availability", () => {
  const result = validateContact(
    {
      fullName: "Alex Customer",
      phone: "+1 (331) 555-0123",
      city: "Bolingbrook",
      zipCode: "60440",
      preferredAppointmentDate: "2026-01-12",
      preferredTimeSlot: "09:00-10:00",
    },
    { now: new Date("2026-01-12T15:30:00.000Z") },
  );
  assert.equal(result.isValid, false);
  assert.match(result.errors.preferredTimeSlot, /no longer available/i);
});

test("review data includes every service, contact field, appointment and area status", () => {
  const estimate = calculateEstimate([
    { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 },
    { serviceId: "pet-stain-odor-removal", variantId: "treatment", quantity: 1 },
  ]);
  const review = buildQuoteReviewData(
    estimate,
    {
      "couch-sofa-cleaning": { notes: "Light fabric" },
      "pet-stain-odor-removal": {
        surface: "carpet",
        problem: "odors",
        notes: "Near entry",
      },
    },
    {
      fullName: "Alex Customer",
      phone: "331-555-0123",
      email: "alex@example.com",
      city: "Bolingbrook",
      zipCode: "60440",
      contactPreference: "text",
      preferredAppointmentDate: "2026-07-13",
      preferredTimeSlot: "09:00-10:00",
      notes: "Call on arrival",
    },
  );

  assert.deepEqual(
    review.services.map((service) => service.id),
    ["couch-sofa-cleaning", "pet-stain-odor-removal"],
  );
  assert.equal(review.contactRows.find(([label]) => label === "Email")[1], "alex@example.com");
  assert.match(
    review.contactRows.find(([label]) => label === "Preferred Appointment Date")[1],
    /July 13, 2026/,
  );
  assert.match(
    review.contactRows.find(([label]) => label === "Service Area Verification")[1],
    /Listed general service area/,
  );
});

test("validates Formspree form IDs without accepting placeholders or full URLs", () => {
  assert.equal(
    getFormspreeEndpoint("abcd1234"),
    "https://formspree.io/f/abcd1234",
  );
  assert.equal(getFormspreeEndpoint("YOUR_FORM_ID"), null);
  assert.equal(getFormspreeEndpoint("https://formspree.io/f/abcd1234"), null);
  assert.equal(getFormspreeEndpoint("bad/id"), null);
});

test("LIVE mode is not configured until a valid Formspree ID exists", () => {
  const previousMode = process.env.QUOTE_SUBMISSION_MODE;
  const previousFormId = process.env.FORMSPREE_FORM_ID;

  try {
    process.env.QUOTE_SUBMISSION_MODE = "live";
    delete process.env.FORMSPREE_FORM_ID;
    assert.equal(getQuoteSubmissionMode(), "not_configured");

    process.env.QUOTE_SUBMISSION_MODE = '  "LIVE"  ';
    process.env.FORMSPREE_FORM_ID = "  'abcd1234'  ";
    assert.equal(getQuoteSubmissionMode(), "live");

    process.env.QUOTE_SUBMISSION_MODE = "demo";
    assert.equal(getQuoteSubmissionMode(), "demo");

    process.env.QUOTE_SUBMISSION_MODE = "liv";
    assert.equal(getQuoteSubmissionMode(), "not_configured");
  } finally {
    if (previousMode === undefined) delete process.env.QUOTE_SUBMISSION_MODE;
    else process.env.QUOTE_SUBMISSION_MODE = previousMode;
    if (previousFormId === undefined) delete process.env.FORMSPREE_FORM_ID;
    else process.env.FORMSPREE_FORM_ID = previousFormId;
  }
});

test("DEMO submission never calls Formspree", async () => {
  let fetchCalls = 0;
  const result = await submitQuote(createLiveQuotePayload(), {
    mode: "demo",
    formId: "abcd1234",
    fetchImpl: async () => {
      fetchCalls += 1;
      throw new Error("DEMO must not call fetch");
    },
  });

  assert.equal(result.status, "demo_validated");
  assert.equal(fetchCalls, 0);
});

test("builds complete Formspree fields from server-calculated quote data", () => {
  const fields = buildFormspreeFields(createLiveQuotePayload());

  assert.equal(fields.request_id, "NQ-ABC12345");
  assert.equal(fields.submission_mode, "LIVE");
  assert.equal(fields.name, "Alex Customer");
  assert.equal(fields.email, "alex@example.com");
  assert.equal(fields.preferred_time_window, "10:00 AM – 11:00 AM");
  assert.equal(fields.utm_source, "google");
  assert.equal(fields.service_1_name, "Couch & Sofa Cleaning");
  assert.equal(fields.service_1_line_starting_price, "$99");
  assert.equal(fields.service_2_quantity, "2");
  assert.equal(fields.service_2_line_starting_price, "$90");
  assert.equal(fields.service_3_line_starting_price, "Price upon review");
  assert.equal(fields.service_3_surface_type, "Carpet");
  assert.equal(fields.service_3_main_concern, "Odors");
  assert.equal(fields.estimated_starting_subtotal, "$189");
  assert.equal(fields.estimated_starting_total, "$189");
  assert.equal(fields.minimum_order_adjustment, undefined);
  assert.match(fields.message, /NEW NOVAFIBER INSTANT QUOTE REQUEST/);
  assert.match(fields.message, /Couch & Sofa Cleaning/);
  assert.match(fields.message, /Unit Starting Price: \$45/);
  assert.match(fields.message, /Treatment Area Quantity: 1/);
  assert.match(fields.message, /Additional treatment pricing is not included/);
  assert.match(fields.message, /utm_campaign: winter-cleaning/);
  assert.match(fields.subject, /From \$189/);
});

test("includes the minimum adjustment and adjusted total in the owner notification", () => {
  const payload = createLiveQuotePayload();
  const sofa = { serviceId: "couch-sofa-cleaning", variantId: "loveseat", quantity: 1 };
  const treatment = { serviceId: "pet-stain-odor-removal", variantId: "treatment", quantity: 1 };
  const priced = buildFormspreeFields({ ...payload, estimate: calculateEstimate([sofa]) });
  assert.equal(priced.estimated_starting_subtotal, "$99");
  assert.equal(priced.minimum_order, "$120");
  assert.equal(priced.minimum_order_adjustment, "$21");
  assert.equal(priced.estimated_starting_total, "$120");
  assert.match(priced.subject, /From \$120/);
  assert.ok(priced.message.includes("Minimum Order Adjustment: +$21"));
  assert.ok(priced.message.includes("Estimated Starting Total: From $120"));

  const mixed = buildFormspreeFields({ ...payload, estimate: calculateEstimate([sofa, treatment]) });
  assert.equal(mixed.minimum_order_adjustment_status, "Provisional");
  assert.ok(mixed.message.includes("once all service prices are confirmed"));

  const manual = buildFormspreeFields({ ...payload, estimate: calculateEstimate([treatment]) });
  assert.equal(manual.minimum_order_adjustment, undefined);
  assert.equal(manual.estimated_starting_total, "$120");
  assert.match(manual.subject, /Price Review Required/);
});

test("omits an optional customer email and sanitizes the email subject", () => {
  const payload = createLiveQuotePayload({ email: "" });
  payload.contact.fullName = `${"A".repeat(200)}\r\nBcc: victim@example.com`;
  const fields = buildFormspreeFields(payload);

  assert.equal("email" in fields, false);
  assert.equal(fields.subject.includes("\r"), false);
  assert.equal(fields.subject.includes("\n"), false);
  assert.ok(fields.subject.length <= 160);
});

test("LIVE submission posts URL-encoded fields to the configured Formspree endpoint", async () => {
  let request;
  const result = await submitLiveQuote(createLiveQuotePayload(), {
    formId: "abcd1234",
    fetchImpl: async (url, options) => {
      request = { url, options };
      return mockFormspreeResponse(200, { ok: true, next: "/thanks" });
    },
  });

  assert.equal(result.status, "accepted");
  assert.equal(request.url, "https://formspree.io/f/abcd1234");
  assert.equal(request.options.method, "POST");
  assert.equal(request.options.headers.Accept, "application/json");
  assert.match(request.options.headers["Content-Type"], /urlencoded/);
  assert.equal(request.options.headers.Origin, "https://novafiber.org");
  assert.equal(
    request.options.headers.Referer,
    "https://novafiber.org/instant-quote",
  );
  assert.ok(request.options.body instanceof URLSearchParams);
  assert.equal(request.options.body.get("request_id"), "NQ-ABC12345");
  assert.equal(request.options.body.get("service_3_pricing_status"), "Price upon review");
});

test("LIVE submission fails closed when the Formspree ID is missing", async () => {
  let fetchCalls = 0;
  const result = await submitLiveQuote(createLiveQuotePayload(), {
    formId: "",
    fetchImpl: async () => {
      fetchCalls += 1;
    },
  });

  assert.equal(result.status, "not_configured");
  assert.equal(fetchCalls, 0);
});

test("maps Formspree validation, rate-limit and server errors", async () => {
  const validation = await submitLiveQuote(createLiveQuotePayload(), {
    formId: "abcd1234",
    fetchImpl: async () =>
      mockFormspreeResponse(422, { errors: [{ message: "Invalid email" }] }),
  });
  const rateLimited = await submitLiveQuote(createLiveQuotePayload(), {
    formId: "abcd1234",
    fetchImpl: async () => mockFormspreeResponse(429, { error: "rate limit" }),
  });
  const serverError = await submitLiveQuote(createLiveQuotePayload(), {
    formId: "abcd1234",
    fetchImpl: async () => mockFormspreeResponse(500, { error: "server" }),
  });

  assert.equal(validation.status, "provider_error");
  assert.equal(validation.httpStatus, 422);
  assert.equal(rateLimited.status, "rate_limited");
  assert.match(rateLimited.message, /wait a few minutes/i);
  assert.equal(serverError.status, "provider_error");
  assert.match(serverError.message, /temporarily unavailable/i);
});

test("does not turn an invalid successful Formspree response into success", async () => {
  const result = await submitLiveQuote(createLiveQuotePayload(), {
    formId: "abcd1234",
    fetchImpl: async () =>
      mockFormspreeResponse(200, null, { rawBody: "<html>unexpected</html>" }),
  });

  assert.equal(result.status, "delivery_uncertain");
  assert.match(result.message, /may have been accepted/i);
});

test("treats a Formspree timeout as ambiguous and does not retry", async () => {
  let fetchCalls = 0;
  const result = await submitLiveQuote(createLiveQuotePayload(), {
    formId: "abcd1234",
    timeoutMs: 5,
    fetchImpl: async (_url, { signal }) => {
      fetchCalls += 1;
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        });
      });
    },
  });

  assert.equal(result.status, "delivery_uncertain");
  assert.equal(fetchCalls, 1);
  assert.match(result.message, /may have been accepted/i);
});
