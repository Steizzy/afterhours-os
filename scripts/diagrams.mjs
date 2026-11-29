import fs from 'node:fs';
fs.mkdirSync('docs/progress/2026-11-29-public-edition', { recursive: true });
const folder = 'docs/progress/2026-11-29-public-edition';
const colors = { paper: '#f8f4fc', ink: '#342346', purple: '#8150b3', pink: '#bc4e85', green: '#567318', faint: '#d8cae7' };
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function diagram(week) {
  let parts = []; const shapes = []; let seed = 13;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - .5) * 3; };
  function line(points, color = colors.purple, width = 3, dash = false) { shapes.push({ kind: 'line', points, color, width, dash }); parts.push(`<polyline points="${points.map(point => point.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ' stroke-dasharray="9 8"' : ''}/>`); }
  function text(x, y, value, size = 19, color = colors.ink, center = false) { value.split('\n').forEach((row, i) => { shapes.push({ kind: 'text', x, y: y + i * (size * 1.5), value: row, size, color, center }); parts.push(`<text x="${x}" y="${y + i * (size * 1.5)}" font-size="${size}" fill="${color}"${center ? ' text-anchor="middle"' : ''}>${esc(row)}</text>`); }); }
  function box(x, y, w, h, title, subtitle, color = colors.purple, fill = '#eee4f7', tag = '') { shapes.push({ kind: 'fill', x, y, w, h, color: fill }); parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}"/>`); line([[x+rand(),y+rand()],[x+w*.48,y+rand()],[x+w+rand(),y+rand()],[x+w+rand(),y+h+rand()],[x+w*.5,y+h+rand()],[x+rand(),y+h+rand()],[x+rand(),y+rand()]],color,3); text(x+w/2,y+34,title,21,color,true); text(x+w/2,y+65,subtitle,15,colors.ink,true); if(tag) text(x+9,y-12,tag,14,color); }
  function arrow(points, label = '', lx = 0, ly = 0, color = colors.purple) { line(points.map(p=>p.map(v=>v+rand())),color,2.5); const b=points.at(-1),a=points.at(-2); const angle=Math.atan2(b[1]-a[1],b[0]-a[0]); line([[b[0]-13*Math.cos(angle-.4),b[1]-13*Math.sin(angle-.4)],b,[b[0]-13*Math.cos(angle+.4),b[1]-13*Math.sin(angle+.4)]],color,2.5); if(label) text(lx,ly,label,15,color); }
  text(45,56,'AFTERHOURS // OS',27,colors.purple);
  text(45,111,`Week ${week} — ${week===7?'a planner for myself':'a planner for everyone'}`,32);
  text(45,147,'User steps + data flow • retrospective summary, created 2026-11-29',15,colors.pink);
  if(week===7) { text(340,233,'Original setup / goal planning + a cinematic city',21,colors.purple); text(340,273,'Local preview at this stage. No public hosting claimed.',17); }
  else { box(325,190,250,90,'GitHub repository','public source + real commits',colors.green,'#eff4df','NEW / SHARE THE PROJECT'); box(785,190,270,90,'GitHub Pages','serves static app files',colors.green,'#eff4df','NEW / ONLINE ACCESS'); arrow([[575,235],[785,235]],'publish files',623,219,colors.green); arrow([[920,280],[920,318],[425,318],[425,400]],'open app files',510,306,colors.green); }
  line([[275,365],[1338,365],[1338,1050],[275,1050],[275,365]],colors.faint,2.5,true); text(300,352,'ON THIS DEVICE // THE APP RUNS IN THE BROWSER',16,colors.purple);
  box(40,410,180,100,week===7?'Me / site user':'Any visitor','opens the planner',week===7?colors.purple:colors.green,week===7?'#eee4f7':'#eff4df');
  box(320,410,220,110,'City / overview','choose a district');
  box(670,410,255,110,'Missions / planning',week===7?'add + check tasks':'date-based daily missions',week===7?colors.purple:colors.pink,week===7?'#eee4f7':'#fae8f1',week===8?'UPDATED / GENERAL-PURPOSE':'');
  box(1070,410,230,110,'Focus timer','start / pause / reset');
  arrow([[220,462],[320,462]],'open',245,445); arrow([[540,462],[670,462]],'plan',578,445); arrow([[925,462],[1070,462]],'focus',969,445);
  box(670,650,255,105,'Goals / next steps',week===7?'choose a direction':'milestones + progress',week===7?colors.purple:colors.pink,week===7?'#eee4f7':'#fae8f1',week===8?'UPDATED / YOUR OWN GOALS':'');
  arrow([[797,520],[797,650]],'set goals',811,590);
  box(555,905,490,100,'Browser storage','saves / restores this browser’s planner');
  arrow([[797,755],[797,905]],'save + load',812,830);
  arrow([[1185,520],[1185,565],[970,565],[970,905]],'timer state',989,866);
  if(week===7) { box(310,650,300,150,'Life dashboard','Health / Work / Play / Family\nplan time allocations',colors.purple,'#eee4f7'); arrow([[425,520],[425,650]],'allocate time',438,594); arrow([[460,800],[460,956],[555,956]],'save',469,879); arrow([[703,520],[640,565],[640,905]],'tasks',644,831); text(315,849,'A personal-use concept; no profile details shown.',15,colors.pink); }
  else {
    box(310,650,300,150,'Life dashboard','Health / Work / Play / Family\n24-hour daily time plan\nstarts empty',colors.pink,'#fae8f1','UPDATED / DATE-BASED PLANS');
    box(1035,650,280,150,'Weekly summary','Monday–Sunday totals\nfrom seven daily plans\nedit each day separately',colors.green,'#eff4df','NEW / TIME OVERVIEW');
    arrow([[425,520],[425,650]],'allocate time',438,594,colors.green); arrow([[460,800],[460,956],[555,956]],'save',469,879,colors.green);
    arrow([[610,689],[640,689],[640,592],[1175,592],[1175,650]],'sum daily plans',1012,580,colors.green);
    box(1090,905,225,100,'JSON backup','download / restore',colors.green,'#eff4df','NEW / PORTABLE COPY');
    arrow([[1045,957],[1090,957]],'',0,0,colors.green); arrow([[1200,1005],[1200,1028],[1000,1028],[1000,1005]],'',0,0,colors.green);
    text(315,848,'Also new: double-click HTML. No local server to start.',15,colors.green);
  }
  text(45,1104,week===7?'Changed: built a private-use planning concept to organize goals and focus.':'Changed: generalized the same planner and added public access so anyone can use it.',18,colors.pink);
  text(45,1143,week===7?'Purple = original structure • personal details intentionally omitted.':'Purple = retained • Pink = revised • Green / NEW = added since Week 7.',15);
  text(45,1180,'Visitor entries stay local. Site hosting delivers files; it does not receive planner entries.',15);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1220" viewBox="0 0 1400 1220"><title>AFTERHOURS OS week ${week} user and data flow</title><rect width="1400" height="1220" fill="${colors.paper}"/><g font-family="Segoe Print, Comic Sans MS, cursive">${parts.join('\n')}</g></svg>`;
  fs.writeFileSync(`${folder}/week-${week}-system.svg`,svg);
  return { name:`week-${week}-system`,width:1400,height:1220,background:colors.paper,shapes };
}
fs.writeFileSync(`${folder}/diagram-render.json`,JSON.stringify([diagram(7),diagram(8)]));
console.log('Created two cumulative, hand-drawn-style SVG system diagrams.');
