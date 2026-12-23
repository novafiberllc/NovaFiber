"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { serviceAreaCities } from "@/lib/service-area";

export default function CityCombobox({ value, onChange, onBlur, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const optionRefs = useRef([]);
  const listboxId = "service-area-city-options";
  const describedBy = error ? "city-help city-error" : "city-help";

  const filteredCities = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("en-US");
    if (!normalizedQuery) return serviceAreaCities;

    return serviceAreaCities.filter((city) =>
      city.toLocaleLowerCase("en-US").includes(normalizedQuery),
    );
  }, [query]);
  const showSuggestions = isOpen && filteredCities.length > 0;

  useEffect(() => {
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function selectCity(city) {
    onChange(city);
    setIsOpen(false);
    setActiveIndex(-1);
    setQuery("");
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) =>
        Math.min(current + 1, filteredCities.length - 1),
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) =>
        current <= 0 ? filteredCities.length - 1 : current - 1,
      );
      return;
    }

    if (event.key === "Enter" && isOpen && activeIndex >= 0) {
      event.preventDefault();
      selectCity(filteredCities[activeIndex]);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div className="font-medium text-gray-800">
      <label htmlFor="city">City *</label>
      <div className="relative mt-2">
        <input
          ref={inputRef}
          id="city"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={showSuggestions ? listboxId : undefined}
          aria-expanded={showSuggestions}
          aria-activedescendant={
            showSuggestions && activeIndex >= 0
              ? `${listboxId}-${activeIndex}`
              : undefined
          }
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          autoComplete="address-level2"
          maxLength="100"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            setQuery("");
            setIsOpen(true);
          }}
          onBlur={() => {
            setIsOpen(false);
            setActiveIndex(-1);
            setQuery("");
            onBlur();
          }}
          onKeyDown={handleKeyDown}
          className={`min-h-12 w-full rounded-xl border-2 bg-white py-3 pl-4 pr-12 text-gray-900 focus:outline-2 ${
            error
              ? "border-red-600 focus:border-red-700 focus:outline-red-700"
              : "border-gray-300 focus:border-amber-700 focus:outline-amber-700"
          }`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={showSuggestions ? "Close city list" : "Open city list"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setIsOpen(!showSuggestions);
            setActiveIndex(-1);
            setQuery("");
            inputRef.current?.focus();
          }}
          className="absolute right-1 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-gray-600 hover:text-amber-800"
        >
          <ChevronDown
            aria-hidden="true"
            className={`transition-transform ${showSuggestions ? "rotate-180" : ""}`}
            size={20}
          />
        </button>

        {showSuggestions && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Service area cities"
            className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto overscroll-contain rounded-xl border border-gray-300 bg-white py-1 shadow-xl"
          >
            {filteredCities.map((city, index) => {
              const isSelected = city.toLowerCase() === value.trim().toLowerCase();
              const isActive = index === activeIndex;

              return (
                <li
                  key={city}
                  id={`${listboxId}-${index}`}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectCity(city)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm ${
                    isActive
                      ? "bg-amber-50 text-amber-950"
                      : "text-gray-900 hover:bg-gray-50"
                  }`}
                >
                  <span>{city}</span>
                  {isSelected && <Check aria-hidden="true" className="shrink-0" size={17} />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p id="city-help" className="mt-2 text-xs font-normal text-gray-600">
        Choose a city from the list or type your city and continue.
      </p>
      {error && (
        <p id="city-error" className="mt-2 text-sm font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
