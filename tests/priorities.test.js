import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  OPTIONS,
  GROUPS,
  budget,
  validWeek,
  dayCapacities,
  capAllocation,
  fitTargets,
  sum,
  planForDay,
  periodTotals,
  dayCapacityFor,
  weekDates,
  monthDates,
  bubbleLayout,
  advanceBubbles,
  togglePriority,
  missionVisible,
  missionDone,
  toggleMissionCompletion,
  freshTimer,
  settleFocus,
} from "../src/lib/priorities.js";
import {
  STORAGE_KEY,
  loadPlanner,
  savePlanner,
  validateState,
  migrateLegacy,
  backupText,
  parseBackup,
  goalProgress,
} from "../src/lib/storage.js";
import { freshState } from "../src/lib/planner.js";

const example = () => {
  const state = initial();
  state.priorities = ["Family", "Health", "Learning", "Friends", "Rest"];
  state.current = {
    work: 40,
    sleep: 8,
    commute: 60,
    essentials: 21,
    days: [0, 1, 2, 3, 4],
  };
  state.ideal = structuredClone(state.current);
  state.idealInitialized = true;
  state.complete = true;
  state.targets = Object.fromEntries(state.priorities.map((p) => [p, 5]));
  return state;
};
test("new public planner is empty and uses exactly five chosen priorities", () => {
  const state = initial();
  assert.equal(state.version, 2);
  assert.deepEqual(state.priorities, []);
  assert.deepEqual(state.missions, []);
  assert.deepEqual(state.goals, []);
  assert.equal(state.current.work, "");
  assert.equal(OPTIONS.length, 63);
  assert.equal(new Set(OPTIONS).size, 63);
  let selected = [];
  for (const p of OPTIONS) selected = togglePriority(selected, p).priorities;
  assert.equal(selected.length, 5);
  assert.equal(togglePriority(selected, selected[0]).priorities.length, 4);
});
test("hard budgets hold across 5000 edits and protect every workday", () => {
  const state = example(),
    available = budget(state.ideal).free;
  let values = {};
  let seed = 19;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 5000; i++) {
    const p = state.priorities[i % 5];
    values = capAllocation(
      state.priorities,
      values,
      p,
      random() * 200,
      available,
    );
    assert.ok(sum(Object.values(values)) <= available + 1e-8);
  }
  assert.equal(validWeek(state.ideal), true);
  assert.equal(validWeek({ ...state.ideal, work: 100 }), false);
  assert.equal(validWeek({ ...state.ideal, days: [] }), false);
  assert.equal(validWeek({ ...state.ideal, sleep: 25 }), false);
  const reduced = fitTargets(state.priorities, values, 7.1);
  assert.ok(sum(Object.values(reduced)) <= 7.1);
  assert.ok(dayCapacities(state.ideal).every((n) => n >= 0));
});
test("daily edits stay separate and weekly/monthly totals use actual calendar dates", () => {
  const state = example(),
    date = "2030-12-10",
    week = weekDates(date),
    capacity = dayCapacityFor(state, date);
  state.overrides[date] = { Family: capacity };
  state.dayBudgets[date] = capacity;
  assert.equal(sum(Object.values(planForDay(state, date))), capacity);
  assert.notDeepEqual(planForDay(state, week[0]), planForDay(state, date));
  const total = sum(Object.values(periodTotals(state, week)));
  assert.ok(
    Math.abs(
      total -
        sum(week.map((day) => sum(Object.values(planForDay(state, day))))),
    ) < 1e-8,
  );
  assert.equal(monthDates("2028-02-12").length, 29);
  assert.equal(weekDates("2027-01-01")[0], "2026-12-28");
  state.priorities = ["Travel", "Music", "Art", "Friends", "Rest"];
  state.ideal.work = 0;
  assert.equal(planForDay(state, date).Family, capacity);
  assert.equal(dayCapacityFor(state, date), capacity);
});
test("repeating checks belong to their own day, Monday week or calendar month", () => {
  for (const cadence of ["day", "week", "month"]) {
    const mission = {
      id: "repeat",
      date: "2026-12-31",
      cadence,
      repeat: true,
      done: false,
      completedPeriods: [],
    };
    const checked = toggleMissionCompletion(mission, "2026-12-31");
    assert.equal(missionDone(checked, "2026-12-31"), true);
    const next = cadence === "week" ? "2027-01-04" : "2027-01-01";
    assert.equal(missionDone(checked, next), false);
    assert.equal(missionVisible(checked, next, cadence), true);
    assert.equal(
      missionVisible({ ...checked, repeat: false }, next, cadence),
      false,
    );
    assert.equal(missionVisible(checked, "2026-01-01", cadence), false);
    assert.equal(
      missionDone(toggleMissionCompletion(checked, next), "2026-12-31"),
      true,
    );
  }
});
test("custom focus and break timers settle once after a reload or long pause", () => {
  const timer = { ...freshTimer(90), running: true, endsAt: 1000 };
  const settled = settleFocus(timer, 2000);
  assert.equal(settled.completed, 1);
  assert.equal(settleFocus(settled, 3000).completed, 1);
  assert.equal(settleFocus({ ...timer, mode: "break" }, 2000).completed, 0);
  assert.equal(freshTimer(1000).minutes, 240);
  assert.equal(freshTimer(0).minutes, 1);
});
test("only public-v1 can migrate, retaining date plans, completions and goal milestones", () => {
  const old = freshState();
  old.days["2030-12-10"] = { health: 3, work: 8, play: 4, family: 4 };
  old.tasks = [
    {
      id: "t",
      title: "Example task",
      area: "health",
      date: "2030-12-10",
      done: true,
    },
  ];
  old.goals = [
    {
      id: "g",
      title: "Example goal",
      area: "family",
      due: "",
      done: false,
      steps: [{ id: "s", title: "Example milestone", done: true }],
    },
  ];
  const migrated = migrateLegacy(old);
  assert.equal(planForDay(migrated, "2030-12-10").Work, 8);
  assert.equal(dayCapacityFor(migrated, "2030-12-10"), 24);
  assert.equal(missionDone(migrated.missions[0], "2030-12-10"), true);
  assert.equal(goalProgress(migrated.goals[0]), 100);
  assert.deepEqual(migrated.priorities, []);
  const keys = [];
  const storage = {
    getItem: (key) => {
      keys.push(key);
      return key === "afterhours.public.v1" ? JSON.stringify(old) : null;
    },
  };
  assert.equal(loadPlanner(storage).state.goals.length, 1);
  assert.deepEqual(keys, [STORAGE_KEY, "afterhours.public.v1"]);
  keys.length = 0;
  const empty = initial();
  assert.equal(
    loadPlanner({
      getItem: (key) => {
        keys.push(key);
        return JSON.stringify(empty);
      },
    }).state.goals.length,
    0,
  );
  assert.deepEqual(keys, [STORAGE_KEY]);
});
test("strict backups roundtrip, reject corrupt budgets and identifiers, and strip unknown fields", () => {
  const state = example();
  state.extra = "not part of the planner";
  const restored = parseBackup(backupText(state));
  assert.equal(restored.extra, undefined);
  assert.deepEqual(restored.priorities, state.priorities);
  assert.throws(() => parseBackup("{invalid"));
  assert.throws(() => parseBackup("x".repeat(5000001)));
  assert.throws(() => validateState({ ...state, targets: { Family: 169 } }));
  assert.throws(() =>
    validateState({ ...state, priorities: ["__proto__", "a", "b", "c", "d"] }),
  );
  const mission = {
    id: "a",
    title: "Example",
    priority: "Family",
    date: "2030-12-10",
    cadence: "week",
    repeat: true,
    completedPeriods: ["2030-12-10"],
  };
  assert.throws(() => validateState({ ...state, missions: [mission] }));
  assert.throws(() =>
    validateState({
      ...state,
      goals: [
        {
          id: "a",
          title: "Example",
          priority: "Family",
          done: false,
          due: "",
          steps: [{ id: "a", title: "Step", done: false }],
        },
      ],
    }),
  );
});
test("bad or unavailable storage never overwrites an unreadable plan", () => {
  let writes = 0;
  const storage = {
    getItem: () => "{broken",
    setItem: () => {
      writes++;
    },
  };
  const loaded = loadPlanner(storage);
  assert.equal(loaded.saving, false);
  assert.equal(writes, 0);
  assert.equal(loadPlanner(null).saving, false);
  assert.equal(
    savePlanner(
      {
        setItem() {
          throw Error("Full");
        },
      },
      initial(),
    ),
    false,
  );
  const state = initial();
  state.current.work = 200;
  assert.doesNotThrow(() => validateState(state));
});
test("circle physics stays bounded across narrow and wide layouts and supports pausing", () => {
  for (const width of [254, 300, 390, 620])
    for (const group of Object.values(GROUPS)) {
      const world = bubbleLayout(group.choices, width);
      for (let i = 0; i < 400; i++)
        advanceBubbles(world.bodies, 1, world.width, world.height, i * 17);
      for (const b of world.bodies) {
        assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y));
        assert.ok(b.x >= b.r && b.x <= width - b.r);
        assert.ok(b.y >= b.r && b.y <= world.height - b.r);
      }
      const old = structuredClone(world.bodies);
      advanceBubbles(world.bodies, 1, width, world.height, 999, {
        paused: true,
      });
      assert.deepEqual(world.bodies, old);
    }
});
