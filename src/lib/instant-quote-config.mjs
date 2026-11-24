const quoteServices = [
  {
    id: "couch-sofa-cleaning",
    name: "Couch & Sofa Cleaning",
    shortDescription: "Sofas, couches and sectionals priced by seat count.",
    href: "/services/couch-sofa-cleaning",
    variants: [
      { id: "2-seats", name: "2 Seats", unitPriceCents: 10900 },
      { id: "3-seats", name: "3 Seats", unitPriceCents: 12900 },
      { id: "4-seats", name: "4 Seats", unitPriceCents: 13900 },
      { id: "5-seats", name: "5 Seats", unitPriceCents: 14900 },
      { id: "6-seats", name: "6 Seats", unitPriceCents: 15900 },
    ],
  },
  {
    id: "upholstery-cleaning",
    name: "Upholstery Cleaning",
    shortDescription: "Chairs, loveseats, ottomans and other fabric furniture.",
    href: "/services/upholstery-cleaning",
    variants: [
      { id: "loveseat", name: "Loveseat", unitPriceCents: 9900 },
      { id: "armchair", name: "Armchair", unitPriceCents: 3900 },
      { id: "ottoman", name: "Ottoman", unitPriceCents: 2500 },
      { id: "chair-barstool", name: "Chair / Barstool", unitPriceCents: 500 },
    ],
  },
  {
    id: "mattress-cleaning",
    name: "Mattress Cleaning",
    shortDescription: "Professional cleaning for common mattress sizes.",
    href: "/services/mattress-cleaning",
    variants: [
      { id: "king", name: "King", unitPriceCents: 13900 },
      { id: "queen", name: "Queen", unitPriceCents: 12900 },
      { id: "full", name: "Full", unitPriceCents: 11900 },
      { id: "twin-xl", name: "Twin XL", unitPriceCents: 10900 },
      { id: "twin", name: "Twin", unitPriceCents: 9900 },
    ],
  },
  {
    id: "carpet-cleaning",
    name: "Carpet Cleaning",
    shortDescription: "Residential carpet cleaning priced per room.",
    href: "/services/carpet-cleaning",
    variants: [
      { id: "room", name: "Room", unitPriceCents: 5000 },
    ],
  },
  {
    id: "pet-stain-odor-removal",
    name: "Pet Stain & Odor Removal",
    shortDescription: "Targeted treatment reviewed for the affected surface.",
    href: "/services/pet-stain-odor-removal",
    variants: [
      { id: "treatment", name: "Treatment area", unitPriceCents: null },
    ],
  },
];

const quoteServiceMap = new Map(
  quoteServices.map((service) => [service.id, service]),
);

const defaultVariantByService = Object.fromEntries(
  quoteServices.map((service) => [service.id, service.variants[0].id]),
);

export { defaultVariantByService, quoteServiceMap, quoteServices };
