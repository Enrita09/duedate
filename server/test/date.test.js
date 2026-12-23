import test from "node:test";
import assert from "node:assert/strict";
import { formatIstDate, istMonthRange, parseDateOnly } from "../src/utils/date.js";
import { createRecurrenceAnchor, getNextDueDate } from "../src/utils/nextDueDate.js";

test("monthly recurrence from January 31 clamps February and returns to day 31", () => {
  const jan31 = parseDateOnly("2025-01-31");
  const anchor = createRecurrenceAnchor(jan31, "monthly");
  const february = getNextDueDate(jan31, "monthly", anchor);
  assert.equal(formatIstDate(february), "2025-02-28");
  assert.equal(formatIstDate(getNextDueDate(february, "monthly", anchor)), "2025-03-31");
});

test("yearly recurrence preserves leap day anchor through non-leap year", () => {
  const leapDay = parseDateOnly("2024-02-29");
  const anchor = createRecurrenceAnchor(leapDay, "yearly");
  const nonLeap = getNextDueDate(leapDay, "yearly", anchor);
  assert.equal(formatIstDate(nonLeap), "2025-02-28");
  const followingYear = getNextDueDate(nonLeap, "yearly", anchor);
  assert.equal(formatIstDate(followingYear), "2026-02-28");
  const nextFollowingYear = getNextDueDate(followingYear, "yearly", anchor);
  assert.equal(formatIstDate(nextFollowingYear), "2027-02-28");
  assert.equal(
    formatIstDate(getNextDueDate(nextFollowingYear, "yearly", anchor)),
    "2028-02-29",
  );
});

test("date-only validation rejects impossible dates", () => {
  assert.throws(() => parseDateOnly("2025-02-29"), /valid calendar date/);
  assert.throws(() => parseDateOnly("2025-2-03"), /YYYY-MM-DD/);
});

test("IST date parsing and month boundaries are calendar based", () => {
  assert.equal(formatIstDate(parseDateOnly("2026-12-23")), "2026-12-23");
  const { start, end } = istMonthRange(parseDateOnly("2026-12-23"));
  assert.equal(formatIstDate(start), "2026-12-01");
  assert.equal(formatIstDate(end), "2027-01-01");
});

test("yearly recurrence retains the anchor month and day across year boundary", () => {
  const dec31 = parseDateOnly("2025-12-31");
  const anchor = createRecurrenceAnchor(dec31, "yearly");
  assert.equal(formatIstDate(getNextDueDate(dec31, "yearly", anchor)), "2026-12-31");
});
