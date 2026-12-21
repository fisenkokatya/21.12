import test from "node:test";
import assert from "node:assert/strict";
import {
  shiftDate,
  lastDays,
  createHabit,
  toggleDay,
  currentStreak,
  bestStreak,
  completionRate,
} from "../src/habits.js";
import { loadHabits, saveHabits } from "../src/storage.js";

function memoryStorage(initial) {
  const data = new Map(initial ? [["habit-tracker:v1", initial]] : []);
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, v),
  };
}

test("shiftDate переходит через границу месяца и года", () => {
  assert.equal(shiftDate("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
});

test("lastDays возвращает дни по возрастанию, последний — сегодня", () => {
  assert.deepEqual(lastDays("2026-12-21", 3), ["2026-12-19", "2026-12-20", "2026-12-21"]);
});

test("createHabit обрезает пробелы и отклоняет пустое имя", () => {
  assert.equal(createHabit("  Бег ", "1").name, "Бег");
  assert.throws(() => createHabit("   ", "2"));
});

test("toggleDay добавляет и убирает день, не мутируя исходник", () => {
  const habit = createHabit("Бег", "1");
  const on = toggleDay(habit, "2026-12-21");
  assert.deepEqual(on.done, ["2026-12-21"]);
  assert.deepEqual(habit.done, []);
  assert.deepEqual(toggleDay(on, "2026-12-21").done, []);
});

test("currentStreak считает серию, если сегодня ещё не отмечено", () => {
  const habit = { id: "1", name: "x", done: ["2026-12-19", "2026-12-20"] };
  assert.equal(currentStreak(habit, "2026-12-21"), 2);
});

test("currentStreak обнуляется после пропуска", () => {
  const habit = { id: "1", name: "x", done: ["2026-12-18", "2026-12-19"] };
  assert.equal(currentStreak(habit, "2026-12-21"), 0);
});

test("bestStreak находит самую длинную серию", () => {
  const habit = {
    id: "1",
    name: "x",
    done: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-10", "2026-12-11"],
  };
  assert.equal(bestStreak(habit), 3);
});

test("completionRate считает процент за окно", () => {
  const habit = { id: "1", name: "x", done: ["2026-12-21", "2026-12-20"] };
  assert.equal(completionRate(habit, "2026-12-21", 4), 50);
});

test("storage сохраняет и читает, а на битых данных возвращает []", () => {
  const storage = memoryStorage();
  const habits = [createHabit("Бег", "1")];
  saveHabits(habits, storage);
  assert.deepEqual(loadHabits(storage), habits);
  assert.deepEqual(loadHabits(memoryStorage("{oops")), []);
});
