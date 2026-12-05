import { MINIMUM_ORDER_CENTS } from "@/lib/instant-quote-config.mjs";
import { formatUsd } from "@/lib/instant-quote.mjs";

export default function MinimumOrderNotice({ estimate }) {
  if (estimate?.minimumAdjustmentCents === 0) return null;

  let message = "Any difference will be added if the service total is below the minimum. Set a quantity to calculate your estimate.";

  if (estimate?.minimumAdjustmentCents === null) {
    message = "NovaFiber will confirm your service prices and any adjustment after review.";
  } else if (estimate?.minimumAdjustmentCents > 0) {
    const difference = formatUsd(estimate.minimumAdjustmentCents);
    message = estimate.hasReviewItems
      ? `The estimate includes a provisional ${difference} adjustment. NovaFiber will recalculate it once all service prices are confirmed.`
      : `The ${difference} difference will be added to the final bill if the service total stays below the minimum.`;
  }

  return (
    <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-gray-800" role="status">
      <strong>Minimum order: {formatUsd(MINIMUM_ORDER_CENTS)}.</strong>{" "}
      {message}
    </p>
  );
}
