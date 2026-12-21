"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ContactForm from "./ContactForm";
import DemoConfirmation from "./DemoConfirmation";
import EstimateSummary from "./EstimateSummary";
import MinimumOrderNotice from "./MinimumOrderNotice";
import QuoteProgress from "./QuoteProgress";
import QuoteReview from "./QuoteReview";
import ServiceDetails from "./ServiceDetails";
import ServiceSelection from "./ServiceSelection";
import WizardNavigation from "./WizardNavigation";
import {
  calculateEstimate,
  validateContact,
  validateQuoteConfiguration,
} from "@/lib/instant-quote.mjs";
import {
  getAvailableAppointmentSlots,
  getBusinessDateTimeParts,
} from "@/lib/appointment-scheduling.mjs";
import {
  createQuoteSelectionState,
  getFirstUnconfiguredService,
  setQuoteItemQuantity,
  setQuoteServiceDetail,
  toggleQuoteService,
} from "@/lib/quote-selection.mjs";
import { trackEvent } from "@/lib/analytics";

const initialContact = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  zipCode: "",
  contactPreference: "",
  preferredAppointmentDate: "",
  preferredTimeSlot: "",
  notes: "",
};

const attributionKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];

export default function InstantQuoteWizard({ initialService = "", submissionMode }) {
  const [step, setStep] = useState(1);
  const [quoteState, setQuoteState] = useState(() =>
    createQuoteSelectionState(initialService),
  );
  const { selectedServices, items, serviceDetails } = quoteState;
  const [openServiceId, setOpenServiceId] = useState(initialService);
  const [detailsFocusRequest, setDetailsFocusRequest] = useState(0);
  const [contact, setContact] = useState(initialContact);
  const [servicesTouched, setServicesTouched] = useState(false);
  const [touchedFields, setTouchedFields] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [stepError, setStepError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [appointmentNotice, setAppointmentNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [attribution, setAttribution] = useState({});
  const startedRef = useRef(false);
  const priceViewedRef = useRef(false);
  const submissionInFlightRef = useRef(false);
  const clientSubmissionIdRef = useRef(null);
  const leadTrackedRef = useRef(false);
  const wizardRef = useRef(null);

  const quoteValidation = useMemo(
    () => validateQuoteConfiguration(selectedServices, items),
    [selectedServices, items],
  );

  const estimate = useMemo(() => {
    if (!items.length) return null;
    try {
      return calculateEstimate(items);
    } catch {
      return null;
    }
  }, [items]);

  const contactValidation = useMemo(() => validateContact(contact), [contact]);
  const availableSlots = useMemo(
    () =>
      contact.preferredAppointmentDate
        ? getAvailableAppointmentSlots(contact.preferredAppointmentDate)
        : [],
    [contact.preferredAppointmentDate],
  );
  const minAppointmentDate = getBusinessDateTimeParts().date;

  const displayedContactErrors = useMemo(() => {
    const errors = { ...serverErrors };
    for (const [name, message] of Object.entries(contactValidation.errors)) {
      if (touchedFields[name]) errors[name] = message;
    }
    return errors;
  }, [contactValidation.errors, serverErrors, touchedFields]);

  const finalRequestIsValid = Boolean(
    quoteValidation.isValid && estimate && contactValidation.isValid,
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const captured = Object.fromEntries(
      attributionKeys
        .map((key) => [key, params.get(key)?.slice(0, 150) || ""])
        .filter(([, value]) => value),
    );

    try {
      const stored = JSON.parse(sessionStorage.getItem("novafiber_quote_utm") || "{}");
      const merged = { ...stored, ...captured };
      sessionStorage.setItem("novafiber_quote_utm", JSON.stringify(merged));
      setAttribution(merged);
    } catch {
      setAttribution(captured);
    }
  }, []);

  function announceStart() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("quote_start", { quote_mode: submissionMode });
  }

  function moveTo(nextStep) {
    setStep(nextStep);
    setStepError("");
    setSubmitError("");
    requestAnimationFrame(() => {
      wizardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      wizardRef.current?.focus({ preventScroll: true });
    });
  }

  function completeStep(nextStep) {
    trackEvent("quote_step_completed", {
      quote_step: step,
      selected_service_count: selectedServices.length,
    });
    moveTo(nextStep);
  }

  function handleToggle(serviceId) {
    announceStart();
    setServicesTouched(true);
    setStepError("");
    setQuoteState((current) => toggleQuoteService(current, serviceId));
  }

  function handleRemoveService(serviceId) {
    const remainingServices = selectedServices.filter((id) => id !== serviceId);
    handleToggle(serviceId);

    if (remainingServices.length === 0) {
      setOpenServiceId("");
      moveTo(1);
      return;
    }

    if (openServiceId === serviceId) {
      setOpenServiceId(remainingServices[0]);
    }
  }

  function handleQuantityChange(serviceId, variantId, quantity) {
    setStepError("");
    setQuoteState((current) =>
      setQuoteItemQuantity(current, serviceId, variantId, quantity),
    );
  }

  function handleDetailsChange(serviceId, field, value) {
    setQuoteState((current) =>
      setQuoteServiceDetail(current, serviceId, field, value),
    );
  }

  function handleContactChange(name, value) {
    setServerErrors((current) => ({ ...current, [name]: undefined }));
    const next = { ...contact, [name]: value };

    if (name === "preferredAppointmentDate") {
      const nextSlots = value ? getAvailableAppointmentSlots(value) : [];
      if (
        contact.preferredTimeSlot &&
        !nextSlots.some((slot) => slot.id === contact.preferredTimeSlot)
      ) {
        next.preferredTimeSlot = "";
        setAppointmentNotice(
          "The previous time window is not available for this date. Please choose another option.",
        );
      } else {
        setAppointmentNotice("");
      }
    }

    if (name === "preferredTimeSlot") setAppointmentNotice("");
    setContact(next);
  }

  function handleContinue(event) {
    event?.preventDefault();
    announceStart();

    if (step === 1 && selectedServices.length) {
      setOpenServiceId(selectedServices[0]);
      completeStep(2);
      return;
    }

    if (step === 2) {
      if (!quoteValidation.isValid) {
        setStepError(quoteValidation.error);
        const invalidServiceId = getFirstUnconfiguredService(
          selectedServices,
          items,
        );
        if (invalidServiceId) {
          setOpenServiceId(invalidServiceId);
          setDetailsFocusRequest((current) => current + 1);
        }
        return;
      }
      completeStep(3);
      if (!priceViewedRef.current && estimate) {
        priceViewedRef.current = true;
        trackEvent("quote_price_viewed", {
          priced_subtotal_cents: estimate.pricedSubtotalCents,
          has_manual_quote: estimate.hasReviewItems,
        });
      }
      return;
    }

    if (step === 3 && estimate) {
      completeStep(4);
      return;
    }

    if (step === 4 && contactValidation.isValid) {
      completeStep(5);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (
      step !== 5 ||
      isSubmitting ||
      submissionInFlightRef.current ||
      !finalRequestIsValid
    ) {
      return;
    }

    const latestQuoteValidation = validateQuoteConfiguration(selectedServices, items);
    const latestContactValidation = validateContact(contact);
    if (!latestQuoteValidation.isValid || !latestContactValidation.isValid) {
      setServerErrors(latestContactValidation.errors);
      setSubmitError(
        latestQuoteValidation.error ||
          "Some request details are no longer valid. Edit them before trying again.",
      );
      return;
    }

    submissionInFlightRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/instant-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientSubmissionId:
            clientSubmissionIdRef.current ||
            (clientSubmissionIdRef.current = crypto.randomUUID()),
          selectedServices,
          items,
          serviceDetails,
          contact: latestContactValidation.contact,
          attribution,
          pageUrl: `${window.location.origin}${window.location.pathname}`,
        }),
      });
      let payload;
      try {
        payload = await response.json();
      } catch {
        throw new Error(
          "We couldn't confirm your request was received. Please try again or contact NovaFiber directly.",
        );
      }

      if (!response.ok) {
        if (payload.errors) setServerErrors(payload.errors);
        throw new Error(
          payload.message ||
            "We couldn't confirm your request was received. Please try again or contact NovaFiber directly.",
        );
      }

      const isAcceptedLive =
        payload.status === "accepted" && payload.submissionMode === "live";
      const isValidatedDemo =
        payload.status === "demo_validated" && payload.submissionMode === "demo";
      if (!isAcceptedLive && !isValidatedDemo) {
        throw new Error(
          "We couldn't confirm your request was received. Please try again or contact NovaFiber directly.",
        );
      }

      trackEvent("quote_step_completed", {
        quote_step: 5,
        quote_mode: payload.submissionMode,
      });
      if (isAcceptedLive && !leadTrackedRef.current) {
        leadTrackedRef.current = true;
        trackEvent("generate_lead", {
          currency: "USD",
          value: payload.estimate.estimatedStartingTotalCents / 100,
          selected_item_count: payload.estimate.lineItems.length,
          has_manual_quote: payload.estimate.hasReviewItems,
        });
      }
      setResult(payload);
      moveTo(6);
    } catch (error) {
      setSubmitError(
        error.message ||
          "We couldn't confirm your request was received. Please try again or contact NovaFiber directly.",
      );
    } finally {
      submissionInFlightRef.current = false;
      setIsSubmitting(false);
    }
  }

  function handleRestart() {
    setStep(1);
    setQuoteState(createQuoteSelectionState());
    setOpenServiceId("");
    setDetailsFocusRequest(0);
    setContact(initialContact);
    setServicesTouched(false);
    setTouchedFields({});
    setServerErrors({});
    setStepError("");
    setSubmitError("");
    setAppointmentNotice("");
    setResult(null);
    startedRef.current = false;
    priceViewedRef.current = false;
    submissionInFlightRef.current = false;
    clientSubmissionIdRef.current = null;
    leadTrackedRef.current = false;
    requestAnimationFrame(() => wizardRef.current?.focus());
  }

  const stepIsValid =
    (step === 1 && selectedServices.length > 0) ||
    (step === 2 && quoteValidation.isValid) ||
    (step === 3 && Boolean(estimate)) ||
    (step === 4 && contactValidation.isValid) ||
    (step === 5 && finalRequestIsValid);

  const finalSubmissionUnavailable =
    step === 5 && !["demo", "live"].includes(submissionMode);
  const continueDisabled =
    (step !== 2 && !stepIsValid) || isSubmitting || finalSubmissionUnavailable;

  return (
    <div
      ref={wizardRef}
      tabIndex={-1}
      className="scroll-mt-6 rounded-3xl border border-gray-200 bg-white p-5 shadow-xl focus:outline-none sm:p-8 desktop:p-10"
    >
      <div className="mb-8">
        <QuoteProgress currentStep={step} />
        {submissionMode !== "live" && (
          <div className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
            submissionMode === "demo"
              ? "border-blue-200 bg-blue-50 text-blue-950"
              : "border-amber-200 bg-amber-50 text-gray-800"
          }`}>
            {submissionMode === "demo"
              ? "DEMO mode: estimates and validation are real, but no request or email will be created."
              : "Live submission is not configured. You can explore the estimate, but the final form cannot be delivered yet."}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {step === 1 && (
          <ServiceSelection
            selectedServices={selectedServices}
            onToggle={handleToggle}
            error={
              stepError ||
              (servicesTouched && selectedServices.length === 0
                ? "Select at least one service to continue."
                : "")
            }
            helperText={
              selectedServices.length || servicesTouched
                ? ""
                : "Select at least one service to enable Continue."
            }
          />
        )}
        {step === 2 && (
          <ServiceDetails
            selectedServices={selectedServices}
            items={items}
            onQuantityChange={handleQuantityChange}
            serviceDetails={serviceDetails}
            onDetailsChange={handleDetailsChange}
            onRemoveService={handleRemoveService}
            openServiceId={openServiceId}
            onToggleService={(serviceId) =>
              setOpenServiceId((current) =>
                current === serviceId ? "" : serviceId,
              )
            }
            focusServiceId={openServiceId}
            focusRequest={detailsFocusRequest}
            estimate={estimate}
            error={stepError}
          />
        )}
        {step === 3 && estimate && (
          <EstimateSummary estimate={estimate} onEdit={() => moveTo(2)} />
        )}
        {step === 4 && (
          <>
            <ContactForm
              contact={contact}
              onChange={handleContactChange}
              onBlur={(name) =>
                setTouchedFields((current) => ({ ...current, [name]: true }))
              }
              errors={displayedContactErrors}
              submitError=""
              availableSlots={availableSlots}
              minDate={minAppointmentDate}
              appointmentNotice={appointmentNotice}
              submissionMode={submissionMode}
            />
            {estimate && <MinimumOrderNotice estimate={estimate} />}
            {!contactValidation.isValid && (
              <p className="mt-4 text-sm font-medium text-red-700" role="status">
                Complete all required fields and any started appointment request to enable Continue.
              </p>
            )}
          </>
        )}
        {step === 5 && estimate && (
          <QuoteReview
            estimate={estimate}
            serviceDetails={serviceDetails}
            contact={contactValidation.contact}
            onEditServices={() => moveTo(1)}
            onEditDetails={() => moveTo(2)}
            onEditContact={() => moveTo(4)}
            submitError={submitError}
            submissionMode={submissionMode}
          />
        )}
        {step === 6 && result && (
          <DemoConfirmation
            result={result}
            contact={contactValidation.contact}
            onRestart={handleRestart}
          />
        )}

        {step < 6 && (
          <WizardNavigation
            step={step}
            disabled={continueDisabled}
            isSubmitting={isSubmitting}
            submissionMode={submissionMode}
            onBack={() => moveTo(step - 1)}
            onContinue={handleContinue}
          />
        )}
      </form>
    </div>
  );
}
