import {
  validateState as validateLegacy,
  validDate,
  STORAGE_KEY as LEGACY_KEY,
} from "./planner.js";
import {
  initial,
  GROUPS,
  budget,
  validWeek,
  sum,
  periodKey,
  freshTimer,
  settleFocus,
} from "./priorities.js";
export { dayCapacityFor, planLabels } from "./priorities.js";

export const STORAGE_KEY = "afterhours.public.v2";
const fail = () => {
  throw new Error("Choose a valid AFTERHOURS public planner backup.");
};
const isObject = (value) =>
  value && typeof value === "object" && !Array.isArray(value);
const isText = (value, max = 180) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;
export const validLabel = (value) =>
  isText(value, 28) &&
  !["__proto__", "constructor", "prototype"].includes(value.toLowerCase());
const choices = (value, list) => (list.includes(value) ? value : fail());
const bool = (value) => (typeof value === "boolean" ? value : fail());
const numeric = (value, max) =>
  Number.isFinite(value) && value >= 0 && value <= max ? value : fail();
const label = (value) => (validLabel(value) ? value : fail());
const date = (value) => (validDate(value) ? value : fail());
function labels(value, max) {
  if (
    !Array.isArray(value) ||
    value.length > max ||
    new Set(value).size !== value.length
  )
    fail();
  value.forEach(label);
  if (new Set(value.map((item) => item.toLowerCase())).size !== value.length)
    fail();
  return [...value];
}
function week(value) {
  if (
    !isObject(value) ||
    !Array.isArray(value.days) ||
    value.days.length > 7 ||
    new Set(value.days).size !== value.days.length
  )
    fail();
  const result = {
    days: value.days.map((day) => choices(day, [0, 1, 2, 3, 4, 5, 6])),
  };
  for (const key of ["work", "sleep", "commute", "essentials"]) {
    if (value[key] === "") result[key] = "";
    else {
      const n = Number(value[key]);
      if (typeof value[key] !== "number" && typeof value[key] !== "string")
        fail();
      numeric(n, 1000000);
      result[key] = n;
    }
  }
  return result;
}
function allocations(value, capacity, max = 100) {
  if (!isObject(value) || Object.keys(value).length > max) fail();
  const entries = Object.entries(value).map(([key, n]) => [
    label(key),
    numeric(n, capacity),
  ]);
  if (sum(entries.map(([, n]) => n)) > capacity + 0.000001) fail();
  return Object.fromEntries(entries);
}
export const goalProgress = (goal) =>
  goal.steps.length
    ? Math.round(
        (goal.steps.filter((step) => step.done).length / goal.steps.length) *
          100,
      )
    : goal.done
      ? 100
      : 0;

// Whitelist fields on import. Unknown metadata never becomes executable markup or state.
export function validateState(input) {
  if (!isObject(input) || input.version !== 2) fail();
  const state = initial();
  state.nav = choices(input.nav, ["home", "missions", "schedule"]);
  state.step = choices(input.step, [0, 1, 2]);
  state.complete = bool(input.complete);
  state.idealInitialized = bool(input.idealInitialized);
  state.motion = bool(input.motion);
  state.priorities = labels(input.priorities, 5);
  state.custom = labels(input.custom, 100);
  state.legacyLabels = labels(input.legacyLabels, 100);
  state.bubbleGroup = choices(input.bubbleGroup, [
    ...Object.keys(GROUPS),
    "custom",
  ]);
  state.current = week(input.current);
  state.ideal = week(input.ideal);
  if (
    state.complete &&
    (state.priorities.length !== 5 ||
      !validWeek(state.current) ||
      !validWeek(state.ideal))
  )
    fail();
  state.targets = allocations(input.targets, budget(state.ideal).free, 5);
  if (Object.keys(state.targets).some((key) => !state.priorities.includes(key)))
    fail();
  state.date = date(input.date);
  state.range = choices(input.range, ["day", "week", "month"]);
  state.missionRange = choices(input.missionRange, ["day", "week", "month"]);
  if (
    !isObject(input.overrides) ||
    !isObject(input.dayBudgets) ||
    !isObject(input.legacyDays) ||
    Object.keys(input.overrides).length > 3660 ||
    Object.keys(input.legacyDays).length > 3660
  )
    fail();
  for (const [key, values] of Object.entries(input.overrides)) {
    date(key);
    state.dayBudgets[key] = numeric(input.dayBudgets[key], 24);
    state.overrides[key] = allocations(values, state.dayBudgets[key]);
  }
  for (const [key, values] of Object.entries(input.legacyDays)) {
    date(key);
    state.legacyDays[key] = allocations(values, 24);
  }
  const ids = new Set();
  const id = (value) => {
    if (!isText(value, 100) || ids.has(value)) fail();
    ids.add(value);
    return value;
  };
  if (
    !Array.isArray(input.missions) ||
    input.missions.length > 10000 ||
    !Array.isArray(input.goals) ||
    input.goals.length > 1000
  )
    fail();
  state.missions = input.missions.map((item) => {
    if (
      !isObject(item) ||
      !isText(item.title) ||
      !Array.isArray(item.completedPeriods) ||
      item.completedPeriods.length > 10000
    )
      fail();
    const cadence = choices(item.cadence, ["day", "week", "month"]),
      start = date(item.date),
      periods = item.completedPeriods.map((key) => {
        date(key);
        if (key !== periodKey(cadence, key) || key < periodKey(cadence, start))
          fail();
        return key;
      });
    if (new Set(periods).size !== periods.length) fail();
    const repeat = bool(item.repeat);
    if (!repeat && periods.some((key) => key !== periodKey(cadence, start)))
      fail();
    return {
      id: id(item.id),
      title: item.title,
      priority: label(item.priority),
      date: start,
      cadence,
      repeat,
      done: false,
      completedPeriods: periods,
    };
  });
  state.goals = input.goals.map((item) => {
    if (
      !isObject(item) ||
      !isText(item.title) ||
      !Array.isArray(item.steps) ||
      item.steps.length > 100
    )
      fail();
    return {
      id: id(item.id),
      title: item.title,
      priority: label(item.priority),
      due: item.due ? date(item.due) : "",
      done: bool(item.done),
      steps: item.steps.map((step) => {
        if (!isObject(step) || !isText(step.title)) fail();
        return { id: id(step.id), title: step.title, done: bool(step.done) };
      }),
    };
  });
  const t = input.timer;
  if (
    !isObject(t) ||
    !Number.isInteger(t.minutes) ||
    t.minutes < 1 ||
    t.minutes > 240 ||
    !Number.isInteger(t.remaining) ||
    t.remaining < 0 ||
    t.remaining > t.minutes * 60 ||
    !Number.isSafeInteger(t.completed) ||
    t.completed < 0
  )
    fail();
  const running = bool(t.running);
  if (
    running
      ? !Number.isFinite(t.endsAt) ||
        t.endsAt < 0 ||
        t.endsAt > Date.now() + t.minutes * 60000 + 1000
      : t.endsAt !== null
  )
    fail();
  state.timer = settleFocus({
    ...freshTimer(t.minutes, choices(t.mode, ["focus", "break"]), t.completed),
    remaining: t.remaining,
    running,
    endsAt: t.endsAt,
  });
  return state;
}

// Read only the sanitized public-v1 format; never enumerate or import other keys.
export function migrateLegacy(input) {
  const old = validateLegacy(input),
    state = initial();
  const title = (area) => area[0].toUpperCase() + area.slice(1);
  state.motion = old.motion;
  state.legacyLabels = ["Health", "Work", "Play", "Family"];
  state.legacyDays = Object.fromEntries(
    Object.entries(old.days).map(([key, values]) => [
      key,
      Object.fromEntries(
        Object.entries(values).map(([area, n]) => [title(area), n]),
      ),
    ]),
  );
  state.missions = old.tasks.map((task) => ({
    id: task.id,
    title: task.title,
    priority: title(task.area),
    date: task.date,
    cadence: "day",
    repeat: false,
    done: false,
    completedPeriods: task.done ? [task.date] : [],
  }));
  state.goals = old.goals.map((goal) => ({
    id: goal.id,
    title: goal.title,
    priority: title(goal.area),
    due: goal.due,
    done: goal.done,
    steps: goal.steps,
  }));
  state.timer = {
    ...old.timer,
    minutes:
      old.timer.mode === "break"
        ? Math.max(5, Math.ceil(old.timer.remaining / 60))
        : 25,
  };
  return state;
}
export function loadPlanner(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw)
      return {
        state: validateState(JSON.parse(raw)),
        saving: true,
        notice: "",
      };
    const legacy = storage.getItem(LEGACY_KEY);
    if (legacy)
      return {
        state: migrateLegacy(JSON.parse(legacy)),
        saving: true,
        notice:
          "Existing public plans and goal milestones kept. Choose your five priorities to build a new weekly template. Saved days keep their original 24-hour budget.",
      };
    return { state: initial(), saving: true, notice: "" };
  } catch {
    return {
      state: initial(),
      saving: false,
      notice:
        "Saved data could not be loaded. This session will not overwrite it. You can download a backup or explicitly enable saving.",
    };
  }
}
export function savePlanner(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export const backupText = (state) =>
  JSON.stringify(
    {
      kind: "afterhours-public-backup",
      version: 2,
      state: validateState(state),
    },
    null,
    2,
  );
export function parseBackup(raw) {
  if (typeof raw !== "string" || raw.length > 5_000_000)
    throw new Error("Choose a planner backup smaller than 5 MB.");
  const value = JSON.parse(raw);
  if (value?.kind !== "afterhours-public-backup") fail();
  if (value.version === 1) return migrateLegacy(value.state);
  if (value.version !== 2) fail();
  return validateState(value.state);
}
