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

  return (
    <div className="mt-10 flex items-center gap-3">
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
        className={`ml-auto inline-flex min-h-12 w-auto shrink-0 items-center justify-center gap-2 rounded border px-4 py-3 text-center font-bold focus-visible:outline-2 focus-visible:outline-offset-4 sm:px-6 ${
          disabled
            ? "cursor-not-allowed border-gray-300 bg-gray-200 text-gray-500 focus-visible:outline-gray-500"
            : "border-amber-700 bg-amber-700 text-white hover:bg-amber-800 focus-visible:outline-amber-700"
        }`}
      >
        {isSubmitting ? (
          <>
            <LoaderCircle aria-hidden="true" className="shrink-0 animate-spin" size={18} />
            {submissionMode === "demo" ? "Validating Demo..." : "Sending your request..."}
          </>
        ) : step === 3 ? (
          <>
            Continue to Contact Details
            <ArrowRight aria-hidden="true" className="shrink-0" size={18} />
          </>
        ) : step === 4 ? (
          <>
            Continue to Review
            <ArrowRight aria-hidden="true" className="shrink-0" size={18} />
          </>
        ) : step === 5 ? (
          <>
            {submissionMode === "demo"
              ? "Test Quote Submission (Demo)"
              : "Submit Quote Request"}
            <ArrowRight aria-hidden="true" className="shrink-0" size={18} />
          </>
        ) : (
          <>
            Continue
            <ArrowRight aria-hidden="true" className="shrink-0" size={18} />
          </>
        )}
      </button>
    </div>
  );
}
