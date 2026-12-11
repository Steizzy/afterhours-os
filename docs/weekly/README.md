# AFTERHOURS // OS — Week 7–10 system diagrams

Each diagram combines user steps with data flow: what the visitor does, where plans are saved and which outside service delivers the website. Purple retains earlier parts, pink marks revisions, and lime/green marks additions. Each later diagram keeps the previous system's components; revised routes retain their earlier purpose.

These are retrospective phase summaries. Week 7/8 diagrams were created on 2026-11-29; Week 9/10 diagrams were created on 2026-12-10. They are not backdated commits. No separate Week 9 source snapshot was retained, so its new redesign work is explicitly marked **PLAN**. Week 10 shows the completed implementation. The split between the last two weeks represents design and finalization phases, rather than claiming separately archived weekly builds.

| Week | Project stage | View or download |
| --- | --- | --- |
| 7 | Initial personal-use goal planner, with all profile details omitted | [PNG](../progress/2026-11-29-public-edition/week-7-system.png) · [SVG](../progress/2026-11-29-public-edition/week-7-system.svg) |
| 8 | Empty universal planner, public static hosting and portable backups | [PNG](../progress/2026-11-29-public-edition/week-8-system.png) · [SVG](../progress/2026-11-29-public-edition/week-8-system.svg) |
| 9 | Plan the final redesign around priorities, current/desired weeks and clear routes | [PNG](../progress/2026-12-10-weekly-system/week-9-system.png) · [SVG](../progress/2026-12-10-weekly-system/week-9-system.svg) |
| 10 | Complete daily/weekly/monthly planning, recurring missions, goals and bounded time allocation | [PNG](../progress/2026-12-10-weekly-system/week-10-system.png) · [SVG](../progress/2026-12-10-weekly-system/week-10-system.svg) |

## Week 7 — original setup

![Week 7 user steps and data flow](../progress/2026-11-29-public-edition/week-7-system.png)

Changed and why: established a planner for personal use to organize goals, life-area time and focus. The diagram retains the original concept without identifying details or actual records.

## Week 8 — a planner for anyone

![Week 8 cumulative user steps and data flow](../progress/2026-11-29-public-edition/week-8-system.png)

Changed and why: generalized the same tools into an empty public planner so anyone could enter their own goals and daily plans. Added GitHub Pages delivery, Monday–Sunday totals, portable HTML and JSON backup/restore while keeping records browser-local.

## Week 9 — plan the final redesign

![Week 9 cumulative user steps and data flow](../progress/2026-12-10-weekly-system/week-9-system.png)

Changed and why: planned a guided setup that asks for five priorities, the current week and a desired week, then separates Home, Missions and Schedule. This design phase made the planner more tailored and gave each tool a clear destination; proposed changes are marked PLAN rather than presented as an independently preserved build.

## Week 10 — complete the daily planning experience

![Week 10 cumulative user steps and data flow](../progress/2026-12-10-weekly-system/week-10-system.png)

Changed and why: implemented the guided setup and finished daily, weekly and calendar-month planning with hard time limits, repeating missions, ongoing goals and custom focus/break sessions. Added safe public-data migration and recovery controls, preserved the original city and backups, and removed audio playback to keep the general-use experience focused.

The website's JavaScript runs in the visitor's browser. GitHub Pages delivers static app files; it does not receive planner entries. Plans are saved in localStorage when saving is enabled, with private JSON files available for backup and restore. No account or application server is required.
