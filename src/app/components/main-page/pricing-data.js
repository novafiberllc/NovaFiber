const homepagePricingGroups = [
  {
    id: "couch-sofa-cleaning",
    title: "Couch & Sofa Cleaning",
    sections: [
      {
        title: "Individual Pieces",
        items: [
          { name: "Loveseat", priceCents: 9_900 },
          { name: "Ottoman", priceCents: 4_500 },
        ],
      },
      {
        title: "3 Seats",
        items: [
          { name: "Straight 3-seat sofa", priceCents: 12_000 },
          { name: "L-shaped 3-seat sectional sofa", priceCents: 13_500 },
        ],
      },
      {
        title: "4 Seats",
        items: [
          { name: "Straight 4-seat sofa", priceCents: 14_900 },
          { name: "L-shaped 4-seat sectional sofa", priceCents: 16_500 },
          { name: "U-shaped 4-seat sectional sofa", priceCents: 17_500 },
        ],
      },
      {
        title: "5 Seats",
        items: [
          { name: "Straight 5-seat sofa", priceCents: 17_900 },
          { name: "L-shaped 5-seat sofa", priceCents: 18_900 },
          { name: "U-shaped 5-seat sectional sofa", priceCents: 20_500 },
        ],
      },
      {
        title: "Other",
        items: [{ name: "6 seats or more", priceCents: null }],
      },
    ],
    note: "Send us photos for a more accurate quote.",
  },
  {
    id: "upholstery-cleaning",
    title: "Upholstery Cleaning",
    sections: [
      {
        title: "Individual Pieces",
        items: [
          { name: "Ottoman", priceCents: 4_500 },
          { name: "Headboard", priceCents: 7_500 },
        ],
      },
      {
        title: "Armchairs",
        items: [
          { name: "Club Chair", priceCents: 4_500 },
          { name: "Wingback Chair", priceCents: 4_000 },
          { name: "Oversized Chair", priceCents: 6_000 },
        ],
      },
      {
        title: "Dining Chairs",
        items: [
          {
            name: "Upholstered Seat Dining Chair",
            priceCents: 500,
            suffix: "each",
          },
          {
            name: "Upholstered Back Dining Chair",
            priceCents: 1_000,
            suffix: "each",
          },
        ],
      },
      {
        title: "Other",
        items: [{ name: "Other upholstery", priceCents: null }],
      },
    ],
    note: "Pricing may vary depending on size, material and condition. For other items, send us photos for a price review.",
  },
  {
    id: "mattress-cleaning",
    title: "Mattress Cleaning",
    sections: [
      {
        items: [
          { name: "Twin", priceCents: 10_000 },
          { name: "Full", priceCents: 12_000 },
          { name: "Queen", priceCents: 14_000 },
          { name: "King", priceCents: 15_500 },
        ],
      },
    ],
    note: "Starting prices may vary depending on mattress condition, stains and additional treatment required.",
  },
  {
    id: "carpet-cleaning",
    title: "Carpet Cleaning",
    sections: [
      {
        items: [
          { name: "Room", priceCents: 4_000, suffix: "per room" },
          { name: "Steps", priceCents: 700, suffix: "per step" },
          { name: "Area Rug", priceCents: 3_500, suffix: "per rug" },
        ],
      },
    ],
    note: "Starting prices depend on size and soil level. Stain or odor treatment may affect the final price, which is confirmed after review.",
  },
];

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

export { homepagePricingGroups, petTreatmentPriceFactors };
