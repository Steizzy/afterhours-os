import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";
import { initial } from "../src/lib/priorities.js";
import { freshState } from "../src/lib/planner.js";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
async function open(saved = null, legacy = null) {
  const errors = [],
    console = new VirtualConsole();
  console.on("jsdomError", (error) => errors.push(error));
  const dom = new JSDOM(html, {
    url: "https://planner.invalid/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: console,
    beforeParse(window) {
      window.matchMedia = () =>
        Object.assign(new window.EventTarget(), { matches: true });
      window.HTMLElement.prototype.getBoundingClientRect = function () {
        return {
          width: 390,
          height: 400,
          top: 0,
          left: 0,
          bottom: 400,
          right: 390,
        };
      };
      window.confirm = () => true;
      window.scrollTo = options => { window.lastScroll=options; };
      window.structuredClone = structuredClone;
      if (saved)
        window.localStorage.setItem(
          "afterhours.public.v2",
          JSON.stringify(saved),
        );
      if (legacy)
        window.localStorage.setItem(
          "afterhours.public.v1",
          JSON.stringify(legacy),
        );
    },
  });
  const { window } = dom,
    root = window.document.getElementById("root");
  for (let i = 0; i < 60 && !root.querySelector("[data-priority]"); i++)
    await new Promise((resolve) => setTimeout(resolve, 15));
  assert.deepEqual(
    errors.map((e) => e.message),
    [],
    "application startup errors",
  );
  const q = (selector) => {
    const el = root.querySelector(selector);
    assert.ok(el, "Missing " + selector);
    return el;
  };
  const click = (selector) => q(selector).click();
  const change = (selector, value, type = "change") => {
    const el = q(selector);
    el.value = value;
    el.dispatchEvent(new window.Event(type, { bubbles: true }));
  };
  const submit = (selector) =>
    q(selector).dispatchEvent(
      new window.Event("submit", { bubbles: true, cancelable: true }),
    );
  const state = () =>
    JSON.parse(window.localStorage.getItem("afterhours.public.v2"));
  return { dom, window, root, q, click, change, submit, state, errors };
}
function ready() {
  const s = initial();
  s.motion = false;
  s.complete = true;
  s.idealInitialized = true;
  s.priorities = ["Family", "Health", "Learning", "Friends", "Rest"];
  s.current = {
    work: 40,
    sleep: 8,
    commute: 60,
    essentials: 21,
    days: [0, 1, 2, 3, 4],
  };
  s.ideal = structuredClone(s.current);
  s.targets = Object.fromEntries(s.priorities.map((p) => [p, 5]));
  return s;
}

test("portable app completes real setup, renders city and hard caps daily and weekly sliders", async () => {
  const a = await open();
  try {
    for (const p of ["Family", "Friends", "Health", "Music", "Travel"])
      a.click(`[data-priority="${p}"]`);
    a.click("[data-priority=Hobbies]");
    assert.equal(a.state().priorities.length, 5);
    a.click("[data-action=next]");
    assert.equal(a.window.lastScroll.top,0,'new setup steps return to the heading');
    for (const [field, value] of Object.entries({
      work: 40,
      sleep: 8,
      commute: 60,
      essentials: 21,
    }))
      a.change(`[data-week=current][data-field=${field}]`, value);
    for (let i = 0; i < 5; i++) a.click(`[data-day="${i}"]`);
    a.click("[data-action=next]");
    a.click("[data-action=suggest]");
    a.change("[data-hours=Family]", 999, "input");
    assert.ok(
      Object.values(a.state().targets).reduce((x, y) => x + y, 0) <= 46 + 1e-8,
    );
    a.click("[data-action=finish]");
    assert.match(a.q(".ah-home-city").src, /^data:image\/png;base64,/);
    a.click("[data-nav=schedule]");
    assert.ok(a.q("[data-slider=Family]"));
    a.click("[data-range=day]");
    a.change("[data-day-hours=Family]", 999, "input");
    const s = a.state();
    assert.ok(
      Object.values(s.overrides[s.date]).reduce((x, y) => x + y, 0) <=
        s.dayBudgets[s.date] + 1e-8,
    );
    a.click("[data-range=month]");
    assert.ok(a.root.querySelectorAll("[data-open-day]").length >= 28);
    assert.deepEqual(
      a.errors.map((e) => e.message),
      [],
    );
  } finally {
    a.dom.window.close();
  }
});
test("mission cadence, recurring checks, focus controls and goal milestones work without losing a draft", async () => {
  const a = await open(ready());
  try {
    a.click("[data-nav=missions]");
    a.change("[name=title]", "A partly typed mission", "input");
    const input = a.q("[data-form=mission] [name=title]");
    a.change("[data-focus-minutes]", 45);
    a.click("[data-action=timer]");
    assert.equal(a.q("[data-focus-minutes]").disabled, true);
    a.click("[data-action=timer]");
    a.click("[data-action=reset-timer]");
    assert.equal(a.q("[data-form=mission] [name=title]"), input);
    assert.equal(input.value, "A partly typed mission");
    assert.equal(a.state().timer.minutes, 45);
    a.change("[name=kind]", "week");
    a.q("[name=repeat]").checked = true;
    a.submit("[data-form=mission]");
    assert.equal(a.state().missions[0].cadence, "week");
    assert.equal(a.state().missions[0].repeat, true);
    const check = a.q("[data-check]");
    check.click();
    assert.equal(a.state().missions[0].completedPeriods.length, 1);
    a.change("[data-date]", "2031-01-06");
    assert.equal(a.q("[data-check]").checked, false);
    a.change(
      "[data-form=mission] [name=title]",
      "Example ongoing goal",
      "input",
    );
    a.change("[name=kind]", "goal");
    a.submit("[data-form=mission]");
    a.change("[data-form=step] [name=title]", "A first milestone", "input");
    a.submit("[data-form=step]");
    a.click("[data-toggle-step]");
    assert.equal(a.state().goals[0].steps[0].done, true);
    assert.equal(
      a.q("[role=progressbar]").getAttribute("aria-valuenow"),
      "100",
    );
    a.click("[data-delete][data-kind=goal]");
    assert.equal(a.state().goals.length, 0);
    a.click("[data-action=undo]");
    assert.equal(a.state().goals[0].steps[0].done, true);
    assert.deepEqual(
      a.errors.map((e) => e.message),
      [],
    );
  } finally {
    a.dom.window.close();
  }
});
test("existing public plans remain accessible during setup and have editable milestones", async () => {
  const old = freshState();
  old.days["2030-12-10"] = { health: 4, work: 8, play: 2, family: 3 };
  old.goals = [
    {
      id: "g",
      title: "Example goal",
      area: "family",
      done: false,
      due: "",
      steps: [{ id: "s", title: "First step", done: true }],
    },
  ];
  const a = await open(null, old);
  try {
    a.click("[data-nav=missions]");
    assert.match(a.root.textContent, /Example goal/);
    assert.equal(a.q("[data-toggle-step]").checked, true);
    a.click("[data-nav=schedule]");
    a.change("[data-date]", "2030-12-10");
    a.click("[data-range=day]");
    assert.equal(a.q("[data-day-hours=Work]").value, "8");
    assert.match(a.root.textContent, /original 24-hour budget kept/);
    a.change("[data-day-hours=Family]", 99, "input");
    assert.equal(a.state().overrides["2030-12-10"].Family, 10);
    assert.deepEqual(
      a.errors.map((e) => e.message),
      [],
    );
  } finally {
    a.dom.window.close();
  }
});

test("storage errors stay session-only and restored backups replace records only after confirmation", async () => {
  const a = await open("unreadable saved state");
  try {
    assert.equal(a.state(), "unreadable saved state");
    assert.match(a.q("[data-storage-status]").textContent, /Session only/);
    const restored = ready();
    restored.goals = [
      {
        id: "restored-goal",
        title: "Restored goal",
        priority: "Family",
        due: "",
        done: false,
        steps: [],
      },
    ];
    const raw = JSON.stringify({
      kind: "afterhours-public-backup",
      version: 2,
      state: restored,
    });
    const upload = a.q("[data-restore]");
    Object.defineProperty(upload, "files", {
      configurable: true,
      value: [{ size: raw.length, text: async () => raw }],
    });
    upload.dispatchEvent(new a.window.Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.equal(
      a.state(),
      "unreadable saved state",
      "restore respects session-only mode",
    );
    a.click("[data-nav=missions]");
    assert.match(a.root.textContent, /Restored goal/);
    a.click("[data-action=saving]");
    assert.equal(a.state().goals[0].title, "Restored goal");
    const before = a.state(),
      bad = a.q("[data-restore]");
    Object.defineProperty(bad, "files", {
      configurable: true,
      value: [{ size: 5, text: async () => "{bad" }],
    });
    bad.dispatchEvent(new a.window.Event("change", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.deepEqual(a.state(), before);
    assert.match(a.q("[data-storage-notice]").textContent, /plan was kept/);
    assert.deepEqual(
      a.errors.map((e) => e.message),
      [],
    );
  } finally {
    a.dom.window.close();
  }
});

test("record markup is escaped and a second window pauses saving instead of overwriting it", async () => {
  const state = ready();
  state.goals = [
    {
      id: 'quoted"identifier',
      title: '<img src=x onerror="window.injected=true">',
      priority: "Family",
      due: "",
      done: false,
      steps: [],
    },
  ];
  const a = await open(state);
  try {
    a.click("[data-nav=missions]");
    assert.equal(a.window.injected, undefined);
    assert.equal(a.root.querySelector(".ah-task img"), null);
    a.click("[data-edit-record]");
    a.change("[data-form=record] [name=title]", "Edited goal", "input");
    a.submit("[data-form=record]");
    assert.equal(a.state().goals[0].title, "Edited goal");
    a.window.dispatchEvent(
      new a.window.StorageEvent("storage", {
        key: "afterhours.public.v2",
        storageArea: a.window.localStorage,
        newValue: "external",
      }),
    );
    assert.match(a.q("[data-storage-status]").textContent, /Session only/);
    assert.match(a.q("[data-storage-notice]").textContent, /Another window/);
    assert.deepEqual(
      a.errors.map((e) => e.message),
      [],
    );
  } finally {
    a.dom.window.close();
  }
});
