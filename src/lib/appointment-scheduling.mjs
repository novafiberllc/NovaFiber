import { appointmentConfig } from "./appointment-config.mjs";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function partsToObject(parts) {
  return Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
}

function getBusinessDateTimeParts(now = new Date()) {
  const parts = partsToObject(
    new Intl.DateTimeFormat("en-US", {
      timeZone: appointmentConfig.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now),
  );

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

function isValidDateString(value) {
  if (!datePattern.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function getWeekdayIndex(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay();
}

function getTimeZoneOffsetMs(instant) {
  const parts = partsToObject(
    new Intl.DateTimeFormat("en-US", {
      timeZone: appointmentConfig.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(instant),
  );
  const representedAsUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return representedAsUtc - instant.getTime();
}

function getAppointmentStartInstant(dateString, startTime) {
  const [year, month, day] = dateString.split("-").map(Number);
  const [hour, minute] = startTime.split(":").map(Number);
  const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  let instant = new Date(wallClockAsUtc);

  instant = new Date(wallClockAsUtc - getTimeZoneOffsetMs(instant));
  instant = new Date(wallClockAsUtc - getTimeZoneOffsetMs(instant));
  return instant;
}

function getScheduledSlots(dateString) {
  if (!isValidDateString(dateString)) return [];
  const scheduledIds = new Set(
    appointmentConfig.weeklySchedule[getWeekdayIndex(dateString)] || [],
  );
  return appointmentConfig.slots.filter((slot) => scheduledIds.has(slot.id));
}

function getAvailableAppointmentSlots(dateString, now = new Date()) {
  if (!isValidDateString(dateString)) return [];
  const businessNow = getBusinessDateTimeParts(now);
  if (dateString < businessNow.date) return [];

  const earliestStart = new Date(
    now.getTime() + appointmentConfig.minimumLeadTimeMinutes * 60_000,
  );

  return getScheduledSlots(dateString).filter(
    (slot) => getAppointmentStartInstant(dateString, slot.start) > earliestStart,
  );
}

function validateAppointmentRequest(rawDate, rawSlot, now = new Date()) {
  const preferredAppointmentDate = String(rawDate || "").trim();
  const preferredTimeSlot = String(rawSlot || "").trim();
  const errors = {};

  if (!preferredAppointmentDate && !preferredTimeSlot) {
    return {
      preferredAppointmentDate,
      preferredTimeSlot,
      errors,
      isValid: true,
    };
  }

  if (!preferredAppointmentDate) {
    errors.preferredAppointmentDate = "Choose a date before selecting a time window.";
  } else if (!isValidDateString(preferredAppointmentDate)) {
    errors.preferredAppointmentDate = "Choose a valid appointment date.";
  } else if (preferredAppointmentDate < getBusinessDateTimeParts(now).date) {
    errors.preferredAppointmentDate = "Choose today or a future date.";
  }

  if (!preferredTimeSlot) {
    errors.preferredTimeSlot = "Choose an available time window for this date.";
  } else if (preferredAppointmentDate && isValidDateString(preferredAppointmentDate)) {
    const availableSlots = getAvailableAppointmentSlots(preferredAppointmentDate, now);
    if (!availableSlots.some((slot) => slot.id === preferredTimeSlot)) {
      errors.preferredTimeSlot =
        "This time window is no longer available. Choose another option.";
    }
  }

  return {
    preferredAppointmentDate,
    preferredTimeSlot,
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}

function formatAppointmentDate(dateString) {
  if (!isValidDateString(dateString)) return "Not provided";
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function getTimeSlotLabel(slotId) {
  return appointmentConfig.slots.find((slot) => slot.id === slotId)?.label || "Not provided";
}

export {
  formatAppointmentDate,
  getAppointmentStartInstant,
  getAvailableAppointmentSlots,
  getBusinessDateTimeParts,
  getTimeSlotLabel,
  isValidDateString,
  validateAppointmentRequest,
};
