export const AREAS = ['health', 'work', 'play', 'family'];
export const STORAGE_KEY = 'afterhours.public.v1';
export const freshState = () => ({ version: 1, view: 'city', motion: true, days: {}, tasks: [], goals: [], timer: { mode: 'focus', remaining: 1500, running: false, endsAt: null, completed: 0 } });
export function dateKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export function validDate(key) { if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false; const date = new Date(`${key}T12:00:00`); return !Number.isNaN(+date) && dateKey(date) === key; }
export function shiftDate(key, days) { const date = new Date(`${key}T12:00:00`); date.setDate(date.getDate() + days); return dateKey(date); }
export function weekDates(key) { const day = new Date(`${key}T12:00:00`).getDay(); const monday = shiftDate(key, -(day + 6) % 7); return Array.from({ length: 7 }, (_, i) => shiftDate(monday, i)); }
export const emptyHours = () => Object.fromEntries(AREAS.map(area => [area, 0]));
export const hoursFor = (state, key) => state.days[key] || emptyHours();
export const totalHours = hours => AREAS.reduce((sum, area) => sum + hours[area], 0);
export function allocate(state, key, area, value) {
  const hours = hoursFor(state, key);
  const available = 24 - totalHours(hours) + hours[area];
  const next = Math.round(Math.max(0, Math.min(available, Number(value) || 0)) * 4) / 4;
  return { ...state, days: { ...state.days, [key]: { ...hours, [area]: next } } };
}
export function weeklyHours(state, key) { return weekDates(key).reduce((sum, day) => { const hours = hoursFor(state, day); AREAS.forEach(area => sum[area] += hours[area]); return sum; }, emptyHours()); }
export const secondsLeft = (timer, now = Date.now()) => timer.running ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : timer.remaining;
export function settleTimer(timer, now = Date.now()) { return timer.running && secondsLeft(timer, now) === 0 ? { ...timer, running: false, endsAt: null, remaining: 0, completed: timer.completed + (timer.mode === 'focus' ? 1 : 0) } : timer; }
export const goalProgress = goal => goal.steps.length ? Math.round(goal.steps.filter(step => step.done).length / goal.steps.length * 100) : goal.done ? 100 : 0;
export function validateState(input) {
  const fail = () => { throw new Error('This backup is not a valid AFTERHOURS public planner file.'); };
  if (!input || input.version !== 1 || !['city', 'daily', 'goals'].includes(input.view) || typeof input.motion !== 'boolean') fail();
  if (!input.days || typeof input.days !== 'object' || Array.isArray(input.days) || Object.keys(input.days).length > 3660) fail();
  const days = {};
  for (const [date, values] of Object.entries(input.days)) {
    if (!validDate(date) || !values || AREAS.some(area => !Number.isFinite(values[area]) || values[area] < 0 || values[area] > 24) || totalHours(values) > 24.00001) fail();
    days[date] = Object.fromEntries(AREAS.map(area => [area, values[area]]));
  }
  const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
  const identifiers = new Set();
  const id = value => { if (!text(value, 100) || identifiers.has(value)) fail(); identifiers.add(value); return value; };
  if (!Array.isArray(input.tasks) || input.tasks.length > 10000 || !Array.isArray(input.goals) || input.goals.length > 1000) fail();
  const tasks = input.tasks.map(task => {
    if (!task || !text(task.title, 180) || !AREAS.includes(task.area) || !validDate(task.date) || typeof task.done !== 'boolean') fail();
    return { id: id(task.id), title: task.title, area: task.area, date: task.date, done: task.done };
  });
  const goals = input.goals.map(goal => {
    if (!goal || !text(goal.title, 180) || !AREAS.includes(goal.area) || (goal.due && !validDate(goal.due)) || typeof goal.done !== 'boolean' || !Array.isArray(goal.steps) || goal.steps.length > 100) fail();
    return { id: id(goal.id), title: goal.title, area: goal.area, due: goal.due || '', done: goal.done, steps: goal.steps.map(step => { if (!step || !text(step.title, 180) || typeof step.done !== 'boolean') fail(); return { id: id(step.id), title: step.title, done: step.done }; }) };
  });
  const timer = input.timer;
  if (!timer || !['focus', 'break'].includes(timer.mode) || typeof timer.running !== 'boolean' || !Number.isInteger(timer.remaining) || timer.remaining < 0 || timer.remaining > 1500 || !Number.isSafeInteger(timer.completed) || timer.completed < 0 || (timer.running && (!Number.isFinite(timer.endsAt) || timer.endsAt < 0 || timer.endsAt > Date.now() + 1500 * 1000)) || (!timer.running && timer.endsAt !== null)) fail();
  return { version: 1, view: input.view, motion: input.motion, days, tasks, goals, timer: settleTimer({ mode: timer.mode, remaining: timer.remaining, running: timer.running, endsAt: timer.endsAt, completed: timer.completed }) };
}
export function readState(storage) { try { const raw = storage.getItem(STORAGE_KEY); return { state: raw ? validateState(JSON.parse(raw)) : freshState(), warning: '' }; } catch { return { state: freshState(), warning: 'Saved data could not be loaded. Changes will stay in this session until you enable saving.' }; } }
export function parseBackup(raw) { if (raw.length > 5_000_000) throw new Error('Choose a planner backup smaller than 5 MB.'); const data = JSON.parse(raw); if (data.kind !== 'afterhours-public-backup' || data.version !== 1) throw new Error('Choose an AFTERHOURS public planner backup.'); return validateState(data.state); }
export const backupText = state => JSON.stringify({ kind: 'afterhours-public-backup', version: 1, state }, null, 2);
