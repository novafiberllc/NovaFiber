"use client";

import { useEffect, useRef } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import FurnitureIcon from "./FurnitureIcon";
import MinimumOrderNotice from "./MinimumOrderNotice";
import QuantitySelector from "./QuantitySelector";
import SelectField from "./SelectField";
import { formatUsd } from "@/lib/instant-quote.mjs";
import { quoteServiceMap } from "@/lib/instant-quote-config.mjs";
import { getServiceSelectedQuantity } from "@/lib/quote-selection.mjs";

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-amber-700 focus:outline-2 focus:outline-amber-700";

export default function ServiceDetails({
  selectedServices,
  items,
  onQuantityChange,
  serviceDetails,
  onDetailsChange,
  onRemoveService,
  openServiceId,
  onToggleService,
  focusServiceId,
  focusRequest,
  estimate,
  error,
}) {
  const triggerRefs = useRef(new Map());

  useEffect(() => {
    if (!focusRequest || !focusServiceId) return;

    let scrollTimer;
    const frame = requestAnimationFrame(() => {
      const trigger = triggerRefs.current.get(focusServiceId);
      trigger?.focus({ preventScroll: true });
      scrollTimer = window.setTimeout(() => {
        trigger?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 225);
    });

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(scrollTimer);
    };
  }, [focusRequest, focusServiceId]);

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

      <div className="mt-6 space-y-3 sm:mt-7">
        {selectedServices.map((serviceId) => {
          const service = quoteServiceMap.get(serviceId);
          const details = serviceDetails[serviceId] || {};
          const isOpen = openServiceId === service.id;
          const selectedQuantity = getServiceSelectedQuantity(service.id, items);
          const triggerId = `service-details-trigger-${service.id}`;
          const panelId = `service-details-panel-${service.id}`;
          const showsFurnitureIcons = [
            "couch-sofa-cleaning",
            "mattress-cleaning",
          ].includes(service.id);

          return (
            <article
              key={service.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-[#F7F7F7]"
            >
              <h4>
                <button
                  ref={(node) => {
                    if (node) triggerRefs.current.set(service.id, node);
                    else triggerRefs.current.delete(service.id);
                  }}
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => onToggleService(service.id)}
                  className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left hover:bg-amber-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-700 sm:min-h-16 sm:px-6 sm:py-4"
                >
                  <span className="min-w-0">
                    <span className="block text-lg font-bold text-gray-900 sm:text-xl">
                      {service.name}
                    </span>
                    <span
                      className={`mt-1 text-xs sm:text-sm ${
                        selectedQuantity
                          ? "block font-medium text-gray-600"
                          : "inline-flex w-fit rounded-full border border-amber-300 bg-amber-100 px-2 py-1 font-bold text-amber-950"
                      }`}
                    >
                      {selectedQuantity
                        ? `${selectedQuantity} ${selectedQuantity === 1 ? "item" : "items"} selected`
                        : "Needs selection"}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`shrink-0 text-amber-700 motion-safe:transition-transform motion-safe:duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    size={22}
                  />
                </button>
              </h4>

              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-200 motion-safe:ease-out ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="border-t border-gray-200 p-4 sm:p-6">
                    <div className="mb-3 flex justify-end">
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
                    <div className="space-y-5">
                      {service.sections.map((section, sectionIndex) => (
                        <section key={section.title || sectionIndex}>
                          {section.title && (
                            <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                              {section.title}
                            </h5>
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
                  </div>
                </div>
              </div>
            </article>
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
