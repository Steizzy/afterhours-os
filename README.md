# AFTERHOURS // OS

A universal, browser-local daily planner with a cinematic neon-city interface. Plan time for Health, Work, Play, and Family, organize daily tasks and ongoing goals, and use a focus timer.

The public edition starts empty. It contains no personal profile, personal photographs, academic history, preselected hobby records, or bundled personal soundtrack. Information entered by a visitor stays in that visitor's browser.

## Open the planner

Double-click **index.html** (or **OPEN-AFTERHOURS.html**) and open it in Edge or another modern browser. No installation, local server, sign-in or internet connection is required for the downloaded app. Artwork, fonts, code and styles are embedded. Use the full-screen icon or your browser's full-screen option for a larger view.

The public site is served as static files by GitHub Pages. Its verified address and release status are recorded in [docs/HANDOFF.md](docs/HANDOFF.md). Each device/browser keeps its own plan. Back up and restore JSON to transfer it; the app does not sync accounts or upload entries.

## Edit and rebuild

Use Node.js 24 and pnpm 11.25.0.

```sh
pnpm install
pnpm test
pnpm build
```

Edit the files in `src/`. `app.html` is the development entry. `pnpm build` regenerates the two ready-to-open HTML files and `dist/index.html`; do not manually edit the compiled HTML. A development preview is optional and is not needed to use the finished app.

Publish the `main` branch's root folder with GitHub Pages. The compiled root `index.html` is already included, and `.nojekyll` selects plain static files. No application server, database or runtime build service is needed.

## Features and progress

- Date-based 24-hour plans for Health, Work, Play and Family, with Monday–Sunday totals.
- Daily missions, explicit carry-forward, ongoing goals and milestone progress.
- Timestamp-based focus/break timer, optional local audio and reduced motion.
- Browser-local saving, validated JSON backups and a session-only fallback.
- [Week 7 and Week 8 system diagrams](docs/progress/2026-11-29-public-edition/README.md), combining user steps with data flow.

Read [the privacy notes](docs/PRIVACY.md) before adding content. Local-file storage depends on the browser; keep backups, especially before moving the file or clearing browser data.

## Assets and privacy

The neon city is an original generated illustration, not a photograph of a person or personal property. Fonts and software license notices are in public/licenses. Never add private information, raw chats, local machine paths, or browser data to the repository.
