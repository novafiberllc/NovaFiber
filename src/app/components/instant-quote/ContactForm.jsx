import Link from "next/link";
import ResponsiveQuoteLink from "@/app/components/shared/ResponsiveQuoteLink";
import SelectField from "./SelectField";
import { appointmentConfig } from "@/lib/appointment-config.mjs";
import { serviceAreas } from "@/lib/service-area";

const inputClass = (hasError = false) =>
  `mt-2 min-h-12 w-full rounded-xl border-2 bg-white px-4 py-3 text-gray-900 focus:outline-2 ${
    hasError
      ? "border-red-600 focus:border-red-700 focus:outline-red-700"
      : "border-gray-300 focus:border-amber-700 focus:outline-amber-700"
  }`;
const privacyUrl =
  "https://sites.google.com/view/novafiberllcprivacypolicy/privacy-policy";

function FieldError({ id, message }) {
  return message ? (
    <p id={id} className="mt-2 text-sm font-medium text-red-700" role="alert">
      {message}
    </p>
  ) : null;
}

export default function ContactForm({
  contact,
  onChange,
  onBlur,
  errors,
  submitError,
  availableSlots,
  minDate,
  appointmentNotice,
}) {
  const normalizedCity = contact.city.trim().toLowerCase().replace(/,\s*il$/i, "");
  const matchedCity = serviceAreas.find(
    (area) => area.replace(/,\s*IL$/i, "").toLowerCase() === normalizedCity,
  );
  const hasCity = contact.city.trim().length >= 2;

  const field = (name) => ({
    value: contact[name],
    onChange: (event) => onChange(name, event.target.value),
    onBlur: () => onBlur(name),
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  const timeSlotPrompt = !contact.preferredAppointmentDate
    ? "Select a date first"
    : availableSlots.length
      ? "Select a time window"
      : "No demo time windows available";

  return (
    <section aria-labelledby="contact-heading">
      <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
        Request details
      </p>
      <h3 id="contact-heading" className="mt-2 text-3xl font-bold">
        Your Contact Details
      </h3>
      <p className="mt-3 text-gray-600">
        Required fields are marked with an asterisk. In demo mode, no request is sent to NovaFiber.
      </p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <label className="font-medium text-gray-800">
          Full Name *
          <input {...field("fullName")} type="text" autoComplete="name" maxLength="100" className={inputClass(Boolean(errors.fullName))} />
          <FieldError id="fullName-error" message={errors.fullName} />
        </label>
        <label className="font-medium text-gray-800">
          Phone Number *
          <input {...field("phone")} type="tel" autoComplete="tel" maxLength="30" placeholder="(331) 555-0123" className={inputClass(Boolean(errors.phone))} />
          <FieldError id="phone-error" message={errors.phone} />
        </label>
        <label className="font-medium text-gray-800">
          City *
          <input {...field("city")} type="text" autoComplete="address-level2" maxLength="100" list="service-area-cities" className={inputClass(Boolean(errors.city))} />
          <datalist id="service-area-cities">
            {serviceAreas.map((area) => (
              <option key={area} value={area.replace(/,\s*IL$/i, "")} />
            ))}
          </datalist>
          <FieldError id="city-error" message={errors.city} />
        </label>
        <label className="font-medium text-gray-800">
          ZIP Code *
          <input {...field("zipCode")} type="text" inputMode="numeric" autoComplete="postal-code" maxLength="10" placeholder="60440" className={inputClass(Boolean(errors.zipCode))} />
          <FieldError id="zipCode-error" message={errors.zipCode} />
        </label>
      </div>

      {hasCity && (
        <div
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
            matchedCity
              ? "border-green-200 bg-green-50 text-green-900"
              : "border-amber-200 bg-amber-50 text-gray-800"
          }`}
          role="status"
        >
          {matchedCity
            ? `${matchedCity} is in NovaFiber’s general service area. Final availability still depends on scheduling and job details.`
            : "This city is not in the confirmed list. You can still complete the demo; NovaFiber would manually verify availability."}
          <Link href="/service-area" className="ml-1 font-bold underline underline-offset-2">
            View service area
          </Link>
        </div>
      )}

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="font-medium text-gray-800">
          Email (optional)
          <input {...field("email")} type="email" autoComplete="email" maxLength="150" className={inputClass(Boolean(errors.email))} />
          <FieldError id="email-error" message={errors.email} />
        </label>
        <SelectField
          id="contactPreference"
          label="Preferred Contact Method"
          value={contact.contactPreference}
          onChange={(event) => onChange("contactPreference", event.target.value)}
          onBlur={() => onBlur("contactPreference")}
          error={errors.contactPreference}
        >
          <option value="">No preference</option>
          <option value="phone">Phone call</option>
          <option value="text">Text message</option>
          <option value="email">Email</option>
        </SelectField>
        <label className="font-medium text-gray-800">
          Preferred Appointment Date
          <input
            {...field("preferredAppointmentDate")}
            type="date"
            min={minDate}
            className={inputClass(Boolean(errors.preferredAppointmentDate))}
          />
          <FieldError id="preferredAppointmentDate-error" message={errors.preferredAppointmentDate} />
        </label>
        <SelectField
          id="preferredTimeSlot"
          label="Preferred Time Window"
          value={contact.preferredTimeSlot}
          onChange={(event) => onChange("preferredTimeSlot", event.target.value)}
          onBlur={() => onBlur("preferredTimeSlot")}
          error={errors.preferredTimeSlot}
          disabled={!contact.preferredAppointmentDate || availableSlots.length === 0}
        >
          <option value="">{timeSlotPrompt}</option>
          {availableSlots.map((slot) => (
            <option key={slot.id} value={slot.id}>{slot.label}</option>
          ))}
        </SelectField>
        <div className="sm:col-span-2">
          <p className="text-sm text-gray-600">
            Your preferred appointment time is a request and will be confirmed by NovaFiber.
          </p>
          {!appointmentConfig.isConfirmed && (
            <p className="mt-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
              Demo availability uses temporary weekday testing hours. NovaFiber’s actual schedule must be confirmed before live launch.
            </p>
          )}
          {appointmentNotice && (
            <p className="mt-2 text-sm font-medium text-amber-800" role="status">{appointmentNotice}</p>
          )}
        </div>
        <label className="font-medium text-gray-800 sm:col-span-2">
          Additional Notes
          <textarea {...field("notes")} rows="4" maxLength="1500" className={inputClass(Boolean(errors.notes))} />
        </label>
      </div>

      <aside className="mt-6 rounded-xl border border-gray-200 bg-[#F7F7F7] p-4">
        <p className="font-bold">Want to share photos?</p>
        <p className="mt-1 text-sm text-gray-600">
          Use NovaFiber’s existing secure contact route; this demo does not pretend to upload files.
        </p>
        <div className="mt-3">
          <ResponsiveQuoteLink className="rounded border border-amber-700 px-4 py-2 font-bold text-amber-800 hover:bg-amber-50" />
        </div>
      </aside>

      <p className="mt-5 text-sm leading-relaxed text-gray-600">
        By continuing, you agree that your details may be used to respond to this service request. This is not consent to marketing messages. Read the{" "}
        <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-amber-800 underline underline-offset-2">Privacy Policy</a>.
      </p>
      {submitError && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-800" role="alert">{submitError}</p>
      )}
    </section>
  );
}
