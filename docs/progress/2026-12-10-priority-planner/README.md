# Priority planner revision — 2026-12-10

This dated milestone extends the earlier public planner. The Week 7 and Week 8 snapshots remain intact; no weekly work or commit dates have been backdated. Release packaging and verification are recorded in [RELEASE.md](RELEASE.md).

Changed and why: added a three-step priority and schedule setup, then separated Home, Missions and Schedule so visitors can build realistic plans around their own priorities without confusing navigation.

## Cumulative system picture

![User steps and data flow](system-flow.svg)

Purple retains the city, browser-local planning, missions, goals, focus timer and backups. Pink revises navigation, time budgets and storage. Lime adds priority setup, monthly views, repeating missions and clearer recovery controls. The diagram retains the earlier system's functions while marking the new and revised parts. GitHub Pages continues to deliver static application files; visitor records stay in the browser.

## Layout and architecture

![Setup and three-route wireframe](wireframe.svg)

![Current source and storage architecture](architecture.svg)

The wireframe shows locations and controls rather than sample visitor records. The architecture shows the source/build relationship, the stable React boundary, the planner controller, pure model functions and browser-local storage. Hosting receives app files only. Visitor entries are never sent to hosting.

## Implementation

- Exactly five ranked choices from 63 generic suggestions or custom labels. Bubbles drift, collide and respond to drag; hover steadies a circle and keyboard focus pauses movement. System reduced motion and a manual pause are supported.
- Current and desired week estimates protect work, nightly sleep, commuting on chosen workdays and weekly essentials. A workday must fit inside 24 hours. Daily and weekly allocations share hard limits; open time is allowed.
- Home restores the original generic neon city with pointer/scroll parallax. Missions owns daily/weekly/monthly tasks, repeating period checks, ongoing goals, milestone progress and a configurable focus/break timer. Schedule owns daily edits and Monday–Sunday/calendar-month totals.
- Saved daily edits keep their original budgets if a visitor later changes the weekly template. Imported public-v1 days keep their original four area labels and 24-hour budget; they are not misinterpreted as extra time after a second work allocation.
- Public-v2 saving reads only its own key, or public-v1 when v2 is absent. Corrupt data is not automatically overwritten. JSON backups validate shape, dates, identifiers, budgets and completion periods. Restore requires confirmation in the app. A second window changing storage pauses saving.
- Removed the audio player and playback code. Removed unused 3D/animation packages; retained required license notices. Local HTML still embeds artwork, fonts, CSS and JavaScript.
- Fixed a portable-build bug: replacement-string dollar sequences in bundled JavaScript must stay literal. The build now uses a callback and parses the embedded script before replacing either generated application.

## Validation and limits

The production build passed. All 24 automated checks passed, including five DOM journey checks against the generated portable HTML, migration and backup validation, 5,000 budget edits, recurring completion boundaries, goal milestone edits, draft preservation during timer actions, storage failures and markup escaping. Circle simulations covered narrow and wide layouts. These are programmatic behavior checks, not a claim of browser visual inspection.

The local double-click file was opened in Edge. Native visual review covered the wide desktop priority layout, tablet setup/current-week/desired-week layouts, the restored city Home screen and first-visit setup in a 393-pixel phone preset. Five priorities and a workweek were entered in session-only mode, then reloaded to discard the temporary test choices. No visitor records were copied into source, screenshots or documentation. Browser testing identified a step-change scroll issue; the controller now returns new routes and setup steps to their headings, with an automated regression check. This final navigation fix still needs a native follow-up check.

No server is needed for the downloaded application. Native phone testing of Missions and Schedule remains outstanding. Check editing a day, weekly/monthly totals, each mission cadence, focus/break controls, reload and backup/restore. Keep downloaded backups private and out of this repository.

AI helped implement the interface, preserve sanitized public records, remove playback, validate the portable build and document the application architecture.
