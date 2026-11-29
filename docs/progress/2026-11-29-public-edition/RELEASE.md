# Public release verification — 2026-11-29

This entry follows the earlier snapshot without replacing it.

The sanitized public repository was created and the clean initial commit (`76e4d63`) was uploaded. GitHub Pages was enabled for the main branch root. Both the public-planner validation workflow and the Pages build/deployment completed successfully. An unauthenticated HTTPS request returned 200, and the published application was opened and visually checked in Edge.

The website starts with zero allocations and no missions or goals. Its city and dashboard were reviewed on desktop, and a 390-CSS-pixel phone viewport was checked using a full-page browser capture. The phone capture contains only the application, with no browser account information. Saved public screenshots are `public-city.jpg`, `public-dashboard.jpg` and `public-phone-dashboard.png` in this folder.

The Week 7 and Week 8 PNG/SVG system diagrams combine user steps with data movement. Week 8 retains the original components and marks revised or new parts. A current dashboard wireframe and source/build/runtime architecture diagram are also preserved here and at `docs/wireframe.svg` and `docs/architecture.svg`.

A follow-up check tightened allocation rounding so restoring a fractional plan cannot push the total past 24 hours. District lighting now follows the four universal area names. There are 13 passing automated checks, including validation of the self-contained HTML. The portable production build succeeded, and a post-build portable-file check passed. GitHub's validation workflow also verifies that committed HTML matches a fresh build.

Privacy review: owned text and generated pages were scanned, the generic artwork's non-pixel metadata was removed, all retained images were reviewed, and the clean reachable Git history was checked. No original-owner identifying content was found. Earlier personal files and unpushed import history were removed before any upload. Required third-party license credits remain. Git author identity is a project role with a generic no-reply address. The public GitHub account necessarily remains visible as repository owner; no account profile is seeded into the planner.

AI contribution: public-only conversion, static portable packaging, browser-storage isolation, goal/time tools, behavior tests, documentation, original diagrams, release audit, repository setup and deployment verification. Account usage was checked again before handoff: 66% of the five-hour window and 10% of the weekly window used. These are shared account limits, not project token totals or costs.

Limitations: local-file storage behavior varies by browser and file location; use JSON backups when moving plans. Local audio playback has not been manually auditioned, although its gain and loop-mixing helper tests pass. There is no backend or cross-device synchronization. No local server is needed to use either the public website or the downloaded HTML.

Generated dependency and package-install caches were removed from the delivery folder after the build checks. They are excluded from Git and are not needed to open the finished app. Source editors can reinstall from the lockfile using the commands in the handoff.

Future work: user-requested refinements only. Append later dated milestones and preserve these diagrams and screenshots. Do not restore private legacy content.
