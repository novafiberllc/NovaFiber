import { AlertCircle, CheckCircle2, Pencil } from "lucide-react";
import { MINIMUM_ORDER_CENTS } from "@/lib/instant-quote-config.mjs";
import { formatUsd } from "@/lib/instant-quote.mjs";

export default function EstimateSummary({
  estimate,
  onEdit,
  compact = false,
  summaryOnly = false,
}) {
  return (
    <section
      aria-labelledby={compact ? undefined : "estimate-heading"}
      aria-label={compact ? "Estimate summary" : undefined}
    >
      {!compact && (
        <>
          <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
            Review before continuing
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <h3 id="estimate-heading" className="text-3xl font-bold">
              Your Estimated Price
            </h3>
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-700 px-4 py-2 font-bold text-amber-800 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                <Pencil aria-hidden="true" size={17} />
                Edit services
              </button>
            )}
          </div>
          <p className="mt-3 text-gray-600">
            Your starting estimate is visible now—no contact details required.
          </p>
        </>
      )}

      <div className={`${compact ? "mt-4" : "mt-7"} overflow-hidden rounded-2xl border border-gray-200 bg-white`}>
        {!summaryOnly && <ul className="divide-y divide-gray-200">
          {estimate.lineItems.map((item) => (
            <li
              key={`${item.serviceId}:${item.variantId}`}
              className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_auto] sm:items-center"
            >
              <div>
                <p className="font-bold text-gray-900">{item.serviceName}</p>
                <p className="mt-1 text-sm text-gray-600">
                  {item.variantName} × {item.quantity}
                  {item.unitPriceCents !== null &&
                    ` from ${formatUsd(item.unitPriceCents)} ${item.priceSuffix || "each"}`}
                </p>
              </div>
              <p className="font-bold text-gray-900 sm:text-right">
                {item.requiresReview
                  ? "Price upon review"
                  : `From ${formatUsd(item.lineTotalCents)}`}
              </p>
            </li>
          ))}
        </ul>}

        <div className="border-t border-gray-200 bg-[#F7F7F7] px-5 py-5">
          {estimate.minimumAdjustmentCents > 0 && (
            <dl className="mb-4 space-y-2 border-b border-gray-200 pb-4 text-sm text-gray-700">
              <div className="flex flex-wrap justify-between gap-x-4">
                <dt>Priced services starting subtotal</dt>
                <dd>From {formatUsd(estimate.pricedSubtotalCents)}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4">
                <dt>
                  {estimate.hasReviewItems ? "Provisional minimum order adjustment" : "Minimum order adjustment"}
                </dt>
                <dd>+{formatUsd(estimate.minimumAdjustmentCents)}</dd>
              </div>
            </dl>
          )}
          {estimate.hasPricedItems ? (
            <div className="flex items-start gap-3">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0 text-amber-700" />
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-gray-600">
                  Estimated starting total
                </p>
                <p className="mt-1 text-3xl font-bold text-gray-900">
                  From {formatUsd(estimate.estimatedStartingTotalCents)}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <AlertCircle aria-hidden="true" className="mt-0.5 shrink-0 text-amber-700" />
              <p className="font-bold text-gray-900">
                Minimum order {formatUsd(MINIMUM_ORDER_CENTS)}. Pricing will be confirmed after review.
              </p>
            </div>
          )}

          {estimate.hasReviewItems && estimate.hasPricedItems && (
            <p className="mt-3 text-sm leading-relaxed text-gray-700">
              Additional treatment pricing is not included and will be confirmed after review.
              {estimate.minimumAdjustmentCents > 0 &&
                " The minimum order adjustment will be recalculated once all service prices are confirmed."}
            </p>
          )}
        </div>
      </div>

      {!compact && (
        <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-relaxed text-gray-700">
          This is a starting estimate. The final price may vary depending on size,
          fabric, condition, stains, odors and any additional treatment required.
        </p>
      )}
    </section>
  );
}
