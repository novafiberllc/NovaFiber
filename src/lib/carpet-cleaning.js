import { homepagePricingGroups } from "../app/components/main-page/pricing-data.js";
import { formatUsd } from "./instant-quote.mjs";

const carpetRoomPrice = homepagePricingGroups
  .find((group) => group.id === "carpet-cleaning")
  .sections[0].items.find((item) => item.name === "Room").priceCents;

const carpetFaqs = [
  {
    question: "How is carpet cleaning pricing calculated?",
    answer:
      `Carpet cleaning starts at ${formatUsd(carpetRoomPrice)} per room. The final price depends on the number and size of the rooms, carpet construction, soil level, stains, odors and whether additional treatment is required.`,
  },
  {
    question: "What types of residential carpet can you clean?",
    answer:
      "We clean many common residential carpets. We inspect the carpet fiber, construction, color stability and overall condition before service to confirm suitability and select an appropriate cleaning method.",
  },
  {
    question: "Can old carpet stains and pet odors be removed?",
    answer:
      "Many stains and pet odors can be improved, but complete removal cannot be guaranteed. Results depend on the carpet material, the type and age of the contamination, previous cleaning attempts and how deeply it has reached the carpet or underlying materials.",
  },
  {
    question: "How long does carpet take to dry after cleaning?",
    answer:
      "Drying time varies with the carpet construction, room temperature, humidity, airflow and the amount of moisture used during cleaning. Maintain ventilation when possible and avoid normal use or placing items on the carpet until it is dry.",
  },
  {
    question: "Is professional carpet cleaning safe for children and pets?",
    answer:
      "We select cleaning products and methods according to the carpet material and the requirements of the job. Keep children and pets away from the cleaned carpet until it is fully dry and the room is ventilated.",
  },
];

export { carpetFaqs };
