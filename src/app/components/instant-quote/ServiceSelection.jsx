import {
  BedDouble,
  Check,
  PawPrint,
  Sofa,
  Sparkles,
  Waves,
} from "lucide-react";
import { formatUsd } from "@/lib/instant-quote.mjs";
import { quoteServices } from "@/lib/instant-quote-config.mjs";

const icons = {
  "couch-sofa-cleaning": Sofa,
  "upholstery-cleaning": Sparkles,
  "mattress-cleaning": BedDouble,
  "carpet-cleaning": Waves,
  "pet-stain-odor-removal": PawPrint,
};

export default function ServiceSelection({
  selectedServices,
  onToggle,
  error,
  helperText,
}) {
  return (
    <section aria-labelledby="service-selection-heading">
      <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
        Select one or more services
      </p>
      <h3 id="service-selection-heading" className="mt-2 text-3xl font-bold">
        What needs cleaning?
      </h3>
      <p className="mt-3 text-gray-600">
        Choose every service you would like included in your starting estimate.
      </p>

      <div className="mt-7 grid gap-4 rounded-2xl border border-gray-200 bg-gray-100 p-4 sm:p-5 md:grid-cols-2">
        {quoteServices.map((service) => {
          const selected = selectedServices.includes(service.id);
          const Icon = icons[service.id];
          const knownPrices = service.variants
            .map((variant) => variant.unitPriceCents)
            .filter((price) => price !== null);
          const startingPrice = knownPrices.length ? Math.min(...knownPrices) : null;

          return (
            <label
              key={service.id}
              className={`group min-h-44 cursor-pointer rounded-2xl border-2 bg-white p-5 text-left shadow-sm motion-safe:transition-[border-color,box-shadow,transform] motion-safe:hover:-translate-y-0.5 active:translate-y-0 active:shadow-sm ${
                selected
                  ? "border-amber-700 shadow-md"
                  : "border-gray-300 hover:border-amber-600 hover:shadow-md"
              }`}
            >
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggle(service.id)}
                className="sr-only"
              />
              <span className="flex items-center justify-between gap-4">
                <Icon aria-hidden="true" className="text-amber-700" size={32} />
                <span
                  aria-hidden="true"
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                    selected
                      ? "border-amber-700 bg-amber-700 text-white"
                      : "border-gray-700 bg-white text-transparent shadow-sm"
                  }`}
                >
                  <Check
                    aria-hidden="true"
                    className={selected ? "opacity-100" : "opacity-0"}
                    size={16}
                    strokeWidth={3}
                  />
                </span>
              </span>
              <span className="mt-5 block text-xl font-bold">{service.name}</span>
              <span className="mt-2 block text-sm leading-relaxed text-gray-600">
                {service.shortDescription}
              </span>
              <span className="mt-4 block text-sm font-bold text-amber-800">
                {startingPrice === null
                  ? "Price upon review"
                  : `Starting from ${formatUsd(startingPrice)}`}
              </span>
            </label>
          );
        })}
      </div>
      {error && <p className="mt-4 font-medium text-red-700" role="alert">{error}</p>}
      {!error && helperText && (
        <p className="mt-4 text-sm font-medium text-gray-600">{helperText}</p>
      )}
    </section>
  );
}
