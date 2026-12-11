# AFTERHOURS // OS

A universal, browser-local planner with a cinematic neon-city interface. Choose your five priorities, compare your current and desired week, and turn available time into missions, ongoing goals and a realistic schedule.

The public edition starts empty. It contains no personal profile, personal photographs, academic history, preselected hobby records, or bundled personal soundtrack. Information entered by a visitor stays in that visitor's browser.

## Open the planner

Double-click **index.html** (or **OPEN-AFTERHOURS.html**) and open it in Edge or another modern browser. No installation, local server, sign-in or internet connection is required for the downloaded app. Artwork, fonts, code and styles are embedded. Use the full-screen icon or your browser's full-screen option for a larger view.

The public site is served as static files by GitHub Pages. Its verified address and release status are recorded in [docs/HANDOFF.md](docs/HANDOFF.md). Each device/browser keeps its own plan. Back up and restore JSON to transfer it; the app does not sync accounts or upload entries.

## Edit and rebuild

Use Node.js 24 and pnpm 11.25.0.

```sh
pnpm install
pnpm build
pnpm test
```

Edit the files in `src/`. `app.html` is the development entry. `pnpm build` regenerates the two ready-to-open HTML files and `dist/index.html`; do not manually edit the compiled HTML. A development preview is optional and is not needed to use the finished app.

Publish the `main` branch's root folder with GitHub Pages. The compiled root `index.html` is already included, and `.nojekyll` selects plain static files. No application server, database or runtime build service is needed.

## Features and progress

- Three-step setup: five ranked priorities from 63 suggestions or custom ideas, a current week, and a desired week.
- Fluid circular choices with drag physics, keyboard support, pause-motion and system reduced-motion support.
- Distinct Home, Missions and Schedule views; the original illustrated city appears on Home after setup.
- Protected work/sleep/commute/essential time. Daily and weekly sliders stop at available capacity. Weekly and calendar-month summaries add daily plans.
- Daily, weekly and monthly missions with optional repeating completion checks, ongoing goals, editable milestones and undo for removal.
- Configurable 1–240 minute focus/break timer with timestamp-based completion. No audio player or soundtrack.
- Browser-local saving, validated JSON backups, session-only fallback and protection against conflicting browser windows.
- Safe migration from the previous public planner, preserving saved days, mission checks and goal milestones.
- [Week 7–10 system diagrams](docs/weekly/README.md), combining user steps with data flow and marking the changes in each phase.
- [Priority planner milestone and cumulative diagrams](docs/progress/2026-12-10-priority-planner/README.md).

Read [the privacy notes](docs/PRIVACY.md) before adding content. Local-file storage depends on the browser; keep backups, especially before moving the file or clearing browser data.

## Assets and privacy

The neon city is an original generated illustration, not a photograph of a person or personal property. Fonts and software license notices are in public/licenses. Never add private information, raw chats, local machine paths, or browser data to the repository.
