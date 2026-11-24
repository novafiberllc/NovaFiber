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
  normalizeInitialService,
  setQuoteItemQuantity,
  toggleQuoteService,
} from "../src/lib/quote-selection.mjs";

test("starts with no selected services or quote items", () => {
  const state = createQuoteSelectionState();
  assert.deepEqual(state.selectedServices, []);
  assert.deepEqual(state.items, []);
});

test("selects one service, multiple services and removes a service atomically", () => {
  let state = createQuoteSelectionState();
  state = toggleQuoteService(state, "couch-sofa-cleaning");
  assert.deepEqual(state.selectedServices, ["couch-sofa-cleaning"]);
  assert.equal(state.items.length, 1);

  state = toggleQuoteService(state, "mattress-cleaning");
  assert.deepEqual(state.selectedServices, [
    "couch-sofa-cleaning",
    "mattress-cleaning",
  ]);
  assert.equal(state.items.length, 2);

  state = toggleQuoteService(state, "couch-sofa-cleaning");
  assert.deepEqual(state.selectedServices, ["mattress-cleaning"]);
  assert.deepEqual(
    state.items.map((item) => item.serviceId),
    ["mattress-cleaning"],
  );
  assert.equal(calculateEstimate(state.items).pricedSubtotalCents, 13900);
});

test("reselecting a removed service initializes one non-duplicate item", () => {
  let state = createQuoteSelectionState();
  state = toggleQuoteService(state, "couch-sofa-cleaning");
  state = toggleQuoteService(state, "couch-sofa-cleaning");
  state = toggleQuoteService(state, "couch-sofa-cleaning");

  assert.equal(state.items.length, 1);
  assert.deepEqual(state.items[0], {
    serviceId: "couch-sofa-cleaning",
    variantId: "2-seats",
    quantity: 1,
  });
  assert.doesNotThrow(() => calculateEstimate(state.items));
});

test("normalizes valid and unknown service URL parameters", () => {
  assert.equal(
    normalizeInitialService("mattress-cleaning"),
    "mattress-cleaning",
  );
  assert.equal(normalizeInitialService("not-a-service"), "");
  assert.deepEqual(
    createQuoteSelectionState("mattress-cleaning").selectedServices,
    ["mattress-cleaning"],
  );
  assert.deepEqual(
    createQuoteSelectionState("not-a-service").selectedServices,
    [],
  );
});

test("keeps different variants unique and updates quantity without duplicates", () => {
  let state = createQuoteSelectionState("couch-sofa-cleaning");
  state = setQuoteItemQuantity(
    state,
    "couch-sofa-cleaning",
    "3-seats",
    2,
  );
  state = setQuoteItemQuantity(
    state,
    "couch-sofa-cleaning",
    "3-seats",
    3,
  );

  assert.equal(state.items.length, 2);
  assert.equal(
    state.items.find((item) => item.variantId === "3-seats").quantity,
    3,
  );
  assert.doesNotThrow(() => calculateEstimate(state.items));
});

test("calculates individual sofa and queen mattress regression prices", () => {
  assert.equal(
    calculateEstimate([
      { serviceId: "couch-sofa-cleaning", variantId: "2-seats", quantity: 1 },
    ]).pricedSubtotalCents,
    10900,
  );
  assert.equal(
    calculateEstimate([
      { serviceId: "mattress-cleaning", variantId: "queen", quantity: 1 },
    ]).pricedSubtotalCents,
    12900,
  );
});

test("calculates sofa plus queen mattress", () => {
  const estimate = calculateEstimate([
    { serviceId: "couch-sofa-cleaning", variantId: "2-seats", quantity: 1 },
    { serviceId: "mattress-cleaning", variantId: "queen", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 23800);
  assert.equal(estimate.hasReviewItems, false);
});

test("calculates multiple carpet rooms with integer cents", () => {
  const estimate = calculateEstimate([
    { serviceId: "carpet-cleaning", variantId: "room", quantity: 2 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 10000);
});

test("calculates loveseat plus chair", () => {
  const estimate = calculateEstimate([
    { serviceId: "upholstery-cleaning", variantId: "loveseat", quantity: 1 },
    { serviceId: "upholstery-cleaning", variantId: "chair-barstool", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 10400);
});

test("keeps review-only service out of the priced subtotal", () => {
  const estimate = calculateEstimate([
    { serviceId: "pet-stain-odor-removal", variantId: "treatment", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 0);
  assert.equal(estimate.hasPricedItems, false);
  assert.equal(estimate.hasReviewItems, true);
  assert.equal(estimate.lineItems[0].lineTotalCents, null);
});

test("marks a mixed estimate as partial", () => {
  const estimate = calculateEstimate([
    { serviceId: "couch-sofa-cleaning", variantId: "2-seats", quantity: 1 },
    { serviceId: "pet-stain-odor-removal", variantId: "treatment", quantity: 1 },
  ]);
  assert.equal(estimate.pricedSubtotalCents, 10900);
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
  assert.deepEqual(getAvailableAppointmentSlots("2026-01-17", now), []);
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
    { serviceId: "couch-sofa-cleaning", variantId: "2-seats", quantity: 1 },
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
