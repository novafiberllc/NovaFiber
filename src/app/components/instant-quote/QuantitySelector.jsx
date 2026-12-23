import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/instant-quote.mjs";

export default function QuantitySelector({ id, icon, label, quantity, onChange }) {
  return (
    <div className="flex min-h-16 flex-col items-stretch justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
      <label
        htmlFor={id}
        className="flex min-w-0 items-center gap-3 font-medium text-gray-800"
      >
        {icon && (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            {icon}
          </span>
        )}
        <span>{label}</span>
      </label>
      <div className="flex shrink-0 items-center justify-end gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label} quantity`}
          onClick={() => onChange(Math.max(0, quantity - 1))}
          disabled={quantity === 0}
          className="inline-flex size-11 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:border-amber-700 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus aria-hidden="true" size={18} />
        </button>
        <input
          id={id}
          type="number"
          min="0"
          max={MAX_QUANTITY}
          inputMode="numeric"
          value={quantity}
          onChange={(event) => {
            const value = Number(event.target.value);
            onChange(
              Number.isFinite(value)
                ? Math.min(MAX_QUANTITY, Math.max(0, Math.trunc(value)))
                : 0,
            );
          }}
          className="quote-quantity-input h-11 w-14 rounded-lg border border-gray-300 text-center font-bold focus:border-amber-700 focus:outline-2 focus:outline-amber-700"
        />
        <button
          type="button"
          aria-label={`Increase ${label} quantity`}
          onClick={() => onChange(Math.min(MAX_QUANTITY, quantity + 1))}
          disabled={quantity >= MAX_QUANTITY}
          className="inline-flex size-11 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:border-amber-700 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus aria-hidden="true" size={18} />
        </button>
      </div>
    </div>
  );
}
