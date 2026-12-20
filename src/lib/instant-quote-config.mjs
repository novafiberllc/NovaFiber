import { servicePricingCatalog } from "./pricing.mjs";

const MINIMUM_ORDER_CENTS = 12_000;

const quoteServices = servicePricingCatalog.map((service) => {
  const sections = service.sections.map((section) => ({
    title: section.title,
    variants: section.items.map((item) => ({
      id: item.id,
      name: item.name,
      unitPriceCents: item.priceCents,
      suffix: item.suffix,
    })),
  }));

  return {
    id: service.id,
    name: service.title,
    shortDescription: service.shortDescription,
    href: service.href,
    sections,
    variants: sections.flatMap((section) => section.variants),
  };
});

const quoteServiceMap = new Map(
  quoteServices.map((service) => [service.id, service]),
);

export { MINIMUM_ORDER_CENTS, quoteServiceMap, quoteServices };
