# AFTERHOURS // OS — current handoff

Updated 2026-11-29. The latest direction is a public-only universal planner. No personal edition or private history is retained in this folder. Read AGENTS.md and the latest progress snapshot before continuing; inspect the actual source and Git state.

## Current application

React, JavaScript, CSS and Vite build a self-contained static app. The original generic neon city and purple/pink/lime identity remain. Health, Work, Play and Family are universal categories. Plans, tasks and goals start empty. `afterhours.public.v1` is the only storage key read; old personal-version data is never imported.

The app has a city overview, date-based 24-hour time planning, Monday–Sunday totals, daily mission CRUD and carry-forward, ongoing goal CRUD with milestone progress, a timestamp-based focus/break timer, JSON backup/restore, optional locally chosen audio, motion controls and responsive layouts. All entered data stays in the browser; downloaded backups are private files belonging to the visitor.

## Open and check

- Double-click `index.html` or `OPEN-AFTERHOURS.html` in Edge. No local server is needed. Both are generated portable builds with embedded artwork and fonts.
- Developer prerequisites: Node.js 24 and pnpm 11.25.0. Install with `pnpm install --frozen-lockfile`.
- Generated dependency/install caches are intentionally removed from the delivered folder after release checks. Reinstall before rebuilding; they are not needed to open the finished HTML.
- Run tests: `pnpm test` (or `node --test tests/*.test.js`).
- Build: `pnpm build` (or `node scripts/build.mjs`). Edit `src/` and `app.html`, then regenerate both root HTML files. Never edit the compiled files by hand.
- Diagrams: `node scripts/diagrams.mjs`, then `./scripts/render-diagrams.ps1` on Windows to render PNG copies. The SVGs are already usable independently.

## Documentation and diagrams

`docs/progress/2026-11-29-public-edition/` contains the cumulative Week 7 and Week 8 user/data-flow diagrams in SVG and PNG. These are retrospective summaries created on 2026-11-29, not backdated commits. Week 7 describes a planner for myself without personal details. Week 8 generalizes it for everyone. Preserve snapshots and append later release verification as a separate entry.

When asked for weekly progression, start from: “Draw a wireframe diagram of the [name of page] page, showing just what is on the page and where. Use a plain-text (ASCII) drawing or an SVG image.” Include a comparison to the previous milestone, a plain-language explanation and an AI contribution summary. For the weekly system diagram, combine user steps and data flow, retaining the previous components and marking additions and revisions.

## Verification so far

13 automated checks passed; the portable production build and a post-build portable-file check passed. Edge successfully opened the double-click HTML, displayed desktop/tablet layouts, updated allocations, summed weekly hours, saved/completed/deleted a mission, continued a running timer after refresh, and derived goal completion from a milestone. Temporary test data was removed afterward. The hosted city/dashboard and a full-page 390-CSS-pixel phone capture were visually reviewed. Local audio-file playback has not been manually auditioned. No claim is made that all browsers handle file-URL persistence identically; the app supports backup and session-only fallback.

The original personal assets, source, records, screenshots, compiled output and unpushed import history were removed. City illustration non-pixel metadata was stripped. Publication must use only the sanitized fresh history. Check owned text/assets, generated HTML, Git author metadata and all reachable history before pushing; preserve third-party license credits.

## Publication status

The public repository `afterhours-os` was created and uploaded. GitHub Pages serves the main branch root as static files. The initial release (`76e4d63`) passed both GitHub validation and Pages deployment; its public HTTPS page returned 200 and was opened in Edge. The repository and Pages addresses are available from the local Git remote and the repository's Pages settings, keeping account handles out of the project documents. The current branch tracks origin/main. See RELEASE.md in the latest progress folder for verification and limits.

For later changes: run tests and build, review the diff/privacy, commit, and push main. The root compiled index is the live application. GitHub validates source/build consistency and deploys the branch's static files; check the latest Actions results after each push. Never backdate commits or reintroduce the removed history. Use the existing local project-role identity and generic no-reply email.

## Usage and remaining work

AI contributions are recorded in the milestone snapshot. Account-wide usage was available at that checkpoint; no project-specific token total or cost is available. Do not fabricate consumption, backdated work, or monitoring.

The requested public-only conversion, diagrams, portable opening path, repository setup and initial publication are complete. Follow-up source/record refinements must also pass CI and deployment before being reported as live. The old local development server was stopped and is not required. Account usage was checked before handoff; see the release entry. No permanent chat memory or background monitoring is claimed.
