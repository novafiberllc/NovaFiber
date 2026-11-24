import { CheckCircle2, RotateCcw } from "lucide-react";
import EstimateSummary from "./EstimateSummary";

export default function DemoConfirmation({ result, onRestart }) {
  return (
    <section className="text-center" aria-labelledby="confirmation-heading">
      <CheckCircle2 aria-hidden="true" className="mx-auto text-green-700" size={56} />
      <p className="mt-5 text-sm font-bold uppercase tracking-widest text-green-700">Demo only</p>
      <h3 id="confirmation-heading" className="mt-2 text-3xl font-bold">Demo completed successfully</h3>
      <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-gray-600">
        Your quote was calculated and the form was validated. This is a preview—no request was submitted, stored, or emailed to NovaFiber.
      </p>
      <div className="mx-auto mt-6 max-w-md rounded-xl border border-gray-200 bg-[#F7F7F7] px-4 py-4">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Test ID</p>
        <p className="mt-1 break-all font-mono font-bold text-gray-900">{result.requestId}</p>
      </div>
      <div className="mt-7 text-left"><EstimateSummary estimate={result.estimate} compact /></div>
      <button type="button" onClick={onRestart} className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded bg-amber-700 px-6 py-3 font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">
        <RotateCcw aria-hidden="true" size={18} /> Start New Quote
      </button>
    </section>
  );
}
