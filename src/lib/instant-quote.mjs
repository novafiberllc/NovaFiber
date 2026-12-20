import {
  MINIMUM_ORDER_CENTS,
  quoteServiceMap,
  quoteServices,
} from "./instant-quote-config.mjs";
import { validateAppointmentRequest } from "./appointment-scheduling.mjs";

const MAX_LINE_ITEMS = quoteServices.reduce(
  (total, service) => total + service.variants.length,
  0,
);
const MAX_QUANTITY = 20;

function formatUsd(cents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function normalizeQuoteItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error("Select at least one service item.");
  }

  if (rawItems.length > MAX_LINE_ITEMS) {
    throw new Error("Too many service items were selected.");
  }

  const seen = new Set();

  return rawItems.map((rawItem) => {
    const serviceId = String(rawItem?.serviceId || "");
    const variantId = String(rawItem?.variantId || "");
    const quantity = Number(rawItem?.quantity);
    const service = quoteServiceMap.get(serviceId);
    const variant = service?.variants.find((item) => item.id === variantId);
    const itemKey = `${serviceId}:${variantId}`;

    if (!service || !variant) {
      throw new Error("One or more selected services are invalid.");
    }

    if (seen.has(itemKey)) {
      throw new Error("Duplicate service items are not allowed.");
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new Error(`Quantity must be between 1 and ${MAX_QUANTITY}.`);
    }

    seen.add(itemKey);
    return { serviceId, variantId, quantity };
  });
}

function calculateEstimate(rawItems) {
  const items = normalizeQuoteItems(rawItems);
  const lineItems = items.map((item) => {
    const service = quoteServiceMap.get(item.serviceId);
    const variant = service.variants.find(
      (candidate) => candidate.id === item.variantId,
    );
    const lineTotalCents =
      variant.unitPriceCents === null
        ? null
        : variant.unitPriceCents * item.quantity;

    return {
      ...item,
      serviceName: service.name,
      variantName: variant.name,
      unitPriceCents: variant.unitPriceCents,
      priceSuffix: variant.suffix,
      lineTotalCents,
      requiresReview: variant.unitPriceCents === null,
    };
  });

  const pricedSubtotalCents = lineItems.reduce(
    (total, item) => total + (item.lineTotalCents || 0),
    0,
  );
  const reviewItems = lineItems.filter((item) => item.requiresReview);
  const hasPricedItems = lineItems.some((item) => !item.requiresReview);

  return {
    lineItems,
    pricedSubtotalCents,
    minimumAdjustmentCents: hasPricedItems
      ? Math.max(0, MINIMUM_ORDER_CENTS - pricedSubtotalCents)
      : null,
    estimatedStartingTotalCents: Math.max(MINIMUM_ORDER_CENTS, pricedSubtotalCents),
    hasPricedItems,
    hasReviewItems: reviewItems.length > 0,
    reviewItems,
  };
}

function validateQuoteConfiguration(selectedServices, rawItems) {
  if (!Array.isArray(selectedServices) || selectedServices.length === 0) {
    return { isValid: false, error: "Select at least one service to continue." };
  }

  const uniqueServices = new Set(selectedServices);
  if (
    uniqueServices.size !== selectedServices.length ||
    selectedServices.some((serviceId) => !quoteServiceMap.has(serviceId))
  ) {
    return { isValid: false, error: "One or more selected services are invalid." };
  }

  try {
    const items = normalizeQuoteItems(rawItems);
    const configuredServices = new Set(items.map((item) => item.serviceId));
    const missingService = selectedServices.find(
      (serviceId) => !configuredServices.has(serviceId),
    );
    const unselectedItem = items.find(
      (item) => !uniqueServices.has(item.serviceId),
    );

    if (missingService) {
      return {
        isValid: false,
        error: `Add at least one ${quoteServiceMap.get(missingService).name} item or remove that service.`,
      };
    }
    if (unselectedItem) {
      return { isValid: false, error: "Remove items that are no longer selected." };
    }
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : "Review the selected services.",
    };
  }

  return { isValid: true, error: "" };
}

function normalizeText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function validateContact(rawContact, { now = new Date() } = {}) {
  const contact = {
    fullName: normalizeText(rawContact?.fullName, 100),
    phone: normalizeText(rawContact?.phone, 30),
    email: normalizeText(rawContact?.email, 150),
    city: normalizeText(rawContact?.city, 100),
    zipCode: normalizeText(rawContact?.zipCode, 10),
    contactPreference: normalizeText(rawContact?.contactPreference, 20),
    preferredAppointmentDate: normalizeText(rawContact?.preferredAppointmentDate, 10),
    preferredTimeSlot: normalizeText(rawContact?.preferredTimeSlot, 20),
    notes: normalizeText(rawContact?.notes, 1500),
  };
  const errors = {};
  const phoneDigits = contact.phone.replace(/\D/g, "");
  const normalizedPhoneDigits =
    phoneDigits.length === 11 && phoneDigits.startsWith("1")
      ? phoneDigits.slice(1)
      : phoneDigits;

  if (contact.fullName.length < 2) errors.fullName = "Enter your full name.";
  if (normalizedPhoneDigits.length !== 10) {
    errors.phone = "Enter a valid 10-digit US phone number.";
  }
  if (!/^\d{5}(?:-\d{4})?$/.test(contact.zipCode)) {
    errors.zipCode = "Enter a valid 5-digit or ZIP+4 code.";
  }
  if (contact.city.length < 2) errors.city = "Enter your city.";
  if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
    errors.email = "Enter a valid email address or leave it blank.";
  }
  if (
    contact.contactPreference &&
    !["phone", "text", "email"].includes(contact.contactPreference)
  ) {
    errors.contactPreference = "Choose a valid contact method.";
  }

  const appointmentValidation = validateAppointmentRequest(
    contact.preferredAppointmentDate,
    contact.preferredTimeSlot,
    now,
  );
  Object.assign(errors, appointmentValidation.errors);

  return { contact, errors, isValid: Object.keys(errors).length === 0 };
}

export {
  MAX_QUANTITY,
  calculateEstimate,
  formatUsd,
  normalizeQuoteItems,
  validateContact,
  validateQuoteConfiguration,
};
