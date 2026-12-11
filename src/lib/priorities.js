const GROUPS = {
  start: {
    label: "Start here",
    icon: "sparkles",
    choices: [
      "Family",
      "Friends",
      "Health",
      "Music",
      "Travel",
      "Hobbies",
      "Money",
      "Learning",
      "Rest",
      "Creative projects",
    ],
  },
  connect: {
    label: "People & connection",
    icon: "users",
    choices: [
      "Family",
      "Friends",
      "Partner",
      "Children",
      "Pets",
      "Community",
      "Volunteering",
      "Mentoring",
      "Social time",
      "Celebrations",
    ],
  },
  wellbeing: {
    label: "Feel good",
    icon: "heart",
    choices: [
      "Health",
      "Fitness",
      "Rest",
      "Sleep",
      "Outdoors",
      "Walking",
      "Sports",
      "Mindfulness",
      "Self-care",
      "Nutrition",
    ],
  },
  create: {
    label: "Create & play",
    icon: "sparkles",
    choices: [
      "Music",
      "Gaming",
      "Art",
      "Photography",
      "Writing",
      "Reading",
      "Cooking",
      "Dance",
      "Movies",
      "Hobbies",
      "Crafts",
      "Creative projects",
    ],
  },
  grow: {
    label: "Learn & grow",
    icon: "book-open",
    choices: [
      "Studying",
      "Learning",
      "Languages",
      "Skills",
      "Side projects",
      "Personal growth",
      "Certifications",
      "Research",
    ],
  },
  build: {
    label: "Build & earn",
    icon: "briefcase",
    choices: [
      "Career",
      "Money",
      "Business",
      "Saving",
      "Investing",
      "Home projects",
      "Cars",
      "Motorcycles",
    ],
  },
  explore: {
    label: "Go somewhere",
    icon: "compass",
    choices: [
      "Travel",
      "Vacations",
      "Road trips",
      "Flights",
      "Adventure",
      "Nature",
      "Camping",
      "New experiences",
    ],
  },
  everyday: {
    label: "Everyday life",
    icon: "house",
    choices: [
      "Home",
      "Household",
      "Organization",
      "Errands",
      "Routines",
      "Goals",
      "Missions",
    ],
  },
};
const OPTIONS = [
  ...new Set(Object.values(GROUPS).flatMap((group) => group.choices)),
];
const PRIORITY_ICONS = {
  Family: "users",
  Friends: "users",
  Partner: "heart",
  Children: "smile",
  Pets: "paw-print",
  Health: "heart",
  Fitness: "dumbbell",
  Rest: "moon",
  Sleep: "moon",
  Outdoors: "trees",
  Walking: "footprints",
  Sports: "trophy",
  Music: "music",
  Gaming: "gamepad-2",
  Art: "palette",
  Photography: "camera",
  Writing: "pen-line",
  Reading: "book-open",
  Cooking: "utensils",
  Travel: "plane",
  Vacations: "sun",
  Cars: "car",
  Motorcycles: "bike",
  Money: "wallet",
  Studying: "graduation-cap",
  Learning: "book-open",
  Home: "house",
  Goals: "target",
  Missions: "crosshair",
};
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const blankWeek = () => ({
  work: "",
  sleep: "",
  commute: "",
  essentials: "",
  days: [],
});
const initial = () => ({
  version: 2,
  nav: "home",
  step: 0,
  complete: false,
  idealInitialized: false,
  priorities: [],
  custom: [],
  bubbleGroup: "start",
  motion: true,
  current: blankWeek(),
  ideal: blankWeek(),
  targets: {},
  overrides: {},
  dayBudgets: {},
  missions: [],
  goals: [],
  missionRange: "day",
  date: dateKey(new Date()),
  range: "week",
  timer: freshTimer(),
  legacyLabels: [],
  legacyDays: {},
});
const number = (value) => Math.max(0, Number(value) || 0);
const sum = (values) =>
  values.reduce((total, value) => total + number(value), 0);
const pretty = (value) =>
  String(Math.round((number(value) + Number.EPSILON) * 100) / 100);
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
function changeDate(key, amount) {
  const date = new Date(key + "T12:00:00");
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}
function weekDates(key) {
  const day = new Date(key + "T12:00:00").getDay();
  const monday = changeDate(key, -((day + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => changeDate(monday, i));
}
function monthDates(key) {
  const date = new Date(key + "T12:00:00");
  return Array.from(
    { length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() },
    (_, i) => dateKey(new Date(date.getFullYear(), date.getMonth(), i + 1, 12)),
  );
}
function budget(week) {
  const work = number(week.work),
    sleep = number(week.sleep) * 7,
    commute = (number(week.commute) / 60) * week.days.length,
    essentials = number(week.essentials);
  const fixed = work + sleep + commute + essentials;
  return {
    work,
    sleep,
    commute,
    essentials,
    fixed,
    free: Math.max(0, 168 - fixed),
    over: Math.max(0, fixed - 168),
  };
}
function validWeek(week) {
  return (
    ["work", "sleep", "commute", "essentials"].every(
      (k) =>
        week[k] !== "" &&
        Number.isFinite(Number(week[k])) &&
        Number(week[k]) >= 0,
    ) &&
    number(week.sleep) <= 24 &&
    number(week.work) <= 168 &&
    number(week.commute) <= 1440 &&
    number(week.essentials) <= 168 &&
    budget(week).over < 0.00001 &&
    (number(week.work) === 0 || week.days.length > 0) &&
    dayCapacities(week).every((v) => v >= -0.00001)
  );
}
function dayCapacities(week) {
  const workDays = week.days.length;
  return WEEK.map(
    (_, index) =>
      24 -
      number(week.sleep) -
      number(week.essentials) / 7 -
      (week.days.includes(index)
        ? number(week.work) / Math.max(1, workDays) + number(week.commute) / 60
        : 0),
  );
}
// Explicit daily plans keep their original budget when a weekly template changes.
function dayCapacityFor(state, key) {
  if (state.overrides[key]) return state.dayBudgets[key] ?? 24;
  if (state.legacyDays[key]) return 24;
  const day = (new Date(key + "T12:00:00").getDay() + 6) % 7;
  return Math.max(0, dayCapacities(state.ideal)[day]);
}
function planLabels(state, key) {
  return [
    ...new Set([
      ...state.priorities,
      ...Object.keys(state.overrides[key] || state.legacyDays[key] || {}),
    ]),
  ];
}
function planForDay(state, key) {
  const available = dayCapacityFor(state, key),
    total = budget(state.ideal).free,
    labels = planLabels(state, key),
    saved = state.overrides[key] || state.legacyDays[key];
  const values = Object.fromEntries(
    labels.map((priority) => [
      priority,
      saved
        ? number(saved[priority])
        : total > 0
          ? (number(state.targets[priority]) * available) / total
          : 0,
    ]),
  );
  return sum(Object.values(values)) > available + 0.000001
    ? fitTargets(labels, values, available)
    : values;
}
function periodTotals(state, dates) {
  const labels = [...new Set(dates.flatMap((date) => planLabels(state, date)))],
    totals = Object.fromEntries(labels.map((p) => [p, 0]));
  dates.forEach((date) => {
    const plan = planForDay(state, date);
    labels.forEach((p) => (totals[p] += number(plan[p])));
  });
  return totals;
}
function fitTargets(priorities, targets, available) {
  const requested = sum(priorities.map((p) => targets[p]));
  if (!requested) return Object.fromEntries(priorities.map((p) => [p, 0]));
  const ratio = Math.min(1, available / requested);
  const result = Object.fromEntries(
    priorities.map((p) => [p, Math.floor(number(targets[p]) * ratio * 4) / 4]),
  );
  let remainder = Math.floor(
    (Math.min(requested, available) - sum(Object.values(result))) * 4 +
      0.000001,
  );
  for (let i = 0; remainder > 0 && i < priorities.length; i++, remainder--)
    result[priorities[i]] += 0.25;
  return result;
}
function allocationLimit(priorities, values, name, capacity) {
  return Math.max(
    0,
    number(capacity) -
      sum(priorities.filter((p) => p !== name).map((p) => values[p])),
  );
}
function capAllocation(priorities, values, name, value, capacity) {
  return {
    ...values,
    [name]: Math.min(
      number(value),
      allocationLimit(priorities, values, name, capacity),
    ),
  };
}
function periodKey(cadence, date) {
  return cadence === "week"
    ? weekDates(date)[0]
    : cadence === "month"
      ? date.slice(0, 7) + "-01"
      : date;
}
function missionCadence(mission) {
  return ["day", "week", "month"].includes(mission.cadence)
    ? mission.cadence
    : "day";
}
function missionVisible(mission, date, cadence) {
  if (missionCadence(mission) !== cadence) return false;
  const current = periodKey(cadence, date),
    start = periodKey(cadence, mission.date);
  return mission.repeat ? current >= start : current === start;
}
function missionDone(mission, date) {
  const key = periodKey(missionCadence(mission), date);
  return Array.isArray(mission.completedPeriods)
    ? mission.completedPeriods.includes(key)
    : Boolean(mission.done) &&
        periodKey(missionCadence(mission), mission.date) === key;
}
function toggleMissionCompletion(mission, date) {
  const key = periodKey(missionCadence(mission), date),
    completed = Array.isArray(mission.completedPeriods)
      ? [...mission.completedPeriods]
      : mission.done
        ? [periodKey(missionCadence(mission), mission.date)]
        : [];
  return {
    ...mission,
    done: false,
    completedPeriods: completed.includes(key)
      ? completed.filter((item) => item !== key)
      : [...completed, key],
  };
}
function focusMinutes(value) {
  const amount = Number(value);
  return Math.max(
    1,
    Math.min(240, Math.round(Number.isFinite(amount) ? amount : 25)),
  );
}
function freshTimer(minutes = 25, mode = "focus", completed = 0) {
  const duration = focusMinutes(minutes);
  return {
    minutes: duration,
    mode,
    completed,
    remaining: duration * 60,
    running: false,
    endsAt: null,
  };
}
function settleFocus(timer, now = Date.now()) {
  return timer.running && timer.endsAt <= now
    ? {
        ...timer,
        remaining: 0,
        running: false,
        endsAt: null,
        completed: timer.completed + (timer.mode === "focus" ? 1 : 0),
      }
    : timer;
}
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
function labelHash(label) {
  let hash = 5381;
  for (let i = 0; i < label.length; i++)
    hash = (Math.imul(hash, 33) ^ label.charCodeAt(i)) >>> 0;
  return hash;
}
function bubbleLayout(labels, availableWidth) {
  const width = Math.max(150, availableWidth),
    compact = width < 420,
    cols = Math.max(1, Math.min(5, Math.floor(width / (compact ? 82 : 112)))),
    cell = width / cols,
    diameter = Math.min(compact ? 88 : 106, cell - 12),
    rowHeight = diameter + 24,
    rows = Math.ceil(labels.length / cols),
    height = Math.max(220, rows * rowHeight + 32),
    top = (height - rows * rowHeight) / 2;
  return {
    width,
    height,
    compact,
    bodies: labels.map((label, i) => {
      const count = Math.min(cols, labels.length - Math.floor(i / cols) * cols),
        offset = (width - count * cell) / 2,
        hash = labelHash(label),
        radius = Math.min(
          cell / 2 - 5,
          (diameter / 2) *
            (label.length > 14 ? 1.025 : label.length < 6 ? 0.94 : 1),
        ),
        x = offset + ((i % cols) + 0.5) * cell,
        y = top + (Math.floor(i / cols) + 0.5) * rowHeight;
      return {
        label,
        r: radius,
        x,
        y,
        ax: x,
        ay: y,
        vx: 0,
        vy: 0,
        phase: (hash % 628) / 100,
      };
    }),
  };
}
function advanceBubbles(bodies, dt, width, height, time, settings = {}) {
  if (settings.paused) return bodies;
  const step = clamp(dt, 0.1, 2),
    strength = settings.strength ?? 0.55,
    pointer = settings.pointer;
  const fixed = (body) =>
    body.label === settings.dragLabel || body.label === settings.hoverLabel;
  for (const body of bodies) {
    if (fixed(body)) {
      if (body.label !== settings.dragLabel) {
        body.vx = 0;
        body.vy = 0;
      }
      continue;
    }
    let fx =
        (body.ax - body.x) * 0.0036 +
        Math.sin(time * 0.00063 + body.phase) * 0.025 * strength,
      fy =
        (body.ay - body.y) * 0.0036 +
        Math.cos(time * 0.00047 + body.phase) * 0.023 * strength;
    if (pointer) {
      const dx = body.x - pointer.x,
        dy = body.y - pointer.y,
        distance = Math.hypot(dx, dy);
      if (distance > 1 && distance < 110) {
        const force = (1 - distance / 110) * 0.075 * strength;
        fx += (dx / distance) * force;
        fy += (dy / distance) * force;
      }
    }
    body.vx = clamp((body.vx + fx * step) * Math.pow(0.97, step), -1.7, 1.7);
    body.vy = clamp((body.vy + fy * step) * Math.pow(0.97, step), -1.7, 1.7);
    body.x += body.vx * step;
    body.y += body.vy * step;
  }
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i],
          b = bodies[j],
          dx = b.x - a.x,
          dy = b.y - a.y,
          distance = Math.hypot(dx, dy),
          minimum = a.r + b.r + 6;
        if (distance >= minimum) continue;
        const ma = fixed(a) ? 0 : 1,
          mb = fixed(b) ? 0 : 1,
          total = ma + mb;
        if (!total) continue;
        const nx = distance > 0.001 ? dx / distance : 1,
          ny = distance > 0.001 ? dy / distance : 0,
          correction = ((minimum - distance) * 0.94) / total;
        a.x -= nx * correction * ma;
        a.y -= ny * correction * ma;
        b.x += nx * correction * mb;
        b.y += ny * correction * mb;
        const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (closing < 0) {
          const impulse = (-closing * 1.32) / total;
          a.vx -= impulse * nx * ma;
          a.vy -= impulse * ny * ma;
          b.vx += impulse * nx * mb;
          b.vy += impulse * ny * mb;
        }
      }
    }
    for (const body of bodies) {
      const x = clamp(body.x, body.r + 3, width - body.r - 3),
        y = clamp(body.y, body.r + 3, height - body.r - 3);
      if (x !== body.x) body.vx *= -0.45;
      if (y !== body.y) body.vy *= -0.45;
      body.x = x;
      body.y = y;
    }
  }
  return bodies;
}
function togglePriority(priorities, label) {
  const next = [...priorities],
    index = next.indexOf(label);
  if (index >= 0) {
    next.splice(index, 1);
    return { priorities: next, changed: true, removed: true };
  }
  if (next.length >= 5)
    return { priorities: next, changed: false, removed: false };
  next.push(label);
  return { priorities: next, changed: true, removed: false };
}

export {
  GROUPS,
  OPTIONS,
  PRIORITY_ICONS,
  WEEK,
  blankWeek,
  initial,
  number,
  sum,
  pretty,
  escapeHtml,
  dateKey,
  changeDate,
  weekDates,
  monthDates,
  budget,
  validWeek,
  dayCapacities,
  planForDay,
  periodTotals,
  fitTargets,
  allocationLimit,
  capAllocation,
  periodKey,
  missionCadence,
  missionVisible,
  missionDone,
  toggleMissionCompletion,
  focusMinutes,
  freshTimer,
  settleFocus,
  clamp,
  bubbleLayout,
  advanceBubbles,
  togglePriority,
};
export { dayCapacityFor, planLabels };
