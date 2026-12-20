import { Trash2 } from "lucide-react";
import FurnitureIcon from "./FurnitureIcon";
import MinimumOrderNotice from "./MinimumOrderNotice";
import QuantitySelector from "./QuantitySelector";
import SelectField from "./SelectField";
import { formatUsd } from "@/lib/instant-quote.mjs";
import { quoteServiceMap } from "@/lib/instant-quote-config.mjs";

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-amber-700 focus:outline-2 focus:outline-amber-700";

export default function ServiceDetails({
  selectedServices,
  items,
  onQuantityChange,
  serviceDetails,
  onDetailsChange,
  onRemoveService,
  estimate,
  error,
}) {
  const getQuantity = (serviceId, variantId) =>
    items.find(
      (item) => item.serviceId === serviceId && item.variantId === variantId,
    )?.quantity || 0;

  return (
    <section aria-labelledby="service-details-heading">
      <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
        Configure your estimate
      </p>
      <h3 id="service-details-heading" className="mt-2 text-3xl font-bold">
        Tell us about your cleaning
      </h3>
      <p className="mt-3 text-gray-600">
        Set each quantity to zero if you do not need that item. Starting prices
        update automatically.
      </p>

      <div className="mt-7 space-y-6">
        {selectedServices.map((serviceId) => {
          const service = quoteServiceMap.get(serviceId);
          const details = serviceDetails[serviceId] || {};
          const showsFurnitureIcons = [
            "couch-sofa-cleaning",
            "mattress-cleaning",
          ].includes(service.id);

          return (
            <fieldset
              key={service.id}
              className="rounded-2xl border border-gray-200 bg-[#F7F7F7] p-5 sm:p-6"
            >
              <legend className="px-2 text-xl font-bold">{service.name}</legend>
              <div className="mb-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => onRemoveService(service.id)}
                  aria-label={`Remove ${service.name}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                >
                  <Trash2 aria-hidden="true" size={16} />
                  Remove service
                </button>
              </div>
              <div className="mt-2 space-y-5">
                {service.sections.map((section, sectionIndex) => (
                  <section key={section.title || sectionIndex}>
                    {section.title && (
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                        {section.title}
                      </h4>
                    )}
                    <div className="grid gap-3 lg:grid-cols-2">
                      {section.variants.map((variant) => (
                        <div key={variant.id}>
                          <QuantitySelector
                            id={`${service.id}-${variant.id}`}
                            icon={
                              showsFurnitureIcons ? (
                                <FurnitureIcon
                                  serviceId={service.id}
                                  variantId={variant.id}
                                />
                              ) : null
                            }
                            label={variant.name}
                            quantity={getQuantity(service.id, variant.id)}
                            onChange={(quantity) =>
                              onQuantityChange(service.id, variant.id, quantity)
                            }
                          />
                          <p className="mt-1 pl-2 text-xs text-gray-500">
                            {variant.unitPriceCents === null
                              ? "Price upon review"
                              : `from ${formatUsd(variant.unitPriceCents)} ${variant.suffix || "each"}`}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              {service.id === "pet-stain-odor-removal" && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <SelectField
                    id={`${service.id}-surface`}
                    label="Surface type"
                    value={details.surface || "upholstery"}
                    onChange={(event) =>
                      onDetailsChange(service.id, "surface", event.target.value)
                    }
                  >
                    <option value="upholstery">Upholstery</option>
                    <option value="carpet">Carpet</option>
                    <option value="other">Other / Not sure</option>
                  </SelectField>
                  <SelectField
                    id={`${service.id}-problem`}
                    label="Main concern"
                    value={details.problem || "both"}
                    onChange={(event) =>
                      onDetailsChange(service.id, "problem", event.target.value)
                    }
                  >
                    <option value="stains">Stains</option>
                    <option value="odors">Odors</option>
                    <option value="both">Both</option>
                  </SelectField>
                </div>
              )}

              <label className="mt-5 block font-medium text-gray-800">
                Optional details about size, condition or problem areas
                <textarea
                  rows="3"
                  maxLength="500"
                  value={details.notes || ""}
                  onChange={(event) =>
                    onDetailsChange(service.id, "notes", event.target.value)
                  }
                  className={inputClass}
                  placeholder="Anything that could help NovaFiber review your estimate"
                />
              </label>
            </fieldset>
          );
        })}
      </div>
      <MinimumOrderNotice estimate={estimate} />
      {error && (
        <p className="mt-4 font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
