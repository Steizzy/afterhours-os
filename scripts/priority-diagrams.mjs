import fs from "node:fs";

// A dated snapshot, separate from the preserved retrospective Week 7/8 diagrams.
const folder = "docs/progress/2026-12-10-priority-planner";
fs.mkdirSync(folder, { recursive: true });
const palette = {
  paper: "#faf5ff",
  ink: "#362346",
  purple: "#8050ab",
  pink: "#b2457c",
  lime: "#58731b",
  faint: "#cdbbdf",
};
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function drawing(name, width, height, title) {
  const parts = [],
    shapes = [];
  let seed = 41;
  const jitter = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647 - 0.5) * 2.2;
  };
  function line(points, color = palette.purple, dash = false) {
    shapes.push({ kind: "line", points, color, width: 2.5, dash });
    parts.push(
      `<polyline points="${points.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${dash ? ' stroke-dasharray="9 7"' : ""}/>`,
    );
  }
  function text(x, y, value, size = 19, color = palette.ink, center = false) {
    value.split("\n").forEach((row, i) => {
      const baseline = y + i * size * 1.55;
      shapes.push({
        kind: "text",
        x,
        y: baseline,
        value: row,
        size,
        color,
        center,
      });
      parts.push(
        `<text x="${x}" y="${baseline}" font-size="${size}" fill="${color}"${center ? ' text-anchor="middle"' : ""}>${escape(row)}</text>`,
      );
    });
  }
  function box(x, y, w, h, heading, details, color = palette.purple, tag = "") {
    const fill =
      color === palette.lime
        ? "#edf3dd"
        : color === palette.pink
          ? "#f9e6f0"
          : "#eee3f8";
    parts.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`,
    );
    shapes.push({ kind: "fill", x, y, w, h, color: fill });
    line(
      [
        [x + jitter(), y + jitter()],
        [x + w * 0.55, y + jitter()],
        [x + w + jitter(), y + jitter()],
        [x + w + jitter(), y + h + jitter()],
        [x + w * 0.46, y + h + jitter()],
        [x + jitter(), y + h + jitter()],
        [x + jitter(), y + jitter()],
      ],
      color,
    );
    const headingSize = Math.min(21, (w - 34) / (heading.length * 0.67));
    const wrap = (value, size) =>
      value.split("\n").flatMap((row) => {
        const lines = [];
        let current = "";
        const limit = Math.floor((w - 34) / (size * 0.64));
        for (const word of row.split(" ")) {
          if (current && (current + " " + word).length > limit) {
            lines.push(current);
            current = word;
          } else current += (current ? " " : "") + word;
        }
        lines.push(current);
        return lines;
      });
    let size = 16,
      rows = wrap(details, size);
    while (size > 11 && 63 + (rows.length - 1) * size * 1.55 > h - 12) {
      size -= 0.5;
      rows = wrap(details, size);
    }
    text(x + 17, y + 32, heading, headingSize, color);
    text(x + 17, y + 63, rows.join("\n"), size);
    if (tag) text(x + 5, y - 12, tag, 14, color);
  }
  function arrow(points, label = "", x = 0, y = 0, color = palette.purple) {
    line(points, color);
    const end = points.at(-1),
      before = points.at(-2),
      angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
    line(
      [
        [
          end[0] - 12 * Math.cos(angle - 0.45),
          end[1] - 12 * Math.sin(angle - 0.45),
        ],
        end,
        [
          end[0] - 12 * Math.cos(angle + 0.45),
          end[1] - 12 * Math.sin(angle + 0.45),
        ],
      ],
      color,
    );
    if (label) text(x, y, label, 15, color);
  }
  function circle(x, y, r, label) {
    const points = Array.from({ length: 33 }, (_, i) => [
      x + Math.cos((i / 32) * Math.PI * 2) * r + jitter(),
      y + Math.sin((i / 32) * Math.PI * 2) * r + jitter(),
    ]);
    line(points);
    text(x, y + 5, label, 15, palette.purple, true);
  }
  function save() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><title>${escape(title)}</title><rect width="${width}" height="${height}" fill="${palette.paper}"/><g font-family="Segoe Print, Comic Sans MS, cursive">${parts.join("\n")}</g></svg>`;
    fs.writeFileSync(`${folder}/${name}.svg`, svg);
    return { name, width, height, background: palette.paper, shapes };
  }
  text(36, 49, "AFTERHOURS // OS", 28, palette.purple);
  text(36, 92, title, 28);
  text(
    36,
    125,
    "Priority planner · 2026-12-10 · purple retained / pink revised / lime added",
    16,
    palette.pink,
  );
  return { line, text, box, arrow, circle, save };
}

const d = drawing(
  "system-flow",
  1440,
  1140,
  "Your steps + where the data goes",
);
d.box(36, 180, 252, 110, "Any visitor", "opens the local or hosted planner");
d.box(
  350,
  180,
  465,
  110,
  "Portable HTML files",
  "index.html or OPEN-AFTERHOURS.html\nall code, city art and fonts embedded",
);
d.box(
  940,
  180,
  460,
  110,
  "GitHub Pages delivery",
  "Serves the current static app files.\nVisitor records stay in the browser.",
  palette.purple,
  "RETAINED / STATIC HOSTING",
);
d.arrow([[940,236],[815,236]],"app files",832,217);
d.arrow(
  [
    [288, 236],
    [350, 236],
  ],
  "open",
  301,
  220,
);
d.line(
  [
    [35, 355],
    [1401, 355],
    [1401, 1025],
    [35, 1025],
    [35, 355],
  ],
  palette.faint,
  true,
);
d.text(53, 338, "IN THE VISITOR’S BROWSER", 17, palette.purple);
d.box(
  70,
  400,
  330,
  122,
  "Priority + week setup",
  "Choose five → current week → ideal week\n63 ideas, custom labels, bubble physics",
  palette.lime,
  "NEW",
);
d.box(
  480,
  400,
  310,
  122,
  "Home / original city",
  "Your priorities and weekly outlook\nClear links to Missions and Schedule",
  palette.pink,
  "REVISED ROUTE",
);
d.arrow(
  [
    [581, 290],
    [581, 324],
    [235, 324],
    [235, 400],
  ],
  "local files load",
  301,
  311,
);
d.arrow(
  [
    [400, 460],
    [480, 460],
  ],
  "finish",
  418,
  444,
  palette.lime,
);
d.box(
  880,
  400,
  465,
  122,
  "Schedule",
  "Daily budgets, Monday–Sunday totals\nCalendar months, hard-capped sliders",
  palette.pink,
  "REVISED + MONTHLY ADDED",
);
d.arrow(
  [
    [790, 442],
    [880, 442],
  ],
  "plan time",
  801,
  424,
  palette.pink,
);
d.box(
  70,
  605,
  330,
  115,
  "Missions",
  "Daily / weekly / monthly\nOptional repeat, per-period checks",
  palette.pink,
  "REVISED + REPEATING ADDED",
);
d.arrow(
  [
    [635, 522],
    [635, 563],
    [235, 563],
    [235, 605],
  ],
  "choose actions",
  303,
  549,
  palette.pink,
);
d.box(
  480,
  605,
  310,
  115,
  "Ongoing goals",
  "Edit goals, due dates, milestones\nCompletion comes from progress",
);
d.box(
  880,
  605,
  465,
  115,
  "Focus / break timer",
  "Start, pause, reset, timestamp completion\nCustom 1–240 minutes; no audio",
  palette.pink,
  "REVISED DURATION / PLAYBACK REMOVED",
);
d.arrow(
  [
    [400, 662],
    [480, 662],
  ],
  "goals",
  417,
  645,
);
d.arrow(
  [
    [790, 662],
    [880, 662],
  ],
  "focus",
  812,
  645,
);
d.box(
  70,
  840,
  330,
  125,
  "Public-v1 records",
  "One-time sanitized format migration\nRetain saved days, checks and milestones",
  palette.pink,
  "REVISED / KEEP EXISTING PUBLIC DATA",
);
d.box(
  480,
  840,
  310,
  125,
  "Browser storage / public-v2",
  "Plans stay on this device\nSession-only fallback, conflict guard",
  palette.pink,
  "REVISED / OPTIONAL LOCAL SAVING",
);
d.box(
  880,
  840,
  465,
  125,
  "JSON backup on this device",
  "Download and validate before restoring\nPrivate file, not sent to GitHub",
  palette.purple,
);
d.arrow(
  [
    [400, 903],
    [480, 903],
  ],
  "copy",
  417,
  886,
  palette.pink,
);
d.arrow(
  [
    [635, 720],
    [635, 840],
  ],
  "goals + plans + timer",
  651,
  782,
);
d.arrow(
  [
    [235, 720],
    [235, 773],
    [520, 773],
    [520, 840],
  ],
  "missions",
  255,
  758,
);
d.arrow(
  [
    [1110, 522],
    [1372, 522],
    [1372, 795],
    [760, 795],
    [760, 840],
  ],
  "save / load",
  1150,
  779,
  palette.pink,
);
d.arrow(
  [
    [790, 892],
    [880, 892],
  ],
  "backup",
  800,
  873,
);
d.arrow(
  [
    [880, 934],
    [790, 934],
  ],
  "restore",
  800,
  958,
);
d.text(
  39,
  1071,
  "Changed: visitors choose their own priorities, then use distinct tools with realistic time limits.",
  18,
  palette.pink,
);
d.text(
  39,
  1108,
  "All earlier planning functions remain visible. GitHub hosts app files; visitor records stay browser-local.",
  16,
);

const a = drawing("architecture", 1440, 1050, "Current public architecture");
a.box(
  40,
  180,
  375,
  126,
  "Source / app.html",
  "src/main.jsx mounts App.jsx\ninterface.css + styles.css\nOriginal city and licensed fonts",
);
a.box(
  520,
  180,
  365,
  126,
  "scripts/build.mjs",
  "Vite bundles JavaScript and CSS\nEmbeds artwork and fonts\nChecks the final inline script",
);
a.box(
  990,
  180,
  400,
  126,
  "Portable output",
  "index.html = OPEN-AFTERHOURS.html\nDouble-click; no server to start\nAlso served by GitHub Pages",
  palette.pink,
);
a.arrow(
  [
    [415, 243],
    [520, 243],
  ],
  "build",
  444,
  225,
);
a.arrow(
  [
    [885, 243],
    [990, 243],
  ],
  "embed",
  915,
  225,
);
a.box(
  520,
  400,
  365,
  120,
  "App.jsx → plannerApp.js",
  "Stable React boundary + DOM controller\nOwns routes, forms, feedback, cleanup",
  palette.pink,
  "REVISED",
);
a.arrow(
  [
    [1190, 306],
    [1190, 355],
    [702, 355],
    [702, 400],
  ],
  "runs in browser",
  868,
  341,
);
a.box(
  40,
  625,
  375,
  145,
  "lib/priorities.js",
  "Budgets / dates / repeating missions\nTimestamp timer / circle physics\nNo browser or network dependency",
  palette.lime,
  "NEW MODEL",
);
a.box(
  520,
  625,
  365,
  145,
  "lib/storage.js",
  "Public-v2 validation and JSON backups\nOptional sanitized public-v1 migration\nOld validator: lib/planner.js",
  palette.lime,
  "NEW VALIDATED FORMAT",
);
a.box(
  990,
  625,
  400,
  145,
  "ui/records.js",
  "Escaped missions and goal editors\nMilestone checklist and progress\nNo remote data source",
  palette.pink,
  "REVISED RECORD VIEWS",
);
a.arrow([
  [600, 520],
  [600, 568],
  [228, 568],
  [228, 625],
]);
a.arrow([
  [702, 520],
  [702, 625],
]);
a.arrow([
  [800, 520],
  [800, 568],
  [1190, 568],
  [1190, 625],
]);
a.box(
  160,
  885,
  430,
  104,
  "localStorage on this browser",
  "Only afterhours.public.v2 / public.v1",
);
a.box(
  860,
  885,
  430,
  104,
  "Downloaded JSON file",
  "Validated restore, visitor confirmation",
);
a.arrow(
  [
    [615, 770],
    [615, 818],
    [375, 818],
    [375, 885],
  ],
  "save / load",
  386,
  802,
);
a.arrow(
  [
    [794, 770],
    [794, 818],
    [1075, 818],
    [1075, 885],
  ],
  "backup / restore",
  903,
  802,
);

const w = drawing(
  "wireframe",
  1440,
  1260,
  "Layout: setup, then three clear destinations",
);
w.box(
  40,
  170,
  1360,
  80,
  "AFTERHOURS // OS       Home        Missions        Schedule",
  "Same navigation and visual identity on every screen",
);
w.box(
  40,
  300,
  420,
  292,
  "Setup / choose your five",
  "Explore generic suggestion groups\nTap a circle to select\nDrag to play / pause motion",
  palette.lime,
  "NEW FIRST VISIT",
);
w.circle(113, 500, 39, "idea");
w.circle(224, 510, 43, "idea");
w.circle(345, 499, 39, "idea");
w.text(60, 567, "Rank five choices · add a custom idea", 16);
w.box(
  510,
  300,
  420,
  292,
  "Setup / your current week",
  "Work hours, sleep, commute, essentials\nChoose workdays / other days off\nSee remaining hours from 168",
  palette.lime,
);
w.box(
  980,
  300,
  420,
  292,
  "Setup / your ideal week",
  "Adjust desired commitments\nSet five weekly priority targets\nSliders stop at remaining time\nFinish setup → Home",
  palette.lime,
);
w.arrow(
  [
    [460, 434],
    [510, 434],
  ],
  "",
  0,
  0,
  palette.lime,
);
w.arrow(
  [
    [930, 434],
    [980, 434],
  ],
  "",
  0,
  0,
  palette.lime,
);
w.box(
  40,
  680,
  420,
  365,
  "Home",
  "Original neon city background\nAFTERHOURS title + priority chips\nOpen Missions / Open Schedule\n\nWeekly outlook and five targets\nEdit my setup",
  palette.pink,
  "REVISED / OVERVIEW",
);
w.box(
  510,
  680,
  420,
  365,
  "Missions",
  "Date / Today\nDaily | Weekly | Monthly\nAdd / check / edit / remove\nOptional repeat in future periods\nGoals + milestone checklist\nFocus / break minutes, start/pause",
  palette.pink,
  "REVISED / ACTIONS + FOCUS",
);
w.box(
  980,
  680,
  420,
  365,
  "Schedule",
  "Date / Today\nDay | Week | Month\nDaily hard-capped sliders\nSeven-day total / calendar month\nAdjust repeating weekly targets\nSaved days keep their own budgets",
  palette.pink,
  "REVISED / TIME PLANNING",
);
w.box(
  40,
  1110,
  1360,
  108,
  "Shared footer / data and preferences",
  "Download backup · Restore backup · Session-only mode · Pause motion · Undo removal\nBrowser-local data; no account or audio player",
);
w.text(
  46,
  1241,
  "Layout only: generic labels, no real visitor records. Controls keep a clear destination.",
  16,
  palette.pink,
);

const drawings = [d.save(), a.save(), w.save()];
fs.writeFileSync(`${folder}/diagram-render.json`, JSON.stringify(drawings));
fs.copyFileSync(`${folder}/architecture.svg`, "docs/architecture.svg");
fs.copyFileSync(`${folder}/wireframe.svg`, "docs/wireframe.svg");
console.log(
  "Created current architecture, wireframe and cumulative user/data-flow diagrams.",
);
