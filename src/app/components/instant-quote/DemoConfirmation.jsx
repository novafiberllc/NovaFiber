import { CheckCircle2, RotateCcw } from "lucide-react";
import EstimateSummary from "./EstimateSummary";
import {
  formatAppointmentDate,
  getTimeSlotLabel,
} from "@/lib/appointment-scheduling.mjs";

const contactPreferenceLabels = {
  phone: "Phone call",
  text: "Text message",
  email: "Email",
};

export default function DemoConfirmation({ result, contact, onRestart }) {
  const isLive = result.submissionMode === "live";
  const appointmentRequested = Boolean(
    contact.preferredAppointmentDate && contact.preferredTimeSlot,
  );

  return (
    <section className="text-center" aria-labelledby="confirmation-heading">
      <CheckCircle2 aria-hidden="true" className="mx-auto text-green-700" size={56} />
      <p className="mt-5 text-sm font-bold uppercase tracking-widest text-green-700">
        {isLive ? "Request received" : "Demo only"}
      </p>
      <h3 id="confirmation-heading" className="mt-2 text-3xl font-bold">
        {isLive ? "Your Quote Request Has Been Received!" : "Demo completed successfully"}
      </h3>
      <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-gray-600">
        {isLive
          ? "Thank you! Your cleaning quote request has been received. NovaFiber will review your information and contact you to confirm the details and final pricing."
          : "Your quote was calculated and the form was validated. This is a preview—no request was submitted, stored, or emailed to NovaFiber."}
      </p>
      <div className="mx-auto mt-6 max-w-md rounded-xl border border-gray-200 bg-[#F7F7F7] px-4 py-4">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
          {isLive ? "Request ID" : "Test ID"}
        </p>
        <p className="mt-1 break-all font-mono font-bold text-gray-900">{result.requestId}</p>
      </div>
      {isLive && (
        <dl className="mx-auto mt-6 grid max-w-2xl gap-4 rounded-xl border border-gray-200 bg-white p-5 text-left sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Name</dt>
            <dd className="mt-1 font-medium text-gray-900">{contact.fullName}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Preferred Contact</dt>
            <dd className="mt-1 font-medium text-gray-900">
              {contactPreferenceLabels[contact.contactPreference] || "No preference"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Services</dt>
            <dd className="mt-1 font-medium text-gray-900">
              {result.estimate.lineItems
                .map((item) => `${item.serviceName} (${item.variantName} × ${item.quantity})`)
                .join(", ")}
            </dd>
          </div>
          {appointmentRequested && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">Preferred Appointment</dt>
              <dd className="mt-1 font-medium text-gray-900">
                {formatAppointmentDate(contact.preferredAppointmentDate)}, {getTimeSlotLabel(contact.preferredTimeSlot)}
              </dd>
            </div>
          )}
        </dl>
      )}
      <div className="mt-7 text-left"><EstimateSummary estimate={result.estimate} compact /></div>
      <button type="button" onClick={onRestart} className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded bg-amber-700 px-6 py-3 font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">
        <RotateCcw aria-hidden="true" size={18} /> Start New Quote
      </button>
    </section>
  );
}
