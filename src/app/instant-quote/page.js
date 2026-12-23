import Link from "next/link";
import InstantQuoteWizard from "@/app/components/instant-quote/InstantQuoteWizard";
import InstantQuoteContent from "@/app/components/instant-quote/InstantQuoteContent";
import Hero from "@/app/components/shared/Hero";
import { businessInfo } from "@/lib/business";
import { normalizeInitialService } from "@/lib/quote-selection.mjs";
import { getQuoteSubmissionMode } from "@/lib/quote-submission.mjs";

const canonicalUrl = `${businessInfo.siteUrl}/instant-quote`;
const metadataDescription =
  "Get an instant cleaning cost estimate for sofas, upholstery, mattresses and carpets in Bolingbrook and the Chicago suburbs.";
const socialImage = `${businessInfo.siteUrl}/image/instant-quote-og.jpg`;

export const metadata = {
  title: "Cleaning Cost Calculator | NovaFiber",
  description: metadataDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: "Get Your Instant Cleaning Estimate | NovaFiber",
    description:
      "Calculate your estimated cleaning cost in minutes with the NovaFiber online quote calculator.",
    url: canonicalUrl,
    siteName: "NovaFiber",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: socialImage,
        alt: "Professional sofa cleaning by NovaFiber",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cleaning Cost Calculator | NovaFiber",
    description: "Get your instant cleaning cost estimate.",
    images: [socialImage],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: "Cleaning Cost Calculator | NovaFiber",
      description: metadataDescription,
      inLanguage: "en-US",
      isPartOf: { "@id": `${businessInfo.siteUrl}/#website` },
      about: { "@id": businessInfo.businessId },
      breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${businessInfo.siteUrl}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Instant Quote",
          item: canonicalUrl,
        },
      ],
    },
  ],
};

export default async function InstantQuotePage({ searchParams }) {
  const params = await searchParams;
  const requestedService = String(params?.service || "");
  const initialService = normalizeInitialService(requestedService);
  const submissionMode = getQuoteSubmissionMode();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <section className="w-full bg-white pb-10 desktop:pb-20">
        <Hero
          variant="service"
          eyebrow="INSTANT QUOTE"
          title="Get Your Instant Cleaning Cost Estimate"
          description="Select the services and items you need to get a personalized starting estimate in just a few steps."
          primaryAction={{
            label: "Build Instant Estimate",
            href: "#quote-calculator",
            ariaLabel: "Build your instant cleaning estimate",
          }}
          secondaryAction={{
            type: "responsiveQuote",
            label: "Send Photos for a Quote",
          }}
          backgroundImage="/image/hero1.jpg"
          backgroundPosition="center"
          overlay="service"
          breadcrumb={
            <nav aria-label="Breadcrumb" className="text-sm text-white/90">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">&gt;</li>
                <li aria-current="page" className="py-3 text-white">
                  Instant Quote
                </li>
              </ol>
            </nav>
          }
          trustItems={[
            `★ ${businessInfo.googleRating} Google Rating`,
            businessInfo.location.label,
            "Multiple Services in One Estimate",
          ]}
        />
      </section>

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
            <h2
              id="instant-quote-heading"
              className="mt-2 text-3xl font-bold sm:text-4xl"
            >
              Build Your Personalized Cleaning Estimate
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-gray-600">
              Select your cleaning services and get a personalized starting
              estimate in just a few steps.
            </p>
          </div>
          <InstantQuoteWizard
            key={initialService || "all-services"}
            initialService={initialService}
            submissionMode={submissionMode}
          />
        </div>
      </section>

      <InstantQuoteContent />
    </>
  );
}
