import {
  createIcons,
  Sparkles,
  Users,
  Heart,
  Smile,
  PawPrint,
  Dumbbell,
  Moon,
  Trees,
  Footprints,
  Trophy,
  Music,
  Gamepad2,
  Palette,
  Camera,
  PenLine,
  BookOpen,
  Utensils,
  Plane,
  Sun,
  Car,
  Bike,
  Wallet,
  GraduationCap,
  House,
  Target,
  Crosshair,
  Briefcase,
  Compass,
} from "lucide";
import {
  GROUPS,
  OPTIONS,
  PRIORITY_ICONS,
  WEEK,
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
} from "./lib/priorities.js";
import { recordRow, recordEditor } from "./ui/records.js";
import { validDate } from "./lib/planner.js";
import {
  validLabel,
  STORAGE_KEY,
  loadPlanner,
  savePlanner,
  backupText,
  parseBackup,
  dayCapacityFor,
  planLabels,
  goalProgress,
} from "./lib/storage.js";
const CITY_IMAGE = `${import.meta.env.BASE_URL}assets/city-night.png`;
const ICONS = {
  Sparkles,
  Users,
  Heart,
  Smile,
  PawPrint,
  Dumbbell,
  Moon,
  Trees,
  Footprints,
  Trophy,
  Music,
  Gamepad2,
  Palette,
  Camera,
  PenLine,
  BookOpen,
  Utensils,
  Plane,
  Sun,
  Car,
  Bike,
  Wallet,
  GraduationCap,
  House,
  Target,
  Crosshair,
  Briefcase,
  Compass,
};
export function mountPlanner(root) {
  root.innerHTML =
    '<div class="ah-window">\n    <header class="ah-header"><div class="ah-brand">AFTERHOURS <span>// OS</span></div><nav class="ah-nav" aria-label="Main navigation"><button type="button" data-nav="home" aria-current="page">Home</button><button type="button" data-nav="missions">Missions</button><button type="button" data-nav="schedule">Schedule</button></nav><span class="ah-local">Your space. Your time.</span></header>\n    <div data-ah-stepper class="ah-stepper" aria-label="Setup progress"></div>\n    <main class="ah-body" data-ah-screen tabindex="-1"></main>\n    <footer class="ah-footer"><span>LOG OFF THE NOISE. TUNE INTO LIFE.</span><span>PLAN WITH INTENTION // AFTERHOURS</span></footer>\n  </div>';
  const controller = new AbortController();
  const listen = (target, type, fn) =>
    target.addEventListener(type, fn, { signal: controller.signal });
  const drawIcons = () =>
    createIcons({
      icons: ICONS,
      root,
      attrs: { width: 18, height: 18, "aria-hidden": "true" },
    });
  root
    .querySelector(".ah-footer")
    .insertAdjacentHTML(
      "beforebegin",
      `<section class="ah-data-tools" aria-label="Planner data and preferences"><div class="ah-row ah-between"><strong data-storage-status>Saved in this browser</strong><div class="ah-row"><button type="button" class="ah-button" data-action="backup">Download backup</button><label class="ah-button ah-file-label">Restore backup<input type="file" accept=".json,application/json" data-restore></label><button type="button" class="ah-button" data-action="saving">Use session only</button><button type="button" class="ah-button" data-action="global-motion">Pause motion</button><button type="button" class="ah-button" data-action="undo" hidden>Undo removal</button></div></div><p class="ah-small">Plans stay in this browser. Backups are private files you download. No account or sync.</p><p class="ah-feedback" data-storage-notice role="status"></p></section>`,
    );
  root
    .querySelector(".ah-header")
    .insertAdjacentHTML(
      "beforeend",
      '<button type="button" class="ah-fullscreen" data-action="fullscreen" aria-label="Toggle full screen">Full screen</button>',
    );
  root.querySelector("main").id = "afterhours-main";
  let storage;
  try {
    storage = window.localStorage;
  } catch {
    storage = null;
  }
  const loaded = loadPlanner(storage);
  let state = loaded.state,
    saving = loaded.saving,
    notice = loaded.notice,
    undo = null,
    editing = null,
    missionDraft = null,
    disposeCity = () => {},
    feedback = "",
    sequence = 0,
    timerTick = null,
    disposeBubbles = () => {},
    blockedClickUntil = 0,
    blockedClickLabel = "",
    lastScreen = "";
  function remember() {
    state.targets = Object.fromEntries(
      state.priorities.map((p) => [p, number(state.targets[p])]),
    );
    if (saving && !savePlanner(storage, state)) {
      saving = false;
      notice =
        "Browser saving is unavailable or full. Keep this page open and download a backup.";
    }
    syncStorage();
  }
  function syncStorage() {
    const el = root.querySelector("[data-storage-notice]");
    if (el) el.textContent = notice;
    const mode = root.querySelector("[data-storage-status]");
    if (mode)
      mode.textContent = saving ? "Saved in this browser" : "Session only";
    const toggle = root.querySelector("[data-action=saving]");
    if (toggle)
      toggle.textContent = saving ? "Use session only" : "Enable saving";
  }
  const newId = () =>
    globalThis.crypto?.randomUUID?.() ||
    "record-" + Date.now() + "-" + sequence++;
  const priorityOptions = () => [
    ...new Set([
      ...state.priorities,
      ...state.legacyLabels,
      ...state.missions.map((m) => m.priority),
      ...state.goals.map((g) => g.priority),
    ]),
  ];
  function setUndo(removal) {
    undo = structuredClone(removal);
  }

  function captureMissionDraft() {
    const form = root.querySelector("[data-form=mission]");
    if (form) {
      const data = new FormData(form);
      missionDraft = {
        title: data.get("title"),
        priority: data.get("priority"),
        kind: data.get("kind"),
        repeat: data.get("repeat") === "on",
      };
    }
  }
  function restoreMissionDraft() {
    const form = root.querySelector("[data-form=mission]");
    if (!form || !missionDraft) return;
    for (const name of ["title", "priority", "kind"])
      if (missionDraft[name] !== null) {
        const field = form.elements.namedItem(name);
        if (
          name === "priority" &&
          ![...field.options].some(
            (option) => option.value === missionDraft[name],
          )
        )
          continue;
        field.value = missionDraft[name];
      }
    form.elements.namedItem("repeat").checked = missionDraft.repeat;
    form.querySelector("[data-repeat-row]").hidden =
      missionDraft.kind === "goal";
  }
  function toggleRecord(id, kind) {
    if (kind === "goal") {
      const goal = state.goals.find((item) => item.id === id);
      if (goal && !goal.steps.length) goal.done = !goal.done;
    } else
      state.missions = state.missions.map((item) =>
        item.id === id ? toggleMissionCompletion(item, state.date) : item,
      );
    render();
    remember();
  }
  function handleRecordForm(form, data) {
    if (form.dataset.form === "step") {
      const goal = state.goals.find((g) => g.id === form.dataset.goal),
        title = String(data.get("title") || "")
          .trim()
          .slice(0, 180);
      if (goal && title && goal.steps.length < 100) {
        goal.steps.push({ id: newId(), title, done: false });
        form.reset();
        render();
        remember();
      }
      return true;
    }
    if (form.dataset.form !== "record") return false;
    const kind = form.dataset.kind,
      list = kind === "goal" ? "goals" : "missions",
      item = state[list].find((r) => r.id === form.dataset.id);
    if (!item) return true;
    const title = String(data.get("title") || "").trim(),
      priority = String(data.get("priority")),
      date = String(data.get("date") || "");
    if (
      !title ||
      title.length > 180 ||
      !validLabel(priority) ||
      (date && !validDate(date)) ||
      (kind === "mission" && !date)
    )
      return true;
    if (
      kind === "mission" &&
      date !== item.date &&
      item.completedPeriods.length
    ) {
      if (
        !window.confirm(
          "Moving this mission to a different starting period will clear its existing completion checks. Continue?",
        )
      )
        return true;
      item.completedPeriods = [];
    }
    item.title = title;
    item.priority = priority;
    if (kind === "goal") item.due = date;
    else item.date = date;
    editing = null;
    feedback = "Changes saved.";
    render();
    remember();
    return true;
  }
  function handleUtility(action) {
    if (action === "cancel-record") {
      editing = null;
      render();
      return true;
    }
    if (action === "backup") {
      try {
        const blob = new Blob([backupText(state)], {
            type: "application/json",
          }),
          url = URL.createObjectURL(blob),
          a = document.createElement("a");
        a.href = url;
        a.download = "afterhours-backup-" + dateKey(new Date()) + ".json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        notice = "Backup downloaded. Keep it somewhere private.";
      } catch {
        notice =
          "Finish or correct the current schedule fields before downloading a backup.";
      }
      syncStorage();
      return true;
    }
    if (action === "saving") {
      if (saving) {
        saving = false;
        notice =
          "Session only. Your previous saved plan stays in the browser. Download a backup to keep this session.";
      } else if (
        window.confirm(
          "Save this current plan in this browser? This replaces the previously saved public planner.",
        )
      ) {
        saving = true;
        notice = "";
        remember();
      }
      syncStorage();
      return true;
    }
    if (action === "global-motion") {
      state.motion = !state.motion;
      render();
      remember();
      return true;
    }
    if (action === "fullscreen") {
      if (
        !document.fullscreenElement &&
        !document.documentElement.requestFullscreen
      ) {
        notice = "Use your browser’s full-screen command (F11 on Windows).";
        syncStorage();
        return true;
      }
      const request = document.fullscreenElement
        ? document.exitFullscreen?.()
        : document.documentElement.requestFullscreen?.();
      request?.catch(() => {
        notice = "Use your browser’s full-screen command (F11 on Windows).";
        syncStorage();
      });
      return true;
    }
    if (action === "today") {
      state.date = dateKey(new Date());
      render();
      remember();
      return true;
    }
    if (action === "undo") {
      if (undo) {
        if (undo.type === "step") {
          const goal = state.goals.find((g) => g.id === undo.goalId);
          if (goal && !goal.steps.some((s) => s.id === undo.item.id))
            goal.steps.splice(undo.index, 0, undo.item);
        } else if (undo.type === "day") {
          if (undo.values) {
            state.overrides[undo.date] = undo.values;
            state.dayBudgets[undo.date] = undo.capacity;
          }
          if (undo.legacy) state.legacyDays[undo.date] = undo.legacy;
        } else if (!state[undo.type].some((r) => r.id === undo.item.id))
          state[undo.type].splice(undo.index, 0, undo.item);
        undo = null;
        feedback = "Removal undone.";
        render();
        remember();
      }
      return true;
    }
    if (action === "template-day") {
      if (
        window.confirm(
          "Replace this saved day with your current weekly template? You can undo this removal.",
        )
      ) {
        setUndo({
          type: "day",
          date: state.date,
          values: state.overrides[state.date],
          capacity: state.dayBudgets[state.date],
          legacy: state.legacyDays[state.date],
        });
        delete state.overrides[state.date];
        delete state.dayBudgets[state.date];
        delete state.legacyDays[state.date];
        render();
        remember();
      }
      return true;
    }
    return false;
  }

  // Pointer and scroll effects only schedule work while the city is visible.
  function mountCity() {
    const city = root.querySelector(".ah-home-world"),
      image = city?.querySelector(".ah-home-city");
    if (!city || !image || !state.motion || motionPreference.matches)
      return () => {};
    let frame = null,
      point = { x: 0, y: 0 };
    const paint = () => {
      frame = null;
      if (document.hidden) return;
      const rect = city.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      image.style.transform = `translate3d(${point.x * 9}px,${point.y * 7 + clamp(-rect.top * 0.025, -14, 14)}px,0) scale(1.06)`;
    };
    const request = () => {
      if (frame === null && !document.hidden)
        frame = requestAnimationFrame(paint);
    };
    const move = (event) => {
      const r = city.getBoundingClientRect();
      point = {
        x: (event.clientX - r.left) / r.width - 0.5,
        y: (event.clientY - r.top) / r.height - 0.5,
      };
      request();
    };
    const leave = () => {
      point = { x: 0, y: 0 };
      request();
    };
    city.addEventListener("pointermove", move);
    city.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", request, { passive: true });
    request();
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      city.removeEventListener("pointermove", move);
      city.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", request);
    };
  }

  const screen = root.querySelector("[data-ah-screen]"),
    stepper = root.querySelector("[data-ah-stepper]");
  const style = { gap: 24, floatStrength: 0.55 };
  const motionPreference = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false, addEventListener() {}, removeEventListener() {} };
  const button = (
    label,
    action,
    primary = false,
    disabled = false,
    extra = "",
  ) =>
    `<button type="button" class="ah-button${primary ? " ah-primary" : ""}" data-action="${action}"${disabled ? " disabled" : ""} ${extra}>${label}</button>`;
  function field(label, key, week, placeholder, max = 168, step = 0.5) {
    return `<label>${label}<input type="number" min="0" max="${max}" step="${step}" value="${escapeHtml(week[key])}" placeholder="${placeholder}" data-week="${week === state.current ? "current" : "ideal"}" data-field="${key}" aria-label="${week === state.current ? "Current" : "Desired"} ${label}"></label>`;
  }
  function weekFields(week) {
    return `<div class="ah-field-grid">${field("Work · hours / week", "work", week, "e.g. 40")}${field("Sleep · hours / night", "sleep", week, "Your estimate", 24, 0.25)}${field("Round-trip commute · minutes / workday", "commute", week, "e.g. 30", 1440, 5)}${field("Other essentials · hours / week", "essentials", week, "Meals, chores, care…")}</div><span class="ah-days-label">Workdays <span class="ah-small">· other days are days off</span></span><div class="ah-days">${WEEK.map((day, i) => `<button type="button" class="ah-day-button" data-day="${i}" data-week="${week === state.current ? "current" : "ideal"}" aria-label="${week === state.current ? "Current" : "Desired"} workday ${day}" aria-pressed="${week.days.includes(i)}">${day}</button>`).join("")}</div>`;
  }
  function budgetBar(week, priority = 0) {
    const b = budget(week);
    const spans = [
      ["#a480c8", b.work],
      ["#70607f", b.sleep],
      ["#9d6888", b.commute + b.essentials],
      ["#bb84ff", priority],
    ];
    const total = b.fixed + priority;
    return `<div class="ah-budget" role="img" aria-label="${pretty(b.fixed)} hours fixed, ${pretty(priority)} hours planned for priorities, ${pretty(Math.max(0, 168 - total))} hours open">${spans.map(([color, value]) => `<span style="background:${color};width:${Math.min(100, (value / 168) * 100)}%"></span>`).join("")}</div><div class="ah-legend"><span><i class="ah-dot" style="background:#a480c8"></i>Work</span><span><i class="ah-dot" style="background:#70607f"></i>Sleep</span><span><i class="ah-dot" style="background:#9d6888"></i>Essentials + commute</span>${priority > 0 ? '<span><i class="ah-dot" style="background:#bb84ff"></i>Priorities</span>' : ""}<span>Open time</span></div>`;
  }
  function snapshot(week, targets = 0) {
    const b = budget(week);
    return `<div class="ah-summary-line"><span>Work</span><strong>${pretty(b.work)}h / week</strong></div><div class="ah-summary-line"><span>Sleep</span><strong>${pretty(b.sleep)}h / week</strong></div><div class="ah-summary-line"><span>Commute + essentials</span><strong>${pretty(b.commute + b.essentials)}h / week</strong></div>${targets > 0 ? `<div class="ah-summary-line"><span>Priority time</span><strong>${pretty(targets)}h / week</strong></div>` : ""}<div class="ah-summary-line"><span>Unplanned time</span><strong>${pretty(Math.max(0, b.free - targets))}h / week</strong></div>`;
  }
  function orderedPriorities() {
    return state.priorities
      .map(
        (priority, i) =>
          `<div class="ah-priority-item"><span class="ah-rank">0${i + 1}</span><span class="ah-priority-name">${escapeHtml(priority)}</span><div class="ah-order"><button type="button" data-reorder="${i}" data-direction="-1" aria-label="Move ${escapeHtml(priority)} up"${i === 0 ? " disabled" : ""}>↑</button><button type="button" data-reorder="${i}" data-direction="1" aria-label="Move ${escapeHtml(priority)} down"${i === state.priorities.length - 1 ? " disabled" : ""}>↓</button><button type="button" class="ah-remove-priority" data-remove-priority="${escapeHtml(priority)}" aria-label="Remove ${escapeHtml(priority)}">Remove ×</button></div></div>`,
      )
      .join("");
  }
  function prioritySlots() {
    return (
      orderedPriorities() +
      Array.from(
        { length: Math.max(0, 5 - state.priorities.length) },
        (_, i) =>
          `<div class="ah-empty-slot"><span class="ah-empty-ring">${state.priorities.length + i + 1}</span><span>Something you love</span></div>`,
      ).join("")
    );
  }
  function prioritiesScreen() {
    const group = GROUPS[state.bubbleGroup] || {
        label: "Your own ideas",
        icon: "sparkles",
        choices: state.custom,
      },
      choices = group.choices,
      moving = state.motion && !motionPreference.matches;
    return `<section class="ah-orbit-intro"><div><span class="ah-eyebrow">YOUR LIFE, IN YOUR ORBIT</span><h1>Make room for<br>what <em>moves you.</em></h1></div><p class="ah-sub">Explore the things you love. Choose five that deserve more room in your week.</p></section><div class="ah-priority-layout"><section class="ah-discovery"><div class="ah-orbit-heading"><h2>What feels like you?</h2><button type="button" class="ah-motion-button" data-action="motion" aria-pressed="${!moving}"${motionPreference.matches ? " disabled" : ""}>${motionPreference.matches ? "Still view · system setting" : moving ? "Pause motion" : "Resume motion"}</button></div><div class="ah-explore-groups" role="group" aria-label="Explore priority ideas">${Object.entries(
      GROUPS,
    )
      .map(
        ([key, item]) =>
          `<button type="button" class="ah-group" data-explore="${key}" aria-pressed="${state.bubbleGroup === key}">${item.label}</button>`,
      )
      .join(
        "",
      )}${state.custom.length ? `<button type="button" class="ah-group" data-explore="custom" aria-pressed="${state.bubbleGroup === "custom"}">Your own ideas</button>` : ""}</div><div class="ah-bubble-field" data-bubble-field role="group" aria-label="${escapeHtml(group.label)} priorities">${choices
      .map((choice) => {
        const rank = state.priorities.indexOf(choice);
        return `<button type="button" class="ah-bubble" data-priority="${escapeHtml(choice)}" aria-pressed="${rank >= 0}" aria-disabled="${rank < 0 && state.priorities.length >= 5}" aria-label="${escapeHtml(choice)}${rank >= 0 ? ", priority " + (rank + 1) : ""}"><span class="ah-bubble-symbol" aria-hidden="true"><i data-lucide="${PRIORITY_ICONS[choice] || group.icon}"></i><span class="ah-symbol-fallback">✦</span></span><span class="ah-bubble-label">${escapeHtml(choice)}</span><small class="ah-bubble-rank" aria-hidden="true">${rank >= 0 ? "YOUR #" + (rank + 1) : ""}</small></button>`;
      })
      .join(
        "",
      )}</div><div class="ah-orbit-caption"><span data-bubble-hint>${moving ? "Drag to play. Tap to choose." : "Still circles. Tap to choose."}</span><span>${choices.length} ideas here · ${OPTIONS.length} to explore</span></div><form class="ah-custom" data-form="custom"><label>Your thing, in your words<input type="text" name="priority" maxlength="28" placeholder="Add your own priority" autocomplete="off" aria-label="Custom priority"></label><button class="ah-button" type="submit" data-add-custom${state.priorities.length === 5 ? " disabled" : ""}>Add +</button></form><div class="ah-feedback" role="status" data-selection-feedback>${escapeHtml(feedback)}</div></section><aside class="ah-priority-dock"><div class="ah-dock-heading"><h2>Your five.</h2><span class="ah-count" data-pick-count>${state.priorities.length} / 5</span></div><div class="ah-dock-slots" data-priority-slots>${prioritySlots()}</div><p class="ah-dock-note">Put what matters most first. These choices will shape your own schedule.</p></aside></div><div class="ah-bottom"><span class="ah-small" data-ready-note>${state.priorities.length === 5 ? "Your five. Your next chapter." : "Choose five priorities to continue."}</span>${button("Your current week →", "next", true, state.priorities.length !== 5)}</div>`;
  }
  function syncPrioritySelection() {
    root.querySelectorAll("[data-priority]").forEach((button) => {
      const label = button.dataset.priority,
        rank = state.priorities.indexOf(label);
      button.setAttribute("aria-pressed", String(rank >= 0));
      button.setAttribute(
        "aria-disabled",
        String(rank < 0 && state.priorities.length >= 5),
      );
      button.setAttribute(
        "aria-label",
        label + (rank >= 0 ? ", priority " + (rank + 1) : ""),
      );
      const badge = button.querySelector(".ah-bubble-rank");
      if (badge) badge.textContent = rank >= 0 ? "YOUR #" + (rank + 1) : "";
    });
    const slots = root.querySelector("[data-priority-slots]");
    if (slots) slots.innerHTML = prioritySlots();
    root
      .querySelectorAll("[data-pick-count]")
      .forEach((node) => (node.textContent = state.priorities.length + " / 5"));
    const next = root.querySelector("[data-action=next]");
    if (next) next.disabled = state.priorities.length !== 5;
    const add = root.querySelector("[data-add-custom]");
    if (add) add.disabled = state.priorities.length === 5;
    const ready = root.querySelector("[data-ready-note]");
    if (ready)
      ready.textContent =
        state.priorities.length === 5
          ? "Your five. Your next chapter."
          : "Choose five priorities to continue.";
    const status = root.querySelector("[data-selection-feedback]");
    if (status) status.textContent = feedback;
  }
  function currentScreen() {
    const week = state.current,
      b = budget(week);
    const filled = ["work", "sleep", "commute", "essentials"].every(
      (k) => week[k] !== "",
    );
    return `<span class="ah-eyebrow">02 / YOUR WEEK NOW</span><h1>Where does<br>your week <em>go?</em></h1><p class="ah-sub">Use rough estimates. Start with commitments before planning extra priority time.</p><div class="ah-grid" style="margin-top:28px"><section class="ah-panel"><h2>Your usual schedule</h2>${weekFields(week)}<div class="ah-feedback" role="status">${escapeHtml(feedback)}</div></section><aside class="ah-panel"><span class="ah-eyebrow">A WEEK HAS 168 HOURS</span><h2>Room to work with</h2><div class="ah-total" data-free-current>${filled ? pretty(b.free) : "—"}<small>hours / week</small></div><p class="ah-small" style="margin-top:9px">Time outside work, sleep, commuting, and essentials.</p><div data-current-budget>${budgetBar(week)}${snapshot(week)}</div><p class="ah-small" style="margin-top:17px" data-days-off>${week.days.length ? WEEK.filter((_, i) => !week.days.includes(i)).join(", ") || "None" : "Choose workdays above"}${week.days.length ? " · days off" : ""}</p><div class="ah-error" role="alert" data-current-error>${b.over ? `${pretty(b.over)} hours over the weekly limit.` : filled && !validWeek(week) ? "Choose workdays and check that every workday fits inside 24 hours." : ""}</div><p class="ah-notice">Count each hour once. Keep family time or hobbies out of “other essentials” if you plan them separately next.</p></aside></div><div class="ah-bottom">${button("← Your priorities", "back")}${button("Your ideal week →", "next", true, !validWeek(week))}</div>`;
  }
  function targetRows(day = false) {
    const capacity = day ? dayCapacity(state.date) : budget(state.ideal).free,
      values = day ? planForDay(state, state.date) : state.targets;
    const labels = day ? planLabels(state, state.date) : state.priorities;
    return labels
      .map((priority, i) => {
        const limit = allocationLimit(labels, values, priority, capacity);
        return `<div class="ah-target"><div class="ah-target-head"><label for="ah-${day ? "day" : "target"}-${i}"><span class="ah-rank">0${i + 1}</span>${escapeHtml(priority)}</label><div class="ah-hours"><input type="number" aria-label="${escapeHtml(priority)} ${day ? "daily" : "weekly"} hours" min="0" max="${limit}" step="0.25" value="${pretty(values[priority])}" data-${day ? "day-hours" : "hours"}="${escapeHtml(priority)}"${limit < 0.000001 ? " disabled" : ""}><span>h / ${day ? "day" : "wk"}</span></div></div><input id="ah-${day ? "day" : "target"}-${i}" type="range" min="0" max="${limit}" step="0.25" value="${number(values[priority])}" aria-label="${escapeHtml(priority)} ${day ? "day allocation" : "weekly target"}" data-${day ? "day-slider" : "slider"}="${escapeHtml(priority)}"${limit < 0.000001 ? " disabled" : ""}></div>`;
      })
      .join("");
  }
  function idealScreen() {
    ensureTargetBudget();
    const b = budget(state.ideal),
      requested = sum(state.priorities.map((p) => state.targets[p]));
    return `<span class="ah-eyebrow">03 / YOUR IDEAL WEEK</span><h1>Give your priorities<br>some <em>actual time.</em></h1><p class="ah-sub">Choose extra time for each priority. Work, sleep, and essentials stay protected.</p><div class="ah-grid" style="margin-top:28px"><section class="ah-panel"><div class="ah-panel-heading"><h2>Your weekly targets</h2><button type="button" class="ah-button ah-quiet" data-action="suggest">Suggest a split ↗</button></div><div data-target-rows>${targetRows()}</div><p class="ah-small" style="margin-top:17px">Each slider stops at the hours still available. Lower another priority to free up more time.</p><details class="ah-details"><summary>Adjust desired work hours, days off & protected time</summary>${weekFields(state.ideal)}</details><p class="ah-small" style="margin-top:18px">Changing protected time adjusts priority targets if needed to keep the week within budget.</p><div class="ah-feedback" role="status" data-budget-feedback>${escapeHtml(feedback)}</div></section><aside class="ah-panel"><span class="ah-eyebrow">YOUR PROPOSED WEEK</span><h2>Your time budget</h2><div class="ah-total" data-requested>${pretty(requested)}<small>of ${pretty(b.free)} available hours</small></div><div data-ideal-budget>${budgetBar(state.ideal, requested)}${snapshot(state.ideal, requested)}</div><div class="ah-error" role="alert" data-ideal-error>${!validWeek(state.ideal) ? "Check your desired schedule. A workday must also fit inside 24 hours." : ""}</div><p class="ah-notice">Open time is allowed. This is a starting plan you can refine, not a requirement to fill every hour.</p></aside></div><div class="ah-bottom">${button("← Your current week", "back")}${button("Create my plan ↗", "finish", true, !validWeek(state.ideal))}</div>`;
  }
  function homeScreen() {
    const current = budget(state.current),
      ideal = budget(state.ideal),
      targets = sum(state.priorities.map((p) => state.targets[p]));
    return `<section class="ah-home-world"><img class="ah-home-city" src="${CITY_IMAGE}" alt="" aria-hidden="true"><span class="ah-eyebrow">YOUR AFTERHOURS START HERE</span><h1>AFTER<span>HOURS<i>.</i></span></h1><h2>Your time. Your world.</h2><p class="ah-sub">A week shaped around what matters to you. Make your next move count.</p><div class="ah-home-picks">${state.priorities.map((p) => `<span>${escapeHtml(p)}</span>`).join("")}</div><div class="ah-home-actions"><button type="button" class="ah-button ah-primary" data-nav="missions">Open missions ↗</button><button type="button" class="ah-button" data-nav="schedule">Open schedule ↗</button></div><span class="ah-home-caption">ORIGINAL ILLUSTRATED CITY // YOUR PLAN</span></section><div class="ah-row ah-between" style="margin-bottom:22px"><span class="ah-eyebrow" style="margin:0">A WEEK BUILT AROUND YOU</span>${button("Edit my setup", "edit")}</div><div class="ah-grid"><section class="ah-panel"><div class="ah-panel-heading"><div><span class="ah-eyebrow">WHAT MATTERS TO YOU</span><h2>Your five priorities</h2></div><span class="ah-small">Weekly targets</span></div>${state.priorities.map((p, i) => `<div class="ah-priority-item"><span class="ah-rank">0${i + 1}</span><span class="ah-priority-name">${escapeHtml(p)}</span><strong>${pretty(state.targets[p])}h</strong></div>`).join("")}<p class="ah-notice">These guide your schedule. Missions turn your priorities into specific actions.</p></section><section class="ah-panel"><span class="ah-eyebrow">CURRENT → DESIRED</span><h2>Your weekly outlook</h2><div class="ah-metric-pair"><div><span class="ah-small">Current work</span><div class="ah-number">${pretty(current.work)}h</div></div><div><span class="ah-small">Desired work</span><div class="ah-number">${pretty(ideal.work)}h</div></div><div><span class="ah-small">Priority targets</span><div class="ah-number">${pretty(targets)}h</div></div><div><span class="ah-small">Left open</span><div class="ah-number">${pretty(Math.max(0, ideal.free - targets))}h</div></div></div>${budgetBar(state.ideal, targets)}<div class="ah-small" style="margin-top:18px">${WEEK.filter((_, i) => !state.ideal.days.includes(i)).join(", ") || "No days selected"} · planned days off</div></section></div>`;
  }
  function needsSetup(title) {
    return `<span class="ah-eyebrow">${title.toUpperCase()}</span><h1>Your priorities<br>come <em>first.</em></h1><p class="ah-sub">Finish your three-step setup so this space can use your own priorities and schedule.</p><div style="margin-top:25px">${button("Continue my setup →", "edit", true)}</div>`;
  }
  function missionsScreen() {
    if (!state.complete && !state.missions.length && !state.goals.length)
      return needsSetup("Missions");
    const cadence = state.missionRange,
      tasks = state.missions.filter((item) =>
        missionVisible(item, state.date, cadence),
      ),
      cadenceTitle = { day: "Daily", week: "Weekly", month: "Monthly" }[
        cadence
      ],
      period =
        cadence === "day"
          ? dateTitle(state.date)
          : cadence === "week"
            ? dateTitle(weekDates(state.date)[0], {
                month: "short",
                day: "numeric",
              }) +
              " – " +
              dateTitle(weekDates(state.date)[6], {
                month: "short",
                day: "numeric",
              })
            : dateTitle(state.date, { month: "long", year: "numeric" });
    return `<div class="ah-heading"><div><span class="ah-eyebrow">TURN INTENTION INTO ACTION</span><h1>One mission.<br>One <em>next step.</em></h1></div><div class="ah-row"><label>Period containing<input type="date" data-date value="${state.date}" aria-label="Mission date"></label>${button("Today", "today")}</div></div><div class="ah-grid"><div class="ah-stack"><section class="ah-panel"><div class="ah-panel-heading"><h2>${cadenceTitle} missions</h2><span class="ah-small">${tasks.filter((t) => missionDone(t, state.date)).length} / ${tasks.length} complete</span></div><div class="ah-segmented ah-frequency-switch" aria-label="Mission frequency">${["day", "week", "month"].map((key) => `<button type="button" data-mission-range="${key}" aria-pressed="${cadence === key}">${{ day: "Daily", week: "Weekly", month: "Monthly" }[key]}</button>`).join("")}</div><p class="ah-period-label">${period}</p><form class="ah-mission-form" data-form="mission"><label class="ah-wide">What would you like to do?<input name="title" maxlength="180" required placeholder="A clear, doable next step" autocomplete="off"></label><label>Priority<select name="priority">${priorityOptions()
      .map((p) => `<option>${escapeHtml(p)}</option>`)
      .join(
        "",
      )}</select></label><label>Planning horizon<select name="kind" data-mission-kind>${["day", "week", "month"].map((key) => `<option value="${key}"${cadence === key ? " selected" : ""}>${{ day: "Daily", week: "Weekly", month: "Monthly" }[key]} mission</option>`).join("")}<option value="goal">Ongoing goal</option></select></label><label class="ah-repeat ah-wide" data-repeat-row><input type="checkbox" name="repeat">Repeat in future periods</label><button type="submit" class="ah-button ah-primary ah-wide">Add to my plan +</button></form>${tasks.length ? tasks.map((t) => taskRow(t, "mission")).join("") : `<div class="ah-empty"><h3>A clear slate.</h3><p>Your ${cadenceTitle.toLowerCase()} missions for this period will appear here.</p></div>`}<p class="ah-small" style="margin-top:17px">Repeating missions get a fresh check each day, Monday, or month. Completed periods stay recorded.</p><div class="ah-feedback" role="status">${escapeHtml(feedback)}</div></section><section class="ah-panel"><div class="ah-panel-heading"><h2>Ongoing goals</h2><span class="ah-small">Bigger horizons</span></div>${state.goals.length ? state.goals.map((t) => taskRow(t, "goal")).join("") : '<p class="ah-small">Add an ongoing goal above. It stays here as you move between dates.</p>'}</section></div><aside class="ah-panel"><span class="ah-eyebrow">FOCUS FREQUENCY</span><h2>Your pace.<br>Your session.</h2><div class="ah-segmented" aria-label="Timer mode">${["focus", "break"].map((mode) => `<button type="button" data-timer-mode="${mode}" aria-pressed="${state.timer.mode === mode}"${state.timer.running ? " disabled" : ""}>${mode === "focus" ? "Focus" : "Break"}</button>`).join("")}</div><div class="ah-focus-duration"><label>${state.timer.mode === "focus" ? "Focus" : "Break"} duration · minutes<input type="number" min="1" max="240" step="1" value="${state.timer.minutes}" data-focus-minutes aria-label="Focus duration in minutes"${state.timer.running ? " disabled" : ""}></label><p class="ah-small" style="margin-top:10px">${state.timer.running ? "Pause the timer to change its duration." : "Choose 1–240 minutes. Changing this starts a fresh session."}</p></div><div class="ah-timer" role="timer" aria-label="Focus timer" data-timer></div><div class="ah-row">${button(state.timer.running ? "Pause" : state.timer.remaining === 0 ? "Start again" : "Start", "timer", true)}${button("Reset", "reset-timer")}</div><p class="ah-timer-status" role="status">${state.timer.remaining === 0 && !state.timer.running ? "Session complete." : ""}</p><p class="ah-small" style="margin-top:15px"><span data-focus-count>${state.timer.completed}</span> focus sessions completed. No sounds or notifications.</p></aside></div>`;
  }
  function taskRow(item, type) {
    return recordRow(item, type, state.date);
  }
  function dayCapacity(key) {
    return dayCapacityFor(state, key);
  }
  function dayFixed(key) {
    return 24 - dayCapacity(key);
  }
  function dateTitle(
    key,
    opts = { weekday: "long", month: "long", day: "numeric" },
  ) {
    return new Date(key + "T12:00:00").toLocaleDateString(undefined, opts);
  }
  function scheduleScreen() {
    if (
      !state.complete &&
      !Object.keys(state.legacyDays).length &&
      !Object.keys(state.overrides).length
    )
      return needsSetup("Schedule");
    const dates =
        state.range === "day"
          ? [state.date]
          : state.range === "week"
            ? weekDates(state.date)
            : monthDates(state.date),
      totals = periodTotals(state, dates),
      allocated = sum(Object.values(totals)),
      available = sum(dates.map(dayCapacity)),
      fixed = 24 * dates.length - available;
    return `<div class="ah-heading"><div><span class="ah-eyebrow">A LITTLE STRUCTURE. MORE POSSIBILITY.</span><h1>Make space.<br><em>On your terms.</em></h1></div><span class="ah-pill">${"Your"} repeating week</span></div><div class="ah-date-toolbar"><label class="ah-small">${state.range === "day" ? "Plan date" : "Period containing"}<input type="date" data-date value="${state.date}" aria-label="Schedule date"></label>${button("Today", "today")}<div class="ah-segmented" aria-label="Schedule range">${["day", "week", "month"].map((range) => `<button type="button" data-range="${range}" aria-pressed="${state.range === range}">${range[0].toUpperCase() + range.slice(1)}</button>`).join("")}</div></div><div class="ah-panel"><div class="ah-panel-heading"><div><span class="ah-eyebrow">${state.range === "day" ? dateTitle(state.date) : state.range === "week" ? dateTitle(dates[0], { month: "short", day: "numeric" }) + " – " + dateTitle(dates[6], { month: "short", day: "numeric" }) : dateTitle(state.date, { month: "long", year: "numeric" })}</span><h2>${state.range === "day" ? "Refine this day" : state.range === "week" ? "Your week at a glance" : "The bigger picture"}</h2></div><div class="ah-small" style="text-align:right"><strong data-schedule-planned>${pretty(allocated)}h</strong> priority time<br><span data-schedule-open>${pretty(Math.max(0, available - allocated))}h open</span></div></div><div class="ah-small" style="margin-bottom:17px">${pretty(fixed)}h protected for work, sleep, commute & essentials · ${24 * dates.length}h total</div>${
      state.range === "day"
        ? `<div data-daily-targets>${targetRows(true)}</div><p class="ah-small" style="margin-top:18px">${state.legacyDays[state.date] ? "Imported public plan · original 24-hour budget kept. " : ""}Edits apply only to ${dateTitle(state.date)}. Protected time stays in place.</p>${state.overrides[state.date] || state.legacyDays[state.date] ? button("Use weekly template for this day", "template-day") : ""}`
        : state.range === "week"
          ? `<p class="ah-small">Totals come from the seven daily plans. Choose a day to adjust its sliders.</p><div class="ah-week-grid">${dates
              .map((day) => {
                const plan = planForDay(state, day),
                  total = sum(Object.values(plan)),
                  cap = dayCapacity(day);
                return `<button type="button" class="ah-week-card${day === state.date ? " ah-selected" : ""}" data-open-day="${day}" aria-label="Edit ${dateTitle(day)}"><span>${dateTitle(day, { weekday: "short" })}</span><strong>${new Date(day + "T12:00:00").getDate()}</strong><div class="ah-bar"><i style="width:${cap ? Math.min(100, (total / cap) * 100) : 0}%"></i></div><small>${pretty(total)}h priorities</small><small>Edit day ↗</small></button>`;
              })
              .join("")}</div><div style="margin-top:22px">${Object.keys(totals)
              .map(
                (p) =>
                  `<div class="ah-summary-line"><span>${escapeHtml(p)}</span><strong>${pretty(totals[p])}h</strong></div>`,
              )
              .join("")}</div>`
          : `<p class="ah-small">A real calendar month, with ${dates.length} daily plans. Choose a date to edit that day.</p><div class="ah-month-grid">${WEEK.map((d) => `<span class="ah-month-label">${d}</span>`).join("")}${Array.from({ length: (new Date(dates[0] + "T12:00:00").getDay() + 6) % 7 }, () => "<span></span>").join("")}${dates.map((day) => `<button type="button" class="ah-month-cell${day === state.date ? " ah-selected" : ""}" data-open-day="${day}" aria-label="Edit ${dateTitle(day)}"><b>${new Date(day + "T12:00:00").getDate()}</b><small>${pretty(sum(Object.values(planForDay(state, day))))}h</small></button>`).join("")}</div>`
    }${state.range === "week" && state.complete ? `<details class="ah-details"><summary>Adjust the repeating weekly targets</summary>${targetRows()}<p class="ah-small">Sliders share the remaining weekly budget. Saved daily edits keep their own plans. To change protected work and sleep time, use Edit my setup on Home.</p></details>` : ""}<div class="ah-feedback" role="status">${escapeHtml(feedback)}</div></div>`;
  }
  function mountBubbles() {
    const field = root.querySelector("[data-bubble-field]");
    if (!field) return () => {};
    const buttons = Array.from(field.querySelectorAll("[data-priority]"));
    let world = null,
      frame = null,
      lastTime = 0,
      width = 0,
      visible = true,
      dead = false,
      drag = null,
      hoverLabel = null,
      pointer = null,
      keyboardPaused = false;
    const moving = () => state.motion && !motionPreference.matches;
    function paint() {
      if (!world) return;
      world.bodies.forEach((body, i) => {
        buttons[i].style.transform =
          `translate3d(${(body.x - body.r).toFixed(2)}px,${(body.y - body.r).toFixed(2)}px,0)`;
      });
    }
    function cancelFrame() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      lastTime = 0;
    }
    function request() {
      if (
        !dead &&
        world &&
        moving() &&
        visible &&
        !document.hidden &&
        !keyboardPaused &&
        frame === null
      )
        frame = requestAnimationFrame(tick);
    }
    function tick(time) {
      frame = null;
      if (
        dead ||
        !world ||
        !moving() ||
        !visible ||
        document.hidden ||
        keyboardPaused
      ) {
        lastTime = 0;
        return;
      }
      const dt = lastTime ? (time - lastTime) / 16.667 : 1;
      lastTime = time;
      advanceBubbles(world.bodies, dt, world.width, world.height, time, {
        strength: style.floatStrength,
        pointer,
        dragLabel: drag?.body.label,
        hoverLabel,
      });
      paint();
      request();
    }
    function layout() {
      const nextWidth = field.getBoundingClientRect().width;
      if (nextWidth < 1) return;
      if (world && Math.abs(nextWidth - width) < 1) return;
      width = nextWidth;
      cancelFrame();
      world = bubbleLayout(
        buttons.map((button) => button.dataset.priority),
        width,
      );
      field.style.height = world.height + "px";
      field.dataset.compact = String(world.compact);
      world.bodies.forEach((body, i) => {
        buttons[i].style.width = body.r * 2 + "px";
        buttons[i].style.height = body.r * 2 + "px";
      });
      paint();
      request();
    }
    function localPoint(event) {
      const bounds = field.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }
    function pointerDown(event) {
      const button = event.target.closest("[data-priority]");
      if (!button || event.button !== 0 || !moving() || !world) return;
      const body = world.bodies.find(
        (item) => item.label === button.dataset.priority,
      );
      if (!body) return;
      const point = localPoint(event);
      keyboardPaused = false;
      drag = {
        body,
        button,
        pointerId: event.pointerId,
        offsetX: point.x - body.x,
        offsetY: point.y - body.y,
        startX: point.x,
        startY: point.y,
        lastX: point.x,
        lastY: point.y,
        moved: false,
      };
      body.vx = 0;
      body.vy = 0;
      button.setPointerCapture?.(event.pointerId);
      request();
    }
    function pointerMove(event) {
      const point = localPoint(event);
      if (event.pointerType !== "touch") pointer = point;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = point.x - drag.lastX,
        dy = point.y - drag.lastY;
      drag.lastX = point.x;
      drag.lastY = point.y;
      if (Math.hypot(point.x - drag.startX, point.y - drag.startY) > 8)
        drag.moved = true;
      if (!drag.moved) return;
      if (event.cancelable) event.preventDefault();
      drag.button.dataset.dragging = "true";
      drag.body.x = clamp(
        point.x - drag.offsetX,
        drag.body.r + 3,
        world.width - drag.body.r - 3,
      );
      drag.body.y = clamp(
        point.y - drag.offsetY,
        drag.body.r + 3,
        world.height - drag.body.r - 3,
      );
      drag.body.vx = clamp(dx * 0.22, -2, 2);
      drag.body.vy = clamp(dy * 0.22, -2, 2);
      hoverLabel = null;
      paint();
      request();
    }
    function pointerEnd(event) {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const last = drag;
      if (last.moved) {
        blockedClickLabel = last.body.label;
        blockedClickUntil = performance.now() + 500;
      }
      delete last.button.dataset.dragging;
      try {
        if (last.button.hasPointerCapture?.(event.pointerId))
          last.button.releasePointerCapture(event.pointerId);
      } catch {}
      drag = null;
      hoverLabel = null;
      request();
    }
    function pointerOver(event) {
      if (event.pointerType === "touch" || drag) return;
      const button = event.target.closest("[data-priority]");
      if (button) hoverLabel = button.dataset.priority;
    }
    function pointerOut(event) {
      const button = event.target.closest("[data-priority]");
      if (button && !button.contains(event.relatedTarget) && !drag)
        hoverLabel = null;
    }
    function pointerLeave() {
      if (!drag) {
        pointer = null;
        hoverLabel = null;
      }
    }
    function focusIn(event) {
      if (
        event.target.matches("[data-priority]") &&
        event.target.matches(":focus-visible")
      ) {
        keyboardPaused = true;
        cancelFrame();
      }
    }
    function focusOut() {
      queueMicrotask(() => {
        if (dead) return;
        keyboardPaused =
          field.contains(document.activeElement) &&
          document.activeElement.matches(":focus-visible");
        if (!keyboardPaused) request();
      });
    }
    function visibility() {
      if (document.hidden) cancelFrame();
      else request();
    }
    field.addEventListener("pointerdown", pointerDown);
    field.addEventListener("pointermove", pointerMove);
    field.addEventListener("pointerup", pointerEnd);
    field.addEventListener("pointercancel", pointerEnd);
    field.addEventListener("pointerover", pointerOver);
    field.addEventListener("pointerout", pointerOut);
    field.addEventListener("pointerleave", pointerLeave);
    field.addEventListener("focusin", focusIn);
    field.addEventListener("focusout", focusOut);
    document.addEventListener("visibilitychange", visibility);
    const resize =
      typeof ResizeObserver === "function" ? new ResizeObserver(layout) : null;
    resize?.observe(field);
    const intersection =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver((entries) => {
            visible = entries[0].isIntersecting;
            if (!visible) cancelFrame();
            else request();
          })
        : null;
    intersection?.observe(field);
    layout();
    return () => {
      dead = true;
      cancelFrame();
      resize?.disconnect();
      intersection?.disconnect();
      field.removeEventListener("pointerdown", pointerDown);
      field.removeEventListener("pointermove", pointerMove);
      field.removeEventListener("pointerup", pointerEnd);
      field.removeEventListener("pointercancel", pointerEnd);
      field.removeEventListener("pointerover", pointerOver);
      field.removeEventListener("pointerout", pointerOut);
      field.removeEventListener("pointerleave", pointerLeave);
      field.removeEventListener("focusin", focusIn);
      field.removeEventListener("focusout", focusOut);
      document.removeEventListener("visibilitychange", visibility);
    };
  }
  function render() {
    const screenKey=state.nav+':'+(state.complete?'ready':state.step);
    const focused = document.activeElement;
    const focusKey = screen.contains(focused)
      ? [
          "check",
          "toggleStep",
          "daySlider",
          "dayHours",
          "slider",
          "hours",
        ].find((key) => focused.dataset[key])
      : null;
    const focusValue = focusKey ? focused.dataset[focusKey] : null;
    captureMissionDraft();
    disposeBubbles();
    disposeCity();
    root.style.setProperty("--ah-gap", style.gap + "px");
    root.querySelectorAll("[data-nav]").forEach((button) => {
      if (button.dataset.nav === state.nav)
        button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    stepper.hidden = state.complete || state.nav !== "home";
    stepper.innerHTML = ["Your priorities", "Your week now", "Your ideal week"]
      .map(
        (label, i) =>
          `<button type="button" data-step="${i}" aria-current="${state.step === i ? "step" : "false"}"${i > state.step ? " disabled" : ""}><b>${i + 1}</b>${label}</button>`,
      )
      .join("");
    screen.innerHTML =
      state.nav === "missions"
        ? missionsScreen()
        : state.nav === "schedule"
          ? scheduleScreen()
          : state.complete
            ? homeScreen()
            : state.step === 0
              ? prioritiesScreen()
              : state.step === 1
                ? currentScreen()
                : idealScreen();
    if (editing) {
      const item = state[editing.kind === "goal" ? "goals" : "missions"].find(
        (r) => r.id === editing.id,
      );
      if (item)
        screen.insertAdjacentHTML(
          "afterbegin",
          recordEditor(item, editing.kind, priorityOptions()),
        );
      else editing = null;
    }
    restoreMissionDraft();
    drawIcons();
    disposeBubbles = mountBubbles();
    disposeCity = mountCity();
    root.dataset.motion =
      state.motion && !motionPreference.matches ? "on" : "off";
    syncStorage();
    root.querySelector("[data-action=global-motion]").textContent =
      motionPreference.matches
        ? "Reduced motion (system)"
        : state.motion
          ? "Pause motion"
          : "Resume motion";
    const undoButton = root.querySelector("[data-action=undo]");
    if (undoButton) undoButton.hidden = !undo;
    renderTimer();
    if(lastScreen&&lastScreen!==screenKey){
      window.scrollTo({top:0,behavior:'instant'});
      screen.focus({preventScroll:true});
    }
    lastScreen=screenKey;
    if (focusKey) {
      const attr = focusKey.replace(/[A-Z]/g, (ch) => "-" + ch.toLowerCase());
      [...root.querySelectorAll(`[data-${attr}]`)]
        .find((el) => el.dataset[focusKey] === focusValue)
        ?.focus({ preventScroll: true });
    }
  }
  function renderTimer() {
    const output = root.querySelector("[data-timer]");
    if (!output) return;
    const remaining = state.timer.running
      ? Math.max(0, Math.ceil((state.timer.endsAt - Date.now()) / 1000))
      : state.timer.remaining;
    output.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  }
  function syncFocusControls() {
    root
      .querySelectorAll("[data-timer-mode]")
      .forEach((b) => (b.disabled = state.timer.running));
    const count = root.querySelector("[data-focus-count]");
    if (count) count.textContent = state.timer.completed;
    const input = root.querySelector("[data-focus-minutes]"),
      action = root.querySelector("[data-action=timer]"),
      note = root.querySelector(".ah-focus-duration .ah-small"),
      status = root.querySelector(".ah-timer-status");
    if (input) {
      input.value = state.timer.minutes;
      input.disabled = state.timer.running;
    }
    if (action)
      action.textContent = state.timer.running
        ? "Pause"
        : state.timer.remaining === 0
          ? "Start again"
          : "Start";
    if (note)
      note.textContent = state.timer.running
        ? "Pause the timer to change its duration."
        : "Choose 1–240 minutes. Changing this starts a fresh session.";
    if (status)
      status.textContent =
        state.timer.remaining === 0 && !state.timer.running
          ? "Session complete."
          : "";
    renderTimer();
  }
  function ensureTargetBudget(report = false) {
    const available = budget(state.ideal).free;
    if (
      sum(state.priorities.map((p) => state.targets[p])) >
      available + 0.000001
    ) {
      state.targets = fitTargets(state.priorities, state.targets, available);
      if (report)
        feedback =
          "Priority targets adjusted to fit your updated protected time.";
      return true;
    }
    return false;
  }
  function setTarget(name, value) {
    const limit = allocationLimit(
      state.priorities,
      state.targets,
      name,
      budget(state.ideal).free,
    );
    state.targets = capAllocation(
      state.priorities,
      state.targets,
      name,
      value,
      budget(state.ideal).free,
    );
    feedback =
      number(value) > limit + 0.000001
        ? `This priority stops at ${pretty(limit)} hours. Lower another target to free up more time.`
        : "";
    refreshTargets();
    remember();
  }
  function refreshTargets() {
    ensureTargetBudget(true);
    const amount = sum(state.priorities.map((p) => state.targets[p])),
      b = budget(state.ideal);
    root.querySelectorAll("[data-slider]").forEach((input) => {
      const limit = allocationLimit(
        state.priorities,
        state.targets,
        input.dataset.slider,
        b.free,
      );
      input.max = limit;
      input.disabled = limit < 0.000001;
      input.value = number(state.targets[input.dataset.slider]);
    });
    root.querySelectorAll("[data-hours]").forEach((input) => {
      const limit = allocationLimit(
        state.priorities,
        state.targets,
        input.dataset.hours,
        b.free,
      );
      input.max = limit;
      input.disabled = limit < 0.000001;
      input.value = pretty(state.targets[input.dataset.hours]);
    });
    const metric = root.querySelector("[data-requested]");
    if (metric)
      metric.innerHTML = `${pretty(amount)}<small>of ${pretty(b.free)} available hours</small>`;
    const details = root.querySelector("[data-ideal-budget]");
    if (details)
      details.innerHTML =
        budgetBar(state.ideal, amount) + snapshot(state.ideal, amount);
    const error = root.querySelector("[data-ideal-error]");
    if (error)
      error.textContent = !validWeek(state.ideal)
        ? "Check your desired schedule. A workday must also fit inside 24 hours."
        : "";
    const finish = root.querySelector("[data-action=finish]");
    if (finish) finish.disabled = !validWeek(state.ideal);
    const message = root.querySelector("[data-budget-feedback]");
    if (message) message.textContent = feedback;
  }
  function updateDay(name, value) {
    const available = dayCapacity(state.date),
      values = capAllocation(
        planLabels(state, state.date),
        planForDay(state, state.date),
        name,
        value,
        available,
      );
    state.overrides[state.date] = values;
    state.dayBudgets[state.date] = available;
    root.querySelectorAll("[data-day-slider]").forEach((input) => {
      const limit = allocationLimit(
        planLabels(state, state.date),
        values,
        input.dataset.daySlider,
        available,
      );
      input.max = limit;
      input.disabled = limit < 0.000001;
      input.value = number(values[input.dataset.daySlider]);
    });
    root.querySelectorAll("[data-day-hours]").forEach((input) => {
      const limit = allocationLimit(
        planLabels(state, state.date),
        values,
        input.dataset.dayHours,
        available,
      );
      input.max = limit;
      input.disabled = limit < 0.000001;
      input.value = pretty(values[input.dataset.dayHours]);
    });
    const allocated = sum(Object.values(values));
    root.querySelector("[data-schedule-planned]").textContent =
      pretty(allocated) + "h";
    root.querySelector("[data-schedule-open]").textContent =
      pretty(Math.max(0, available - allocated)) + "h open";
    remember();
  }
  listen(root, "input", (event) => {
    const input = event.target;
    if (input.dataset.slider) setTarget(input.dataset.slider, input.value);
    else if (input.dataset.hours) setTarget(input.dataset.hours, input.value);
    else if (input.dataset.daySlider)
      updateDay(input.dataset.daySlider, input.value);
    else if (input.dataset.dayHours)
      updateDay(input.dataset.dayHours, input.value);
  });
  listen(root, "change", (event) => {
    const input = event.target;
    if (input.dataset.check) {
      toggleRecord(input.dataset.check, input.dataset.kind);
      return;
    }
    if (input.dataset.toggleStep) {
      const goal = state.goals.find((g) => g.id === input.dataset.goal);
      const step = goal?.steps.find((s) => s.id === input.dataset.toggleStep);
      if (step) {
        step.done = input.checked;
        render();
        remember();
      }
      return;
    }
    if (
      input.matches("[data-slider],[data-hours]") &&
      state.nav === "schedule"
    ) {
      render();
      remember();
      return;
    }
    if (input.matches("[data-date]")) {
      if (validDate(input.value)) {
        state.date = input.value;
        feedback = "";
        render();
        remember();
      }
    } else if (input.matches("[data-focus-minutes]")) {
      if (!state.timer.running) {
        state.timer = freshTimer(
          input.value,
          state.timer.mode,
          state.timer.completed,
        );
        syncFocusControls();
        remember();
      }
    } else if (input.matches("[data-mission-kind]")) {
      const row = root.querySelector("[data-repeat-row]");
      if (row) row.hidden = input.value === "goal";
    } else if (input.dataset.field) {
      const week = state[input.dataset.week];
      week[input.dataset.field] =
        input.value === "" ? "" : Math.min(1000000, number(input.value));
      feedback = "";
      if (input.dataset.week === "ideal") {
        refreshTargets();
      } else {
        const b = budget(week);
        root.querySelector("[data-free-current]").innerHTML =
          `${pretty(b.free)}<small>hours / week</small>`;
        root.querySelector("[data-current-budget]").innerHTML =
          budgetBar(week) + snapshot(week);
        root.querySelector("[data-current-error]").textContent = b.over
          ? `${pretty(b.over)} hours over the weekly limit.`
          : !validWeek(week)
            ? "Fill all estimates and check that workdays fit inside 24 hours."
            : "";
        root.querySelector("[data-action=next]").disabled = !validWeek(week);
      }
      remember();
    }
  });
  listen(root, "click", (event) => {
    const button = event.target.closest("button");
    if (!button || !root.contains(button) || button.disabled) return;
    const data = button.dataset;
    feedback = "";
    if (data.nav) {
      state.nav = data.nav;
      render();
      remember();
      return;
    }
    if (data.explore) {
      state.bubbleGroup = data.explore;
      render();
      root
        .querySelector(`[data-explore="${state.bubbleGroup}"]`)
        ?.focus({ preventScroll: true });
      remember();
      return;
    }
    if (data.priority) {
      if (
        event.detail > 0 &&
        blockedClickLabel === data.priority &&
        performance.now() < blockedClickUntil
      )
        return;
      const result = togglePriority(state.priorities, data.priority);
      state.priorities = result.priorities;
      feedback = result.changed
        ? `${data.priority} ${result.removed ? "removed" : "added"}. ${state.priorities.length} of 5 selected.`
        : "Your five are full. Remove one to make room for something else.";
      syncPrioritySelection();
      if (result.changed) remember();
      return;
    }
    if (data.removePriority) {
      state.priorities = state.priorities.filter(
        (priority) => priority !== data.removePriority,
      );
      feedback =
        data.removePriority + " removed. There is room for another priority.";
      syncPrioritySelection();
      const candidate = Array.from(
        root.querySelectorAll("[data-priority]"),
      ).find((item) => item.dataset.priority === data.removePriority);
      candidate?.focus({ preventScroll: true });
      remember();
      return;
    }
    if (data.reorder !== undefined) {
      const from = number(data.reorder),
        to = from + Number(data.direction);
      if (to >= 0 && to < state.priorities.length)
        [state.priorities[from], state.priorities[to]] = [
          state.priorities[to],
          state.priorities[from],
        ];
      feedback = "Priority order updated.";
      syncPrioritySelection();
      const candidate = root.querySelector(
          `[data-reorder="${to}"][data-direction="${data.direction}"]`,
        ),
        other = root.querySelector(
          `[data-reorder="${to}"][data-direction="${-Number(data.direction)}"]`,
        );
      (candidate && !candidate.disabled ? candidate : other)?.focus({
        preventScroll: true,
      });
      remember();
      return;
    }
    if (data.day !== undefined) {
      const week = state[data.week],
        day = number(data.day),
        index = week.days.indexOf(day);
      if (index >= 0) week.days.splice(index, 1);
      else week.days.push(day);
      if (data.week === "ideal") ensureTargetBudget(true);
      render();
      remember();
      return;
    }
    if (data.step !== undefined) {
      state.step = number(data.step);
      render();
      remember();
      return;
    }
    if (data.missionRange) {
      state.missionRange = data.missionRange;
      render();
      remember();
      return;
    }
    if (data.range) {
      state.range = data.range;
      render();
      remember();
      return;
    }
    if (data.openDay) {
      state.date = data.openDay;
      state.range = "day";
      render();
      remember();
      return;
    }
    if (data.editRecord) {
      editing = { id: data.editRecord, kind: data.kind };
      render();
      root.querySelector("[data-form=record] input")?.focus();
      return;
    }
    if (data.timerMode) {
      if (!state.timer.running) {
        state.timer = freshTimer(
          data.timerMode === "break" ? 5 : 25,
          data.timerMode,
          state.timer.completed,
        );
        render();
        remember();
      }
      return;
    }
    if (data.removeStep) {
      const goal = state.goals.find((g) => g.id === data.goal);
      if (goal) {
        setUndo({
          type: "step",
          goalId: goal.id,
          item: goal.steps.find((s) => s.id === data.removeStep),
          index: goal.steps.findIndex((s) => s.id === data.removeStep),
        });
        goal.steps = goal.steps.filter((s) => s.id !== data.removeStep);
        render();
        remember();
      }
      return;
    }
    if (data.delete) {
      const list = data.kind === "goal" ? "goals" : "missions",
        id = data.check || data.delete;
      setUndo({
        type: list,
        item: state[list].find((r) => r.id === id),
        index: state[list].findIndex((r) => r.id === id),
      });
      state[list] = state[list].filter((item) => item.id !== id);
      render();
      remember();
      return;
    }
    const action = data.action;
    if (handleUtility(action)) return;
    if (action === "motion") {
      state.motion = !state.motion;
      render();
      root
        .querySelector("[data-action=motion]")
        ?.focus({ preventScroll: true });
      remember();
      return;
    }
    if (action === "next") {
      if (state.step === 0 && state.priorities.length === 5) state.step = 1;
      else if (state.step === 1 && validWeek(state.current)) {
        if (!state.idealInitialized) {
          state.ideal = { ...state.current, days: [...state.current.days] };
          state.idealInitialized = true;
        }
        state.step = 2;
      }
    }
    if (action === "back") state.step = Math.max(0, state.step - 1);
    if (action === "suggest") {
      const free = budget(state.ideal).free;
      const weights = [5, 4, 3, 2, 1];
      const desired = Object.fromEntries(
        state.priorities.map((p, i) => [p, (free * weights[i]) / 15]),
      );
      state.targets = fitTargets(state.priorities, desired, free);
      feedback =
        "A starting split based on your priority order. Adjust any target.";
    }
    if (action === "fit") {
      state.targets = fitTargets(
        state.priorities,
        state.targets,
        budget(state.ideal).free,
      );
      feedback =
        "Targets reduced proportionally. Protected commitments stayed the same.";
    }
    if (action === "finish") {
      if (
        validWeek(state.ideal) &&
        sum(state.priorities.map((p) => state.targets[p])) <=
          budget(state.ideal).free + 0.00001
      ) {
        state.complete = true;
        state.nav = "home";
      }
    }
    if (action === "edit") {
      state.complete = false;
      state.nav = "home";
      state.step = 0;
    }
    if (action === "timer") {
      const time = Date.now();
      state.timer = settleFocus(state.timer, time);
      if (state.timer.running) {
        state.timer.remaining = Math.max(
          0,
          Math.ceil((state.timer.endsAt - time) / 1000),
        );
        state.timer.running = false;
        state.timer.endsAt = null;
      } else {
        if (!state.timer.remaining)
          state.timer.remaining = state.timer.minutes * 60;
        state.timer.endsAt = time + state.timer.remaining * 1000;
        state.timer.running = true;
      }
      syncFocusControls();
      remember();
      return;
    }
    if (action === "reset-timer") {
      state.timer = freshTimer(
        state.timer.minutes,
        state.timer.mode,
        state.timer.completed,
      );
      syncFocusControls();
      remember();
      return;
    }
    render();
    remember();
  });
  listen(root, "submit", (event) => {
    const form = event.target;
    if (!form.dataset.form) return;
    event.preventDefault();
    const data = new FormData(form);
    if (handleRecordForm(form, data)) return;
    if (form.dataset.form === "custom") {
      const name = String(data.get("priority") || "")
        .trim()
        .slice(0, 28);
      if (!validLabel(name) || state.priorities.length === 5) {
        feedback = "Choose a valid priority label, up to 28 characters.";
        render();
        return;
      }
      const existing = [...OPTIONS, ...state.custom].find(
        (item) => item.toLowerCase() === name.toLowerCase(),
      );
      const selected = existing || name;
      if (
        state.priorities.some(
          (item) => item.toLowerCase() === selected.toLowerCase(),
        )
      ) {
        feedback = "That priority is already selected.";
      } else {
        if (!existing) {
          if (state.custom.length >= 100) {
            notice =
              "You have 100 custom ideas. Reuse one of those ideas to keep this list manageable.";
            syncStorage();
            return;
          }
          state.custom.push(name);
          state.bubbleGroup = "custom";
        }
        state.priorities.push(selected);
        form.reset();
        feedback = "Priority added.";
      }
    }
    if (form.dataset.form === "mission") {
      const title = String(data.get("title") || "").trim();
      if (!title || !validLabel(String(data.get("priority")))) return;
      const kind = data.get("kind") === "goal" ? "goals" : "missions";
      if (state[kind].length >= (kind === "goals" ? 1000 : 10000)) {
        notice =
          "Record limit reached. Back up and remove older records first.";
        syncStorage();
        return;
      }
      const cadence = ["day", "week", "month"].includes(data.get("kind"))
        ? data.get("kind")
        : "day";
      state[kind].push({
        id: newId(),
        title: title.slice(0, 180),
        priority: String(data.get("priority")),
        date: state.date,
        done: false,
        ...(kind === "missions"
          ? {
              cadence,
              repeat: data.get("repeat") === "on",
              completedPeriods: [],
            }
          : { due: "", steps: [] }),
      });
      missionDraft = null;
      form.reset();
      if (kind === "missions") state.missionRange = cadence;
      feedback =
        kind === "goals"
          ? "Goal added."
          : `${{ day: "Daily", week: "Weekly", month: "Monthly" }[cadence]} mission added.`;
    }
    render();
    remember();
  });
  timerTick = setInterval(() => {
    if (state.timer.running && state.timer.endsAt <= Date.now()) {
      state.timer = settleFocus(state.timer);
      feedback = "Focus complete.";
      syncFocusControls();
      remember();
    } else renderTimer();
  }, 1000);

  listen(root, "change", async (event) => {
    const input = event.target;
    if (!input.matches("[data-restore]")) return;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5000000)
        throw new Error("Choose a backup smaller than 5 MB.");
      const restored = parseBackup(await file.text());
      if (
        !window.confirm(
          "Replace this plan with " +
            restored.missions.length +
            " missions, " +
            restored.goals.length +
            " goals and " +
            Object.keys(restored.overrides).length +
            " saved daily plans? Download a backup first if needed.",
        )
      )
        return;
      state = restored;
      undo = null;
      editing = null;
      missionDraft = null;
      root.querySelector("[data-form=mission]")?.reset();
      notice = "Backup restored in this browser session.";
      remember();
      render();
    } catch {
      notice =
        "This file is not a valid public planner backup. Your plan was kept.";
      syncStorage();
    } finally {
      input.value = "";
    }
  });
  listen(window, "storage", (event) => {
    if (event.key === STORAGE_KEY && event.storageArea === storage) {
      saving = false;
      notice =
        "Another window changed the saved planner. This session stopped saving to prevent conflicts. Back up before enabling saving again.";
      syncStorage();
    }
  });
  remember();
  render();
  listen(motionPreference, "change", render);
  return () => {
    controller.abort();
    disposeBubbles();
    disposeCity();
    clearInterval(timerTick);
    root.innerHTML = "";
  };
}
