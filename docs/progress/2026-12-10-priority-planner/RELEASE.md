# Priority planner release — 2026-12-10

The release replaces the fixed life-area dashboard with visitor-selected priorities and distinct Home, Missions and Schedule routes. It adds current/desired-week setup, hard-capped allocations, calendar-month summaries, optional repeating daily/weekly/monthly missions and configurable focus/break sessions. The original generic neon city remains. Audio playback and unused animation/3D dependencies are removed.

Existing sanitized public plans, completion checks and goal milestones migrate to the new browser-local format. Browser data, downloaded backups, local notes and development caches are excluded from the repository.

Verification: production build passed; all 24 automated checks passed, including five journeys against the generated portable application. Both ready-to-open HTML copies are identical. The build checks embedded-script syntax before replacing them. Source, documentation, assets, generated text and Git author metadata are reviewed for privacy. Published documentation contains implementation changes, diagrams and verification only.

Edge review covered desktop priority selection, tablet setup/current/desired-week forms, the city Home screen and first-visit setup at a 393-pixel phone width. Remaining manual coverage: phone Missions/Schedule and a native follow-up of the final step-change scroll fix. Automated coverage includes those routes and the scroll regression.

Deployment uses the existing main-branch root GitHub Pages configuration. The committed index.html is the hosted application; OPEN-AFTERHOURS.html is its identical downloadable copy. Neither requires an application server. GitHub Actions reports validation and Pages deployment status for each real release commit.
