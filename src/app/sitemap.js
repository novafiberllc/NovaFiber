import { businessInfo } from "@/lib/business";

const productionPages = [
  { path: "", lastModified: "2026-12-22" },
  { path: "/instant-quote", lastModified: "2026-12-22" },
  { path: "/service-area", lastModified: "2026-12-22" },
  {
    path: "/services/couch-sofa-cleaning",
    lastModified: "2026-12-22",
  },
  {
    path: "/services/upholstery-cleaning",
    lastModified: "2026-12-22",
  },
  { path: "/services/mattress-cleaning", lastModified: "2026-12-22" },
  { path: "/services/carpet-cleaning", lastModified: "2026-12-22" },
  {
    path: "/services/pet-stain-odor-removal",
    lastModified: "2026-12-22",
  },
];

export default function sitemap() {
  return productionPages.map(({ path, lastModified }) => ({
    url: `${businessInfo.siteUrl}${path || "/"}`,
    lastModified,
  }));
}
