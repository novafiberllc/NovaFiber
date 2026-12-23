"use client";

import { useEffect, useRef } from "react";
import { ChevronRight } from "lucide-react";

const steps = [
  "Services",
  "Details",
  "Estimate",
  "Contact",
  "Review",
  "Confirmation",
];

export default function QuoteProgress({ currentStep }) {
  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;
  const scrollerRef = useRef(null);
  const currentStepRef = useRef(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const current = currentStepRef.current;
    if (!scroller || !current) return;

    const left = current.offsetLeft - (scroller.clientWidth - current.clientWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [currentStep]);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-gray-500">
        <span>Step {currentStep} of {steps.length}</span>
        <span>{steps[currentStep - 1]}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Step ${currentStep} of ${steps.length}: ${steps[currentStep - 1]}`}
        aria-valuemin="1"
        aria-valuemax={steps.length}
        aria-valuenow={currentStep}
        className="h-2 overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className="h-full rounded-full bg-amber-700 motion-safe:transition-[width] motion-safe:duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <nav
        ref={scrollerRef}
        aria-label="Quote progress"
        tabIndex="0"
        className="mt-3 overflow-x-auto pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
      >
        <ol className="flex min-w-max items-center text-xs text-gray-500 sm:text-sm">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isCurrent = currentStep === stepNumber;
            const isCompleted = currentStep > stepNumber;

            return (
              <li key={step} className="flex items-center">
                <span
                  ref={isCurrent ? currentStepRef : undefined}
                  aria-current={isCurrent ? "step" : undefined}
                  className={
                    isCurrent
                      ? "font-bold text-amber-900"
                      : isCompleted
                        ? "font-semibold text-amber-700"
                        : "font-normal text-gray-500"
                  }
                >
                  {step}
                </span>
                {index < steps.length - 1 && (
                  <ChevronRight
                    aria-hidden="true"
                    className="mx-2 shrink-0 text-gray-400 sm:mx-3"
                    size={16}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
