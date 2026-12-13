import assert from "node:assert/strict";
import { test } from "node:test";

import { adjustedWaterGoal, calcBmr, calcCalorieGoal, calcGoals, calcMacros, calcWaterGoal } from "../goals.ts";

const man = {
  name: "T", email: "t@x.com", sex: "male", age: 25, weightKg: 80, heightCm: 175, goal: "lose", goalFocus: "lose",
  interests: [], targetWeightKg: 75, notifications: true, activity: "moderate", level: "beginner", wakeTime: "07:00", sleepTime: "23:00",
} as const;

test("BMR (Mifflin-St Jeor) for a man and a woman", () => {
  assert.equal(calcBmr(man), 800 + 1093.75 - 125 + 5);
  assert.equal(calcBmr({ ...man, sex: "female" }), 800 + 1093.75 - 125 - 161);
});

test("calories: TDEE adjusted by goal, rounded to 10", () => {
  assert.equal(calcCalorieGoal(man), 2250); // 1773.75 * 1.55 - 500
  assert.equal(calcCalorieGoal({ ...man, goal: "maintain" }), 2750);
  assert.equal(calcCalorieGoal({ ...man, goal: "gain" }), 3150);
});

test("calories never go below the safe floor", () => {
  const tiny = { ...man, sex: "female", weightKg: 40, heightCm: 150, age: 60, activity: "sedentary" } as const;
  assert.equal(calcCalorieGoal(tiny), 1200);
  assert.equal(calcCalorieGoal({ ...tiny, sex: "male" }), 1500);
});

test("water: 35 ml/kg plus an activity allowance, rounded to 50", () => {
  assert.equal(calcWaterGoal(man), 3300);
  assert.equal(calcWaterGoal({ weightKg: 62, activity: "sedentary" }), 2150);
});

test("macros: protein by body weight, fat 28%, carbs the rest", () => {
  const m = calcMacros(2250, man);
  assert.equal(m.protein, 144);
  assert.equal(m.fat, 70);
  assert.equal(m.carbs, Math.round((2250 - 144 * 4 - 70 * 9) / 4));
});

test("steps and training minutes depend on the goal", () => {
  assert.deepEqual([calcGoals(man).steps, calcGoals(man).workoutMinutes], [10000, 45]);
  const g = calcGoals({ ...man, goal: "gain" });
  assert.deepEqual([g.steps, g.workoutMinutes], [8000, 30]);
});

test("water goal grows 500 ml per training hour", () => {
  assert.equal(adjustedWaterGoal(2000, 60), 2500);
  assert.equal(adjustedWaterGoal(2000, 30), 2250);
  assert.equal(adjustedWaterGoal(2000, 0), 2000);
});
