import Link from "next/link";
import { Calculator } from "lucide-react";
import { quoteServiceMap } from "@/lib/instant-quote-config.mjs";

export default function InstantEstimateLink({ serviceId, className = "" }) {
  if (!quoteServiceMap.has(serviceId)) {
    throw new Error(`Unknown instant quote service: ${serviceId}`);
  }

  return (
    <Link
      href={`/instant-quote?service=${encodeURIComponent(serviceId)}#quote-calculator`}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded bg-amber-700 px-4 py-3 text-center font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700 ${className}`}
    >
      <Calculator aria-hidden="true" size={19} />
      Build Instant Estimate
    </Link>
  );
}
