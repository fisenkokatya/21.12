import {
  toDateKey,
  lastDays,
  createHabit,
  toggleDay,
  currentStreak,
  bestStreak,
  completionRate,
} from "./habits.js";
import { loadHabits, saveHabits } from "./storage.js";

const list = document.querySelector("#habit-list");
const form = document.querySelector("#habit-form");
const input = document.querySelector("#habit-name");
const empty = document.querySelector("#empty");
const error = document.querySelector("#error");
const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });

let habits = loadHabits();

function commit(next) {
  habits = next;
  saveHabits(habits);
  render();
}

function dayLabel(key) {
  const [y, m, d] = key.split("-").map(Number);
  return weekday.format(new Date(y, m - 1, d));
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function renderHabit(habit, today, days) {
  const item = document.createElement("li");
  item.className = "habit";

  const head = document.createElement("div");
  head.className = "habit-head";

  const title = document.createElement("h2");
  title.textContent = habit.name;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.textContent = "Удалить";
  remove.addEventListener("click", () => {
    commit(habits.filter((h) => h.id !== habit.id));
  });

  head.append(title, remove);

  const stats = document.createElement("p");
  stats.className = "stats";
  stats.textContent =
    `Серия: ${currentStreak(habit, today)} · ` +
    `Рекорд: ${bestStreak(habit)} · ` +
    `30 дней: ${completionRate(habit, today, 30)}%`;

  const grid = document.createElement("div");
  grid.className = "days";

  for (const key of days) {
    const isDone = habit.done.includes(key);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day" + (isDone ? " done" : "") + (key === today ? " today" : "");
    button.setAttribute("aria-pressed", String(isDone));
    button.title = key;
    button.textContent = dayLabel(key);
    button.addEventListener("click", () => {
      commit(habits.map((h) => (h.id === habit.id ? toggleDay(h, key) : h)));
    });
    grid.append(button);
  }

  item.append(head, stats, grid);
  return item;
}

function render() {
  const today = toDateKey(new Date());
  const days = lastDays(today, 7);
  list.replaceChildren(...habits.map((h) => renderHabit(h, today, days)));
  empty.hidden = habits.length > 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const habit = createHabit(input.value, newId());
    error.textContent = "";
    input.value = "";
    commit([...habits, habit]);
  } catch (e) {
    error.textContent = e.message;
  }
});

render();
