function getQuoteSubmissionMode() {
  const configuredMode = process.env.QUOTE_SUBMISSION_MODE?.toLowerCase();

  if (configuredMode === "demo" || configuredMode === "live") {
    return configuredMode;
  }

  if (
    process.env.NODE_ENV !== "production" ||
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development"
  ) {
    return "demo";
  }

  return "not_configured";
}

async function submitLiveQuote() {
  return {
    status: "not_configured",
    message: "Live quote delivery has not been configured.",
  };
}

export { getQuoteSubmissionMode, submitLiveQuote };
