const servicePricingCatalog = [
  {
    id: "couch-sofa-cleaning",
    title: "Couch & Sofa Cleaning",
    shortDescription: "Sofas, couches and sectionals priced by shape and seat count.",
    href: "/services/couch-sofa-cleaning",
    sections: [
      {
        title: "Individual Pieces",
        items: [
          { id: "loveseat", name: "Loveseat", priceCents: 9_900 },
          { id: "ottoman", name: "Ottoman", priceCents: 4_500 },
        ],
      },
      {
        title: "3 Seats",
        items: [
          { id: "straight-3-seat-sofa", name: "Straight 3-seat sofa", priceCents: 12_000 },
          { id: "l-shaped-3-seat-sectional-sofa", name: "L-shaped 3-seat sectional sofa", priceCents: 13_500 },
        ],
      },
      {
        title: "4 Seats",
        items: [
          { id: "straight-4-seat-sofa", name: "Straight 4-seat sofa", priceCents: 14_900 },
          { id: "l-shaped-4-seat-sectional-sofa", name: "L-shaped 4-seat sectional sofa", priceCents: 16_500 },
          { id: "u-shaped-4-seat-sectional-sofa", name: "U-shaped 4-seat sectional sofa", priceCents: 17_500 },
        ],
      },
      {
        title: "5 Seats",
        items: [
          { id: "straight-5-seat-sofa", name: "Straight 5-seat sofa", priceCents: 17_900 },
          { id: "l-shaped-5-seat-sofa", name: "L-shaped 5-seat sofa", priceCents: 18_900 },
          { id: "u-shaped-5-seat-sectional-sofa", name: "U-shaped 5-seat sectional sofa", priceCents: 20_500 },
        ],
      },
      {
        title: "Other",
        items: [{ id: "6-seats-or-more", name: "6 seats or more", priceCents: null }],
      },
    ],
    note: "Send us photos for a more accurate quote.",
  },
  {
    id: "upholstery-cleaning",
    title: "Upholstery Cleaning",
    shortDescription: "Chairs, ottomans and other fabric furniture.",
    href: "/services/upholstery-cleaning",
    sections: [
      {
        title: "Individual Pieces",
        items: [
          { id: "ottoman", name: "Ottoman", priceCents: 4_500 },
          { id: "headboard", name: "Headboard", priceCents: 7_500 },
        ],
      },
      {
        title: "Armchairs",
        items: [
          { id: "club-chair", name: "Club Chair", priceCents: 4_500 },
          { id: "wingback-chair", name: "Wingback Chair", priceCents: 4_000 },
          { id: "oversized-chair", name: "Oversized Chair", priceCents: 6_000 },
        ],
      },
      {
        title: "Dining Chairs",
        items: [
          { id: "upholstered-seat-dining-chair", name: "Upholstered Seat Dining Chair", priceCents: 500, suffix: "each" },
          { id: "upholstered-back-dining-chair", name: "Upholstered Back Dining Chair", priceCents: 1_000, suffix: "each" },
        ],
      },
      {
        title: "Other",
        items: [{ id: "other-upholstery", name: "Other upholstery", priceCents: null }],
      },
    ],
    note: "Pricing may vary depending on size, material and condition. For other items, send us photos for a price review.",
  },
  {
    id: "mattress-cleaning",
    title: "Mattress Cleaning",
    shortDescription: "Professional cleaning for common mattress sizes.",
    href: "/services/mattress-cleaning",
    sections: [
      {
        items: [
          { id: "twin", name: "Twin", priceCents: 10_000 },
          { id: "full", name: "Full", priceCents: 12_000 },
          { id: "queen", name: "Queen", priceCents: 14_000 },
          { id: "king", name: "King", priceCents: 15_500 },
        ],
      },
    ],
    note: "Starting prices may vary depending on mattress condition, stains and additional treatment required.",
  },
  {
    id: "carpet-cleaning",
    title: "Carpet Cleaning",
    shortDescription: "Residential carpet cleaning priced by room, step or rug.",
    href: "/services/carpet-cleaning",
    sections: [
      {
        items: [
          { id: "room", name: "Room", priceCents: 4_000, suffix: "per room" },
          { id: "steps", name: "Steps", priceCents: 700, suffix: "per step" },
          { id: "area-rug", name: "Area Rug", priceCents: 3_500, suffix: "per rug" },
        ],
      },
    ],
    note: "Starting prices depend on size and soil level. Stain or odor treatment may affect the final price, which is confirmed after review.",
  },
  {
    id: "pet-stain-odor-removal",
    title: "Pet Stain & Odor Removal",
    shortDescription: "Targeted treatment reviewed for the affected surface.",
    href: "/services/pet-stain-odor-removal",
    pricingMode: "review",
    sections: [
      {
        items: [
          { id: "treatment", name: "Treatment area", priceCents: null },
        ],
      },
    ],
  },
];

const homepagePricingGroups = servicePricingCatalog.filter(
  (service) => service.pricingMode !== "review",
);

const petTreatmentPricing = servicePricingCatalog.find(
  (service) => service.id === "pet-stain-odor-removal",
);

const petTreatmentPriceFactors = [
  "Type and size of the affected surface",
  "Upholstery or carpet material",
  "Number of items or rooms",
  "Size of the affected area",
  "Type and age of the stain",
  "Odor or contamination depth",
  "Previous cleaning attempts",
  "Additional treatment required",
];

export {
  homepagePricingGroups,
  petTreatmentPriceFactors,
  petTreatmentPricing,
  servicePricingCatalog,
};
