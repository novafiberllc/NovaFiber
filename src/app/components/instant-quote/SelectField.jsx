import { ChevronDown } from "lucide-react";

export default function SelectField({
  id,
  label,
  error,
  helperText,
  className = "",
  children,
  ...selectProps
}) {
  const describedBy = [
    error ? `${id}-error` : "",
    helperText ? `${id}-helper` : "",
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <label className={`font-medium text-gray-800 ${className}`} htmlFor={id}>
      {label}
      <span className="relative mt-2 block">
        <select
          {...selectProps}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`min-h-12 w-full appearance-none rounded-xl border bg-white py-3 pl-4 pr-12 text-gray-900 focus:outline-2 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 ${
            error
              ? "border-red-500 focus:border-red-700 focus:outline-red-700"
              : "border-gray-300 focus:border-amber-700 focus:outline-amber-700"
          }`}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-600"
          size={20}
        />
      </span>
      {helperText && (
        <span id={`${id}-helper`} className="mt-2 block text-xs font-normal text-gray-500">
          {helperText}
        </span>
      )}
      {error && (
        <span id={`${id}-error`} className="mt-2 block text-sm font-medium text-red-700">
          {error}
        </span>
      )}
    </label>
  );
}
