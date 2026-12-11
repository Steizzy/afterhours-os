# AFTERHOURS // OS — current handoff

Updated 2026-12-10. This is a public universal planner. Source, assets, documentation and retained history contain no original-owner profile or private records. Read AGENTS.md and the latest progress milestone before continuing.

## Current application

The priority planner has three setup steps: choose exactly five ranked priorities, describe a current week, then set a desired week and priority targets. There are 63 generic suggestions, custom labels and draggable physics circles. After setup, Home restores the original neon city; Missions owns tasks, goals and focus/break sessions; Schedule owns date-based time plans and summaries. Audio playback is removed.

Time sliders stop at the remaining budget after other allocations. Work, sleep, commute and essential time are protected, and every workday must fit within 24 hours. Saved daily edits retain their original budgets if the weekly template changes. Weekly totals run Monday through Sunday; monthly totals use the actual calendar month.

Missions support daily, weekly and monthly cadences with optional repeating per-period checks. Goals stay ongoing and retain due dates, editable milestones and derived progress. Focus/break sessions use timestamps and configurable 1–240 minute durations. Timer controls preserve partly typed missions. The app also supports JSON backup/restore, session-only operation, removal undo, full screen and reduced motion.

## Source and data

App.jsx owns a stable React boundary and mounts plannerApp.js. The controller owns descendant DOM, navigation, forms, visual effects and cleanup. lib/priorities.js contains pure budget, calendar, recurrence, timer and physics functions. lib/storage.js validates records and backups; ui/records.js renders escaped record editors and milestones. lib/planner.js remains for the previous sanitized public format's validator and calendar helpers.

Storage uses afterhours.public.v2. Only when it is absent may the sanitized afterhours.public.v1 format migrate. Original public date plans, mission checks, goals and milestone progress are retained. The previous key is left untouched. Never read personal-version storage, enumerate keys or seed visitor records. Unreadable storage stays untouched until explicitly enabling saving. Another window changing storage pauses saving to avoid conflicts.

## Open, build and verify

Double-click index.html or OPEN-AFTERHOURS.html in a modern browser. These identical generated files embed all code, styles, fonts and city artwork; no local server is needed. app.html is the source entry and is not the standalone application.

Use Node.js 24 and pnpm 11.25.0. Install from the lockfile with pnpm install --frozen-lockfile. Edit src/ and app.html, run pnpm build, then pnpm test. Regenerate both root HTML files; do not hand-edit compiled output. Dependencies and build caches remain excluded from Git.

The production build and all 24 automated checks passed. Five DOM journeys run against the generated portable application. Coverage includes setup, hard budgets, repeating mission checks, editable milestones, focus draft preservation, public-v1 migration, invalid imports, storage failures, markup escaping and the step-change scroll regression. The build preserves literal dollar sequences in embedded JavaScript and parses the final script before writing either application copy.

Edge visual review covered desktop priorities, tablet setup/current/desired-week screens, the restored city Home and 393-pixel phone setup. Temporary choices were discarded after session-only testing. Native phone Missions/Schedule checks and a native follow-up of the final scroll fix remain outstanding. Do not describe those as completed.

## Progress diagrams

The latest documentation milestone is docs/progress/2026-12-10-weekly-system/. The complete Week 7–10 index is docs/weekly/README.md. Week 7/8 archives are preserved; Week 9 marks proposed redesign work as PLAN because no separate source snapshot was retained, and Week 10 shows the finished implementation. These are honestly dated retrospective phase summaries, not backdated builds or commits.

The latest application milestone is docs/progress/2026-12-10-priority-planner/. It contains the implementation summary, release checks, cumulative user/data flow, architecture and wireframe, in SVG and PNG. Current architecture/wireframe copies are also in docs/.

Regenerate Week 9/10 diagrams with node scripts/weekly-diagrams.mjs, then ./scripts/render-diagrams.ps1 -Folder docs/progress/2026-12-10-weekly-system. Regenerate current architecture/wireframe diagrams with node scripts/priority-diagrams.mjs, then ./scripts/render-diagrams.ps1 -Folder docs/progress/2026-12-10-priority-planner. Earlier Week 7/8 diagrams in docs/progress/2026-11-29-public-edition/ are preserved retrospective summaries created on their recorded date. Do not fabricate weekly work or backdate commits.

Weekly documentation should show what is on each page and where, combine user steps and data flow, retain previous system components, mark additions/revisions, and state what changed and why. Record AI implementation contributions as technical summaries only.

## Publication

GitHub Pages serves the main branch root index.html as static files. It receives app files, not visitor planner entries. See the repository's Actions for validation and Pages deployment results for the current commit. CI builds before testing and checks that committed portable HTML matches the source.

Before publishing a revision, review owned text, assets, generated HTML, the staged file list and commit author metadata. Use the project-role identity and generic no-reply address. Exclude browser data, private notes, raw conversations, account usage, machine paths, dependencies, caches and secrets. Preserve third-party notices. Available account usage checkpoints belong only in ignored local notes; no project-specific token total is available.
