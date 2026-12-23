import { formatIstDate, parseDateOnly } from "./date.js";

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

export function createRecurrenceAnchor(dateValue, frequency) {
  const [year, month, day] = formatIstDate(dateValue).split("-").map(Number);
  const anchor = { day };
  if (frequency === "yearly") {
    anchor.month = month;
  }
  return anchor;
}

export function getNextDueDate(currentDueDate, frequency, anchor) {
  if (frequency === "one-time") {
    return null;
  }

  const [currentYear, currentMonth, currentDay] = formatIstDate(currentDueDate)
    .split("-")
    .map(Number);
  const day = anchor?.day ?? currentDay;
  let year = currentYear;
  let month = currentMonth - 1;
  if (frequency === "monthly") {
    month += 1;
    if (month > 11) {
      year += 1;
      month = 0;
    }
  } else if (frequency === "yearly") {
    year += 1;
    month = (anchor?.month ?? currentMonth) - 1;
  } else {
    throw new Error("Unsupported bill frequency");
  }

  const nextDay = Math.min(day, daysInMonth(year, month));
  return parseDateOnly(
    `${year}-${String(month + 1).padStart(2, "0")}-${String(nextDay).padStart(2, "0")}`,
  );
}
