import InstantQuoteWizard from "@/app/components/instant-quote/InstantQuoteWizard";
import InstantQuoteContent from "@/app/components/instant-quote/InstantQuoteContent";
import Hero from "@/app/components/shared/Hero";
import { businessInfo } from "@/lib/business";
import { normalizeInitialService } from "@/lib/quote-selection.mjs";
import { getQuoteSubmissionMode } from "@/lib/quote-submission.mjs";

const canonicalUrl = `${businessInfo.siteUrl}/instant-quote`;
const metadataDescription =
  "Build a transparent starting estimate for NovaFiber upholstery, mattress and carpet cleaning services in the Chicago suburbs.";

export const metadata = {
  title: "Instant Cleaning Estimate | NovaFiber",
  description: metadataDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: "Instant Cleaning Estimate | NovaFiber",
    description: metadataDescription,
    url: canonicalUrl,
    type: "website",
  },
};

export default async function InstantQuotePage({ searchParams }) {
  const params = await searchParams;
  const requestedService = String(params?.service || "");
  const initialService = normalizeInitialService(requestedService);
  const submissionMode = getQuoteSubmissionMode();

  return (
    <>
      <Hero title="Get Your Instant Cleaning Cost Estimate" />

      <section
        id="quote-calculator"
        aria-labelledby="instant-quote-heading"
        className="w-full max-w-360 scroll-mt-6 bg-white px-5 py-10 sm:px-10 md:px-20 desktop:py-20"
      >
        <div className="mx-auto w-full">
          <div className="mb-8 max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Instant quote calculator
            </p>
            <h2 id="instant-quote-heading" className="mt-2 text-3xl font-bold sm:text-4xl">
              Build Your Personalized Cleaning Estimate
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-gray-600">
              Select your cleaning services and get a personalized starting estimate in just a few steps.
            </p>
          </div>
          <InstantQuoteWizard
            initialService={initialService}
            submissionMode={submissionMode}
          />
        </div>
      </section>

      <InstantQuoteContent />
    </>
  );
}
