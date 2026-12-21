export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftDate(key, delta) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + delta));
  return date.toISOString().slice(0, 10);
}

export function lastDays(today, count) {
  return Array.from({ length: count }, (_, i) => shiftDate(today, i - (count - 1)));
}

export function createHabit(name, id) {
  const title = name.trim();
  if (!title) {
    throw new Error("Название не может быть пустым");
  }
  return { id, name: title, done: [] };
}

export function toggleDay(habit, key) {
  const done = habit.done.includes(key)
    ? habit.done.filter((d) => d !== key)
    : [...habit.done, key].sort();
  return { ...habit, done };
}

export function currentStreak(habit, today) {
  const set = new Set(habit.done);
  let cursor = set.has(today) ? today : shiftDate(today, -1);
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = shiftDate(cursor, -1);
  }
  return count;
}

export function bestStreak(habit) {
  const sorted = [...new Set(habit.done)].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const key of sorted) {
    run = prev && shiftDate(prev, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prev = key;
  }
  return best;
}

export function completionRate(habit, today, days) {
  const set = new Set(habit.done);
  let hit = 0;
  for (let i = 0; i < days; i += 1) {
    if (set.has(shiftDate(today, -i))) {
      hit += 1;
    }
  }
  return Math.round((hit / days) * 100);
}
