import { quoteServiceMap } from "./instant-quote-config.mjs";

function normalizeInitialService(serviceId) {
  return quoteServiceMap.has(serviceId) ? serviceId : "";
}

function createQuoteSelectionState(initialService = "") {
  const serviceId = normalizeInitialService(initialService);

  return {
    selectedServices: serviceId ? [serviceId] : [],
    items: [],
    serviceDetails: {},
  };
}

function toggleQuoteService(state, serviceId) {
  if (!quoteServiceMap.has(serviceId)) return state;

  const isSelected = state.selectedServices.includes(serviceId);
  if (isSelected) {
    const serviceDetails = { ...state.serviceDetails };
    delete serviceDetails[serviceId];

    return {
      selectedServices: state.selectedServices.filter((id) => id !== serviceId),
      items: state.items.filter((item) => item.serviceId !== serviceId),
      serviceDetails,
    };
  }

  return {
    ...state,
    selectedServices: [...state.selectedServices, serviceId],
  };
}

function setQuoteItemQuantity(state, serviceId, variantId, quantity) {
  if (!state.selectedServices.includes(serviceId)) return state;

  const service = quoteServiceMap.get(serviceId);
  if (!service?.variants.some((variant) => variant.id === variantId)) return state;

  const items = state.items.filter(
    (item) => !(item.serviceId === serviceId && item.variantId === variantId),
  );

  if (quantity > 0) {
    items.push({ serviceId, variantId, quantity });
  }

  return { ...state, items };
}

function setQuoteServiceDetail(state, serviceId, field, value) {
  if (!state.selectedServices.includes(serviceId)) return state;

  return {
    ...state,
    serviceDetails: {
      ...state.serviceDetails,
      [serviceId]: {
        ...state.serviceDetails[serviceId],
        [field]: value,
      },
    },
  };
}

function getFirstUnconfiguredService(selectedServices, items) {
  const configuredServices = new Set(items.map((item) => item.serviceId));
  return selectedServices.find((serviceId) => !configuredServices.has(serviceId)) || "";
}

function getServiceSelectedQuantity(serviceId, items) {
  return items
    .filter((item) => item.serviceId === serviceId)
    .reduce((total, item) => total + item.quantity, 0);
}

export {
  createQuoteSelectionState,
  getFirstUnconfiguredService,
  getServiceSelectedQuantity,
  normalizeInitialService,
  setQuoteItemQuantity,
  setQuoteServiceDetail,
  toggleQuoteService,
};
