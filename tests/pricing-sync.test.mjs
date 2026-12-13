import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { homepagePricingGroups } from "../src/app/components/main-page/pricing-data.js";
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
  ]);
});

test("carpet FAQ uses the shared room price", () => {
  assert.match(carpetFaqs[0].answer, /\$40 per room/);
  assert.doesNotMatch(carpetFaqs[0].answer, /\$50 per room/);
});
