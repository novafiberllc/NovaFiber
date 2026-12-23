import { formatAppointmentDate, getTimeSlotLabel } from "./appointment-scheduling.mjs";
import { quoteServiceMap } from "./instant-quote-config.mjs";
import { serviceAreas } from "./service-area.js";

const surfaceLabels = {
  upholstery: "Upholstery",
  carpet: "Carpet",
  other: "Other / Not sure",
};

const problemLabels = {
  stains: "Stains",
  odors: "Odors",
  both: "Stains and odors",
};

const contactPreferenceLabels = {
  phone: "Phone call",
  text: "Text message",
  email: "Email",
};

function getServiceAreaReviewStatus(city) {
  const normalizedCity = String(city || "").trim().toLowerCase().replace(/,\s*il$/i, "");
  const match = serviceAreas.find(
    (area) => area.replace(/,\s*IL$/i, "").toLowerCase() === normalizedCity,
  );
  return match
    ? "Listed general service area — final availability will be confirmed."
    : "Manual service-area review required.";
}

function buildQuoteReviewData(estimate, serviceDetails, contact) {
  const groupedServices = [];
  const serviceIndex = new Map();

  for (const item of estimate.lineItems) {
    if (!serviceIndex.has(item.serviceId)) {
      const details = serviceDetails[item.serviceId] || {};
      const service = {
        id: item.serviceId,
        name: quoteServiceMap.get(item.serviceId)?.name || item.serviceName,
        items: [],
        details: [],
      };

      if (item.serviceId === "pet-stain-odor-removal") {
        service.details.push(
          ["Surface type", surfaceLabels[details.surface || "upholstery"]],
          ["Main concern", problemLabels[details.problem || "both"]],
        );
      }
      if (String(details.notes || "").trim()) {
        service.details.push(["Additional details", String(details.notes).trim()]);
      }

      serviceIndex.set(item.serviceId, service);
      groupedServices.push(service);
    }
    serviceIndex.get(item.serviceId).items.push(item);
  }

  const appointmentRequested = Boolean(
    contact.preferredAppointmentDate && contact.preferredTimeSlot,
  );

  return {
    services: groupedServices,
    contactRows: [
      ["Full Name", contact.fullName],
      ["Phone Number", contact.phone],
      ["Email", contact.email || "Not provided"],
      ["City", contact.city],
      ["ZIP Code", contact.zipCode],
      [
        "Preferred Contact Method",
        contactPreferenceLabels[contact.contactPreference] || "No preference",
      ],
      [
        "Preferred Appointment Date",
        appointmentRequested
          ? formatAppointmentDate(contact.preferredAppointmentDate)
          : "Not provided",
      ],
      [
        "Preferred Time Window",
        appointmentRequested
          ? getTimeSlotLabel(contact.preferredTimeSlot)
          : "Not provided",
      ],
      ["Additional Notes", contact.notes || "Not provided"],
      ["Service Area Verification", getServiceAreaReviewStatus(contact.city)],
    ],
  };
}

export { buildQuoteReviewData, getServiceAreaReviewStatus };
