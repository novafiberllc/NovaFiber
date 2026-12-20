import Link from "next/link";
import { Calculator, ChevronDown } from "lucide-react";
import ActionIcon from "@/app/components/shared/ActionIcon";
import ResponsiveQuoteLink from "@/app/components/shared/ResponsiveQuoteLink";
import { contactLinks } from "@/lib/business";
import { formatUsd } from "@/lib/instant-quote.mjs";
import {
  homepagePricingGroups,
  petTreatmentPriceFactors,
  petTreatmentPricing,
} from "./pricing-data";

function Price({ item }) {
  if (item.priceCents === null) {
    return <span className="text-sm">Price upon review</span>;
  }

  return (
    <>
      <span className="text-xs font-normal text-gray-500">from </span>
      {formatUsd(item.priceCents)}
      {item.suffix && (
        <span className="ml-1 text-xs font-normal text-gray-500">
          {item.suffix}
        </span>
      )}
    </>
  );
}

function PriceContent({ group }) {
  return (
    <>
      <div className="mt-4 grid gap-y-4 md:mt-5">
        {group.sections.map((section, sectionIndex) => (
          <section key={section.title || sectionIndex}>
            {section.title && (
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">
                {section.title}
              </h4>
            )}
            <dl className={section.title ? "mt-1" : ""}>
              {section.items.map((item) => (
                <div
                  key={item.name}
                  className="flex items-baseline justify-between gap-3 border-b border-gray-200 py-2 last:border-0"
                >
                  <dt className="min-w-0 text-sm leading-snug text-gray-700">
                    {item.name}
                  </dt>
                  <dd className="shrink-0 text-right text-sm font-bold text-gray-900">
                    <Price item={item} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <p className="mt-auto pt-4 text-sm leading-relaxed text-gray-500">
        {group.note}
      </p>
    </>
  );
}

function PriceCard({ group }) {
  return (
    <article className="flex h-full flex-col rounded-4xl bg-white px-6 py-6 shadow-sm desktop:px-8">
      <h3 className="text-2xl font-bold">{group.title}</h3>
      <PriceContent group={group} />
    </article>
  );
}

function MobilePriceCard({ group, initiallyOpen }) {
  return (
    <details
      name="pricing-group"
      open={initiallyOpen}
      className="group rounded-3xl bg-white px-5 py-4 shadow-sm sm:px-6"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">
        <h3 className="text-xl font-bold">{group.title}</h3>
        <ChevronDown
          aria-hidden="true"
          className="shrink-0 text-amber-700 transition-transform group-open:rotate-180"
          size={22}
        />
      </summary>
      <PriceContent group={group} />
    </details>
  );
}

function PetTreatmentContent() {
  return (
    <>
      <div className="mt-5 grid gap-7">
        <div>
          <p className="text-xl font-bold text-gray-900">
            Pricing is provided after reviewing the affected surface, condition
            and treatment needs.
          </p>
          <p className="mt-5 leading-relaxed text-gray-600">
            Send us photos and details about the item or carpeted area, stain
            and odor so we can provide a more accurate quote.
          </p>
        </div>

        <div className="border-t border-gray-200 pt-7">
          <h4 className="text-2xl font-bold">What Affects the Price?</h4>
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {petTreatmentPriceFactors.map((factor) => (
              <li key={factor} className="flex gap-3 text-gray-700">
                <span aria-hidden="true" className="text-amber-700">
                  &bull;
                </span>
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 border-t border-gray-200 pt-5">
        <p className="text-sm leading-relaxed text-gray-600">
          Include clear photos of the full affected surface and close-ups of
          visible stains or problem areas.
        </p>
      </div>
    </>
  );
}

function PetTreatmentCard() {
  return (
    <article className="rounded-4xl bg-white px-6 py-6 shadow-sm md:col-span-2 desktop:px-8">
      <h3 className="text-2xl font-bold">{petTreatmentPricing.title}</h3>
      <PetTreatmentContent />
    </article>
  );
}

function MobilePetTreatmentCard() {
  return (
    <details
      name="pricing-group"
      className="group rounded-3xl bg-white px-5 py-4 shadow-sm sm:px-6"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">
        <h3 className="text-xl font-bold">{petTreatmentPricing.title}</h3>
        <ChevronDown
          aria-hidden="true"
          className="shrink-0 text-amber-700 transition-transform group-open:rotate-180"
          size={22}
        />
      </summary>
      <PetTreatmentContent />
    </details>
  );
}

export default function Pricing() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="w-full max-w-360 bg-[#F7F7F7] px-5 py-10 sm:px-10 md:px-20 desktop:py-20"
    >
      <div className="mx-auto w-full">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-sm font-medium tracking-widest text-amber-700">
            PRICING
          </p>
          <h2 id="pricing-heading" className="text-3xl font-bold sm:text-4xl">
            Simple, Transparent Starting Prices
          </h2>
          <p className="mt-5 leading-relaxed text-gray-600">
            Get a quick idea of what your cleaning may cost. Prices below are
            starting estimates and may vary depending on the size, material,
            condition, stains and additional treatment required.
          </p>
        </div>

        <div className="mt-10 space-y-3 md:hidden">
          {homepagePricingGroups.map((group, index) => (
            <MobilePriceCard
              key={group.id}
              group={group}
              initiallyOpen={index === 0}
            />
          ))}
          <MobilePetTreatmentCard />
        </div>

        <div className="mt-10 hidden grid-cols-2 gap-7 md:grid">
          {homepagePricingGroups.map((group) => (
            <PriceCard key={group.title} group={group} />
          ))}
          <PetTreatmentCard />
        </div>

        <aside
          aria-labelledby="photo-quote-heading"
          className="mt-10 rounded-4xl border border-amber-200 bg-white px-6 py-8 shadow-sm sm:px-8 md:px-10 md:py-10"
        >
          <p className="mb-3 text-sm font-medium tracking-widest text-amber-700">
            NEED A MORE ACCURATE PRICE?
          </p>
          <h3 id="photo-quote-heading" className="text-3xl font-bold">
            Send Us Photos for a Quote
          </h3>
          <p className="mt-5 max-w-4xl leading-relaxed text-gray-600">
            Every cleaning job is different. Send us a few photos of what you
            need cleaned, tell us your location and describe any stains or
            odors. We&apos;ll review the details and provide a more accurate
            price before scheduling.
          </p>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              href="/instant-quote#quote-calculator"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded bg-amber-700 px-4 py-3 text-center font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700"
            >
              <Calculator aria-hidden="true" size={19} />
              Build Instant Estimate
            </Link>
            <ResponsiveQuoteLink className="rounded bg-amber-700 px-4 py-3 text-center font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700" />
            <a
              href={contactLinks.telephone}
              aria-label="Call NovaFiber"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded border border-amber-700 px-4 py-3 text-center font-bold text-amber-700 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700"
            >
              <ActionIcon actionType="phone" />
              Call Us
            </a>
          </div>

          <div className="mt-7 text-sm leading-relaxed text-gray-600">
            <p className="font-medium text-gray-700">
              For the best estimate, include:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>a photo of the full item</li>
              <li>close-up photos of stains or problem areas</li>
              <li>your city or ZIP code</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
