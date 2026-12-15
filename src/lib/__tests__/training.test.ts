import assert from "node:assert/strict";
import { test } from "node:test";

import { GYM_DAYS, MUSCLE_LABEL } from "../../data/gym-days.ts";
import * as T from "../training.ts";

const move = { moveId: "squat", name: "Squat", focus: "Legs", sets: 3, repsMin: 8, repsMax: 12, unit: "reps", rest: 90 } as const;
const log = (date: string, kg: number, reps: number[], extra: object = {}) => ({
  id: date, title: "Legs", date, at: `${date}T18:00:00.000Z`, durationSec: 3000, kcal: 200, light: false,
  moves: [{ ...move, log: reps.map((r) => ({ kg, reps: r, done: true })) }], ...extra,
});
const on = (today: string, light = false) => ({ today, light });

test("no history: the user picks the weight; bodyweight needs none", () => {
  assert.deepEqual(T.prescribe(move, "barbell", [], on("2026-12-15")), { sets: 3, reps: 8, kg: null, advice: "first", last: null });
  assert.equal(T.prescribe(move, "body only", [], on("2026-12-15")).kg, 0);
});

test("top of the range in every set adds weight and restarts the reps", () => {
  const t = T.prescribe(move, "barbell", [log("2026-12-08", 40, [12, 12, 12])], on("2026-12-15"));
  assert.deepEqual([t.kg, t.reps, t.advice], [42.5, 8, "up"]);
  assert.equal(T.prescribe(move, "dumbbell", [log("2026-12-08", 10, [12, 12, 12])], on("2026-12-15")).kg, 12);
});

test("a workout that felt hard never adds weight", () => {
  const t = T.prescribe(move, "barbell", [log("2026-12-08", 40, [12, 12, 12], { feel: "hard" })], on("2026-12-15"));
  assert.deepEqual([t.kg, t.reps, t.advice], [40, 12, "hold"]);
});

test("in between: same weight, one more rep", () => {
  const t = T.prescribe(move, "barbell", [log("2026-12-08", 40, [10, 9, 9])], on("2026-12-15"));
  assert.deepEqual([t.kg, t.reps, t.advice], [40, 10, "hold"]);
});

test("one miss holds, two misses at the same weight lower it", () => {
  const miss = log("2026-12-08", 50, [8, 7, 5]);
  assert.equal(T.prescribe(move, "barbell", [miss], on("2026-12-15")).advice, "hold");
  const t = T.prescribe(move, "barbell", [log("2026-12-01", 50, [8, 6, 6]), miss], on("2026-12-15"));
  assert.deepEqual([t.kg, t.advice], [45, "down"]);
});

test("a long break and a light day ease off; a light day doesn't become the new normal", () => {
  const good = log("2026-12-01", 50, [10, 10, 10]);
  assert.deepEqual([T.prescribe(move, "barbell", [good], on("2026-12-20")).advice, T.prescribe(move, "barbell", [good], on("2026-12-20")).kg], ["comeback", 45]);
  const light = T.prescribe(move, "barbell", [good], on("2026-12-08", true));
  assert.deepEqual([light.sets, light.kg, light.advice], [2, 45, "light"]);
  const after = T.prescribe(move, "barbell", [good, log("2026-12-08", 45, [8, 8], { light: true })], on("2026-12-15"));
  assert.deepEqual([after.kg, after.reps], [50, 11]);
});

const moves = Object.fromEntries(Object.entries(GYM_DAYS).map(([k, d]) => [k, d.moves])) as never;
const day = (muscles: string[], minutes = 60) => T.dayTemplate(muscles as never, moves, MUSCLE_LABEL, "beginner", minutes);

test("every gym day has five exercises; mixed days share five", () => {
  for (const [k, d] of Object.entries(GYM_DAYS)) assert.equal(d.moves.length, 5, k);
  assert.equal(day(["legs"], 90).moves.length, 5);
  assert.deepEqual(day(["shoulders", "arms"], 90).moves.map((m) => m.moveId.slice(4, 12)), ["dumbbell", "side-lat", "reverse-", "barbell-", "triceps-"]);
});

test("short sessions keep the most important exercises", () => {
  const short = day(["legs"], 25).moves;
  assert.ok(short.length < 5 && T.sessionMinutes(short) <= 25);
  assert.equal(short[0].moveId, "gym-barbell-squat");
});

test("split covers all muscles, and an injured muscle never appears", () => {
  for (const n of [2, 3, 4, 5, 6]) {
    assert.equal(T.defaultSplit(n).length, n);
    assert.equal(new Set(T.defaultSplit(n).flat()).size, 6);
    const s = T.defaultSplit(n, ["legs"]);
    assert.equal(s.length, n);
    assert.ok(!s.flat().includes("legs") && s.every((d) => d.length > 0));
  }
});

let n = 0;
const plan = () => T.buildSessions([day(["chest"]), day(["back"]), day(["legs"])], [0, 2, 4], "2026-12-15", () => `s${n++}`);

test("a 3-day plan is 12 sessions on the chosen weekdays", () => {
  const s = plan();
  assert.equal(s.length, 12);
  assert.deepEqual(s.slice(0, 4).map((x) => x.date), ["2026-12-15", "2026-12-17", "2026-12-20", "2026-12-22"]);
  assert.deepEqual([s[0].week, s[3].week, s[11].week], [1, 2, 4]);
});

test("missed sessions slide in order, without touching finished ones", () => {
  const s = plan();
  s[0].done = true;
  const moved = T.slideSessions(s, [0, 2, 4], "2026-12-21");
  assert.equal(moved[0].date, "2026-12-15");
  assert.deepEqual(moved.slice(1, 4).map((x) => [x.title, x.date]), [["Back", "2026-12-22"], ["Legs", "2026-12-24"], ["Chest", "2026-12-27"]]);
  assert.equal(T.slideSessions(s, [0, 2, 4], "2026-12-17"), s);
});

test("summary compares the same exercise and finds records", () => {
  const a = log("2026-12-08", 40, [10, 10, 10]);
  const b = log("2026-12-15", 42, [10, 10, 10]);
  assert.equal(T.compareWithLast(b, [a, b]), 5);
  assert.deepEqual(T.records(b, [a, b]), [{ name: "Squat", kg: 42 }]);
  assert.equal(T.compareWithLast(a, [a, b]), null);
});

test("weekly streak ignores the unfinished current week", () => {
  const logs = ["2026-12-01", "2026-12-03", "2026-12-08", "2026-12-10", "2026-12-15"].map((date) => ({ date }));
  assert.deepEqual(T.weeklyStreak(logs, 2, "2026-12-16"), { weeks: 2, thisWeek: 1 });
  assert.equal(T.weeklyStreak(logs, 3, "2026-12-16").weeks, 0);
});
