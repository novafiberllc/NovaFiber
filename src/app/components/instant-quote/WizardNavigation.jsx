import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";

export default function WizardNavigation({
  step,
  disabled,
  isSubmitting,
  submissionMode,
  onBack,
  onContinue,
}) {
  const hasBack = step > 1;
  const isDemo = submissionMode === "demo";
  let shortLabel = "Continue";
  let fullLabel = shortLabel;

  if (isSubmitting) {
    shortLabel = isDemo ? "Validating…" : "Sending…";
    fullLabel = isDemo ? "Validating Demo..." : "Sending your request...";
  } else if (step === 3) {
    fullLabel = "Continue to Contact Details";
  } else if (step === 4) {
    fullLabel = "Continue to Review";
  } else if (step === 5) {
    shortLabel = "Submit";
    fullLabel = isDemo ? "Test Quote Submission (Demo)" : "Submit Quote Request";
  }

  return (
    <div className="mt-10 flex flex-wrap items-center gap-3 sm:flex-nowrap">
      {hasBack && (
        <button
          type="button"
          onClick={onBack}
          className="mr-auto inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded border border-gray-300 px-4 py-3 font-bold text-gray-800 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700 sm:px-5"
        >
          <ArrowLeft aria-hidden="true" size={18} /> Back
        </button>
      )}

      <button
        type={step === 5 ? "submit" : "button"}
        onClick={step === 5 ? undefined : onContinue}
        disabled={disabled}
        className={`ml-auto inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded border px-4 py-3 text-center font-bold focus-visible:outline-2 focus-visible:outline-offset-4 max-sm:whitespace-nowrap sm:px-6 ${
          disabled
            ? "cursor-not-allowed border-gray-300 bg-gray-200 text-gray-500 focus-visible:outline-gray-500"
            : "border-amber-700 bg-amber-700 text-white hover:bg-amber-800 focus-visible:outline-amber-700"
        }`}
      >
        {isSubmitting && (
          <LoaderCircle aria-hidden="true" className="shrink-0 animate-spin" size={18} />
        )}
        <span className="sm:hidden">{shortLabel}</span>
        <span className="hidden sm:inline">{fullLabel}</span>
        {!isSubmitting && (
          <ArrowRight aria-hidden="true" className="shrink-0" size={18} />
        )}
      </button>
    </div>
  );
}
