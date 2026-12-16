import assert from "node:assert/strict";
import { test } from "node:test";

import { firedBetween, mergeFired } from "../reminder-history.ts";

const water = { type: "water", title: "Time for water", body: "", route: "water" } as const;
const ALL = [0, 1, 2, 3, 4, 5, 6];
// 2026-12-13 is a Sunday. Local times on purpose: reminders follow the phone's clock.
const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m);

test("daily reminders are listed for every day the app was closed", () => {
  const plan = { once: [], repeating: [{ ...water, minutes: 9 * 60, days: ALL }] };
  const fired = firedBetween(plan, at(13, 10), at(16, 9));
  assert.deepEqual(fired.map((f) => f.at), [14, 15, 16].map((d) => at(d, 9).toISOString()));
});

test("weekly reminders only count on their days", () => {
  const plan = { once: [], repeating: [{ ...water, minutes: 18 * 60, days: [1, 3] }] };
  assert.equal(firedBetween(plan, at(13, 0), at(19, 23)).length, 2);
});

test("one-off reminders count once, and future ones don't", () => {
  const plan = { once: [at(14, 8), at(20, 8)].map((d) => ({ ...water, at: d.toISOString() })), repeating: [] };
  const fired = firedBetween(plan, at(13, 0), at(14, 8));
  assert.equal(fired.length, 1);
  assert.equal(firedBetween(plan, at(14, 8), at(15, 8)).length, 0);
});

test("merging keeps newest first, without duplicates or old items", () => {
  const plan = { once: [], repeating: [{ ...water, minutes: 9 * 60, days: ALL }] };
  const fired = firedBetween(plan, at(13, 10), at(15, 10));
  const old = { ...fired[0], id: "old", at: new Date(2026, 10, 1).toISOString() };
  const merged = mergeFired([fired[0], old], fired, at(15, 10));
  assert.deepEqual(merged.map((m) => m.at), [at(15, 9).toISOString(), at(14, 9).toISOString()]);
});
