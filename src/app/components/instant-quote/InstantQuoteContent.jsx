import Link from "next/link";
import ServiceFAQ from "@/app/components/service-page/ServiceFAQ";
import { quoteServices } from "@/lib/instant-quote-config.mjs";

const serviceById = new Map(
  quoteServices.map((service) => [service.id, service]),
);

const processSteps = [
  {
    title: "Choose your services",
    description:
      "Select one or more services so you can build one cleaning estimate for the items and areas you need cleaned.",
  },
  {
    title: "Add item details",
    description:
      "Choose the item type and quantity for each service. You can also add notes about size, material, condition, stains or odors.",
  },
  {
    title: "Review your starting estimate",
    description:
      "The cleaning cost calculator shows starting prices for standard listed items and identifies anything that needs an individual price review.",
  },
  {
    title: "Send your request",
    description:
      "Enter your contact and location details, review the full request and submit it to NovaFiber for confirmation.",
  },
];

const costFactors = [
  {
    title: "Item type and quantity",
    description:
      "Sofa shape and seat count, mattress size, furniture type, and the number of rooms, steps, rugs or pieces determine the calculated starting subtotal.",
  },
  {
    title: "Material, size and condition",
    description:
      "Oversized items, upholstery material, soil level and the overall condition can affect the work required and the final price.",
  },
  {
    title: "Stains, odors and extra treatment",
    description:
      "The type and age of a stain, odor depth, affected area and any previous cleaning attempts may require an individual review or additional treatment.",
  },
  {
    title: "Minimum order",
    description:
      "If the calculated services are below NovaFiber’s minimum order, the calculator shows the applicable adjustment. For review-only items, it is confirmed after pricing is reviewed.",
  },
];

const serviceContent = [
  {
    id: "couch-sofa-cleaning",
    description:
      "Estimate couch cleaning cost by sofa shape and seat count. Listed options through five seats are calculated automatically; sofas with six or more seats require a price review.",
  },
  {
    id: "upholstery-cleaning",
    description:
      "Compare upholstery cleaning prices for listed chairs, ottomans and headboards. Standard listed pieces are calculated automatically, while other upholstery requires a price review.",
  },
  {
    id: "mattress-cleaning",
    description:
      "Get a starting mattress cleaning cost for a listed Twin, Full, Queen or King mattress. The calculator prices these standard sizes automatically.",
  },
  {
    id: "carpet-cleaning",
    description:
      "Build a carpet cleaning estimate by room, step or area rug. These listed units are calculated automatically, while size, soil level, stains or odor treatment may affect the confirmed price.",
  },
  {
    id: "pet-stain-odor-removal",
    description:
      "Describe the affected upholstery or carpet area and the main concern. Pet stain and odor treatment is not priced automatically and requires an individual review.",
  },
];

const faqs = [
  {
    question: "How much does professional couch cleaning cost?",
    answer:
      "Couch cleaning cost depends on the sofa shape, seat count, material, condition and any stain or odor treatment needed. Select the matching sofa in the calculator to see its current starting estimate. Sofas with six or more seats require an individual price review.",
  },
  {
    question: "Is the online cleaning estimate a final price?",
    answer:
      "No. The calculator provides a starting estimate for listed services. NovaFiber confirms the final price after reviewing the item size, material, condition, stains, odors, additional treatment and any services marked for price review.",
  },
  {
    question: "Can I estimate multiple cleaning services at once?",
    answer:
      "Yes. You can select multiple categories, add the quantity for each item or area and review them together in one request.",
  },
  {
    question: "What factors can change my cleaning estimate?",
    answer:
      "The selected item type and quantity establish the starting estimate. Size, material, condition, soil level, stains, odors, affected-area size, previous cleaning attempts and additional treatment can change the confirmed price.",
  },
  {
    question: "How do I get a final cleaning quote?",
    answer:
      "Complete the calculator, provide your city and ZIP code, add any useful notes, and submit the request. NovaFiber will review the service details and confirm pricing and service availability. The form also explains how to share photos when they are helpful.",
  },
  {
    question: "Which services need an individual price review?",
    answer:
      "Pet Stain & Odor Removal, sofas with six or more seats, and upholstery not listed in the calculator require a price review. Standard listed sofa, upholstery, mattress and carpet options receive an automatic starting estimate.",
  },
  {
    question: "Which areas does NovaFiber serve?",
    answer:
      "NovaFiber is based in Bolingbrook, Illinois, and serves confirmed communities throughout the surrounding Chicago suburbs. Enter your city and ZIP code with your request so NovaFiber can confirm availability for your location.",
  },
];

const sectionClassName =
  "w-full max-w-360 px-5 py-10 sm:px-10 md:px-20 desktop:py-20";
const cardClassName =
  "rounded-4xl border border-gray-200 bg-white px-6 py-7 shadow-sm sm:px-8";

export default function InstantQuoteContent() {
  return (
    <div
      aria-label="Cleaning estimate information"
      className="flex w-full flex-col items-center"
    >
      <section
        aria-labelledby="calculator-process-heading"
        className={`${sectionClassName} bg-[#F7F7F7]`}
      >
        <div className="mx-auto w-full">
          <header className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Simple online estimate
            </p>
            <h2
              id="calculator-process-heading"
              className="mt-2 text-3xl font-bold sm:text-4xl"
            >
              How Our Cleaning Cost Calculator Works
            </h2>
            <p className="mt-5 leading-relaxed text-gray-600">
              Build a starting estimate before you share contact details, then
              send the completed request for NovaFiber to review.
            </p>
          </header>

          <ol className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 desktop:grid-cols-4">
            {processSteps.map((step, index) => (
              <li key={step.title} className={cardClassName}>
                <span className="text-sm font-bold text-amber-700">
                  STEP {index + 1}
                </span>
                <h3 className="mt-3 text-2xl font-bold">{step.title}</h3>
                <p className="mt-4 leading-relaxed text-gray-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        aria-labelledby="cost-factors-heading"
        className={`${sectionClassName} bg-white`}
      >
        <div className="mx-auto grid w-full gap-10 desktop:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] desktop:items-start">
          <header className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Starting price factors
            </p>
            <h2
              id="cost-factors-heading"
              className="mt-2 text-3xl font-bold sm:text-4xl"
            >
              What Affects Your Cleaning Cost?
            </h2>
            <p className="mt-5 leading-relaxed text-gray-600">
              The calculator uses the services and quantities you select. The
              details below explain why a confirmed price may differ from the
              online starting estimate.
            </p>
          </header>

          <ul className="grid gap-5 sm:grid-cols-2">
            {costFactors.map((factor) => (
              <li key={factor.title} className={cardClassName}>
                <h3 className="text-xl font-bold">{factor.title}</h3>
                <p className="mt-3 leading-relaxed text-gray-600">
                  {factor.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="estimate-services-heading"
        className={`${sectionClassName} bg-[#F7F7F7]`}
      >
        <div className="mx-auto w-full">
          <header className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Available services
            </p>
            <h2
              id="estimate-services-heading"
              className="mt-2 text-3xl font-bold sm:text-4xl"
            >
              Cleaning Services You Can Estimate
            </h2>
            <p className="mt-5 leading-relaxed text-gray-600">
              Use one request for any combination of the services below. Each
              service page has more information about the cleaning process and
              pricing factors.
            </p>
          </header>

          <ul className="mt-10 grid gap-7 md:grid-cols-2 desktop:grid-cols-6">
            {serviceContent.map((content, index) => {
              const service = serviceById.get(content.id);

              return (
                <li
                  key={content.id}
                  className={`desktop:col-span-2 ${
                    index === 3
                      ? "desktop:col-start-2"
                      : index === 4
                        ? "desktop:col-start-4"
                        : ""
                  }`}
                >
                  <Link
                    href={service.href}
                    className={`${cardClassName} group block h-full text-gray-900 motion-safe:transition-[border-color,box-shadow,transform] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:border-amber-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700`}
                  >
                    <h3 className="text-2xl font-bold group-hover:text-amber-800">
                      {service.name}
                    </h3>
                    <p className="mt-4 leading-relaxed text-gray-600">
                      {content.description}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="cleaning-prices-faq-heading"
        className={`${sectionClassName} bg-white`}
      >
        <div className="mx-auto w-full">
          <header className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Pricing questions
            </p>
            <h2
              id="cleaning-prices-faq-heading"
              className="mt-2 text-3xl font-bold sm:text-4xl"
            >
              Frequently Asked Questions About Cleaning Prices
            </h2>
          </header>

          <ServiceFAQ faqs={faqs} idPrefix="cleaning-prices-faq" />
        </div>
      </section>

      <section
        aria-labelledby="quote-service-area-heading"
        className={`${sectionClassName} bg-white`}
      >
        <div className="mx-auto max-w-5xl rounded-4xl border border-amber-200 bg-white px-6 py-8 shadow-sm sm:px-8 md:px-10 md:py-10">
          <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
            Local service area
          </p>
          <h2
            id="quote-service-area-heading"
            className="mt-2 text-3xl font-bold sm:text-4xl"
          >
            Our Cleaning Service Areas
          </h2>
          <p className="mt-5 max-w-4xl leading-relaxed text-gray-600">
            NovaFiber provides professional cleaning in Bolingbrook, IL, and
            confirmed communities throughout the surrounding Chicago suburbs.
            Service availability depends on your location, schedule and job
            details. Review the current {" "}
            <Link
              href="/service-area"
              className="font-bold text-amber-800 underline decoration-2 underline-offset-4 hover:text-amber-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700"
            >
              NovaFiber service area
            </Link>{" "}
            or include your city and ZIP code with your request.
          </p>
          <Link
            href="#quote-calculator"
            className="mt-7 inline-flex min-h-11 items-center justify-center rounded bg-amber-700 px-5 py-3 text-center font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700"
          >
            Build Your Cleaning Estimate
          </Link>
        </div>
      </section>
    </div>
  );
}
