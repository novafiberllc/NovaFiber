import { Pencil } from "lucide-react";
import EstimateSummary from "./EstimateSummary";
import { formatUsd } from "@/lib/instant-quote.mjs";
import { buildQuoteReviewData } from "@/lib/quote-review.mjs";
import { contactLinks } from "@/lib/business";

function EditButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-amber-700 px-4 py-2 font-bold text-amber-800 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
    >
      <Pencil aria-hidden="true" size={17} />
      {children}
    </button>
  );
}

export default function QuoteReview({
  estimate,
  serviceDetails,
  contact,
  onEditServices,
  onEditDetails,
  onEditContact,
  submitError,
  submissionMode,
}) {
  const review = buildQuoteReviewData(estimate, serviceDetails, contact);

  return (
    <section aria-labelledby="quote-review-heading">
      <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
        Final check
      </p>
      <h3 id="quote-review-heading" className="mt-2 text-3xl font-bold">
        Review Your Cleaning Request
      </h3>
      <p className="mt-3 text-gray-600">
        Please review your services, estimated pricing, and contact details before submitting your request.
      </p>

      <div className="mt-8 space-y-6">
        <section aria-labelledby="review-services-heading" className="rounded-2xl border border-gray-300 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h4 id="review-services-heading" className="text-2xl font-bold">Selected Services</h4>
            <div className="flex flex-col gap-2 sm:flex-row">
              <EditButton onClick={onEditServices}>Edit Services</EditButton>
              <EditButton onClick={onEditDetails}>Edit Details</EditButton>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            {review.services.map((service) => (
              <article key={service.id} className="rounded-xl bg-[#F7F7F7] p-4">
                <h5 className="text-lg font-bold text-gray-900">{service.name}</h5>
                <ul className="mt-3 divide-y divide-gray-200">
                  {service.items.map((item) => (
                    <li key={`${item.serviceId}:${item.variantId}`} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto] sm:gap-4">
                      <p className="text-gray-700">
                        {item.variantName} × {item.quantity}
                        {item.unitPriceCents !== null &&
                          ` from ${formatUsd(item.unitPriceCents)} ${item.priceSuffix || "each"}`}
                      </p>
                      <p className="font-bold text-gray-900 sm:text-right">
                        {item.requiresReview
                          ? "Price upon review"
                          : `From ${formatUsd(item.lineTotalCents)}`}
                      </p>
                    </li>
                  ))}
                </ul>
                {service.details.length > 0 && (
                  <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                    {service.details.map(([label, value]) => (
                      <div key={label} className={label === "Additional details" ? "sm:col-span-2" : ""}>
                        <dt className="font-bold text-gray-700">{label}</dt>
                        <dd className="mt-1 break-words text-gray-600">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="review-price-heading" className="rounded-2xl border border-gray-300 bg-white p-5 sm:p-6">
          <h4 id="review-price-heading" className="text-2xl font-bold">Estimated Price</h4>
          <EstimateSummary estimate={estimate} compact summaryOnly />
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            This is a starting estimate. Final pricing may vary based on material, condition, stains, odors, and additional treatment.
          </p>
        </section>

        <section aria-labelledby="review-contact-heading" className="rounded-2xl border border-gray-300 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h4 id="review-contact-heading" className="text-2xl font-bold">Contact Information</h4>
            <EditButton onClick={onEditContact}>Edit Contact Information</EditButton>
          </div>
          <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {review.contactRows.map(([label, value]) => (
              <div key={label} className={label === "Additional Notes" ? "sm:col-span-2" : ""}>
                <dt className="text-sm font-bold uppercase tracking-wide text-gray-500">{label}</dt>
                <dd className="mt-1 break-words text-gray-900">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {submissionMode !== "live" && (
        <div className={`mt-6 rounded-xl border px-4 py-3 text-sm ${submissionMode === "demo" ? "border-blue-200 bg-blue-50 text-blue-950" : "border-amber-200 bg-amber-50 text-gray-800"}`}>
          {submissionMode === "demo"
            ? "Demo mode: No request or email will be sent."
            : "Live submission is not configured. No request can be delivered yet."}
        </div>
      )}
      {submitError && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800" role="alert">
          <p className="font-medium">{submitError}</p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-bold">
            <a className="underline underline-offset-2" href={contactLinks.telephone}>Call NovaFiber</a>
            <a className="underline underline-offset-2" href={contactLinks.sms}>Text NovaFiber</a>
          </div>
        </div>
      )}
    </section>
  );
}
