// LiftReady screens and logic. Content is in data.js, drawings are in figures.js.
// Everything a person enters is saved only in their own browser.
{
const KEY = 'liftready-v1';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const $app = document.getElementById('app');

// ---------- Saved data ----------
const fresh = () => ({ setup: false, about: { ft: '', inch: '', lb: '', age: '' }, exp: null, limits: [], plan: 'ss', gear: 2, mine: [[], [], [], [], [], [], []], health: null, start: null, light: null, season: false, goal: null, weights: [], custom: {}, swaps: {}, style: 'mixed', rest: null, shape: 'a', explain: true, full: false, band: true, look: 'auto', log: {}, checks: [], over: null });
let S = fresh();
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved && typeof saved === 'object') S = { ...S, ...saved };
} catch (e) { /* private browsing: keep going without saving */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* nothing to do */ } };

// The home background: a photo picked on this device, or HOME_PHOTO from data.js, or the drawn plate
const PHOTO = 'liftready-photo';
let photo = '';
try { photo = localStorage.getItem(PHOTO) || ''; } catch (e) { /* not available */ }
if (!photo.startsWith('data:image/jpeg;base64,')) photo = '';
async function setPhoto(file) {
  try {
    const url = URL.createObjectURL(file), img = new Image();
    img.src = url; await img.decode();
    const k = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    photo = c.toDataURL('image/jpeg', .8); ui.photoNote = 'Picture added. Go Home to see it.';
    try { localStorage.setItem(PHOTO, photo); } catch (e) { ui.photoNote = 'Picture added, but this browser can’t save it for next time.'; }
  } catch (e) { ui.photoNote = 'That file didn’t open. Try a JPG or PNG picture.'; }
  show();
}
function clearPhoto() { photo = ''; ui.photoNote = ''; try { localStorage.removeItem(PHOTO); } catch (e) { /* nothing saved */ } }

// Someone's own exercises. Names can come from a shared link, so anything that isn't plain text is taken out.
const KINDS = { b: 'Weights', w: 'Bodyweight', t: 'Timed hold', c: 'Cardio' };
const cleanName = t => String(t).replace(/[<>&"`\\{}]/g, '').replace(/'/g, '’').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
function useCustom(list) { // turns { id: [name, muscle, kind] } into lifts, skipping anything broken
  const good = {};
  for (const c of Object.values(list || {})) {
    if (!Array.isArray(c) || !Object.hasOwn(MUSCLE, c[1]) || !Object.hasOwn(KINDS, c[2])) continue;
    const name = cleanName(c[0]); if (!name) continue;
    let h = 5381; for (const ch of name.toLowerCase() + c[1] + c[2]) h = (h * 33 + ch.codePointAt(0)) >>> 0;
    const id = 'x' + h.toString(36);
    good[id] = [name, c[1], c[2]]; addLift(id, name, 0, c[1], [], c[2]);
  }
  return good;
}
S.custom = useCustom(S.custom);
S.mine = S.mine.map(d => d.filter(id => Object.hasOwn(LIFTS, id)));

// Things that only matter while the page is open
let ui = { step: 0, mode: 'warm', open: null, why: false, sore: {}, day: 0, test: {}, note: '', sure: false, photoNote: '', incoming: null, copied: '', side: 'front', muscle: null, find: null, own: { name: '', muscle: null, kind: 'b' } };

// ---------- Dates ----------
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysSince = s => Math.round((parse(iso(new Date())) - parse(s)) / 864e5);
const todayIdx = () => (new Date().getDay() + 6) % 7;
const monday = () => addDays(new Date(), -todayIdx());
const dateOf = i => iso(addDays(monday(), i));

// ---------- Plan logic ----------
const isMine = () => S.plan === 'mine';
const fits = id => { const l = LIFTS[id]; return (isMine() || l[2] <= S.gear) && !l[3].split(' ').some(a => S.limits.includes(a)); };
const baseWeek = () => {
  if (isMine()) return S.mine.map((d, i) => d.length ? i : null);
  const p = PLANS[S.plan];
  return S.plan === 'sc' && S.season ? p.season : p.week;
};
const week = () => S.over && S.over.wk === dateOf(0) ? S.over.map : baseWeek();
const lighter = () => S.plan !== 'fit' && S.exp === 0 && S.start && daysSince(S.start) < 14 || !!S.light && daysSince(S.light) < 14;
const lower = id => LOWER.includes(LIFTS[id][1]);

const dayInfo = n => isMine() ? myDay(n) : PLANS[S.plan].days[n];
function myDay(n) {
  const ids = S.mine[n], lo = ids.filter(lower).length, hi = ids.filter(i => UPPER.includes(LIFTS[i][1])).length;
  const name = lo && hi ? 'Full body' : lo ? 'Lower body' : hi ? 'Upper body' : 'Core';
  return { name, lifts: ids.map((id, i) => {
    const how = LIFTS[id][4], heavy = !i && ['up', 'low'].includes(how) && !LIFTS[id][6];
    const reps = heavy ? '5 to 8' : LIFTS[id][6] || '8 to 12', plain = ['up', 'low', 'db', 'plate'].includes(how) && /^\d+( to \d+)?$/.test(reps);
    return [id, ...(MY_DOSE[id] || [3, plain && S.style === 'heavy' ? '5 to 8' : plain && S.style === 'light' ? '12 to 15' : reps])];
  }) };
}
// Today's lifts after swapping anything that does not fit an injury or the gear.
// at is the day of this week, because a sore muscle only rests for two days.
const swapsFor = n => S.swaps[`${S.plan}:${n}`] || {};
const resting = at => S.rest && [S.rest.d, iso(addDays(parse(S.rest.d), 1))].includes(dateOf(at)) ? S.rest.m : [];
function liftsFor(n, at = todayIdx()) {
  const day = dayInfo(n), sore = resting(at), mySwaps = isMine() ? {} : swapsFor(n), out = [];
  const fresh = id => !WORKS[id][0].some(m => sore.includes(m)), ok = id => fits(id) && fresh(id);
  const plan = day.lifts.map(([id, sets, reps, group]) => {
    const to = mySwaps[id]; if (!to || !Object.hasOwn(LIFTS, to)) return [id, sets, reps, group, id];
    const [s, r] = MY_DOSE[to] || [Math.min(sets, 3), LIFTS[to][6] || '8 to 12']; return [to, s, r, group, id];
  });
  const used = new Set(plan.map(l => l[0]).filter(ok));
  const setsFor = (id, s) => {
    const type = LIFTS[id][1];
    if (type === 'cond') return lighter() && s > 5 ? 5 : s;
    if (S.plan === 'fit' && type !== 'balance' && S.start && daysSince(S.start) >= 28 && !lighter()) return 3;
    return lighter() ? Math.min(s, 2) : s;
  };
  for (const [id, sets, reps, group, orig] of plan) {
    let use = id, note = id === orig ? '' : `Your swap for ${sentence(LIFTS[orig][0])}`;
    if (!ok(id)) {
      use = (S.plan === 'fit' ? FIT_SWAPS : SWAPS)[LIFTS[id][1]].find(x => ok(x) && !used.has(x));
      if (!use) continue;
      used.add(use);
      const area = LIFTS[id][3].split(' ').find(a => S.limits.includes(a));
      note = `Swapped for ${sentence(LIFTS[id][0])}${area ? ` to rest your ${area.toLowerCase()}` : fresh(id) ? ', no extra gear needed' : ' while you’re sore'}`;
    }
    let r = use === id ? reps : LIFTS[use][6] || (LIFTS[use][1] === 'cond' ? reps : '8 to 12');
    if (S.plan === 'fit' && r === '10 to 12' && setsFor(use, sets) === 3) r = '8';
    out.push({ id: use, orig, sets: setsFor(use, sets), reps: r, group, note });
  }
  if ((S.limits.length || sore.length) && out.length < Math.min(3, day.lifts.length)) {
    for (const id of S.plan === 'fit' ? FIT_FILL : FILL) {
      if (out.length >= 3) break;
      if (ok(id) && !used.has(id)) { used.add(id); out.push({ id, sets: 2, reps: LIFTS[id][6], note: 'Added to replace lifts you’re resting' }); }
    }
  }
  return out;
}
function dose(l) { // spelled out, like "3 sets of 8 to 12 reps"
  if (l.reps === 'rounds') return `${l.sets} rounds`;
  if (l.sets === 1) return l.reps;
  if (l.reps === '1') return `${l.sets} sprints`;
  if (/yards|steps/.test(l.reps)) return `${l.sets} trips of ${l.reps}`;
  return `${l.sets} sets of ${/sec/.test(l.reps) ? l.reps : l.reps.replace(/^(\d+(?: to \d+)?)/, '$1 reps')}`;
}
function tip(l) {
  const [, , , , how] = LIFTS[l.id], top = (l.reps.match(/^(?:\d+ to )?(\d+)/) || [])[1];
  const hit = top && !/sec|yards/.test(l.reps) ? `Hit ${top} on every set?` : 'Every rep clean?';
  return { up: `${hit} Add 5 lb next time.`, low: `${hit} Add 10 lb next time.`, plate: `${hit} Go up one plate.`, db: `${hit} Go up one size.`, body: `${hit} Add a rep or two.`, time: 'Feels easy? Go a little longer.', round: 'Feeling good? Add a round next week, up to 12.', form: 'Quality first. Stop when you slow down.' }[how];
}
const sentence = s => /^(Romanian|Russian|Arnold|Smith|Zottman|Svend|Pallof|Tate|EZ|T-Bar|V-Bar)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);

// The warm-up is picked from the day's lifts, skipping injured areas.
function warmSteps(n) {
  const lifts = liftsFor(n), full = S.full, fit = S.plan === 'fit';
  const okMove = id => { const m = MOVES[id]; return !(m[4] && m[4].split(' ').some(a => S.limits.includes(a))) && !(m[6] > (isMine() ? 2 : S.gear)) && (id !== 'pullapart' || S.band); };
  const score = id => lifts.reduce((t, l, i) => t + (MOVES[id][5].includes(LIFTS[l.id][1]) ? (i ? 1 : 3) : 0), 0);
  const gentle = id => !(fit && ['skips', 'buildups', 'pushups', 'openers', 'anklerocks', 'hipopeners', 'pullapart'].includes(id)) && !(!fit && ['skips', 'buildups'].includes(id) && S.plan !== 'sc');
  const own = (dayInfo(n).warm || []).map(id => id === 'pullapart' && !okMove(id) ? 'pullbacks' : id);
  const rest = Object.keys(MOVES).filter(id => MOVES[id][5].length && score(id) > 0 && gentle(id)).sort((a, b) => score(b) - score(a));
  const picks = [...new Set([...own, ...rest])].filter(okMove).filter((id, i, all) => !(id === 'pullbacks' && all.includes('pullapart')));
  for (const id of ['hipcircles', 'armraises', 'turns', 'bridges']) if (picks.length < 3 && okMove(id) && !picks.includes(id)) picks.push(id);
  const moves = picks.slice(0, full ? (fit ? 4 : 5) : 3);
  const cardio = ['easy', 'easyarms', 'breathe'].find(okMove);
  const steps = [{ id: cardio, dose: full ? (fit ? '5 easy minutes' : '2 easy minutes') : '1 easy minute' }];
  for (const id of moves) {
    const hit = MOVES[id][5].map(type => lifts.find(l => LIFTS[l.id][1] === type)).find(Boolean);
    const name = hit ? { cond: 'conditioning', run: 'your fast work', jump: 'jumps', throw: 'throws', balance: 'balance work' }[LIFTS[hit.id][1]] || sentence(LIFTS[hit.id][0]) : 'today';
    steps.push({ id, dose: MOVES[id][1], why: MOVES[id][3].replace('{lift}', name) });
  }
  const main = lifts.find(l => ['up', 'low', 'db', 'plate'].includes(LIFTS[l.id][4])) || lifts[0];
  if (main) {
    const [name, type, , , how] = LIFTS[main.id], weighted = ['up', 'low', 'db', 'plate'].includes(how) && type !== 'carry';
    const text = weighted ? (full ? '8 reps very light. Then 5 reps at about half your working weight. Then 3 reps at about three quarters.' : '8 reps very light. Then 4 reps at about half your working weight.')
      : type === 'cond' ? 'Two easy minutes, getting a little faster each time.' : 'A few slow, easy reps. Stop well before you get tired.';
    steps.push({ practice: name, dose: weighted ? (full ? '3 light sets' : '2 light sets') : 'Nice and easy', how: text, why: `Then you’re ready for ${sentence(name)}.` });
  }
  return steps;
}
function mobilitySteps() {
  return MOBILITY.filter(id => !MOVES[id][4].split(' ').some(a => S.limits.includes(a)) && !(S.plan === 'fit' && ['rockbacks', 'openers', 'hipopeners', 'anklerocks'].includes(id)))
    .slice(0, 5).concat('breathe').map(id => ({ id, dose: MOVES[id][1] || '1 minute', why: MOVES[id][3].replace('{lift}', 'your next workout') }));
}
const warnBox = t => `<p class="heads"><b>${WARN.title}</b> ${t}</p>`;
const entry = i => S.log[dateOf(i)];
const isDone = i => !!(entry(i) && entry(i).done);

// ---------- Moving the week ----------
function setWeek(map, note) {
  const before = S.over && S.over.wk === dateOf(0) ? S.over : null;
  S.over = { wk: dateOf(0), map, note, prev: before };
}
function slide() {
  const t = todayIdx(), w = [...week()], from = isDone(t) ? t + 1 : t;
  if (from > 6) return null;
  let missed = -1;
  for (let i = t - 1; i >= 0; i--) if (w[i] !== null && !isDone(i) && (!S.start || dateOf(i) >= S.start)) { missed = i; break; }
  if (missed < 0 && w.slice(from).every(x => x === null)) return null;
  let carry = missed >= 0 ? w[missed] : null;
  if (missed >= 0) w[missed] = null;
  // Push everything back one day. For FitReady keep the rest days between; otherwise use up the next rest day.
  for (let i = from; i < 7; i++) { const next = w[i]; w[i] = carry; carry = next; if (next === null && i > from - (missed >= 0 ? 1 : 0) && S.plan !== 'fit') { carry = null; break; } }
  const lost = carry !== null;
  return { map: w, note: `${missed >= 0 ? `${LONG[missed]}’s workout moved to ${LONG[from]}.` : `${LONG[from]} is now a rest day.`}${lost ? ' The last workout drops off this week.' : ''}` };
}

// ---------- Sharing ----------
// A shared plan is a short code in the link: only the plan, never personal answers.
// An exercise someone added themselves travels as ~muscle.kind.name
const codeOf = id => { const c = S.custom[id]; return c ? `~${c[1]}.${c[2]}.${encodeURIComponent(c[0]).replace(/-/g, '%2D')}` : id; };
const shareCode = () => isMine() ? 'plan-my--' + S.mine.map(d => d.map(codeOf).join('-')).join('--') : `plan-${S.plan}-${S.gear}`;
function readCode(h) {
  let m = h.match(/^plan-(ss|sc|fit)-([012])$/);
  if (m) return { plan: m[1], gear: +m[2] };
  if (h.startsWith('plan-my--')) {
    const days = h.slice(9).split('--').map(d => d ? d.split('-') : []);
    if (days.length !== 7) return null;
    const custom = {};
    try {
      days.forEach((d, i) => { days[i] = d.map(x => {
        const c = x.match(/^~(\w+)\.(\w)\.(.{1,300})$/); if (!c) return x;
        const [[id, v] = ['?']] = Object.entries(useCustom({ a: [decodeURIComponent(c[3]), c[1], c[2]] })); if (v) custom[id] = v; return id;
      }); });
    } catch (e) { return null; }
    if (days.some(d => d.length) && days.every(d => d.length <= 12 && d.every(x => Object.hasOwn(LIFTS, x)))) return { plan: 'mine', mine: days.map(d => [...new Set(d)]), custom };
  }
  return null;
}
const framed = window.self !== window.top;
const planName = p => p === 'mine' ? 'My routine' : PLANS[p].name;
const planText = () => `${planName(S.plan)} (LiftReady)\n` + baseWeek().map((n, i) => `${DAYS[i]}: ${n === null ? 'Rest' : dayInfo(n).name + ' - ' + dayInfo(n).lifts.map(([id, s, r]) => LIFTS[id][0] + ' ' + dose({ sets: s, reps: r })).join(', ')}`).join('\n');

// ---------- Small pieces of screen ----------
const btn = (act, text, cls = 'main') => `<button type="button" class="btn ${cls}" data-a="${act}">${text}</button>`;
const pick = (act, text, on, cls = '') => `<button type="button" class="pick ${cls}" data-a="${act}" aria-pressed="${!!on}">${text}</button>`;
const BACK = '<svg width="24" height="24" viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const CHECK = '<svg width="26" height="26" viewBox="0 0 24 24" class="ico thick" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const h1 = t => `<h1 tabindex="-1">${t}</h1>`;
const steps = (n, back) => S.setup ? `<nav class="top"><button type="button" class="link" data-a="go:options">${BACK}Settings</button></nav>`
  : `<nav class="steps"><button type="button" class="round" data-a="go:${back}" aria-label="Back">${BACK}</button><div role="img" aria-label="Step ${n} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div></nav>`;
const top = (to = 'home', text = 'Home') => `<nav class="top"><button type="button" class="link" data-a="go:${to}">${BACK}${text}</button></nav>`;
const head = (t, s) => `<header class="head">${h1(t)}${s ? `<p>${s}</p>` : ''}</header>`;
const bmi = () => { const a = S.about, h = +a.ft * 12 + +a.inch; return h >= 36 && +a.lb >= 50 ? Math.round(7030 * +a.lb / (h * h)) / 10 : 0; };
// Adult ranges from the CDC. They only apply from age 20, so younger people never see a label.
function bmiBox() {
  const b = bmi(), age = +S.about.age;
  if (!b) return '<p>Add your height and weight to see your BMI and what it means.</p>';
  const num = `<div class="num"><b>Your BMI</b><strong>${b.toFixed(1)}</strong></div>`;
  if (!age) return `${num}<p>Add your age to see what this number means. It’s read differently under 20.</p>`;
  if (age < 20) return `${num}<p><b>Don’t use the adult chart for this one.</b> You’re still growing, so under 20 your BMI is compared with people your own age and sex. The <a href="https://www.cdc.gov/bmi/child-teen-calculator/index.html" target="_blank" rel="noopener">CDC teen calculator</a> does that, or ask a doctor or school nurse.</p><p>Muscle counts as weight too, so BMI can read high for people who lift.</p>`;
  const at = BMI_RANGES.findIndex(x => b < x[0]), [, name, text] = BMI_RANGES[at], pos = Math.min(98, Math.max(2, (b - 15) / 25 * 100));
  return `${num}<div class="scale" role="img" aria-label="BMI scale. ${b.toFixed(1)} is in the ${name.toLowerCase()} range."><i style="left:${pos}%"></i><div>${BMI_RANGES.map((x, k) => `<u class="${k === at ? 'on' : ''}"></u>`).join('')}</div><span style="left:14%">18.5</span><span style="left:40%">25</span><span style="left:60%">30</span></div><p><b>${name} range.</b> ${text}</p><p>BMI only compares weight to height. It can’t tell muscle from fat, so people who lift can land higher.</p>`;
}
const bestPlan = () => { const age = +S.about.age, g = GOALS[S.goal]; return age >= 60 && !(g && g[1] === 'sc') ? 'fit' : g ? g[1] : 'ss'; };
const goodWeight = v => +v >= 50 && +v <= 800;
function logWeight(lb) {
  if (!goodWeight(lb)) return;
  const d = iso(new Date()), last = S.weights[S.weights.length - 1];
  if (last && last.lb === +lb && last.d !== d) return;
  S.weights = [...S.weights.filter(w => w.d !== d), { d, lb: +lb }];
}

// Joints on each body shape and side: [x from the middle, y]
const JOINTS = {
  a: { Shoulder: [128, 350], Elbow: [182, 520], Wrist: [236, 686], Hip: [98, 650], Knee: [72, 990], Ankle: [74, 1240] },
  b: { Shoulder: [115, 332], Elbow: [156, 497], Wrist: [243, 650], Hip: [91, 617], Knee: [56, 1002], Ankle: [46, 1310] },
};
const BIG = ['Elbow', 'Wrist', 'Hip', 'Knee', 'Ankle'];
// The body. tone(muscle) gives 0 to 3, where 3 is the strongest color. tap adds the action for a tapped muscle.
function body(side, { tone = () => 0, tap = '', joints = null, on = null, label = '', cls = '' } = {}) {
  const B = BODY[S.shape === 'b' ? 'b' : 'a'], mid = B.mid[side === 'front' ? 0 : 1], J = JOINTS[S.shape === 'b' ? 'b' : 'a'];
  const muscles = Object.entries(B[side]).map(([m, d]) => m ? `<path d="${d}" class="m t${tone(m)}"${tap ? ` data-a="${tap}:${m}"` : ''}/>` : `<path d="${d}" class="skin"/>`).join('');
  const dots = !joints ? '' : Object.entries(J).filter(([k]) => joints.includes(k)).flatMap(([k, [x, y]]) => (k === 'Hip' && side === 'back' ? [] : [-1, 1]).map(w => `<g class="joint ${on && on(k) ? 'on' : ''}"${tap ? ` data-a="${tap}:${k}"` : ''}><circle cx="${mid + w * x}" cy="${y}" r="62" class="hit"/><circle cx="${mid + w * x}" cy="${y}" r="27"/></g>`)).join('');
  return `<svg class="bodyfig ${cls}" viewBox="${B.box[side === 'front' ? 0 : 1]}" role="img" aria-label="${label || `Body, ${side}`}">${muscles}${dots}</svg>`;
}
const turnBody = () => `<div class="two turn">${pick('side:front', 'Front', ui.side === 'front')}${pick('side:back', 'Back', ui.side === 'back')}</div>`;
const names = list => list.map((m, i) => i ? sentence(MUSCLE[m][0]) : MUSCLE[m][0]).join(', ');
function injuryBody() {
  const J = JOINTS[S.shape === 'b' ? 'b' : 'a'], B = BODY[S.shape === 'b' ? 'b' : 'a'];
  const svg = body('front', { joints: Object.keys(J).filter(k => S.limits.includes(k)), on: () => true, label: `Off-limits: ${S.limits.join(', ') || 'nothing yet'}` });
  const extra = [['Neck', 245], ['Back', 560]].filter(([k]) => S.limits.includes(k)).map(([, y]) => `<g class="joint on"><circle cx="${B.mid[0]}" cy="${y}" r="27"/></g>`).join('');
  return svg.replace('</svg>', extra + '</svg>');
}
// What you see when you open a lift: it moving, the muscles it works, and how to do it
function liftInfo(id, extra = '') {
  const x = LIFTS[id], [main, helps] = WORKS[id], tone = m => main.includes(m) ? 3 : helps.includes(m) ? 1 : 0, own = Object.hasOwn(S.custom, id), clip = !ANIM[id];
  return `<div class="info">${clip ? '' : `<svg class="clip" viewBox="0 0 390 350" role="img" aria-label="${x[0]}, moving">${gym(ANIM[id])}<g id="person"></g></svg>`}
    <div class="works">${body('front', { tone })}${body('back', { tone })}<p><b>Works</b>${names(main)}${helps.length ? `<b>Helps</b>${names(helps)}` : ''}</p></div>
    <p class="how">${x[5]}</p>${clip ? `<p class="how"><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(`how to do ${x[0]} exercise`)}" target="_blank" rel="noopener">Find a video of it</a>${own ? '' : '. New to this one? Start light.'}</p>` : ''}${extra}</div>`;
}
const openFig = () => ui.open && ANIM[ui.open] ? { fig: ANIM[ui.open], held: PROPS[ui.open] } : {};
const whyBox = () => { const w = isMine() ? MY_WHY : PLANS[S.plan].why; return S.explain ? `<div class="why"><button type="button" data-a="why" aria-expanded="${ui.why}">${w[0]}</button>${ui.why ? `<p>${w[1]}</p>` : ''}</div>` : ''; };
const weekRows = map => map.map((n, i) => { const d = n === null ? null : dayInfo(n); return { i, n, t: d ? d.name + (d.tag ? ' ' + d.tag : '') : 'Rest', s: d ? (liftsFor(n, i)[0] ? LIFTS[liftsFor(n, i)[0].id][0] + ' first' : 'Rest these areas') : 'Optional 5-minute mobility' }; });

function weightLine(all) {
  const w = all.slice(-12), v = w.map(x => x.lb), mid = (Math.min(...v) + Math.max(...v)) / 2, half = Math.max(5, (Math.max(...v) - Math.min(...v)) / 2);
  const t = w.map(x => +parse(x.d)), span = t[t.length - 1] - t[0] || 1;
  const pts = w.map((x, i) => [12 + (t[i] - t[0]) / span * 296, 60 - (x.lb - mid) / half * 40]);
  return `<svg class="line" viewBox="0 0 320 120" role="img" aria-label="Weight over time: ${v.join(', ')} pounds"><path d="M0 110H320" class="base"/><path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}"/>${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5"/>`).join('')}</svg>`;
}

const swapBtns = (n, l) => l.orig ? `<div class="two">${btn(`swapout:${n}:${l.orig}:${l.id}`, 'Swap this lift', 'outline')}${swapsFor(n)[l.orig] && !isMine() ? btn(`unswap:${n}:${l.orig}`, 'Put it back', 'outline') : ''}</div>` : '';

// ---------- Finding exercises ----------
// ui.find: { for: 'day', 'swap' or 'body', q: search words, m: muscle, n and orig when swapping }
function found() {
  const f = ui.find, words = f.q.toLowerCase().split(/[\s-]+/).filter(Boolean), gentle = S.plan === 'fit' && f.for === 'swap';
  const inDay = f.for === 'swap' ? new Set([...liftsFor(f.n).map(l => l.id), ...dayInfo(f.n).lifts.map(l => l[0])]) : new Set();
  const calm = new Set([...Object.values(FIT_SWAPS).flat(), ...FIT_FILL]);
  const type = f.orig && LIFTS[f.orig][1];
  const list = Object.keys(LIFTS).filter(id => {
    const x = LIFTS[id], w = WORKS[id];
    if (inDay.has(id) || gentle && !calm.has(id) && !Object.hasOwn(S.custom, id)) return false;
    if (id[0] === 'x' && Object.hasOwn(MUSCLE, S.custom[id]?.[1]) === false) return false;
    if (type && x[1] !== type && ['cond', 'run', 'balance', 'jump', 'throw'].includes(x[1])) return false;
    if (f.m && !w[0].includes(f.m)) return false;
    if (f.for !== 'day' && (x[2] > S.gear || x[3].split(' ').some(a => S.limits.includes(a)))) return false;
    return words.every(k => x[0].toLowerCase().replace(/-/g, ' ').includes(k));
  });
  const rank = id => (id[0] === 'x' ? 0 : /^m\d/.test(id) ? 4 : 1) + (!type || LIFTS[id][1] === type ? 0 : 10);
  return list.map((id, i) => [id, rank(id), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]);
}
function results() {
  const all = found(), f = ui.find, day = f.for === 'day' ? S.mine[ui.day] : [], shown = all.slice(0, f.more || 30);
  return `${shown.map(id => { const on = day.includes(id), open = ui.open === id; return `<div class="lift"><div><button type="button" class="name" data-a="how:${id}" aria-expanded="${open}"><strong>${LIFTS[id][0]}</strong><span>${names(WORKS[id][0])}, ${GEAR[LIFTS[id][2]].toLowerCase()}</span></button>${open ? liftInfo(id) : ''}</div>${f.for === 'body' ? '' : `<button type="button" class="add ${on ? 'on' : ''}" data-a="take:${id}" aria-label="${f.for === 'swap' ? 'Use' : on ? 'Remove' : 'Add'} ${LIFTS[id][0]}">${f.for === 'swap' ? 'Use' : on ? CHECK : '+'}</button>`}</div>`; }).join('')}
    ${all.length > shown.length ? btn('more', `Show more (${all.length - shown.length} left)`, 'text') : ''}${all.length ? '' : `<p class="none">Nothing matches.${f.for === 'body' ? '' : ' Add it yourself below.'}</p>`}`;
}

// ---------- Screens ----------
const screens = {
  welcome: () => {
    const start = S.start ? btn('go:about', 'Get started', 'yellow') + btn('resume', 'Back to my plan', 'ghost') : btn('go:about', 'Get started', 'yellow');
    return { fig: 'airsquats', html: `<section class="hero"><img src="${HOME_PHOTO}" alt=""><div class="wide"><b class="brand">LiftReady</b><div class="pitch"><h1 tabindex="-1"><span>Warm up right.</span> <span>Lift better.</span></h1><p>A weekly plan and the right warm-up for every workout.</p><div class="cta">${start}</div><p class="free">Free. No sign-up.</p></div></div></section>
    <section class="show"><div class="wide"><svg class="demo" viewBox="0 0 390 350" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A person doing easy squats in a gym">${gym('airsquats')}<g id="person"></g></svg>
      <div class="points"><div><h2>Warm-ups that fit your lifts</h2><p>Squatting today? You get the moves that get you ready to squat, in 4 or 8 minutes.</p></div>
      <div><h2>A plan for your week</h2><p>Take a ready-made plan or tap in your own. We swap lifts around injuries and the gear you have.</p></div>
      <div><h2>Help when something’s sore</h2><p>Tap where it hurts and learn what it could be, and when to see a professional.</p></div></div></div></section>
    <section class="goals"><div class="wide"><h2>Pick your goal</h2><div class="trio">${Object.values(PLANS).map(p => `<div><h3>${p.name}</h3><p>${p.about}</p><b>${p.count} a week</b></div>`).join('')}</div><div class="cta">${btn('go:about', 'Get started', 'main')}${btn('go:story', 'Why I made LiftReady', 'text')}</div><p class="fine left">${WARN.short}</p></div></section>` };
  },

  story: () => ({ html: `${S.setup ? top('options', 'Settings') : top('welcome', 'Back')}${head('My story')}<div class="body tale"><p class="lead">${STORY.open}</p>${STORY.text.map(t => `<p>${t}</p>`).join('')}<p class="lead">${STORY.close}</p><p class="sign">${STORY.name}</p></div>
    <footer>${S.setup ? btn('go:home', 'Back to my plan') : btn('go:about', 'Get started')}</footer>` }),

  about: () => {
    const f = (id, label, unit, max) => `<div class="field"><label for="${id}">${label}</label><div><input id="${id}" data-f="${id}" inputmode="numeric" autocomplete="off" maxlength="${max}" value="${S.about[id]}"><span>${unit}</span></div></div>`;
    return { html: `${steps(1, 'welcome')}${head('About you', 'This stays on your phone.')}<div class="body">
      <div class="two">${f('ft', 'Height', 'ft', 1)}${f('inch', 'Inches', 'in', 2)}${f('lb', 'Weight', 'lb', 3)}${f('age', 'Age', 'yrs', 3)}</div>
      <div class="bmi" id="bmi" aria-live="polite">${bmiBox()}</div>
      <div class="ask"><b class="label">What do you want most?</b><div class="two">${Object.entries(GOALS).map(([k, g]) => pick(`goal:${k}`, g[0], S.goal === k)).join('')}</div><p class="fine left">${S.setup ? 'Your weight is saved in My progress.' : 'We use your goal and age to suggest a plan. Your weight starts your progress chart.'}</p></div></div>
      <footer>${btn('next:about', S.setup ? 'Save' : 'Next')}${S.setup ? '' : btn('skip', 'Skip this', 'text')}</footer>` };
  },

  experience: () => ({ html: `${steps(2, 'about')}${head('How long have you been lifting?', 'This changes what we show you first.')}<div class="body list">
    ${[['New to lifting', 'One recommended plan, with how-to steps and two lighter weeks to start.'], ['Some experience', 'Pick a ready-made plan or add your own.'], ['Lifting for years', 'Add your routine. Short warm-ups, no beginner tips.']].map((o, i) => pick(`exp:${i}`, `<strong>${o[0]}</strong>${o[1]}`, S.exp === i, 'card')).join('')}</div>
    <footer>${btn('next:experience', S.setup ? 'Save' : 'Next', S.exp === null ? 'main off' : 'main')}</footer>` }),

  limits: () => ({ html: `${steps(3, 'experience')}${head('Anything off-limits?', `Tap what’s injured and we’ll swap out lifts that use it.${S.setup ? '' : ' We only ask once.'}`)}<div class="map"><div>${AREAS.slice(0, 4).map(a => pick(`limit:${a}`, a, S.limits.includes(a), 'red')).join('')}</div>${injuryBody()}<div>${AREAS.slice(4).map(a => pick(`limit:${a}`, a, S.limits.includes(a), 'red')).join('')}</div></div>
    <footer>${btn('next:limits', S.setup ? 'Save' : S.limits.length ? 'Next' : 'Nope, I’m good')}<p class="fine">${WARN.short}</p></footer>` }),

  plan: () => {
    const best = bestPlan(), own = btn('go:routine', S.setup && S.mine.some(d => d.length) ? 'My routine' : S.exp === 2 ? 'Add my routine' : 'I have my own routine', S.exp === 2 ? 'main' : S.exp === 1 ? 'outline' : 'text');
    const build = btn('build', 'Build my week', S.exp === 2 ? 'outline' : 'main'), sel = isMine() ? best : S.plan;
    return { html: `${steps(4, 'limits')}${head('Pick your plan', S.exp === 2 ? 'Add your own routine, or use one of these.' : 'We’ll build your week from it.')}<div class="body list tight">
      ${Object.entries(PLANS).map(([k, p]) => pick(`plan:${k}`, `<span class="row"><strong>${p.name}</strong><b>${p.count}</b></span>${p.about}${k === best && S.goal ? '<em>Fits your goal</em>' : k === best && S.exp === 0 ? '<em>Good first plan</em>' : ''}`, sel === k, 'card')).join('')}
      <b class="label">What can you use?</b><div class="three">${[2, 1, 0].map(g => pick(`gear:${g}`, GEAR[g], S.gear === g)).join('')}</div>${warnBox(WARN.plan)}</div>
      <footer class="${S.exp === 1 ? 'two' : ''}">${S.exp === 2 ? own + build : build + own}</footer>` };
  },

  health: () => ({ html: `${top('plan', 'Back')}${head('Quick health check', 'FitReady includes lifting and balance work. Do any of these fit you?')}<div class="body"><ul class="plain"><li>Osteoporosis</li><li>A broken bone in the past year</li><li>Falls, or feeling unsteady</li><li>A heart condition or another health problem</li></ul>${ui.note ? `<p class="stop" role="status">${ui.note}</p>` : ''}</div>
    <footer>${ui.note ? btn('health:ok', 'My doctor said it’s okay') : btn('health:no', 'None of these') + btn('health:yes', 'Yes, at least one', 'outline')}</footer>` }),

  routine: () => { const any = S.mine.some(d => d.length); return { html: `${top('plan', 'Back')}${head('Your routine', 'Tap each day you train. No sets or reps to type.')}<div class="body rows">
    ${S.mine.map((d, i) => `<button type="button" class="day ${d.length ? 'has' : ''}" data-a="edit:${i}"><b>${DAYS[i]}</b><span><strong>${d.length ? myDay(i).name : 'Rest'}</strong>${d.length ? d.map(x => LIFTS[x][0]).join(', ') : 'Tap to add lifts'}</span></button>`).join('')}<b class="label">How do you like to lift?</b><div class="stack">${Object.entries(STYLES).map(([k, t]) => pick(`style:${k}`, t, S.style === k)).join('')}</div></div>
    <footer>${btn('usemine', 'Use my routine', any ? 'main' : 'main off')}</footer>` }; },

  'routine-day': () => {
    const mine = S.mine[ui.day];
    return { html: `${top('routine', 'Your routine')}${head(LONG[ui.day], 'Tap your lifts in the order you do them.')}<div class="body groups">
      ${mine.length ? `<section class="picked"><h2>Your ${LONG[ui.day]}</h2>${mine.map((id, i) => `<div><b>${i + 1}</b><span>${LIFTS[id][0]}</span>${i ? `<button type="button" class="round" data-a="up:${i}" aria-label="Move ${LIFTS[id][0]} up"><svg width="24" height="24" viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>` : ''}<button type="button" class="round" data-a="lift:${id}" aria-label="Remove ${LIFTS[id][0]}"><svg width="24" height="24" viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`).join('')}</section>` : ''}
      <div class="two">${btn('find:day', 'Search all exercises', 'outline')}${btn('go:own', 'Add your own', 'outline')}</div>
      ${Object.keys(S.custom).length ? `<section><h2>Yours</h2><div class="chips">${Object.keys(S.custom).map(id => pick(`lift:${id}`, LIFTS[id][0], mine.includes(id))).join('')}</div></section>` : ''}
      ${PICKER.map(([t, ids]) => `<section><h2>${t}</h2><div class="chips">${ids.map(id => pick(`lift:${id}`, LIFTS[id][0], mine.includes(id))).join('')}</div></section>`).join('')}</div>
      <footer class="stick">${btn('go:routine', 'Done')}</footer>` };
  },

  find: () => {
    const f = ui.find; if (!f) return screens[S.setup ? 'home' : 'routine']();
    const back = { day: ['routine-day', LONG[ui.day]], swap: [f.back, 'Back'], body: ['muscles', 'Body map'] }[f.for];
    return { ...openFig(), html: `${top(...back)}${head(f.for === 'swap' ? `Swap ${sentence(LIFTS[f.orig][0])}` : 'Exercises', f.for === 'swap' ? (S.plan === 'fit' ? 'FitReady keeps to gentler choices.' : 'Closest matches come first. They fit your gear and off-limits areas.') : f.for === 'day' ? 'Tap + to add. Tap a name to see what it works.' : 'Tap a name to see what it works.')}
      <div class="body"><div class="field"><label for="q">Search</label><div><input id="q" type="search" autocomplete="off" maxlength="40" placeholder="Like curl or bench" value="${f.q}"></div></div>
      <div class="field"><label for="fm">Muscle</label><div><select id="fm"><option value="">All muscles</option>${Object.entries(MUSCLE).filter(([k]) => k !== 'neck').map(([k, m]) => `<option value="${k}"${f.m === k ? ' selected' : ''}>${m[0]}</option>`).join('')}</select></div></div>
      <div id="results" class="lifts">${results()}</div></div>
      <footer>${f.for === 'body' ? '' : btn('go:own', 'Add your own exercise', 'outline')}</footer>` };
  },

  own: () => {
    const o = ui.own, swap = ui.find && ui.find.for === 'swap', list = Object.entries(S.custom), cardio = o.kind === 'c';
    return { html: `${top(swap ? 'find' : 'routine-day', 'Back')}${head('Add your own', 'Name it and pick the muscle, so we can match your warm-up.')}<div class="body groups">
      <div class="field"><label for="ownname">Name</label><div><input id="ownname" autocomplete="off" maxlength="40" value="${cleanName(o.name)}"></div></div>
      <section><h2>What kind?</h2><div class="chips">${Object.entries(KINDS).map(([k, t]) => pick(`kind:${k}`, t, o.kind === k)).join('')}</div></section>
      <section><h2>${cardio ? 'What does it use most?' : 'Main muscle'}</h2><div class="chips">${Object.entries(MUSCLE).filter(([k]) => cardio ? ['quads', 'shoulders'].includes(k) : k !== 'neck').map(([k, m]) => pick(`muscle:${k}`, cardio ? { quads: 'Legs', shoulders: 'Arms' }[k] : m[0], o.muscle === k)).join('')}</div></section>
      ${ui.note ? `<p role="status"><b>${ui.note}</b></p>` : ''}
      ${list.length ? `<section class="picked"><h2>Your exercises</h2>${list.map(([id, c]) => `<div><span>${c[0]}</span><button type="button" class="link" data-a="forget:${id}">Delete</button></div>`).join('')}</section>` : ''}</div>
      <footer class="stick">${btn('saveown', swap ? 'Save and use it' : `Add to ${LONG[ui.day]}`)}</footer>` };
  },

  muscles: () => {
    const m = ui.muscle, plan = week(), sets = {};
    plan.forEach((n, i) => { if (n !== null) liftsFor(n, i).forEach(l => { const k = l.sets === 1 ? 3 : l.sets; WORKS[l.id][0].forEach(x => { sets[x] = (sets[x] || 0) + k; }); WORKS[l.id][1].forEach(x => { sets[x] = (sets[x] || 0) + k / 2; }); }); });
    const heat = x => m ? (x === m ? 3 : 0) : !sets[x] ? 0 : sets[x] < 5 ? 1 : sets[x] < 10 ? 2 : 3, days = m ? plan.map((n, i) => n !== null && liftsFor(n, i).some(l => WORKS[l.id][0].includes(m)) ? LONG[i] : 0).filter(Boolean) : [];
    const mine = m ? [...new Set(plan.flatMap((n, i) => n === null ? [] : liftsFor(n, i).filter(l => WORKS[l.id][0].includes(m)).map(l => LIFTS[l.id][0])))] : [];
    return { html: `${top()}${head('Body map', 'Tap a muscle to learn about it.')}<div class="body mapwrap">${turnBody()}${body(ui.side, { tone: heat, tap: 'm', cls: 'big', label: `Muscles, ${ui.side}` })}
      ${m ? `<section class="card muscle" aria-live="polite"><strong>${MUSCLE[m][0]}</strong><p>${MUSCLE[m][1]}</p><p><b>Your week:</b> ${days.length ? `${mine.join(', ')} on ${days.join(' and ')}` : 'no main lift for it this week'}.</p></section>
        <div class="two">${m === 'neck' ? '' : btn(`find:body:${m}`, 'Exercises', 'outline')}${btn(`soreat:${m}`, 'It’s sore', 'outline')}</div>${btn('m:', 'Show my whole week', 'text')}`
      : `<div class="key" ><i class="t0"></i><i class="t1"></i><i class="t2"></i><i class="t3"></i><span>Stronger color means more sets this week</span></div>`}
      <details><summary>Pick from a list</summary><div class="chips">${Object.entries(MUSCLE).map(([k, x]) => pick(`m:${k}`, x[0], m === k)).join('')}</div></details></div><footer></footer>` };
  },

  shared: () => { const p = ui.incoming; return !p ? screens.home() : { html: `${head('A friend shared a plan', planName(p.plan) === 'My routine' ? 'It’s their own routine.' : PLANS[p.plan].about)}<div class="body rows">${(p.plan === 'mine' ? p.mine.map(d => d.length ? d.map(x => LIFTS[x][0]).join(', ') : null) : PLANS[p.plan].week.map(n => n === null ? null : PLANS[p.plan].days[n].name)).map((t, i) => `<div class="day ${t ? 'has' : ''}"><b>${DAYS[i]}</b><span><strong>${t || 'Rest'}</strong></span></div>`).join('')}${S.setup ? '<p class="fine">Using it replaces your current plan. Your off-limits areas still count.</p>' : ''}</div>
    <footer>${btn('accept', 'Use this plan')}${btn('decline', S.setup ? 'Keep my plan' : 'Start without it', 'text')}</footer>` }; },

  home: () => {
    const t = todayIdx(), w = week(), n = w[t], done = isDone(t), lifts = n === null ? [] : liftsFor(n), info = n === null ? null : dayInfo(n);
    const nextAt = [1, 2, 3, 4, 5, 6, 7].find(k => (t + k < 7 ? w[t + k] : baseWeek()[(t + k) % 7]) !== null);
    const nextDay = nextAt && dayInfo(t + nextAt < 7 ? w[t + nextAt] : baseWeek()[(t + nextAt) % 7]);
    const next = nextDay ? `Next: ${nextDay.name}, ${nextAt === 1 ? 'tomorrow' : LONG[(t + nextAt) % 7]}` : '';
    const title = done ? 'Nice work' : info ? info.name : 'Rest day';
    let main;
    if (done) main = `<p>Today’s workout is done. ${next}</p>${btn('mobility', '5-minute mobility', 'ghost')}`;
    else if (!info) main = `<p>${next}</p>${btn('mobility', '5-minute mobility', 'yellow tall')}`;
    else if (!lifts.length) main = `${resting(t).length ? `<p>Everything today uses muscles you’re resting. Take the day off, or train anyway.</p>${btn('unrest', 'Stop resting them', 'yellow tall')}` : `<p>So many areas are off-limits that there’s nothing safe to suggest. Rest up, and check with a doctor or physical therapist.</p>${btn('go:limits', 'Change off-limits areas', 'yellow tall')}`}`;
    else main = `<p>${lifts.map((l, i) => i ? sentence(LIFTS[l.id][0]) : LIFTS[l.id][0]).join(', ')}</p><div class="two" role="group" aria-label="Warm-up length">${pick('len:0', 'Quick, 4 min', !S.full, 'onblue')}${pick('len:1', 'Full, 8 min', S.full, 'onblue')}</div>${btn('warm', entry(t) && entry(t).warm ? 'Warm up again' : 'Start warm-up', entry(t) && entry(t).warm ? 'ghost' : 'yellow tall')}${entry(t) && entry(t).warm ? btn('go:lifts', 'Keep lifting', 'yellow tall') : ''}`;
    const pic = photo || HOME_PHOTO;
    return { cls: 'home', html: `<section class="today ${photo ? 'pic own' : pic ? 'pic' : ''}">${pic ? `<img class="photo" src="${pic}" alt="">` : `<svg class="plate" viewBox="0 0 300 300" aria-hidden="true">${plate(148, 146, 136, ...RED_PLATE)}</svg>`}<nav><div><b class="brand">LiftReady</b><span class="planname">${planName(S.plan)}</span></div><button type="button" class="round" data-a="go:options" aria-label="Settings"><svg width="26" height="26" viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg></button></nav>
      <div class="say"><b>${LONG[t]}</b><h1 tabindex="-1" class="${title.split(' ').length > 2 ? 'long' : ''}">${title}</h1>${main}</div></section>
      <section class="under"><div class="dots" role="img" aria-label="${DAYS.map((d, i) => `${d} ${isDone(i) ? 'done' : w[i] === null ? 'rest' : 'workout'}`).join(', ')}">${DAYS.map((d, i) => `<span class="${i === t ? 'now' : ''}">${d[0]}<i class="${isDone(i) ? 'done' : w[i] === null ? 'rest' : ''}">${isDone(i) ? CHECK : ''}</i></span>`).join('')}</div>
      <div class="two">${btn('go:week', 'My week', 'outline')}${btn('go:progress', 'My progress', 'outline')}${btn('muscles', 'Body map', 'outline')}${btn('sore', 'Something sore?', 'outline')}</div></section>` };
  },

  warmup: () => {
    const n = week()[todayIdx()], mob = ui.mode === 'mob';
    if (!mob && n === null) return screens.home();
    const all = mob ? mobilitySteps() : warmSteps(n), i = Math.min(ui.step, all.length - 1), s = all[i], m = MOVES[s.id];
    const how = m ? m[2] : s.how, why = s.why || (m ? m[3] : '');
    return { fig: s.id, html: `<div class="yellowtop"><b>${mob ? 'Mobility' : 'Move'} ${i + 1} of ${all.length}</b><button type="button" class="link" data-a="go:home">Leave</button></div>
      <svg class="fig" viewBox="0 0 390 350" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${m ? m[0] : 'Weight plates'}">${gym(m ? s.id : '')}${m ? '<g id="person"></g>' : plate(255, 200, 104, '#1a3fc4', '#12298a', '#8fa5f0') + plate(150, 176, 130, ...RED_PLATE)}</svg>
      <div class="body move">${h1(m ? m[0] : `Practice sets: ${sentence(s.practice)}`)}<b class="dose">${s.dose}</b><p>${how}${why ? ' ' + why : ''}</p>${s.id === 'pullapart' ? '<button type="button" class="link swapmove" data-a="noband">No band? Swap this move</button>' : ''}${S.plan === 'fit' && m ? '<p class="safe">Stay near a sturdy chair or wall.</p>' : ''}</div>
      <footer class="nav"><button type="button" class="btn outline" data-a="step:-1">Back</button><button type="button" class="btn main" data-a="step:1">${i === all.length - 1 ? (mob ? 'Finish' : 'Start lifting') : 'Next'}</button></footer>` };
  },

  lifts: () => {
    const t = todayIdx(), n = week()[t]; if (n === null) return screens.home();
    const lifts = liftsFor(n), e = entry(t) || {}, ck = e.ck || [], fit = S.plan === 'fit'; let g = '';
    return { ...openFig(), cls: fit ? 'fit' : '', html: `<div class="bar ${fit ? 'yel' : ''}"><button type="button" class="link" data-a="go:home">${BACK}Home</button><span>${planName(S.plan)}</span>${h1(dayInfo(n).name)}<b>${lifts.filter(l => ck.includes(l.id)).length} of ${lifts.length} done</b></div>
      <div class="body lifts">${lighter() ? '<p class="lightnote">Lighter week. Fewer sets, easy weight.</p>' : ''}
      ${lifts.map(l => { const on = ck.includes(l.id), x = LIFTS[l.id], open = ui.open === l.id, gh = l.group && l.group !== g ? `<h2>${g = l.group}</h2>` : ''; return `${gh}<div class="lift"><button type="button" class="check" data-a="check:${l.id}" aria-pressed="${on}" aria-label="${x[0]} done">${CHECK}</button><div><button type="button" class="name" data-a="how:${l.id}" aria-expanded="${open}"><strong>${x[0]}</strong><b>${dose(l)}</b></button><p>${tip(l)}</p>${l.note ? `<p class="swap">${l.note}</p>` : ''}${open ? liftInfo(l.id, swapBtns(n, l)) : ''}</div></div>`; }).join('')}
      <p class="fine left">Tap a lift’s name to see how to do it, what it works, or to swap it. ${WARN.lifts}${isMine() ? ' Sets and reps are suggestions, so use your own if you have them.' : ''}</p>
      ${S.plan === 'sc' ? `<button type="button" class="switch" role="switch" aria-checked="${S.season}" data-a="season"><span><strong>In season</strong>Two short lifting days a week</span><i></i></button>` : ''}${whyBox()}</div>
      <footer>${btn('finish', fit ? 'Finish' : 'Finish workout')}</footer>` };
  },

  week: () => {
    const t = todayIdx(), can = slide(), o = S.over && S.over.wk === dateOf(0) ? S.over : null;
    return { html: `${top()}${head('My week', planName(S.plan))}<div class="body rows">${weekRows(week()).map(r => `<button type="button" class="day ${r.n === null ? '' : 'has'} ${r.i === t ? 'now' : ''}" data-a="day:${r.i}"><b>${DAYS[r.i]}</b><span><strong>${r.t}</strong>${isDone(r.i) ? 'Done' : r.s}</span>${isDone(r.i) ? CHECK : ''}</button>`).join('')}${o ? `<p class="fine left" role="status">${o.note}</p>` : ''}${ui.sure ? `<div class="stopbox"><p>This replaces the routine you made before.</p><div class="two">${btn('editplan:yes', 'Replace it', 'danger')}${btn('keep', 'Keep it', 'outline')}</div></div>` : btn(isMine() ? 'go:routine' : 'editplan', isMine() ? 'Edit my routine' : 'Make this plan my own', 'text')}</div>
      <footer class="two">${o ? btn('undo', 'Undo') : btn('slide', 'Slide a day', can ? 'main' : 'main off')}${btn('go:share', 'Share my plan', 'yellow')}</footer>` };
  },

  day: () => {
    const i = ui.day, t = todayIdx(), n = week()[i]; if (n === null || n === undefined) return screens.week();
    return { ...openFig(), html: `${top('week', 'My week')}${head(dayInfo(n).name, LONG[i])}<div class="body lifts">${liftsFor(n, i).map(l => `<div class="lift"><div><button type="button" class="name" data-a="how:${l.id}" aria-expanded="${ui.open === l.id}"><strong>${LIFTS[l.id][0]}</strong><b>${dose(l)}</b></button>${l.note ? `<p class="swap">${l.note}</p>` : ''}${ui.open === l.id ? liftInfo(l.id, swapBtns(n, l)) : ''}</div></div>`).join('')}<p class="fine left">Tap a lift’s name to see how to do it, what it works, or to swap it. ${WARN.lifts}</p></div>
      <footer>${i === t ? btn('go:home', 'Go to today') : !isDone(i) && !isDone(t) ? btn(`swapday:${i}`, 'Do this today') : ''}</footer>` };
  },

  share: () => ({ html: `${top('week', 'My week')}${head('Share my plan', 'Your friend gets the plan only. Your body info, injuries and check marks stay private.')}<div class="body"><pre>${planText()}</pre>${framed ? '<p class="fine left">Share links will work once LiftReady is on its own web address. For now you can copy the plan as text.</p>' : ''}${ui.copied ? `<p role="status"><b>${ui.copied}</b></p>` : ''}</div>
    <footer>${framed ? '' : btn('copy:link', 'Copy link')}${btn('copy:text', 'Copy as text', framed ? 'main' : 'outline')}</footer>` }),

  sore: () => {
    const q = (k, title, list) => `<section><h2>${title}</h2><div class="chips">${list.map((x, i) => pick(`sore:${k}:${i}`, x, ui.sore[k] === x)).join('')}</div></section>`, s = ui.sore;
    const chest = s.a === 'Chest' && s.b && (!['Sore', 'Tight'].includes(s.b) || !!s.c && s.c !== 'The day after'), stop = ['Sharp', 'Numb or tingling'].includes(s.b);
    return { html: `${top()}${head('Something sore?', 'Show us where, then two quick taps.')}<div class="body groups"><section class="mapwrap"><h2>Where is it?${s.a ? ` <em>${s.a}</em>` : ''}</h2>${turnBody()}${body(ui.side, { tone: m => MUSCLE[m][0] === s.a ? 3 : 0, tap: 'at', joints: BIG, on: k => k === s.a, cls: 'big sorefig', label: `Tap where it hurts, ${ui.side}` })}<p class="fine">Tap a muscle, or a circle for a joint.</p><details${ui.list ? ' open' : ''}><summary data-a="list">Pick from a list</summary><div class="chips">${SORE_WHERE.map((x, i) => pick(`sore:a:${i}`, x, s.a === x)).join('')}</div></details></section>${q('b', 'What does it feel like?', SORE_FEEL)}${q('c', 'When does it happen?', SORE_WHEN)}</div>
      <footer class="${chest || stop || s.a && s.b && s.c ? 'stick' : ''}">${chest ? '<p class="stop" role="status">Stop training. Chest pain or pressure can be your heart. If it’s happening now, or comes with trouble breathing, sweating or arm or jaw pain, call 911. If not, see a doctor before you train again.</p>'
        : `${stop ? `<p class="stop" role="status">Stop training this area for now.${s.a && SORE[s.a][s.b === 'Sharp' ? 'sharp' : 'numb'] ? ' ' + SORE[s.a][s.b === 'Sharp' ? 'sharp' : 'numb'] : ''}</p>` : ''}${btn('go:explained', 'See what it could be', s.a && s.b && s.c ? 'main' : 'main off')}`}</footer>` };
  },

  explained: () => {
    const { a, b, c } = ui.sore; if (!a || !b || !c) return screens.sore();
    if (a === 'Chest' && (!['Sore', 'Tight'].includes(b) || c !== 'The day after')) return screens.sore();
    const x = SORE[a], stop = ['Sharp', 'Numb or tingling'].includes(b), muscle = MUSCLES.includes(a), many = /s$/.test(a) || a === 'Abs', all = c === 'All the time';
    const say = t => t.replace(/{Your}/g, `Your ${sentence(a)}`).replace(/{it}/g, many ? 'they' : 'it').replace(/{is}/g, many ? 'are' : 'is').replace(/{s}/g, many ? '' : 's').replace(/{them}/g, many ? 'them' : 'it');
    const [t, why, todo] = (!muscle && ANSWERS[b].joint && ANSWERS[b].joint[0] === c ? ANSWERS[b].joint.slice(1) : ANSWERS[b][c]).map(say);
    const here = x[{ Sore: 'load', Achy: 'load', Tight: 'tight', Weak: 'weak', Pinching: 'pinch', Sharp: 'sharp', 'Numb or tingling': 'numb' }[b]];
    const m = Object.keys(MUSCLE).find(k => MUSCLE[k][0] === a), rested = m && resting(todayIdx()).includes(m), calm = !stop && !(all && ['Achy', 'Weak', 'Pinching'].includes(b)), rest = m && m !== 'neck' && MUSCLE[m][0] !== 'Shins' && !stop;
    const area = SPOTS[a], off = area && S.limits.includes(area), sec = (h, p) => `<section><h2>${h}</h2><p>${p}</p></section>`;
    const n = week()[todayIdx()], hits = n === null || isDone(todayIdx()) ? [] : liftsFor(n).filter(l => m ? WORKS[l.id][0].includes(m) : LIFTS[l.id][3].split(' ').includes(area)).map((l, i) => i ? sentence(LIFTS[l.id][0]) : LIFTS[l.id][0]);
    const moves = calm && (b !== 'Pinching') ? x.moves.filter(k => !MOVES[k][4].split(' ').some(z => S.limits.includes(z)) && !(S.plan === 'fit' && ['openers', 'anklerocks'].includes(k))) : [], shown = moves.includes(ui.move) ? ui.move : moves[0];
    return { ...(shown ? { fig: shown } : {}), html: `<div class="bar ${stop ? 'red' : ''}"><button type="button" class="link" data-a="go:sore">${BACK}Back</button><b>${a}, ${sentence(b)}, ${sentence(c)}</b>${h1(t)}</div><div class="body groups">${warnBox(WARN.sore)}${m ? `<div class="works">${body('front', { tone: k => k === m ? 3 : 0, cls: 'sorefig' })}${body('back', { tone: k => k === m ? 3 : 0, cls: 'sorefig' })}<p><b>${a}</b>${MUSCLE[m][1]}</p></div>` : ''}
      ${sec('What it could be', `${here} ${why}`)}${sec('What to do today', `${todo}${stop || all && !calm ? '' : ' ' + x.fix}`)}
      ${hits.length ? `<section class="note"><h2>In your workout today</h2><p>${hits.join(', ').replace(/, ([^,]*)$/, ' and $1')} ${hits.length > 1 ? 'work' : 'works'} this area${hits.length > 1 ? ' the most' : ''}. ${stop || !calm ? `Skip ${hits.length > 1 ? 'them' : 'it'}.` : `Go lighter on ${hits.length > 1 ? 'them' : 'it'}, or swap ${hits.length > 1 ? 'them' : 'it'} out below.`}</p></section>` : ''}
      ${shown ? `<section><h2>Easy moves to try</h2><p>They should feel good. Stop if they hurt.</p><div class="two">${moves.map(k => pick(`trymove:${k}`, MOVES[k][0], k === shown)).join('')}</div><svg class="clip" viewBox="0 0 390 350" role="img" aria-label="${MOVES[shown][0]}, moving">${gym(shown)}<g id="person"></g></svg><p><b>${MOVES[shown][1] ? MOVES[shown][1] + '. ' : ''}</b>${MOVES[shown][2]}</p></section>` : ''}
      <section class="help"><h2>When to get help</h2><p>${stop ? 'See a doctor or physical therapist before you train it again. Get care right away if you can’t move it or put weight on it, if numbness is spreading or in your groin, or if there’s major swelling or sudden weakness.' : `${calm ? HELP[c] : 'Book a visit this week, even if it’s mild. Go sooner if it wakes you up at night or you have a fever.'} Get care right away for major swelling, sudden weakness or dark urine.`}${WATCH[a] ? ' ' + WATCH[a] : ''}</p></section>
      <p class="fine left">Read more: <a href="${x.src[1]}" target="_blank" rel="noopener">${x.src[0]}</a></p>
      ${rest ? btn(rested ? 'unrest' : `restm:${m}`, rested ? 'Resting it. Tap to undo' : `Rest your ${sentence(a)} today and tomorrow`, 'outline') : ''}
      ${area ? btn(`rest:${area}`, off ? `${area} lifts are swapped out` : `${rest ? 'Injured? ' : ''}Swap out ${area.toLowerCase()} lifts until you change it`, off ? 'outline off' : 'outline') : ''}</div>
      <footer>${btn('go:home', 'Got it')}<p class="fine">General info, not a diagnosis.</p></footer>` };
  },

  mobility: () => {
    const all = CHECKS.filter(k => !S.limits.includes(k.area)), last = S.checks[S.checks.length - 1], ago = last ? daysSince(last.d) : 0, full = all.length && all.every(k => ui.test[k.id] !== undefined);
    return { html: `${top('options', 'Settings')}${head('Mobility check', 'Do it about once a month. If your two sides differ, pick the tighter one. Stop if anything hurts.')}<div class="body groups">
      ${all.map(k => `<section><h2>${k.name}</h2><p>${k.how}</p><b>${k.ask}</b><div class="chips">${k.a.map((x, i) => pick(`test:${k.id}:${i}`, x, ui.test[k.id] === i)).join('')}</div></section>`).join('') || '<p>Your off-limits areas cover all three tests, so skip this for now.</p>'}
      ${S.checks.length ? `<section><h2>Your progress</h2>${[...S.checks].reverse().slice(0, 6).map(c => `<div class="past"><b>${parse(c.d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</b>${CHECKS.filter(k => c[k.id] !== undefined).map(k => `<span>${k.name}<i aria-label="${c[k.id] + 1} of 3">${[0, 1, 2].map(i => `<u class="${i <= c[k.id] ? 'on' : ''}"></u>`).join('')}</i></span>`).join('')}</div>`).join('')}<p class="fine left">${ago === 0 ? 'Saved today.' : `Last check: ${ago} ${ago === 1 ? 'day' : 'days'} ago.`}</p></section>` : ''}</div>
      <footer>${all.length ? btn('savetest', 'Save my check', full ? 'main' : 'main off') : ''}</footer>` };
  },

  progress: () => {
    const doneIn = k => DAYS.filter((_, i) => { const e = S.log[iso(addDays(monday(), i - 7 * k))]; return e && e.done; }).length;
    const total = Object.values(S.log).filter(e => e.done).length, plan = week().filter(n => n !== null).length, weeks = [5, 4, 3, 2, 1, 0].map(doneIn), now = weeks[5];
    const w = S.weights, last = w[w.length - 1], diff = w.length > 1 ? last.lb - w[0].lb : 0, day = d => parse(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { html: `${top()}${head('My progress', S.goal ? `Your goal: ${GOALS[S.goal][0].toLowerCase()}` : '')}<div class="body groups">
      <section><h2>Workouts</h2><div class="stats"><div><strong>${now} of ${plan}</strong>this week</div><div><strong>${total}</strong>all time</div></div>
        <div class="bars" role="img" aria-label="Workouts per week, last six weeks: ${weeks.join(', ')}">${weeks.map((n, i) => `<span><b>${n || ''}</b><i style="height:${n ? n / 7 * 5.5 + .4 : .25}rem" class="${n ? 'on' : ''}"></i>${i === 5 ? 'Now' : day(iso(addDays(monday(), -7 * (5 - i))))}</span>`).join('')}</div>
        ${total ? '' : '<p>Finish a workout and it shows up here.</p>'}</section>
      <section><h2>Weight</h2>${last ? `<p><b>${last.lb} lb</b> on ${day(last.d)}.${w.length > 1 ? ` ${diff ? `${diff > 0 ? 'Up' : 'Down'} ${Math.abs(diff)} lb` : 'No change'} since ${day(w[0].d)}.` : ' Add another in a week or two to see a line.'}</p>` : ''}${w.length > 1 ? weightLine(w) : ''}
        <div class="weigh"><div class="field"><label for="weigh">Today’s weight</label><div><input id="weigh" inputmode="numeric" autocomplete="off" maxlength="3"><span>lb</span></div></div>${btn('weigh', 'Save', 'main')}</div>${ui.note ? `<p role="status"><b>${ui.note}</b></p>` : ''}
        <p class="fine left">Optional. Weight moves a few pounds day to day, and gaining muscle can make it go up.</p></section>
      <section><h2>Mobility</h2>${btn('testopen', S.checks.length ? 'Do this month’s check' : 'Try the mobility check', 'outline')}</section></div>` };
  },

  options: () => {
    const row = (act, t, v) => `<button type="button" class="opt" data-a="${act}"><strong>${t}</strong><span>${v}</span></button>`;
    const sw = (act, t, v, on) => `<button type="button" class="switch" role="switch" aria-checked="${on}" data-a="${act}"><span><strong>${t}</strong>${v}</span><i></i></button>`;
    const back = !!S.light && daysSince(S.light) < 14;
    return { html: `${top()}${head('Settings')}<div class="body opts">
      <div class="opt looks"><strong>Look</strong><div class="three">${[['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']].map(([k, t]) => pick(`look:${k}`, t, S.look === k)).join('')}</div><span>${S.look === 'auto' ? 'Matches your phone or computer' : ''}</span></div>
      ${row('go:plan', 'Plan', planName(S.plan) + (isMine() ? '' : `, ${GEAR[S.gear].toLowerCase()}`))}${row('go:limits', 'Off-limits areas', S.limits.join(', ') || 'None')}${row('go:experience', 'Experience', ['New to lifting', 'Some experience', 'Lifting for years'][S.exp] || 'Not set')}${row('go:about', 'About you', 'Height, weight, age and goal')}${row('testopen', 'Monthly mobility check', 'Ankles, hips and shoulders')}
      ${sw('comeback', 'Comeback mode', back ? `${14 - daysSince(S.light)} lighter days left` : 'Two lighter weeks after time off', back)}${S.plan === 'sc' ? sw('season', 'In season', 'Two short lifting days a week', S.season) : ''}${sw('explain', 'Show explanations', 'Short “why” notes on workout days', S.explain)}
      ${isMine() || S.gear === 2 ? sw('band', 'I have a band', 'Turn off for warm-ups with no band', S.band) : ''}
      <div class="opt pics"><strong>Home picture</strong><span>${photo ? 'Using your picture' : 'Use your own picture as the background'}</span><div class="two"><label class="btn outline">${photo ? 'Change' : 'Choose picture'}<input type="file" accept="image/*" id="photo"></label>${photo ? btn('nophoto', 'Remove', 'outline') : ''}</div>${ui.photoNote ? `<p role="status">${ui.photoNote}</p>` : ''}</div>
      <div class="opt looks"><strong>Body on the map</strong><div class="two">${pick('shape:a', 'Body 1', S.shape !== 'b')}${pick('shape:b', 'Body 2', S.shape === 'b')}</div></div>
      ${row('go:story', 'My story', 'Why I made LiftReady')}
      ${row('replay', 'See the first screens again', 'Go through the questions from the start. Nothing is erased.')}
      ${ui.sure ? `<div class="stopbox"><p>This erases your plan, answers and check marks on this phone.</p><div class="two">${btn('wipe', 'Erase it', 'danger')}${btn('keep', 'Keep it', 'outline')}</div></div>` : btn('askwipe', 'Erase everything', 'text')}
      <p class="fine">Everything is saved in this browser only. ${WARN.short}</p></div>` };
  },
};

// ---------- Actions ----------
const go = name => { if (location.hash === '#' + name) show(true); else location.hash = name; };
const mark = (i, o) => { const k = dateOf(i); S.log[k] = { ...S.log[k], ...o }; };
function finishSetup() {
  // Someone replaying the first screens keeps their start date if the plan is the same
  const same = S.start && S.was === S.plan;
  Object.assign(S, { setup: true, was: null }, same ? {} : { start: iso(new Date()), over: null });
  ui.incoming = null; save(); go('home');
}
const after = here => { // where "Next" goes during setup, or back to Settings later
  if (S.setup) return go('options');
  if (here === 'limits' && ui.incoming) return usePlan(ui.incoming);
  go({ about: 'experience', experience: 'limits', limits: 'plan' }[here]);
};
function usePlan(p) {
  if (p.plan === 'fit' && !S.health) { ui.pending = p; ui.note = ''; return go('health'); }
  if (p.custom) { S.custom = { ...S.custom, ...p.custom }; const { custom, ...rest } = p; p = rest; }
  Object.assign(S, p); finishSetup();
}
const act = {
  go: x => { ui.note = ''; ui.open = null; ui.why = false; ui.sure = false; ui.copied = ''; ui.photoNote = ''; if (x === 'explained' && !(ui.sore.a && ui.sore.b && ui.sore.c)) return; go(x); },
  next: x => {
    if (x === 'experience' && S.exp === null) return;
    if (x === 'about') { logWeight(S.about.lb); if (!S.start) S.plan = bestPlan(); }
    after(x);
  },
  goal: g => { S.goal = S.goal === g ? null : g; },
  weigh: () => {
    const v = document.getElementById('weigh').value;
    if (!goodWeight(v)) { ui.note = 'Type your weight in pounds, like 165.'; return; }
    ui.note = ''; S.about.lb = String(+v); logWeight(v);
  },
  skip: () => { S.about = fresh().about; save(); after('about'); },
  exp: i => { S.exp = +i; S.explain = S.exp !== 2; S.full = false; },
  limit: a => { S.limits = S.limits.includes(a) ? S.limits.filter(x => x !== a) : [...S.limits, a]; },
  plan: p => { ui.choice = p; if (!S.setup) S.plan = p; },
  gear: g => { S.gear = +g; },
  build: () => usePlan({ plan: ui.choice || (isMine() ? bestPlan() : S.plan) }),
  health: a => {
    if (a === 'yes') { ui.note = 'Check with your doctor before you start FitReady. Your answers are saved, so you can close this and come back.'; return; }
    S.health = a; ui.note = ''; const p = ui.pending || { plan: 'fit' }; ui.pending = null; usePlan(p);
  },
  edit: i => { ui.day = +i; go('routine-day'); },
  lift: id => { const d = S.mine[ui.day]; S.mine[ui.day] = d.includes(id) ? d.filter(x => x !== id) : [...d, id]; if (isMine()) S.over = null; },
  up: i => { const d = S.mine[ui.day]; [d[i - 1], d[i]] = [d[i], d[i - 1]]; },
  style: k => { S.style = k; },
  side: x => { ui.side = x; },
  shape: x => { S.shape = x; },
  m: x => { ui.muscle = x && x !== ui.muscle ? x : null; if (ui.muscle) showSide(x); },
  muscles: () => { ui.muscle = null; go('muscles'); },
  soreat: m => { ui.sore = { a: MUSCLE[m][0] }; go('sore'); },
  at: x => { ui.sore.a = Object.hasOwn(MUSCLE, x) ? MUSCLE[x][0] : x; },
  trymove: k => { ui.move = k; },
  list: () => { ui.list = !ui.list; },
  restm: m => { const now = resting(todayIdx()); S.rest = { d: iso(new Date()), m: [...new Set([...now, m])] }; },
  unrest: () => { S.rest = null; },
  find: (k, m) => { ui.open = null; ui.find = { for: k, q: '', m: m || null }; go('find'); },
  more: () => { ui.find.more = (ui.find.more || 30) + 60; },
  swapout: (n, orig, id) => { ui.open = null; ui.find = { for: 'swap', q: '', m: WORKS[id][0][0], n: +n, orig: isMine() ? id : orig, back: location.hash.slice(1) }; go('find'); },
  unswap: (n, orig) => { const k = `${S.plan}:${n}`, { [orig]: gone, ...rest } = S.swaps[k] || {}; S.swaps = { ...S.swaps, [k]: rest }; ui.open = null; },
  take: id => {
    const f = ui.find;
    if (f.for === 'day') return act.lift(id);
    if (isMine()) S.mine[f.n] = S.mine[f.n].map(x => x === f.orig ? id : x);
    else { const k = `${S.plan}:${f.n}`; S.swaps = { ...S.swaps, [k]: { ...S.swaps[k], [f.orig]: id } }; }
    ui.open = null; ui.find = null; go(f.back);
  },
  kind: k => { ui.own.kind = k; if (k === 'c' && !['quads', 'shoulders'].includes(ui.own.muscle)) ui.own.muscle = null; ui.note = ''; },
  muscle: m => { ui.own.muscle = m; ui.note = ''; },
  saveown: () => {
    const o = ui.own, name = cleanName(o.name);
    if (!name || !o.muscle) { ui.note = name ? 'Pick the muscle it works most.' : 'Give it a name first.'; return; }
    const made = useCustom({ a: [name, o.muscle, o.kind] }), id = Object.keys(made)[0];
    S.custom = { ...S.custom, ...made }; ui.own = { name: '', muscle: null, kind: 'b' }; ui.note = '';
    if (ui.find && ui.find.for === 'swap') return act.take(id);
    if (!S.mine[ui.day].includes(id)) act.lift(id);
    go('routine-day');
  },
  forget: id => {
    const { [id]: gone, ...rest } = S.custom; S.custom = rest;
    S.mine = S.mine.map(d => d.filter(x => x !== id));
    S.swaps = Object.fromEntries(Object.entries(S.swaps).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([, x]) => x !== id))]));
    if (isMine() && !S.mine.some(d => d.length)) S.plan = bestPlan();
    delete LIFTS[id]; delete WORKS[id]; delete MY_DOSE[id];
  },
  editplan: yes => {
    if (S.mine.some(d => d.length) && !yes) { ui.sure = true; return; }
    const w = baseWeek(), days = w.map((n, i) => n === null ? [] : dayInfo(n).lifts.map(([id]) => swapsFor(n)[id] || id));
    S.mine = days.map(d => [...new Set(d)].filter(id => Object.hasOwn(LIFTS, id))); ui.sure = false; go('routine');
  },
  usemine: () => { if (S.mine.some(d => d.length)) usePlan({ plan: 'mine' }); },
  accept: () => { if (S.setup) usePlan(ui.incoming); else go('about'); },
  decline: () => { ui.incoming = null; go(S.setup ? 'home' : 'welcome'); },
  len: v => { S.full = v === '1'; },
  warm: () => { ui.mode = 'warm'; ui.step = 0; go('warmup'); },
  mobility: () => { ui.mode = 'mob'; ui.step = 0; go('warmup'); },
  step: d => {
    const n = week()[todayIdx()], len = ui.mode === 'mob' ? mobilitySteps().length : warmSteps(n).length;
    ui.step += +d;
    if (ui.step < 0) { ui.step = 0; return go('home'); }
    if (ui.step >= len) {
      ui.step = 0;
      if (ui.mode === 'mob') { mark(todayIdx(), { mob: true }); return go('home'); }
      mark(todayIdx(), { warm: true }); return go('lifts');
    }
    show(true);
  },
  check: id => { const t = todayIdx(), ck = (entry(t) || {}).ck || []; mark(t, { ck: ck.includes(id) ? ck.filter(x => x !== id) : [...ck, id] }); },
  how: id => { ui.open = ui.open === id ? null : id; },
  why: () => { ui.why = !ui.why; },
  finish: () => { mark(todayIdx(), { done: true }); go('home'); },
  day: i => { ui.open = null; if (week()[i] === null) { if (+i === todayIdx()) go('home'); return; } ui.day = +i; go('day'); },
  swapday: i => { const t = todayIdx(), w = [...week()], x = w[i]; w[i] = w[t]; w[t] = x; setWeek(w, `${LONG[i]}’s workout is now today.`); go('home'); },
  slide: () => { const r = slide(); if (r) setWeek(r.map, r.note); },
  undo: () => { S.over = S.over.prev || null; },
  season: () => { S.season = !S.season; S.over = null; },
  comeback: () => { S.light = S.light && daysSince(S.light) < 14 ? null : iso(new Date()); },
  look: x => { S.look = x; },
  noband: () => { S.band = false; }, band: () => { S.band = !S.band; }, nophoto: clearPhoto,
  explain: () => { S.explain = !S.explain; },
  sore: (k, i) => { if (!k) { ui.sore = {}; ui.list = false; return go('sore'); } ui.sore[k] = { a: SORE_WHERE, b: SORE_FEEL, c: SORE_WHEN }[k][i]; if (k === 'a') { const m = Object.keys(MUSCLE).find(x => MUSCLE[x][0] === ui.sore.a); if (m) showSide(m); } },
  rest: a => { if (!S.limits.includes(a)) S.limits.push(a); },
  testopen: () => { ui.test = {}; go('mobility'); },
  test: (k, i) => { ui.test[k] = +i; },
  savetest: () => { const all = CHECKS.filter(k => !S.limits.includes(k.area)); if (!all.every(k => ui.test[k.id] !== undefined)) return; const d = iso(new Date()); S.checks = [...S.checks.filter(c => c.d !== d), { d, ...ui.test }]; ui.test = {}; },
  copy: async k => {
    try { await navigator.clipboard.writeText(k === 'link' ? location.href.split('#')[0] + '#' + shareCode() : planText()); ui.copied = k === 'link' ? 'Link copied.' : 'Plan copied.'; }
    catch (e) { ui.copied = 'Copying was blocked. Press and hold the plan to copy it.'; }
    show();
  },
  replay: () => { S.was = S.plan; S.setup = false; go('welcome'); },
  resume: () => { if (S.was) S.plan = S.was; S.was = null; S.setup = true; go('home'); },
  askwipe: () => { ui.sure = true; }, keep: () => { ui.sure = false; },
  wipe: () => { S = fresh(); clearPhoto(); ui.sure = false; ui.choice = null; go('welcome'); },
};
// Turns the body around if the muscle can't be seen from this side
function showSide(m) { const B = BODY[S.shape === 'b' ? 'b' : 'a']; if (!B[ui.side][m]) ui.side = ui.side === 'front' ? 'back' : 'front'; }
const NAVS = ['go', 'next', 'skip', 'step', 'copy'];

// ---------- Dark mode ----------
const phoneDark = matchMedia('(prefers-color-scheme: dark)');
function paint() {
  const t = document.documentElement.dataset.theme, dark = S.look === 'dark' || S.look !== 'light' && (t ? t === 'dark' : phoneDark.matches);
  document.documentElement.classList.toggle('dark', dark);
}
phoneDark.addEventListener('change', paint);
new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ['data-theme'] });

// ---------- Drawing the page ----------
function show(moved) {
  let name = location.hash.slice(1);
  const code = readCode(name);
  if (code) { ui.incoming = code; name = 'shared'; history.replaceState(null, '', '#shared'); }
  if (!Object.hasOwn(screens, name)) name = S.setup ? 'home' : 'welcome';
  if (!S.setup && !['welcome', 'story', 'about', 'experience', 'limits', 'plan', 'health', 'routine', 'routine-day', 'find', 'own', 'shared'].includes(name)) name = 'welcome';
  if (!S.setup && S.exp === null && ['limits', 'plan', 'routine', 'routine-day', 'find', 'own', 'health'].includes(name)) name = 'experience';
  if (name === 'shared' && !ui.incoming) name = S.setup ? 'home' : 'welcome';
  if (name === 'plan' && S.setup && ui.choice) { const keep = S.plan; S.plan = ui.choice; draw(name, moved); S.plan = keep; } else draw(name, moved);
}
function draw(name, moved) {
  const s = screens[name](), focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
  paint();
  document.documentElement.classList.toggle('roomy', S.setup && S.plan === 'fit');
  $app.className = `${name} ${s.cls || ''}`;
  $app.innerHTML = s.html;
  if (s.fig) startFigure(s.fig, s.held);
  $app.classList.toggle('enter', !!moved);
  if (moved) { scrollTo(0, 0); const h = $app.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  else if (focus) { const el = [...$app.querySelectorAll('[data-a]')].find(e => e.dataset.a === focus); if (el) el.focus({ preventScroll: true }); }
}
$app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const [name, ...args] = b.dataset.a.split(':'), before = location.hash;
  act[name](...args); save();
  if (location.hash === before && !NAVS.includes(name)) show();
});
$app.addEventListener('change', e => { if (e.target.id === 'fm') { ui.find.m = e.target.value || null; ui.find.more = 0; ui.open = null; document.getElementById('results').innerHTML = results(); } if (e.target.id === 'photo' && e.target.files[0]) setPhoto(e.target.files[0]); });
$app.addEventListener('input', e => {
  if (e.target.id === 'weigh') e.target.value = e.target.value.replace(/\D/g, '');
  if (e.target.id === 'q') { ui.find.q = cleanName(e.target.value); ui.find.more = 0; ui.open = null; document.getElementById('results').innerHTML = results(); }
  if (e.target.id === 'ownname') ui.own.name = e.target.value;
  const k = e.target.dataset.f; if (!k) return;
  e.target.value = S.about[k] = e.target.value.replace(/\D/g, '');
  document.getElementById('bmi').innerHTML = bmiBox(); save();
});
addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'plan') ui.choice = null; show(true); });
let shownOn = iso(new Date());
document.addEventListener('visibilitychange', () => { if (!document.hidden && shownOn !== iso(new Date())) { shownOn = iso(new Date()); show(); } });
show(false);
}
