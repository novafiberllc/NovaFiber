import { NextResponse } from "next/server";
import {
  calculateEstimate,
  validateContact,
  validateQuoteConfiguration,
} from "@/lib/instant-quote.mjs";
import { serviceAreas } from "@/lib/service-area";
import { getQuoteSubmissionMode, submitQuote } from "@/lib/quote-submission.mjs";

export const runtime = "nodejs";
const recentDemoSubmissions = new Map();
const duplicateWindowMs = 10 * 60 * 1000;
const maxRequestBytes = 50_000;

function normalizeCity(city) {
  return city.trim().toLowerCase().replace(/,\s*il$/i, "");
}

function getServiceAreaStatus(city) {
  const match = serviceAreas.find(
    (area) => normalizeCity(area) === normalizeCity(city),
  );
  return match ? "listed_general_service_area" : "manual_review_required";
}

function cleanAttribution(rawAttribution) {
  const allowedKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  return Object.fromEntries(
    allowedKeys
      .map((key) => [key, String(rawAttribution?.[key] || "").slice(0, 150)])
      .filter(([, value]) => value),
  );
}

function cleanSingleLine(value, maxLength) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function cleanServiceDetails(rawDetails, estimate) {
  const selectedServiceIds = new Set(
    estimate.lineItems.map((item) => item.serviceId),
  );
  const cleaned = {};

  for (const serviceId of selectedServiceIds) {
    const details = rawDetails?.[serviceId];
    if (!details || typeof details !== "object" || Array.isArray(details)) continue;

    cleaned[serviceId] = {
      notes: String(details.notes || "").trim().slice(0, 500),
    };

    if (serviceId === "pet-stain-odor-removal") {
      cleaned[serviceId].surface = ["upholstery", "carpet", "other"].includes(details.surface)
        ? details.surface
        : "other";
      cleaned[serviceId].problem = ["stains", "odors", "both"].includes(details.problem)
        ? details.problem
        : "both";
    }
  }

  return cleaned;
}

function isDuplicateDemoSubmission(clientSubmissionId) {
  const now = Date.now();
  for (const [id, createdAt] of recentDemoSubmissions) {
    if (now - createdAt > duplicateWindowMs) recentDemoSubmissions.delete(id);
  }
  if (recentDemoSubmissions.has(clientSubmissionId)) return true;
  recentDemoSubmissions.set(clientSubmissionId, now);
  return false;
}

export async function POST(request) {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0];
  if (contentType !== "application/json") {
    return NextResponse.json(
      { message: "Content-Type must be application/json." },
      { status: 415 },
    );
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > maxRequestBytes) {
    return NextResponse.json({ message: "Quote request is too large." }, { status: 413 });
  }

  let body;
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > maxRequestBytes) {
      return NextResponse.json({ message: "Quote request is too large." }, { status: 413 });
    }
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ message: "Invalid JSON request." }, { status: 400 });
  }

  try {
    if (!/^[0-9a-f-]{20,50}$/i.test(String(body.clientSubmissionId || ""))) {
      return NextResponse.json({ message: "Invalid submission identifier." }, { status: 400 });
    }

    const quoteValidation = validateQuoteConfiguration(
      body.selectedServices,
      body.items,
    );
    if (!quoteValidation.isValid) {
      return NextResponse.json(
        { message: quoteValidation.error },
        { status: 400 },
      );
    }

    const estimate = calculateEstimate(body.items);
    const contactValidation = validateContact(body.contact);
    if (!contactValidation.isValid) {
      return NextResponse.json(
        { message: "Review the highlighted contact fields.", errors: contactValidation.errors },
        { status: 400 },
      );
    }

    const mode = getQuoteSubmissionMode();
    const requestId = `NQ-${crypto.randomUUID().split("-")[0].toUpperCase()}`;
    const quotePayload = {
      requestId,
      clientSubmissionId: body.clientSubmissionId,
      submissionMode: mode,
      estimate,
      contact: contactValidation.contact,
      serviceDetails: cleanServiceDetails(body.serviceDetails, estimate),
      serviceAreaStatus: getServiceAreaStatus(contactValidation.contact.city),
      attribution: cleanAttribution(body.attribution),
      pageUrl: cleanSingleLine(body.pageUrl, 300),
      submittedAt: new Date().toISOString(),
    };

    if (mode === "demo") {
      if (isDuplicateDemoSubmission(body.clientSubmissionId)) {
        return NextResponse.json(
          { message: "This demo submission was already processed." },
          { status: 409 },
        );
      }
      const demoResult = await submitQuote(quotePayload, { mode });
      return NextResponse.json({
        status: demoResult.status,
        submissionMode: "demo",
        requestId,
        estimate,
        serviceAreaStatus: quotePayload.serviceAreaStatus,
        message: "Demo validated. No request was sent or stored.",
      });
    }

    if (mode === "live") {
      const startedAt = Date.now();
      const liveResult = await submitQuote(quotePayload, { mode });
      if (liveResult.status === "accepted") {
        return NextResponse.json({
          status: "accepted",
          submissionMode: "live",
          requestId,
          estimate,
          serviceAreaStatus: quotePayload.serviceAreaStatus,
        });
      }

      console.warn("Quote delivery failed", {
        requestId,
        service: "formspree",
        errorType: liveResult.status,
        providerStatus: liveResult.httpStatus,
        durationMs: Date.now() - startedAt,
      });

      const statusByResult = {
        not_configured: 503,
        rate_limited: 429,
        provider_error: liveResult.httpStatus >= 500 ? 502 : 422,
        network_error: 502,
        delivery_uncertain: 504,
      };
      return NextResponse.json(
        {
          status: liveResult.status,
          message: liveResult.message,
        },
        { status: statusByResult[liveResult.status] || 502 },
      );
    }

    return NextResponse.json(
      {
        status: "not_configured",
        message: "Live quote delivery is not configured. No request was submitted.",
      },
      { status: 503 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Invalid quote request." },
      { status: 400 },
    );
  }
}
