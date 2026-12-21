const KEY = "habit-tracker:v1";

export function loadHabits(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveHabits(habits, storage = globalThis.localStorage) {
  storage.setItem(KEY, JSON.stringify(habits));
}
