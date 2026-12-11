import fs from 'node:fs';

// Preserve the archived Week 7/8 diagrams. Add retrospective Week 9/10 phases.
const folder = 'docs/progress/2026-12-10-weekly-system';
fs.mkdirSync(folder, { recursive: true });
const C = { paper:'#faf5ff', ink:'#362346', retained:'#8050ab', revised:'#b2457c', added:'#58731b', boundary:'#cdbbdf' };
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

function diagram(week) {
  const final = week === 10, width = 1800, height = final ? 1640 : 1420;
  const parts = [], shapes = [], nodes = []; let seed = 73;
  const jitter = () => { seed = seed * 16807 % 2147483647; return (seed / 2147483647 - .5) * 2.4; };
  function line(points, color=C.retained, dash=false, weight=2.5) {
    shapes.push({kind:'line',points,color,width:weight,dash});
    parts.push(`<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="9 7"':''}/>`);
  }
  function text(x,y,value,size=18,color=C.ink,center=false) {
    value.split('\n').forEach((row,i)=>{
      const baseline=y+i*size*1.5;shapes.push({kind:'text',x,y:baseline,value:row,size,color,center});
      parts.push(`<text x="${x}" y="${baseline}" font-size="${size}" fill="${color}"${center?' text-anchor="middle"':''}>${escape(row)}</text>`);
    });
  }
  function wrap(value,size,w) {
    const limit=Math.floor((w-34)/(size*.65));
    return value.split('\n').flatMap(row=>{
      const lines=[];let current='';
      for(const word of row.split(' ')){if(current&&(current+' '+word).length>limit){lines.push(current);current=word;}else current+=(current?' ':'')+word;}
      lines.push(current);return lines;
    });
  }
  function box(id,x,y,w,h,title,detail,color=C.retained,tag='') {
    nodes.push(id);parts.push(`<g data-node-id="${id}">`);
    const fill=color===C.added?'#edf3dd':color===C.revised?'#f9e6f0':'#eee3f8';
    shapes.push({kind:'fill',x,y,w,h,color:fill});parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`);
    line([[x+jitter(),y+jitter()],[x+w*.52,y+jitter()],[x+w+jitter(),y+jitter()],[x+w+jitter(),y+h+jitter()],[x+w*.47,y+h+jitter()],[x+jitter(),y+h+jitter()],[x+jitter(),y+jitter()]],color);
    const titleSize=Math.min(21,(w-34)/(title.length*.68));
    let size=16,rows=wrap(detail,size,w);
    while(size>12&&63+(rows.length-1)*size*1.5>h-12){size-=.5;rows=wrap(detail,size,w);}
    text(x+17,y+32,title,titleSize,color);text(x+17,y+63,rows.join('\n'),size);
    if(tag)text(x+4,y-13,tag,14,color);
    parts.push('</g>');
  }
  function arrow(points,label='',x=0,y=0,color=C.retained,dash=false) {
    line(points,color,dash);const end=points.at(-1),before=points.at(-2),angle=Math.atan2(end[1]-before[1],end[0]-before[0]);
    line([[end[0]-12*Math.cos(angle-.45),end[1]-12*Math.sin(angle-.45)],end,[end[0]-12*Math.cos(angle+.45),end[1]-12*Math.sin(angle+.45)]],color);
    if(label)text(x,y,label,15,color);
  }
  text(36,50,'AFTERHOURS // OS',28,C.retained);
  text(36,99,`Week ${week} — ${final?'the finished priority planner':'planning the final redesign'}`,32);
  text(36,135,'User steps + data flow · retrospective phase summary · created 2026-12-10',16,C.revised);
  text(36,165,final?'Final implemented system; earlier components remain visible.':'Design phase: new plans are marked PLAN. No separate Week 9 source snapshot was retained.',16);

  box('repo',320,210,350,105,'GitHub repository','Public source, app files and real commits');
  box('hosting',1030,210,350,105,'GitHub Pages','Delivers static website files\nReceives no planner records');
  arrow([[670,263],[1030,263]],'publish application files',737,246);
  line([[225,357],[1735,357],[1735,final?1480:1275],[225,final?1480:1275],[225,357]],C.boundary,true);
  text(245,344,'INSIDE THE VISITOR’S BROWSER / NO APPLICATION SERVER',17,C.retained);
  box('visitor',30,420,160,112,'Any visitor','opens the site');
  box('priorities',260,420,350,140,'Choose five priorities','Rank five choices or custom labels\nCircle interface shapes the plan',final?C.revised:C.added,final?'IMPLEMENTED / WEEK 9 PLAN':'NEW PLAN / PERSONALIZE THE PLANNER');
  box('current-week',680,420,350,140,'Your current week','Estimate work, sleep and commuting\nEssentials, workdays and days off',final?C.revised:C.added,final?'IMPLEMENTED / WEEK 9 PLAN':'NEW PLAN / UNDERSTAND AVAILABLE TIME');
  box('desired-week',1100,420,350,140,'Your desired week','Adjust commitments and priority time\nProtect essentials; stay within budget',final?C.revised:C.added,final?'IMPLEMENTED / HARD TIME LIMITS':'NEW PLAN / DESIGN A REALISTIC WEEK');
  arrow([[190,476],[260,476]],'open',204,459);
  arrow([[610,490],[680,490]],'next',625,474,C.added);
  arrow([[1030,490],[1100,490]],'next',1045,474,C.added);
  arrow([[1200,315],[1200,379],[435,379],[435,420]],'load app files',700,369);

  box('city',260,660,350,125,'Home / city overview','Original neon city and weekly outlook\nChoose Missions or Schedule',C.revised,final?'REVISED / DISTINCT HOME ROUTE':'PLAN / CLARIFY THE EXISTING OVERVIEW');
  box('missions',680,660,350,125,'Missions / planning',final?'Daily, weekly and monthly missions\nOptional repeat; checks for each period':'Existing date-based daily missions\nPLAN: keep actions, goals and focus here',C.revised,final?'REVISED / PERIODS + REPEATING TASKS':'PLAN / GIVE ACTIONS A CLEAR ROUTE');
  box('daily-plan',1100,660,350,125,'Life dashboard / Schedule',final?'Daily sliders stop at available hours\nSaved days keep their own budgets':'Existing 24-hour daily allocations\nPLAN: give time planning its own tab',C.revised,final?'REVISED / PROTECTED TIME + CAPS':'PLAN / SEPARATE TIME FROM MISSIONS');
  arrow([[1275,560],[1275,607],[435,607],[435,660]],'finish setup',672,593,final?C.revised:C.added);
  arrow([[610,722],[680,722]],'tasks',622,705);
  arrow([[610,678],[645,678],[645,632],[1275,632],[1275,660]],'plan time',904,621);

  box('goals',260,885,350,125,'Goals / next steps','Ongoing goals, due dates and milestones\nCompletion follows checklist progress');
  box('timer',680,885,350,125,'Focus / break timer',final?'Choose 1–240 minutes; start/pause/reset\nTimestamps preserve the countdown':'Start, pause and reset sessions\nBrowser keeps the timer state',final?C.revised:C.retained,final?'REVISED / CUSTOM DURATION':'RETAINED / FOCUS TOOL');
  box('weekly',1100,885,350,125,'Weekly summary','Monday–Sunday totals\nCalculated from seven daily plans');
  arrow([[780,785],[780,833],[435,833],[435,885]],'goals',694,820);
  arrow([[905,785],[905,844],[855,844],[855,885]],'focus',922,824);
  arrow([[1275,785],[1275,885]],'sum days',1293,839);

  box('backup',260,1150,350,125,'JSON backup','Download a private file / validate restore\nBackups are not stored in the repository');
  box('storage',680,1150,350,125,'Browser storage / localStorage',final?'Public-v2 plans, goals and timer state\nReload restores this browser’s records':'Retain public planner data locally\nReload restores this browser’s records',final?C.revised:C.retained,final?'REVISED / PUBLIC-V2 DATA FORMAT':'RETAINED / BROWSER-LOCAL DATA');
  arrow([[435,1010],[435,1070],[750,1070],[750,1150]],'goals / progress',451,1056);
  arrow([[855,1010],[855,1150]],'timer state',870,1105);
  arrow([[1030,751],[1065,751],[1065,1040],[925,1040],[925,1150]],'missions',965,1025);
  arrow([[1450,710],[1560,710],[1560,1110],[1000,1110],[1000,1150]],'daily plans / weekly targets',1120,1095);
  arrow([[1450,490],[1625,490],[1625,1085],[1050,1085],[1050,1210],[1030,1210]],'setup / targets',1495,861,final?C.revised:C.added);
  arrow([[680,1195],[610,1195]],'backup',615,1178);
  arrow([[610,1240],[680,1240]],'restore',615,1263);
  arrow([[680,1165],[640,1165],[640,813],[400,813],[400,785]],'load saved plan',454,800,C.retained,true);

  if(final){
    box('monthly',1100,1150,350,125,'Monthly summary','Real calendar month of daily plans\nSelect a date to edit its allocation',C.added,'NEW / MONTHLY TIME PLANNING');
    arrow([[1450,750],[1510,750],[1510,1210],[1450,1210]],'month dates',1528,1175,C.added);
    box('migration',260,1340,350,110,'Keep existing public records','Copy only sanitized public-v1 data\nPreserve saved days and milestones',C.added,'NEW / SAFE PUBLIC FORMAT MIGRATION');
    box('recovery',680,1340,350,110,'Recovery / preferences','Undo removal, session-only fallback\nConflict guard and reduced motion',C.added,'NEW + RETAINED / RELIABLE DAILY USE');
    arrow([[610,1393],[650,1393],[650,1305],[750,1305],[750,1275]],'retain old records',426,1302,C.added);
    arrow([[855,1275],[855,1340]],'safeguards',876,1311,C.added);
  }
  const footer=final?1520:1318;
  text(37,footer,final?'Changed: completed daily / weekly / monthly planning, repeating missions and realistic time limits.':'Changed: planned priority setup and clear routes so visitors could shape a week around their own goals.',18,C.revised);
  text(37,footer+36,'Purple = retained · Pink = revised · Lime / NEW = added; PLAN identifies proposed work in Week 9.',16);
  text(37,footer+72,final?'Visitor entries stay browser-local. No audio playback, account, backend or external planning API.':'All Week 8 components remain visible. The finished redesign is shown in the Week 10 diagram.',16);

  const required=['repo','hosting','visitor','city','missions','timer','goals','daily-plan','weekly','storage','backup'];
  if(required.some(id=>!nodes.includes(id)))throw new Error('A previous system component is missing.');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><title>AFTERHOURS OS Week ${week} cumulative user and data flow</title><desc>Retrospective phase summary created 2026-12-10. ${final?'Final implementation with all earlier components retained.':'New redesign work is explicitly marked as a plan; no separate historical source snapshot is claimed.'}</desc><rect width="${width}" height="${height}" fill="${C.paper}"/><g font-family="Segoe Print, Comic Sans MS, cursive">${parts.join('\n')}</g></svg>`;
  fs.writeFileSync(`${folder}/week-${week}-system.svg`,svg);
  return {name:`week-${week}-system`,width,height,background:C.paper,shapes,nodes};
}

const diagrams=[diagram(9),diagram(10)];
if(diagrams[0].nodes.some(id=>!diagrams[1].nodes.includes(id)))throw new Error('Week 10 must retain all Week 9 components.');
fs.writeFileSync(`${folder}/diagram-render.json`,JSON.stringify(diagrams));
console.log(`Created Week 9 (${diagrams[0].nodes.length} components) and Week 10 (${diagrams[1].nodes.length} components); Week 7/8 archives preserved.`);
