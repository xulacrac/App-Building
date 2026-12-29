// LiftReady screens and logic. Content is in data.js, drawings are in figures.js.
// Everything a person enters is saved only in their own browser.
{
const KEY = 'liftready-v1';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const $app = document.getElementById('app');

// ---------- Saved data ----------
const fresh = () => ({ setup: false, about: { ft: '', inch: '', lb: '', age: '' }, exp: null, limits: [], plan: 'ss', gear: 2, mine: [[], [], [], [], [], [], []], health: null, start: null, light: null, season: false, explain: true, full: false, band: true, look: 'auto', log: {}, checks: [], over: null });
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

// Things that only matter while the page is open
let ui = { step: 0, mode: 'warm', open: null, why: false, sore: {}, day: 0, test: {}, note: '', sure: false, photoNote: '', incoming: null, copied: '' };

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
    return [id, ...(MY_DOSE[id] || [3, heavy ? '5 to 8' : LIFTS[id][6] || '8 to 12'])];
  }) };
}
// Today's lifts after swapping anything that does not fit an injury or the gear.
function liftsFor(n) {
  const day = dayInfo(n), used = new Set(day.lifts.map(l => l[0]).filter(fits)), out = [];
  const setsFor = (id, s) => {
    const type = LIFTS[id][1];
    if (type === 'cond') return lighter() && s > 5 ? 5 : s;
    if (S.plan === 'fit' && type !== 'balance' && S.start && daysSince(S.start) >= 28 && !lighter()) return 3;
    return lighter() ? Math.min(s, 2) : s;
  };
  for (const [id, sets, reps, group] of day.lifts) {
    let use = id, note = '';
    if (!fits(id)) {
      use = (S.plan === 'fit' ? FIT_SWAPS : SWAPS)[LIFTS[id][1]].find(x => fits(x) && !used.has(x));
      if (!use) continue;
      used.add(use);
      const area = LIFTS[id][3].split(' ').find(a => S.limits.includes(a));
      note = `Swapped for ${LIFTS[id][0].toLowerCase()}${area ? ` to rest your ${area.toLowerCase()}` : ', no extra gear needed'}`;
    }
    let r = use === id ? reps : LIFTS[use][6] || (LIFTS[use][1] === 'cond' ? reps : '8 to 12');
    if (S.plan === 'fit' && r === '10 to 12' && setsFor(use, sets) === 3) r = '8';
    out.push({ id: use, sets: setsFor(use, sets), reps: r, group, note });
  }
  if (S.limits.length && out.length < Math.min(3, day.lifts.length)) {
    for (const id of S.plan === 'fit' ? FIT_FILL : FILL) {
      if (out.length >= 3) break;
      if (fits(id) && !used.has(id)) { used.add(id); out.push({ id, sets: 2, reps: LIFTS[id][6], note: 'Added to replace lifts you’re resting' }); }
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
const sentence = s => s.charAt(0).toLowerCase() + s.slice(1);

// The warm-up is picked from the day's lifts, skipping injured areas.
function warmSteps(n) {
  const lifts = liftsFor(n), full = S.full, fit = S.plan === 'fit';
  const okMove = id => { const m = MOVES[id]; return !(m[4] && m[4].split(' ').some(a => S.limits.includes(a))) && !(m[6] > (isMine() ? 2 : S.gear)) && (id !== 'pullapart' || S.band); };
  const score = id => lifts.reduce((t, l, i) => t + (MOVES[id][5].includes(LIFTS[l.id][1]) ? (i ? 1 : 3) : 0), 0);
  const gentle = id => !(fit && ['skips', 'buildups', 'pushups', 'openers', 'anklerocks', 'hipopeners', 'pullapart'].includes(id)) && !(!fit && ['skips', 'buildups'].includes(id) && S.plan !== 'sc');
  const own = (dayInfo(n).warm || []).map(id => id === 'pullapart' && !okMove(id) ? 'pullbacks' : id);
  const rest = Object.keys(MOVES).filter(id => MOVES[id][5].length && score(id) > 0 && gentle(id)).sort((a, b) => score(b) - score(a));
  const picks = [...new Set([...own, ...rest])].filter(okMove).filter((id, i, all) => !(id === 'pullbacks' && all.includes('pullapart')));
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
const shareCode = () => isMine() ? 'plan-my--' + S.mine.map(d => d.join('-')).join('--') : `plan-${S.plan}-${S.gear}`;
function readCode(h) {
  let m = h.match(/^plan-(ss|sc|fit)-([012])$/);
  if (m) return { plan: m[1], gear: +m[2] };
  if (h.startsWith('plan-my--')) {
    const days = h.slice(9).split('--').map(d => d ? d.split('-') : []);
    if (days.length === 7 && days.some(d => d.length) && days.every(d => d.length <= 12 && d.every(x => Object.hasOwn(LIFTS, x)))) return { plan: 'mine', mine: days.map(d => [...new Set(d)]) };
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
const bmi = () => { const a = S.about, h = +a.ft * 12 + +a.inch, b = h >= 36 && +a.lb >= 50 ? 703 * +a.lb / (h * h) : 0; return b ? b.toFixed(1) : '--'; };

function bodyMap() {
  const pts = { Neck: [59, 62], Shoulder: [32, 86], Elbow: [20, 136], Wrist: [14, 184], Back: [59, 128], Hip: [46, 186], Knee: [47, 262], Ankle: [47, 336] };
  return `<svg viewBox="0 0 118 372" role="img" aria-label="Body outline"><g fill="none" stroke="#c3c7d0" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="20" d="M33 88L20 136L14 182M85 88L98 136L104 182"/><path stroke-width="27" d="M47 190V262M71 190V262"/><path stroke-width="20" d="M47 262V340M71 262V340"/><path d="M38 350h18M62 350h18" stroke-width="16"/></g><path d="M59 66C80 72 96 74 95 94C92 124 84 138 84 160L86 196H32L34 160C34 138 26 124 23 94C22 74 38 72 59 66Z" fill="#c3c7d0"/><circle cx="59" cy="32" r="22" fill="#c3c7d0"/><path d="M50 48h18v24H50z" fill="#c3c7d0"/>${Object.entries(pts).map(([k, [x, y]]) => S.limits.includes(k) ? `<circle cx="${x}" cy="${y}" r="11" fill="#c9271b" stroke="#fff" stroke-width="3"/>` : '').join('')}</svg>`;
}
const whyBox = () => { const w = isMine() ? MY_WHY : PLANS[S.plan].why; return S.explain ? `<div class="why"><button type="button" data-a="why" aria-expanded="${ui.why}">${w[0]}</button>${ui.why ? `<p>${w[1]}</p>` : ''}</div>` : ''; };
const weekRows = map => map.map((n, i) => { const d = n === null ? null : dayInfo(n); return { i, n, t: d ? d.name + (d.tag ? ' ' + d.tag : '') : 'Rest', s: d ? (liftsFor(n)[0] ? LIFTS[liftsFor(n)[0].id][0] + ' first' : 'Rest these areas') : 'Optional 5-minute mobility' }; });

// ---------- Screens ----------
const screens = {
  welcome: () => {
    const start = S.start ? btn('go:about', 'Get started', 'yellow') + btn('resume', 'Back to my plan', 'ghost') : btn('go:about', 'Get started', 'yellow');
    return { fig: 'airsquats', html: `<section class="hero"><img src="${HOME_PHOTO}" alt=""><div class="wide"><b class="brand">LiftReady</b><div class="pitch"><h1 tabindex="-1"><span>Warm up right.</span> <span>Lift better.</span></h1><p>A weekly plan and the right warm-up for every workout.</p><div class="cta">${start}</div><p class="free">Free. No sign-up.</p></div></div></section>
    <section class="show"><div class="wide"><svg class="demo" viewBox="0 0 390 350" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A person doing easy squats in a gym">${gym('airsquats')}<g id="person"></g></svg>
      <div class="points"><div><h2>Warm-ups that fit your lifts</h2><p>Squatting today? You get the moves that get you ready to squat, in 4 or 8 minutes.</p></div>
      <div><h2>A plan for your week</h2><p>Take a ready-made plan or tap in your own. We swap lifts around injuries and the gear you have.</p></div>
      <div><h2>Help when something’s sore</h2><p>Tap where it hurts and learn what it could be, and when to see a professional.</p></div></div></div></section>
    <section class="goals"><div class="wide"><h2>Pick your goal</h2><div class="trio">${Object.values(PLANS).map(p => `<div><h3>${p.name}</h3><p>${p.about}</p><b>${p.count} a week</b></div>`).join('')}</div><div class="cta">${btn('go:about', 'Get started', 'main')}</div><p class="fine left">LiftReady shares general info, not medical advice.</p></div></section>` };
  },

  about: () => {
    const f = (id, label, unit, max) => `<div class="field"><label for="${id}">${label}</label><div><input id="${id}" data-f="${id}" inputmode="numeric" autocomplete="off" maxlength="${max}" value="${S.about[id]}"><span>${unit}</span></div></div>`;
    return { html: `${steps(1, 'welcome')}${head('About you', 'This stays on your phone.')}<div class="body">
      <div class="two">${f('ft', 'Height', 'ft', 1)}${f('inch', 'Inches', 'in', 2)}${f('lb', 'Weight', 'lb', 3)}${f('age', 'Age', 'yrs', 3)}</div>
      <div class="bmi"><div><b>BMI</b><strong id="bmi">${bmi()}</strong></div><p>BMI can’t tell muscle from fat, and it’s read differently under age 20. It’s one number, not a grade.</p></div></div>
      <footer>${btn('next:about', S.setup ? 'Save' : 'Next')}${S.setup ? '' : btn('skip', 'Skip this', 'text')}</footer>` };
  },

  experience: () => ({ html: `${steps(2, 'about')}${head('How long have you been lifting?', 'This changes what we show you first.')}<div class="body list">
    ${[['New to lifting', 'One recommended plan, with how-to steps and two lighter weeks to start.'], ['Some experience', 'Pick a ready-made plan or add your own.'], ['Lifting for years', 'Add your routine. Short warm-ups, no beginner tips.']].map((o, i) => pick(`exp:${i}`, `<strong>${o[0]}</strong>${o[1]}`, S.exp === i, 'card')).join('')}</div>
    <footer>${btn('next:experience', S.setup ? 'Save' : 'Next', S.exp === null ? 'main off' : 'main')}</footer>` }),

  limits: () => ({ html: `${steps(3, 'experience')}${head('Anything off-limits?', `Tap what’s injured and we’ll swap out lifts that use it.${S.setup ? '' : ' We only ask once.'}`)}<div class="map"><div>${AREAS.slice(0, 4).map(a => pick(`limit:${a}`, a, S.limits.includes(a), 'red')).join('')}</div>${bodyMap()}<div>${AREAS.slice(4).map(a => pick(`limit:${a}`, a, S.limits.includes(a), 'red')).join('')}</div></div>
    <footer>${btn('next:limits', S.setup ? 'Save' : S.limits.length ? 'Next' : 'Nope, I’m good')}<p class="fine">LiftReady shares general info, not medical advice.</p></footer>` }),

  plan: () => {
    const age = +S.about.age, best = age >= 60 ? 'fit' : 'ss', own = btn('go:routine', S.setup && S.mine.some(d => d.length) ? 'My routine' : S.exp === 2 ? 'Add my routine' : 'I have my own routine', S.exp === 2 ? 'main' : S.exp === 1 ? 'outline' : 'text');
    const build = btn('build', 'Build my week', S.exp === 2 ? 'outline' : 'main'), sel = isMine() ? best : S.plan;
    return { html: `${steps(4, 'limits')}${head('What’s your goal?', S.exp === 2 ? 'Add your own routine, or use one of these.' : 'We’ll build your week from it.')}<div class="body list tight">
      ${Object.entries(PLANS).map(([k, p]) => pick(`plan:${k}`, `<span class="row"><strong>${p.name}</strong><b>${p.count}</b></span>${p.about}${S.exp === 0 && k === best ? '<em>Good first plan</em>' : ''}`, sel === k, 'card')).join('')}
      <b class="label">What can you use?</b><div class="three">${[2, 1, 0].map(g => pick(`gear:${g}`, GEAR[g], S.gear === g)).join('')}</div></div>
      <footer class="${S.exp === 1 ? 'two' : ''}">${S.exp === 2 ? own + build : build + own}</footer>` };
  },

  health: () => ({ html: `${top('plan', 'Back')}${head('Quick health check', 'FitReady includes lifting and balance work. Do any of these fit you?')}<div class="body"><ul class="plain"><li>Osteoporosis</li><li>A broken bone in the past year</li><li>Falls, or feeling unsteady</li><li>A heart condition or another health problem</li></ul>${ui.note ? `<p class="stop" role="status">${ui.note}</p>` : ''}</div>
    <footer>${ui.note ? btn('health:ok', 'My doctor said it’s okay') : btn('health:no', 'None of these') + btn('health:yes', 'Yes, at least one', 'outline')}</footer>` }),

  routine: () => { const any = S.mine.some(d => d.length); return { html: `${top('plan', 'Back')}${head('Your routine', 'Tap each day you train. No sets or reps to type.')}<div class="body rows">
    ${S.mine.map((d, i) => `<button type="button" class="day ${d.length ? 'has' : ''}" data-a="edit:${i}"><b>${DAYS[i]}</b><span><strong>${d.length ? myDay(i).name : 'Rest'}</strong>${d.length ? d.map(x => LIFTS[x][0]).join(', ') : 'Tap to add lifts'}</span></button>`).join('')}</div>
    <footer>${btn('usemine', 'Use my routine', any ? 'main' : 'main off')}</footer>` }; },

  'routine-day': () => ({ html: `${top('routine', 'Your routine')}${head(LONG[ui.day], 'Tap your lifts in the order you do them.')}<div class="body groups">${PICKER.map(([t, ids]) => `<section><h2>${t}</h2><div class="chips">${ids.map(id => { const at = S.mine[ui.day].indexOf(id); return pick(`lift:${id}`, `${at >= 0 ? `${at + 1}. ` : ''}${LIFTS[id][0]}`, at >= 0); }).join('')}</div></section>`).join('')}</div>
    <footer class="stick">${btn('go:routine', 'Done')}</footer>` }),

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
    else if (!lifts.length) main = `<p>So many areas are off-limits that there’s nothing safe to suggest. Rest up, and check with a doctor or physical therapist.</p>${btn('go:limits', 'Change off-limits areas', 'yellow tall')}`;
    else main = `<p>${lifts.map((l, i) => i ? sentence(LIFTS[l.id][0]) : LIFTS[l.id][0]).join(', ')}</p><div class="two" role="group" aria-label="Warm-up length">${pick('len:0', 'Quick, 4 min', !S.full, 'onblue')}${pick('len:1', 'Full, 8 min', S.full, 'onblue')}</div>${btn('warm', entry(t) && entry(t).warm ? 'Warm up again' : 'Start warm-up', entry(t) && entry(t).warm ? 'ghost' : 'yellow tall')}${entry(t) && entry(t).warm ? btn('go:lifts', 'Keep lifting', 'yellow tall') : ''}`;
    const pic = photo || HOME_PHOTO;
    return { cls: 'home', html: `<section class="today ${photo ? 'pic own' : pic ? 'pic' : ''}">${pic ? `<img class="photo" src="${pic}" alt="">` : `<svg class="plate" viewBox="0 0 300 300" aria-hidden="true">${plate(148, 146, 136, ...RED_PLATE)}</svg>`}<nav><div><b class="brand">LiftReady</b><span class="planname">${planName(S.plan)}</span></div><button type="button" class="round" data-a="go:options" aria-label="Settings"><svg width="26" height="26" viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg></button></nav>
      <div class="say"><b>${LONG[t]}</b><h1 tabindex="-1" class="${title.split(' ').length > 2 ? 'long' : ''}">${title}</h1>${main}</div></section>
      <section class="under"><div class="dots" role="img" aria-label="${DAYS.map((d, i) => `${d} ${isDone(i) ? 'done' : w[i] === null ? 'rest' : 'workout'}`).join(', ')}">${DAYS.map((d, i) => `<span class="${i === t ? 'now' : ''}">${d[0]}<i class="${isDone(i) ? 'done' : w[i] === null ? 'rest' : ''}">${isDone(i) ? CHECK : ''}</i></span>`).join('')}</div>
      <div class="two">${btn('go:week', 'My week', 'outline')}${btn('sore', 'Something sore?', 'outline')}</div></section>` };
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
    return { cls: fit ? 'fit' : '', html: `<div class="bar ${fit ? 'yel' : ''}"><button type="button" class="link" data-a="go:home">${BACK}Home</button><span>${planName(S.plan)}</span>${h1(dayInfo(n).name)}<b>${lifts.filter(l => ck.includes(l.id)).length} of ${lifts.length} done</b></div>
      <div class="body lifts">${lighter() ? '<p class="lightnote">Lighter week. Fewer sets, easy weight.</p>' : ''}
      ${lifts.map(l => { const on = ck.includes(l.id), x = LIFTS[l.id], open = ui.open === l.id, gh = l.group && l.group !== g ? `<h2>${g = l.group}</h2>` : ''; return `${gh}<div class="lift"><button type="button" class="check" data-a="check:${l.id}" aria-pressed="${on}" aria-label="${x[0]} done">${CHECK}</button><div><button type="button" class="name" data-a="how:${l.id}" aria-expanded="${open}"><strong>${x[0]}</strong><b>${dose(l)}</b></button><p>${tip(l)}</p>${l.note ? `<p class="swap">${l.note}</p>` : ''}${open ? `<p class="how">${x[5]}</p>` : ''}</div></div>`; }).join('')}
      <p class="fine left">Tap a lift’s name to see how to do it.${isMine() ? ' Sets and reps are suggestions, so use your own if you have them.' : ''}</p>
      ${S.plan === 'sc' ? `<button type="button" class="switch" role="switch" aria-checked="${S.season}" data-a="season"><span><strong>In season</strong>Two short lifting days a week</span><i></i></button>` : ''}${whyBox()}</div>
      <footer>${btn('finish', fit ? 'Finish' : 'Finish workout')}</footer>` };
  },

  week: () => {
    const t = todayIdx(), can = slide(), o = S.over && S.over.wk === dateOf(0) ? S.over : null;
    return { html: `${top()}${head('My week', planName(S.plan))}<div class="body rows">${weekRows(week()).map(r => `<button type="button" class="day ${r.n === null ? '' : 'has'} ${r.i === t ? 'now' : ''}" data-a="day:${r.i}"><b>${DAYS[r.i]}</b><span><strong>${r.t}</strong>${isDone(r.i) ? 'Done' : r.s}</span>${isDone(r.i) ? CHECK : ''}</button>`).join('')}${o ? `<p class="fine left" role="status">${o.note}</p>` : ''}</div>
      <footer class="two">${o ? btn('undo', 'Undo') : btn('slide', 'Slide a day', can ? 'main' : 'main off')}${btn('go:share', 'Share my plan', 'yellow')}</footer>` };
  },

  day: () => {
    const i = ui.day, t = todayIdx(), n = week()[i]; if (n === null || n === undefined) return screens.week();
    return { html: `${top('week', 'My week')}${head(dayInfo(n).name, LONG[i])}<div class="body lifts">${liftsFor(n).map(l => `<div class="lift"><div><button type="button" class="name" data-a="how:${l.id}" aria-expanded="${ui.open === l.id}"><strong>${LIFTS[l.id][0]}</strong><b>${dose(l)}</b></button>${l.note ? `<p class="swap">${l.note}</p>` : ''}${ui.open === l.id ? `<p class="how">${LIFTS[l.id][5]}</p>` : ''}</div></div>`).join('')}<p class="fine left">Tap a lift’s name to see how to do it.</p></div>
      <footer>${i === t ? btn('go:home', 'Go to today') : !isDone(i) && !isDone(t) ? btn(`swapday:${i}`, 'Do this today') : ''}</footer>` };
  },

  share: () => ({ html: `${top('week', 'My week')}${head('Share my plan', 'Your friend gets the plan only. Your body info, injuries and check marks stay private.')}<div class="body"><pre>${planText()}</pre>${framed ? '<p class="fine left">Share links will work once LiftReady is on its own web address. For now you can copy the plan as text.</p>' : ''}${ui.copied ? `<p role="status"><b>${ui.copied}</b></p>` : ''}</div>
    <footer>${framed ? '' : btn('copy:link', 'Copy link')}${btn('copy:text', 'Copy as text', framed ? 'main' : 'outline')}</footer>` }),

  sore: () => {
    const q = (k, title, list) => `<section><h2>${title}</h2><div class="chips">${list.map((x, i) => pick(`sore:${k}:${i}`, x, ui.sore[k] === x)).join('')}</div></section>`, s = ui.sore;
    const chest = s.a === 'Chest' && s.b && (!['Sore', 'Tight'].includes(s.b) || !!s.c && s.c !== 'The day after'), stop = ['Sharp', 'Numb or tingling'].includes(s.b);
    return { html: `${top()}${head('Something sore?')}<div class="body groups">${q('a', 'Where is it?', SORE_WHERE)}${q('b', 'What does it feel like?', SORE_FEEL)}${q('c', 'When does it happen?', SORE_WHEN)}</div>
      <footer class="stick">${chest ? '<p class="stop" role="status">Stop training. Chest pain or pressure can be your heart. If it’s happening now, or comes with trouble breathing, sweating or arm or jaw pain, call 911. If not, see a doctor before you train again.</p>'
        : stop ? '<p class="stop" role="status">Stop training it for now, and see a doctor or physical therapist. Get care right away if you can’t move it or put weight on it, or if numbness is spreading or in your groin.</p>'
        : btn('go:explained', 'See what it could be', s.a && s.b && s.c ? 'main' : 'main off')}</footer>` };
  },

  explained: () => {
    const { a, b, c } = ui.sore; if (!a || !b || !c) return screens.sore();
    const after = c === 'The day after', key = c === 'All the time' ? 'look' : b === 'Pinching' ? 'pinch' : b === 'Weak' ? 'tired' : after ? (MUSCLES.includes(a) ? 'normal' : 'around') : b === 'Tight' ? 'stiff' : 'load';
    const [t, why, todo] = CARDS[key], [area, line] = SPOTS[a], off = area && S.limits.includes(area), sec = (h, p) => `<section><h2>${h}</h2><p>${p}</p></section>`;
    return { html: `<div class="bar"><button type="button" class="link" data-a="go:sore">${BACK}Back</button><b>${a}, ${sentence(b)}, ${sentence(c)}</b>${h1(t)}</div><div class="body groups">${sec('Why it happens', `${why}${key === 'look' ? '' : ' ' + line}`)}${sec('What to do today', todo)}
      <section class="help"><h2>When to get help</h2><p>See a professional if it gets worse or lasts more than a week. Get care right away for major swelling, sudden weakness or dark urine${a === 'Lower back' ? ', numbness in your groin, or trouble with your bladder' : ''}${a === 'Chest' ? '. Call 911 for chest pain or pressure' : ''}${a === 'Calves' ? '. A swollen, warm or red calf also needs care right away' : ''}.</p></section>
      ${area ? btn(`rest:${area}`, off ? `${area} lifts are swapped out` : `Swap out ${area.toLowerCase()} lifts`, off ? 'outline off' : 'outline') : ''}</div>
      <footer>${btn('go:home', 'Got it')}<p class="fine">General info, not a diagnosis.</p></footer>` };
  },

  mobility: () => {
    const all = CHECKS.filter(k => !S.limits.includes(k.area)), last = S.checks[S.checks.length - 1], ago = last ? daysSince(last.d) : 0, full = all.length && all.every(k => ui.test[k.id] !== undefined);
    return { html: `${top('options', 'Settings')}${head('Mobility check', 'Do it about once a month. If your two sides differ, pick the tighter one. Stop if anything hurts.')}<div class="body groups">
      ${all.map(k => `<section><h2>${k.name}</h2><p>${k.how}</p><b>${k.ask}</b><div class="chips">${k.a.map((x, i) => pick(`test:${k.id}:${i}`, x, ui.test[k.id] === i)).join('')}</div></section>`).join('') || '<p>Your off-limits areas cover all three tests, so skip this for now.</p>'}
      ${S.checks.length ? `<section><h2>Your progress</h2>${[...S.checks].reverse().slice(0, 6).map(c => `<div class="past"><b>${parse(c.d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</b>${CHECKS.filter(k => c[k.id] !== undefined).map(k => `<span>${k.name}<i aria-label="${c[k.id] + 1} of 3">${[0, 1, 2].map(i => `<u class="${i <= c[k.id] ? 'on' : ''}"></u>`).join('')}</i></span>`).join('')}</div>`).join('')}<p class="fine left">${ago === 0 ? 'Saved today.' : `Last check: ${ago} ${ago === 1 ? 'day' : 'days'} ago.`}</p></section>` : ''}</div>
      <footer>${all.length ? btn('savetest', 'Save my check', full ? 'main' : 'main off') : ''}</footer>` };
  },

  options: () => {
    const row = (act, t, v) => `<button type="button" class="opt" data-a="${act}"><strong>${t}</strong><span>${v}</span></button>`;
    const sw = (act, t, v, on) => `<button type="button" class="switch" role="switch" aria-checked="${on}" data-a="${act}"><span><strong>${t}</strong>${v}</span><i></i></button>`;
    const back = !!S.light && daysSince(S.light) < 14;
    return { html: `${top()}${head('Settings')}<div class="body opts">
      <div class="opt looks"><strong>Look</strong><div class="three">${[['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']].map(([k, t]) => pick(`look:${k}`, t, S.look === k)).join('')}</div><span>${S.look === 'auto' ? 'Matches your phone or computer' : ''}</span></div>
      ${row('go:plan', 'Plan', planName(S.plan) + (isMine() ? '' : `, ${GEAR[S.gear].toLowerCase()}`))}${row('go:limits', 'Off-limits areas', S.limits.join(', ') || 'None')}${row('go:experience', 'Experience', ['New to lifting', 'Some experience', 'Lifting for years'][S.exp] || 'Not set')}${row('go:about', 'About you', 'Height, weight and age')}${row('testopen', 'Monthly mobility check', 'Ankles, hips and shoulders')}
      ${sw('comeback', 'Comeback mode', back ? `${14 - daysSince(S.light)} lighter days left` : 'Two lighter weeks after time off', back)}${S.plan === 'sc' ? sw('season', 'In season', 'Two short lifting days a week', S.season) : ''}${sw('explain', 'Show explanations', 'Short “why” notes on workout days', S.explain)}
      ${isMine() || S.gear === 2 ? sw('band', 'I have a band', 'Turn off for warm-ups with no band', S.band) : ''}
      <div class="opt pics"><strong>Home picture</strong><span>${photo ? 'Using your picture' : 'Use your own picture as the background'}</span><div class="two"><label class="btn outline">${photo ? 'Change' : 'Choose picture'}<input type="file" accept="image/*" id="photo"></label>${photo ? btn('nophoto', 'Remove', 'outline') : ''}</div>${ui.photoNote ? `<p role="status">${ui.photoNote}</p>` : ''}</div>
      ${row('replay', 'See the first screens again', 'Go through the questions from the start. Nothing is erased.')}
      ${ui.sure ? `<div class="stopbox"><p>This erases your plan, answers and check marks on this phone.</p><div class="two">${btn('wipe', 'Erase it', 'danger')}${btn('keep', 'Keep it', 'outline')}</div></div>` : btn('askwipe', 'Erase everything', 'text')}
      <p class="fine">Everything is saved in this browser only. LiftReady shares general info, not medical advice.</p></div>` };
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
  Object.assign(S, p); finishSetup();
}
const act = {
  go: x => { ui.open = null; ui.why = false; ui.sure = false; ui.copied = ''; ui.photoNote = ''; if (x === 'explained' && !(ui.sore.a && ui.sore.b && ui.sore.c)) return; go(x); },
  next: x => { if (x === 'experience' && S.exp === null) return; after(x); },
  skip: () => { S.about = fresh().about; save(); after('about'); },
  exp: i => { S.exp = +i; S.explain = S.exp !== 2; S.full = false; },
  limit: a => { S.limits = S.limits.includes(a) ? S.limits.filter(x => x !== a) : [...S.limits, a]; },
  plan: p => { ui.choice = p; if (!S.setup) S.plan = p; },
  gear: g => { S.gear = +g; },
  build: () => usePlan({ plan: ui.choice || (isMine() ? (+S.about.age >= 60 ? 'fit' : 'ss') : S.plan) }),
  health: a => {
    if (a === 'yes') { ui.note = 'Check with your doctor before you start FitReady. Your answers are saved, so you can close this and come back.'; return; }
    S.health = a; ui.note = ''; const p = ui.pending || { plan: 'fit' }; ui.pending = null; usePlan(p);
  },
  edit: i => { ui.day = +i; go('routine-day'); },
  lift: id => { const d = S.mine[ui.day]; S.mine[ui.day] = d.includes(id) ? d.filter(x => x !== id) : [...d, id]; if (isMine()) S.over = null; },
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
  sore: (k, i) => { if (!k) { ui.sore = {}; return go('sore'); } ui.sore[k] = { a: SORE_WHERE, b: SORE_FEEL, c: SORE_WHEN }[k][i]; },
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
  if (!S.setup && !['welcome', 'about', 'experience', 'limits', 'plan', 'health', 'routine', 'routine-day', 'shared'].includes(name)) name = 'welcome';
  if (!S.setup && S.exp === null && ['limits', 'plan', 'routine', 'routine-day', 'health'].includes(name)) name = 'experience';
  if (name === 'shared' && !ui.incoming) name = S.setup ? 'home' : 'welcome';
  if (name === 'plan' && S.setup && ui.choice) { const keep = S.plan; S.plan = ui.choice; draw(name, moved); S.plan = keep; } else draw(name, moved);
}
function draw(name, moved) {
  const s = screens[name](), focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
  paint();
  document.documentElement.classList.toggle('roomy', S.setup && S.plan === 'fit');
  $app.className = `${name} ${s.cls || ''}`;
  $app.innerHTML = s.html;
  if (s.fig) startFigure(s.fig);
  if (moved) { scrollTo(0, 0); const h = $app.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  else if (focus) { const el = [...$app.querySelectorAll('[data-a]')].find(e => e.dataset.a === focus); if (el) el.focus({ preventScroll: true }); }
}
$app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const [name, ...args] = b.dataset.a.split(':'), before = location.hash;
  act[name](...args); save();
  if (location.hash === before && !NAVS.includes(name)) show();
});
$app.addEventListener('change', e => { if (e.target.id === 'photo' && e.target.files[0]) setPhoto(e.target.files[0]); });
$app.addEventListener('input', e => {
  const k = e.target.dataset.f; if (!k) return;
  e.target.value = S.about[k] = e.target.value.replace(/\D/g, '');
  document.getElementById('bmi').textContent = bmi(); save();
});
addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'plan') ui.choice = null; show(true); });
let shownOn = iso(new Date());
document.addEventListener('visibilitychange', () => { if (!document.hidden && shownOn !== iso(new Date())) { shownOn = iso(new Date()); show(); } });
show(false);
}
