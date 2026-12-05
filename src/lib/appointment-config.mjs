const hourlySlots = [
  { id: "09:00-10:00", start: "09:00", end: "10:00", label: "9:00 AM – 10:00 AM" },
  { id: "10:00-11:00", start: "10:00", end: "11:00", label: "10:00 AM – 11:00 AM" },
  { id: "11:00-12:00", start: "11:00", end: "12:00", label: "11:00 AM – 12:00 PM" },
  { id: "12:00-13:00", start: "12:00", end: "13:00", label: "12:00 PM – 1:00 PM" },
  { id: "13:00-14:00", start: "13:00", end: "14:00", label: "1:00 PM – 2:00 PM" },
  { id: "14:00-15:00", start: "14:00", end: "15:00", label: "2:00 PM – 3:00 PM" },
  { id: "15:00-16:00", start: "15:00", end: "16:00", label: "3:00 PM – 4:00 PM" },
  { id: "16:00-17:00", start: "16:00", end: "17:00", label: "4:00 PM – 5:00 PM" },
  { id: "17:00-18:00", start: "17:00", end: "18:00", label: "5:00 PM – 6:00 PM" },
  { id: "18:00-19:00", start: "18:00", end: "19:00", label: "6:00 PM – 7:00 PM" },
];

const dailySlotIds = hourlySlots.map((slot) => slot.id);

const appointmentConfig = {
  timeZone: "America/Chicago",
  status: "temporary_demo_configuration",
  isConfirmed: false,
  minimumLeadTimeMinutes: 0,
  slots: hourlySlots,
  weeklySchedule: {
    0: dailySlotIds,
    1: dailySlotIds,
    2: dailySlotIds,
    3: dailySlotIds,
    4: dailySlotIds,
    5: dailySlotIds,
    6: dailySlotIds,
  },
};

export { appointmentConfig };
