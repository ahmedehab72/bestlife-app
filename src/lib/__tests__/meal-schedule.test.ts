import assert from "node:assert/strict";
import { test } from "node:test";

import { scheduleDates } from "../meal-schedule.ts";

const ALL = [0, 1, 2, 3, 4, 5, 6];
// 2026-12-16 is a Wednesday.
const now = new Date(2026, 11, 16, 10, 0);

test("every day gives two weeks of dates, starting today when the time is still ahead", () => {
  const dates = scheduleDates(ALL, "20:00", now);
  assert.equal(dates.length, 14);
  assert.equal(dates[0], "2026-12-16");
  assert.equal(dates[13], "2026-12-29");
});

test("today is skipped once its time has passed", () => {
  assert.equal(scheduleDates(ALL, "08:00", now)[0], "2026-12-17");
  assert.equal(scheduleDates(ALL, "08:00", now).length, 13);
});

test("only the chosen weekdays are used", () => {
  // Mondays and Fridays: Fri 18, Mon 21, Fri 25, Mon 28
  assert.deepEqual(scheduleDates([1, 5], "20:00", now), ["2026-12-18", "2026-12-21", "2026-12-25", "2026-12-28"]);
  assert.deepEqual(scheduleDates([], "20:00", now), []);
});
