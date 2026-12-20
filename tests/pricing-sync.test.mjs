import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  homepagePricingGroups,
  petTreatmentPriceFactors,
  petTreatmentPricing,
  servicePricingCatalog,
} from "../src/app/components/main-page/pricing-data.js";
import { quoteServices } from "../src/lib/instant-quote-config.mjs";
import { carpetFaqs } from "../src/lib/carpet-cleaning.js";

const serviceIds = [
  "couch-sofa-cleaning",
  "upholstery-cleaning",
  "mattress-cleaning",
  "carpet-cleaning",
];

test("service pricing pages use the homepage pricing data", async () => {
  for (const serviceId of serviceIds) {
    const page = await readFile(`src/app/services/${serviceId}/page.js`, "utf8");

    assert.match(page, /homepagePricingGroups/);
    assert.match(page, /ServicePriceList/);
    assert.doesNotMatch(page, /quoteServiceMap/);
  }
});

test("carpet pricing description uses the shared pricing note", async () => {
  const page = await readFile(
    "src/app/services/carpet-cleaning/page.js",
    "utf8",
  );

  assert.match(page, /\{pricingGroup\.note\}/);
});

test("homepage pricing contains the approved service prices", () => {
  const pricingByService = new Map(
    homepagePricingGroups.map((group) => [
      group.id,
      group.sections.flatMap((section) =>
        section.items.map(({ name, priceCents, suffix }) => ({
          name,
          priceCents,
          suffix,
        })),
      ),
    ]),
  );

  assert.deepEqual(pricingByService.get("mattress-cleaning"), [
    { name: "Twin", priceCents: 10_000, suffix: undefined },
    { name: "Full", priceCents: 12_000, suffix: undefined },
    { name: "Queen", priceCents: 14_000, suffix: undefined },
    { name: "King", priceCents: 15_500, suffix: undefined },
  ]);
  assert.deepEqual(pricingByService.get("carpet-cleaning"), [
    { name: "Room", priceCents: 4_000, suffix: "per room" },
    { name: "Steps", priceCents: 700, suffix: "per step" },
    { name: "Area Rug", priceCents: 3_500, suffix: "per rug" },
  ]);
});

test("instant quote variants are derived from the shared pricing catalog", () => {
  const expectedServices = servicePricingCatalog.map((service) => ({
    id: service.id,
    name: service.title,
    variants: service.sections.flatMap((section) =>
      section.items.map((item) => ({
        id: item.id,
        name: item.name,
        unitPriceCents: item.priceCents,
        suffix: item.suffix,
      })),
    ),
  }));
  const actualServices = quoteServices.map((service) => ({
    id: service.id,
    name: service.name,
    variants: service.variants,
  }));

  assert.deepEqual(actualServices, expectedServices);
  assert.equal(
    quoteServices.reduce(
      (total, service) => total + service.variants.length,
      0,
    ),
    27,
  );
});

test("instant quote labels every service price as a starting price", async () => {
  const [details, estimate, review] = await Promise.all([
    readFile("src/app/components/instant-quote/ServiceDetails.jsx", "utf8"),
    readFile("src/app/components/instant-quote/EstimateSummary.jsx", "utf8"),
    readFile("src/app/components/instant-quote/QuoteReview.jsx", "utf8"),
  ]);

  assert.match(details, /`from \$\{formatUsd\(variant\.unitPriceCents\)\}/);
  assert.match(estimate, /`From \$\{formatUsd\(item\.lineTotalCents\)\}`/);
  assert.match(review, /`From \$\{formatUsd\(item\.lineTotalCents\)\}`/);
});

test("homepage pricing includes pet stain and odor removal", async () => {
  const pricingComponent = await readFile(
    "src/app/components/main-page/Pricing.jsx",
    "utf8",
  );
  const petServicePage = await readFile(
    "src/app/services/pet-stain-odor-removal/page.js",
    "utf8",
  );

  assert.match(pricingComponent, /function PetTreatmentCard/);
  assert.match(pricingComponent, /function MobilePetTreatmentCard/);
  assert.match(pricingComponent, /<PetTreatmentCard \/>/);
  assert.match(pricingComponent, /<MobilePetTreatmentCard \/>/);
  assert.match(pricingComponent, /shadow-sm md:col-span-2/);
  assert.doesNotMatch(pricingComponent, /mt-7 hidden rounded-4xl/);
  assert.match(pricingComponent, /petTreatmentPricing\.title/);
  assert.match(
    pricingComponent,
    /Pricing is provided after reviewing the affected surface/,
  );
  assert.match(pricingComponent, /petTreatmentPriceFactors/);
  assert.match(petServicePage, /petTreatmentPriceFactors/);
  assert.doesNotMatch(petServicePage, /const priceFactors/);
  assert.equal(petTreatmentPriceFactors.length, 8);
  assert.equal(petTreatmentPricing.title, "Pet Stain & Odor Removal");

  const petTreatmentContent = pricingComponent.slice(
    pricingComponent.indexOf("function PetTreatmentContent"),
    pricingComponent.indexOf("function PetTreatmentCard"),
  );
  assert.doesNotMatch(petTreatmentContent, /ResponsiveQuoteLink/);
  assert.doesNotMatch(petTreatmentContent, /md:grid-cols-2/);
  assert.doesNotMatch(petTreatmentContent, /md:border-l/);
  assert.match(
    petTreatmentContent,
    /border-t border-gray-200 pt-7[\s\S]*sm:grid-cols-2/,
  );
});

test("carpet FAQ uses the shared room price", () => {
  assert.match(carpetFaqs[0].answer, /\$40 per room/);
  assert.doesNotMatch(carpetFaqs[0].answer, /\$50 per room/);
});
