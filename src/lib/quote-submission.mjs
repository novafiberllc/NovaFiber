import {
  formatAppointmentDate,
  getTimeSlotLabel,
} from "./appointment-scheduling.mjs";
import { MINIMUM_ORDER_CENTS } from "./instant-quote-config.mjs";
import { formatUsd } from "./instant-quote.mjs";
import { businessInfo } from "./business.js";

const FORMSPREE_BASE_URL = "https://formspree.io/f/";
const FORMSPREE_TIMEOUT_MS = 10_000;
const SUBJECT_MAX_LENGTH = 160;
const submissionTimeZone = "America/Chicago";
const formSourceUrl = `${businessInfo.siteUrl}/instant-quote`;

const surfaceLabels = {
  upholstery: "Upholstery",
  carpet: "Carpet",
  other: "Other / Not sure",
};

const problemLabels = {
  stains: "Stains",
  odors: "Odors",
  both: "Stains and odors",
};

const contactPreferenceLabels = {
  phone: "Phone call",
  text: "Text message",
  email: "Email",
};

function normalizeEnvironmentValue(value) {
  let normalized = String(value || "").trim();
  const firstCharacter = normalized[0];
  const lastCharacter = normalized.at(-1);

  if (
    normalized.length >= 2 &&
    (firstCharacter === '"' || firstCharacter === "'") &&
    firstCharacter === lastCharacter
  ) {
    normalized = normalized.slice(1, -1).trim();
  }

  return normalized;
}

function getQuoteSubmissionMode() {
  const configuredMode = normalizeEnvironmentValue(
    process.env.QUOTE_SUBMISSION_MODE,
  ).toLowerCase();

  if (configuredMode === "demo") return "demo";
  if (configuredMode === "live") {
    return getFormspreeEndpoint() ? "live" : "not_configured";
  }

  if (configuredMode) return "not_configured";

  if (
    process.env.NODE_ENV !== "production" ||
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development"
  ) {
    return "demo";
  }

  return "not_configured";
}

function getFormspreeEndpoint(formId = process.env.FORMSPREE_FORM_ID) {
  const normalizedId = normalizeEnvironmentValue(formId);
  if (
    !/^[a-z0-9_-]{4,64}$/i.test(normalizedId) ||
    /^your[_-]?form[_-]?id$/i.test(normalizedId)
  ) {
    return null;
  }

  return `${FORMSPREE_BASE_URL}${normalizedId}`;
}

function cleanSingleLine(value, maxLength = 300) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function formatSubmittedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeStyle: "long",
    timeZone: submissionTimeZone,
  }).format(date);
}

function getPricingSummary(estimate) {
  if (!estimate.hasPricedItems) return "Price Review Required";
  return `From ${formatUsd(estimate.estimatedStartingTotalCents)}`;
}

function buildSubject(quotePayload) {
  const name = cleanSingleLine(quotePayload.contact.fullName, 100) || "Customer";
  return cleanSingleLine(
    `NovaFiber Instant Quote — ${getPricingSummary(quotePayload.estimate)} — ${name}`,
    SUBJECT_MAX_LENGTH,
  );
}

function buildServiceLines(quotePayload) {
  const { estimate, serviceDetails } = quotePayload;
  const lines = [];

  estimate.lineItems.forEach((item, index) => {
    const details = serviceDetails[item.serviceId] || {};
    lines.push(
      `${index + 1}. ${item.serviceName}`,
      `   Type / Variant: ${item.variantName}`,
      `   Quantity: ${item.quantity}`,
      `   Unit Starting Price: ${
        item.requiresReview ? "Price upon review" : formatUsd(item.unitPriceCents)
      }`,
      `   Line Starting Price: ${
        item.requiresReview ? "Price upon review" : formatUsd(item.lineTotalCents)
      }`,
    );

    if (item.serviceId === "pet-stain-odor-removal") {
      lines.push(
        `   Treatment Area Quantity: ${item.quantity}`,
        `   Surface Type: ${surfaceLabels[details.surface] || "Other / Not sure"}`,
        `   Main Concern: ${problemLabels[details.problem] || "Stains and odors"}`,
        "   Pricing Status: Price upon review",
      );
    }

    if (details.notes) {
      lines.push(`   Additional Service Details: ${details.notes}`);
    }
    lines.push("");
  });

  return lines;
}

function buildQuoteMessage(quotePayload) {
  const {
    requestId,
    submittedAt,
    estimate,
    contact,
    serviceAreaStatus,
    attribution,
    pageUrl,
  } = quotePayload;
  const appointmentRequested = Boolean(
    contact.preferredAppointmentDate && contact.preferredTimeSlot,
  );
  const manualPricingItems = estimate.reviewItems.map(
    (item) => `${item.serviceName} — ${item.variantName} × ${item.quantity}`,
  );
  const lines = [
    "NEW NOVAFIBER INSTANT QUOTE REQUEST",
    "",
    "REQUEST INFORMATION",
    `Request ID: ${requestId}`,
    `Submitted: ${formatSubmittedAt(submittedAt)}`,
    `Time Zone: ${submissionTimeZone}`,
    "Submission Mode: LIVE",
    "Source: NovaFiber Instant Quote Calculator",
    "Status: New Request",
    `Page URL: ${pageUrl || "Not provided"}`,
    `Service Area Verification: ${serviceAreaStatus}`,
    "",
    "CUSTOMER INFORMATION",
    `Name: ${contact.fullName}`,
    `Phone: ${contact.phone}`,
  ];

  if (contact.email) lines.push(`Email: ${contact.email}`);
  lines.push(
    `City: ${contact.city}`,
    `ZIP Code: ${contact.zipCode}`,
    `Preferred Contact: ${
      contactPreferenceLabels[contact.contactPreference] || "No preference"
    }`,
    "",
    "PREFERRED APPOINTMENT",
    `Date: ${
      appointmentRequested
        ? formatAppointmentDate(contact.preferredAppointmentDate)
        : "Not provided"
    }`,
    `Time Window: ${
      appointmentRequested
        ? getTimeSlotLabel(contact.preferredTimeSlot)
        : "Not provided"
    }`,
    `Time Zone: ${submissionTimeZone}`,
    "",
    "SERVICE DETAILS",
    "",
    ...buildServiceLines(quotePayload),
    "PRICE SUMMARY",
  );

  estimate.lineItems.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.serviceName} — ${item.variantName} × ${item.quantity}: ${
        item.requiresReview ? "Price upon review" : formatUsd(item.lineTotalCents)
      }`,
    );
  });

  lines.push(
    `Estimated Starting Subtotal: ${
      estimate.hasPricedItems ? formatUsd(estimate.pricedSubtotalCents) : "Not available"
    }`,
    `Minimum Order: ${formatUsd(MINIMUM_ORDER_CENTS)}`,
  );

  if (estimate.minimumAdjustmentCents > 0) {
    lines.push(
      `${estimate.hasReviewItems ? "Provisional Minimum Order Adjustment" : "Minimum Order Adjustment"}: +${formatUsd(estimate.minimumAdjustmentCents)}`,
    );
  }

  lines.push(
    `Estimated Starting Total: From ${formatUsd(estimate.estimatedStartingTotalCents)}`,
    "Currency: USD",
    `Items Requiring Manual Pricing: ${
      manualPricingItems.length ? manualPricingItems.join("; ") : "None"
    }`,
  );

  if (estimate.hasReviewItems) {
    lines.push(
      "Additional treatment pricing is not included and will be confirmed after review.",
    );
  }
  if (estimate.hasReviewItems && (estimate.minimumAdjustmentCents > 0 || !estimate.hasPricedItems)) {
    lines.push("Any minimum order adjustment will be calculated once all service prices are confirmed.");
  }
  lines.push(
    "Final pricing may vary depending on condition and service requirements.",
  );

  if (contact.notes) {
    lines.push("", "ADDITIONAL NOTES", contact.notes);
  }

  lines.push("", "SERVICE AREA", serviceAreaStatus);

  if (Object.keys(attribution).length) {
    lines.push("", "MARKETING SOURCE");
    for (const [key, value] of Object.entries(attribution)) {
      lines.push(`${key}: ${value}`);
    }
  }

  return lines.join("\n");
}

function buildFormspreeFields(quotePayload) {
  const { estimate, contact, serviceDetails, attribution } = quotePayload;
  const fields = {
    subject: buildSubject(quotePayload),
    message: buildQuoteMessage(quotePayload),
    request_id: quotePayload.requestId,
    submitted_at: formatSubmittedAt(quotePayload.submittedAt),
    submission_mode: "LIVE",
    source: "NovaFiber Instant Quote Calculator",
    page_url: quotePayload.pageUrl || "Not provided",
    service_area_status: quotePayload.serviceAreaStatus,
    name: contact.fullName,
    phone: contact.phone,
    city: contact.city,
    zip_code: contact.zipCode,
    preferred_contact:
      contactPreferenceLabels[contact.contactPreference] || "No preference",
    preferred_appointment_date: contact.preferredAppointmentDate
      ? formatAppointmentDate(contact.preferredAppointmentDate)
      : "Not provided",
    preferred_time_window: contact.preferredTimeSlot
      ? getTimeSlotLabel(contact.preferredTimeSlot)
      : "Not provided",
    estimated_starting_subtotal: estimate.hasPricedItems
      ? formatUsd(estimate.pricedSubtotalCents)
      : "Not available",
    minimum_order: formatUsd(MINIMUM_ORDER_CENTS),
    estimated_starting_total: formatUsd(estimate.estimatedStartingTotalCents),
    currency: "USD",
    pricing_status: estimate.hasReviewItems
      ? "Includes items requiring price review"
      : "All selected items have starting prices",
    items_requiring_manual_pricing: estimate.reviewItems.length
      ? estimate.reviewItems
          .map((item) => `${item.serviceName} — ${item.variantName} × ${item.quantity}`)
          .join("; ")
      : "None",
    pricing_disclaimer: estimate.hasReviewItems
      ? "Additional treatment pricing is not included and will be confirmed after review. Final pricing may vary depending on condition and service requirements."
      : "Final pricing may vary depending on condition and service requirements.",
  };

  if (contact.email) fields.email = contact.email;
  if (contact.notes) fields.additional_notes = contact.notes;
  if (estimate.minimumAdjustmentCents > 0) {
    fields.minimum_order_adjustment = formatUsd(estimate.minimumAdjustmentCents);
    if (estimate.hasReviewItems) fields.minimum_order_adjustment_status = "Provisional";
  }

  estimate.lineItems.forEach((item, index) => {
    const prefix = `service_${index + 1}`;
    const details = serviceDetails[item.serviceId] || {};
    fields[`${prefix}_name`] = item.serviceName;
    fields[`${prefix}_variant`] = item.variantName;
    fields[`${prefix}_quantity`] = String(item.quantity);
    fields[`${prefix}_unit_starting_price`] = item.requiresReview
      ? "Price upon review"
      : formatUsd(item.unitPriceCents);
    fields[`${prefix}_line_starting_price`] = item.requiresReview
      ? "Price upon review"
      : formatUsd(item.lineTotalCents);
    if (details.notes) fields[`${prefix}_details`] = details.notes;

    if (item.serviceId === "pet-stain-odor-removal") {
      fields[`${prefix}_surface_type`] =
        surfaceLabels[details.surface] || "Other / Not sure";
      fields[`${prefix}_main_concern`] =
        problemLabels[details.problem] || "Stains and odors";
      fields[`${prefix}_pricing_status`] = "Price upon review";
    }
  });

  Object.assign(fields, attribution);
  return fields;
}

function toUrlEncodedBody(fields) {
  const body = new URLSearchParams();
  for (const [name, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === "") continue;
    body.append(name, String(value));
  }
  return body;
}

async function parseJsonResponse(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function providerErrorMessage(status) {
  if (status === 429) {
    return "Too many requests were received. Please wait a few minutes and try again, or contact NovaFiber directly.";
  }
  if (status >= 500) {
    return "The request service is temporarily unavailable. Please try again later or contact NovaFiber directly.";
  }
  return "Formspree could not accept the request. Review the details and try again, or contact NovaFiber directly.";
}

async function submitLiveQuote(
  quotePayload,
  {
    fetchImpl = globalThis.fetch,
    formId = process.env.FORMSPREE_FORM_ID,
    timeoutMs = FORMSPREE_TIMEOUT_MS,
  } = {},
) {
  const endpoint = getFormspreeEndpoint(formId);
  if (!endpoint || typeof fetchImpl !== "function") {
    return {
      status: "not_configured",
      message: "Live quote delivery is not configured. No request was submitted.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Origin: businessInfo.siteUrl,
        Referer: formSourceUrl,
      },
      body: toUrlEncodedBody(buildFormspreeFields(quotePayload)),
      signal: controller.signal,
    });
    const data = await parseJsonResponse(response);

    if (!response.ok) {
      return {
        status: response.status === 429 ? "rate_limited" : "provider_error",
        httpStatus: response.status,
        message: providerErrorMessage(response.status),
      };
    }

    if (!data || typeof data !== "object" || Array.isArray(data) || data.errors) {
      return {
        status: "delivery_uncertain",
        httpStatus: response.status,
        message:
          "We couldn't confirm whether your request was received. It may have been accepted, so please contact NovaFiber before submitting it again.",
      };
    }

    return { status: "accepted", httpStatus: response.status };
  } catch (error) {
    if (error?.name === "AbortError") {
      return {
        status: "delivery_uncertain",
        message:
          "The request timed out before confirmation. It may have been accepted, so please contact NovaFiber before submitting it again.",
      };
    }

    return {
      status: "network_error",
      message:
        "We couldn't confirm your request was received. Please try again or contact NovaFiber directly.",
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function submitQuote(
  quotePayload,
  { mode = getQuoteSubmissionMode(), ...liveOptions } = {},
) {
  if (mode === "demo") {
    return {
      status: "demo_validated",
      message: "Demo validated. No request was sent or stored.",
    };
  }
  if (mode === "live") return submitLiveQuote(quotePayload, liveOptions);

  return {
    status: "not_configured",
    message: "Live quote delivery is not configured. No request was submitted.",
  };
}

export {
  buildFormspreeFields,
  buildQuoteMessage,
  buildSubject,
  getFormspreeEndpoint,
  getQuoteSubmissionMode,
  normalizeEnvironmentValue,
  submitQuote,
  submitLiveQuote,
};
