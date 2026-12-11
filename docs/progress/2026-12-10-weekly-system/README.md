# Weekly system documentation — 2026-12-10

Added Week 9 and Week 10 cumulative user/data-flow diagrams and a [single index of Weeks 7–10](../../weekly/README.md). The earlier Week 7/8 SVGs and PNGs are preserved at their original paths.

Week 9 documents the redesign planning phase. Its proposed additions are marked PLAN because no separate Week 9 source snapshot was retained. Week 10 documents the final implementation, retaining every earlier system component and adding calendar-month summaries, safe public-format migration and recovery controls. Both diagrams show actual creation dates and make no claim of backdated commits.

The diagrams use the same purple/pink/lime palette, handwriting font and slightly irregular outlines as the earlier system pictures. They contain generic project components only, with no visitor profile, saved records or discussion transcripts.

Regenerate with `node scripts/weekly-diagrams.mjs`, then `./scripts/render-diagrams.ps1 -Folder docs/progress/2026-12-10-weekly-system`. The rendering input is an ignored generated file; the SVG/PNG outputs are versioned.

This revision changes documentation and its diagram generator only. Application source and both compiled HTML files are unchanged. AI assisted with translating the documented system into cumulative visual summaries and checking that earlier components remain present.

Verification: both PNGs were rendered and visually inspected; both SVGs parse as XML; all 12 diagram links in the index resolve. Week 9 contains 14 system components and Week 10 retains those 14 plus three additions. The existing Week 7/8 files and application source/compiled HTML were checked unchanged. Changed text was scanned for identifying content and conversation artifacts.
