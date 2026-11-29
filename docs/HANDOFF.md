# AFTERHOURS // OS — current handoff

Updated 2026-11-29. The latest direction is a public-only universal planner. No personal edition or private history is retained in this folder. Read AGENTS.md and the latest progress snapshot before continuing; inspect the actual source and Git state.

## Current application

React, JavaScript, CSS and Vite build a self-contained static app. The original generic neon city and purple/pink/lime identity remain. Health, Work, Play and Family are universal categories. Plans, tasks and goals start empty. `afterhours.public.v1` is the only storage key read; old personal-version data is never imported.

The app has a city overview, date-based 24-hour time planning, Monday–Sunday totals, daily mission CRUD and carry-forward, ongoing goal CRUD with milestone progress, a timestamp-based focus/break timer, JSON backup/restore, optional locally chosen audio, motion controls and responsive layouts. All entered data stays in the browser; downloaded backups are private files belonging to the visitor.

## Open and check

- Double-click `index.html` or `OPEN-AFTERHOURS.html` in Edge. No local server is needed. Both are generated portable builds with embedded artwork and fonts.
- Developer prerequisites: Node.js 24 and pnpm 11.25.0. Install with `pnpm install --frozen-lockfile`.
- Run tests: `pnpm test` (or `node --test tests/*.test.js`).
- Build: `pnpm build` (or `node scripts/build.mjs`). Edit `src/` and `app.html`, then regenerate both root HTML files. Never edit the compiled files by hand.
- Diagrams: `node scripts/diagrams.mjs`, then `./scripts/render-diagrams.ps1` on Windows to render PNG copies. The SVGs are already usable independently.

## Documentation and diagrams

`docs/progress/2026-11-29-public-edition/` contains the cumulative Week 7 and Week 8 user/data-flow diagrams in SVG and PNG. These are retrospective summaries created on 2026-11-29, not backdated commits. Week 7 describes a planner for myself without personal details. Week 8 generalizes it for everyone. Preserve snapshots and append later release verification as a separate entry.

When asked for weekly progression, start from: “Draw a wireframe diagram of the [name of page] page, showing just what is on the page and where. Use a plain-text (ASCII) drawing or an SVG image.” Include a comparison to the previous milestone, a plain-language explanation and an AI contribution summary. For the weekly system diagram, combine user steps and data flow, retaining the previous components and marking additions and revisions.

## Verification so far

11 behavior tests passed; a portable production build passed. Edge successfully opened the double-click HTML, displayed desktop/tablet layouts, updated allocations, summed weekly hours, saved/completed/deleted a mission, continued a running timer after refresh, and derived goal completion from a milestone. Temporary test data was removed afterward. A full narrow-phone interaction pass and local audio-file playback have not yet been verified. No claim is made that all browsers handle file-URL persistence identically; the app supports backup and session-only fallback.

The original personal assets, source, records, screenshots, compiled output and unpushed import history were removed. City illustration non-pixel metadata was stripped. Publication must use only the sanitized fresh history. Check owned text/assets, generated HTML, Git author metadata and all reachable history before pushing; preserve third-party license credits.

## Publication status

GitHub creation and publication are authorized. A public repository named `afterhours-os` has been created. No files have been uploaded at this checkpoint. Use a project-role author and a generic no-reply address, not a personal name/email. GitHub Pages should serve the main branch root as static files; the committed index already runs without a server. Record the verified live URL and deployment outcome in a release entry once complete.

## Usage and remaining work

AI contributions are recorded in the milestone snapshot. Account-wide usage was available at that checkpoint; no project-specific token total or cost is available. Do not fabricate consumption, backdated work, or monitoring.

Remaining: final folder/history audit; responsive phone check; fresh sanitized Git initialization; public repository and Pages setup; verify deployment and update this handoff. The old local development server was stopped and is not required.
