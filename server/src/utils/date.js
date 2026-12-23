const IST_OFFSET_MINUTES = 330;
const DAY_MS = 24 * 60 * 60 * 1000;

function invalidDate(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export function parseDateOnly(value, fieldName = "dueDate") {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw invalidDate(`${fieldName} must be a date in YYYY-MM-DD format`);
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw invalidDate(`${fieldName} must be a valid calendar date`);
  }

  return new Date(date.getTime() - IST_OFFSET_MINUTES * 60 * 1000);
}

export function formatIstDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date");
  }

  const ist = new Date(date.getTime() + IST_OFFSET_MINUTES * 60 * 1000);
  return [
    ist.getUTCFullYear(),
    String(ist.getUTCMonth() + 1).padStart(2, "0"),
    String(ist.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

export function istToday(now = new Date()) {
  return parseDateOnly(formatIstDate(now));
}

export function addCalendarDays(value, days) {
  return new Date(value.getTime() + days * DAY_MS);
}

export function istMonthRange(now = new Date()) {
  const [year, month] = formatIstDate(now).split("-").map(Number);
  const nextMonthYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  return {
    start: parseDateOnly(`${year}-${String(month).padStart(2, "0")}-01`),
    end: parseDateOnly(`${nextMonthYear}-${String(nextMonth).padStart(2, "0")}-01`),
  };
}
