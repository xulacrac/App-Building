// LiftReady content: lifts, warm-up moves, plans and soreness explanations.
// To change what the app says, edit this file. The screens live in app.js.

const AREAS = ['Neck', 'Shoulder', 'Elbow', 'Wrist', 'Back', 'Hip', 'Knee', 'Ankle'];
const GEAR = ['No gear', 'Dumbbells', 'Full gym'];

// Each lift: [name, type, gear needed (0 none, 1 dumbbells, 2 full gym),
//   areas it loads, how it gets harder, how to do it, reps when it is used as a swap]
const LIFTS = {
  // Chest
  bench: ['Bench press', 'press', 2, 'Shoulder Elbow Wrist', 'up', 'Feet flat, shoulder blades squeezed. Lower the bar to mid-chest, then press up. Use a spotter or safety bars.'],
  chestpress: ['Machine chest press', 'press', 2, 'Shoulder Elbow', 'up', 'Handles at mid-chest height. Press out, then return slowly.', '8 to 12'],
  inclinedb: ['Incline dumbbell press', 'press', 2, 'Shoulder Elbow Wrist', 'db', 'Bench at a low incline. Lower the dumbbells beside your chest, then press up.', '8 to 12'],
  floorpress: ['Dumbbell floor press', 'press', 1, 'Shoulder Elbow Wrist', 'db', 'Lie on the floor, knees bent. Lower until your upper arms touch the floor, then press up.', '8 to 12'],
  pushup: ['Push-up', 'press', 0, 'Shoulder Elbow Wrist', 'body', 'Body in one straight line. Lower your chest toward the floor, then push away.', '8 to 12'],
  inclinepushup: ['Incline push-up', 'press', 0, 'Shoulder Elbow Wrist', 'body', 'Hands on a sturdy counter or bench. Lower your chest to the edge, then push away.', '8 to 12'],
  wallpush: ['Wall push-up', 'press', 0, 'Shoulder Elbow Wrist', 'body', 'Hands on a wall at chest height. Bend your elbows to bring your chest close, then push away.', '10 to 15'],
  // Shoulders
  ohp: ['Overhead press', 'overhead', 2, 'Shoulder Elbow Wrist Back Neck', 'up', 'Bar at your collarbone. Squeeze your glutes and press straight up without leaning back.'],
  dbpress: ['Shoulder press', 'overhead', 1, 'Shoulder Elbow Wrist Neck', 'db', 'Dumbbells at shoulder height. Press up, then lower slowly.', '8 to 12'],
  lateral: ['Lateral raise', 'overhead', 1, 'Shoulder Neck', 'db', 'Raise light dumbbells out to the side, up to shoulder height. Lower slowly.', '10 to 15'],
  pike: ['Pike push-up', 'overhead', 0, 'Shoulder Elbow Wrist Neck', 'body', 'Hips high like an upside-down V. Lower your head toward the floor, then push up.', '6 to 10'],
  // Rows
  row: ['Row', 'row', 2, 'Shoulder Elbow Wrist Back', 'up', 'Hinge forward with a flat back. Pull the bar to your belly, then lower slowly.'],
  cablerow: ['Seated cable row', 'row', 2, 'Shoulder Elbow', 'up', 'Sit tall. Pull the handle to your belly and squeeze your shoulder blades.', '8 to 12'],
  dbrow: ['One-arm dumbbell row', 'row', 1, 'Shoulder Elbow Wrist', 'db', 'One hand on a bench or chair. Pull the dumbbell to your hip, then lower slowly.', '8 to 12 each arm'],
  ytw: ['Lying Y raise', 'row', 0, 'Shoulder Neck', 'body', 'Lie face down, arms in a Y. Lift your arms a few inches, thumbs up, then lower.', '10 to 15'],
  // Pull-ups and pulldowns
  pullup: ['Pull-up', 'pull', 2, 'Shoulder Elbow Wrist', 'body', 'Start from a hang. Pull until your chin clears the bar. Use a band or assist machine if you need it.'],
  pulldown: ['Lat pulldown', 'pull', 2, 'Shoulder Elbow', 'plate', 'Pull the bar to your upper chest with your elbows down. Return slowly.', '8 to 12'],
  pullover: ['Dumbbell pullover', 'pull', 1, 'Shoulder Elbow', 'db', 'Lie on your back holding one dumbbell over your chest. Lower it behind your head, then bring it back.', '8 to 12'],
  superman: ['Superman pull', 'pull', 0, 'Shoulder Back Neck', 'body', 'Lie face down, arms ahead. Lift your chest slightly and pull your elbows to your ribs.', '10 to 15'],
  // Squats
  squat: ['Squat', 'squat', 2, 'Back Hip Knee Ankle Shoulder', 'low', 'Bar on your upper back. Sit down between your hips, then stand up through your whole foot. Set the safety bars.'],
  legpress: ['Leg press', 'squat', 2, 'Hip Knee Ankle', 'low', 'Feet shoulder-width. Lower until your knees are well bent and your lower back stays down, then press.', '8 to 12'],
  goblet: ['Goblet squat', 'squat', 1, 'Back Hip Knee Ankle Wrist', 'db', 'Hold one dumbbell at your chest. Sit down between your knees, then stand up.', '8 to 12'],
  bwsquat: ['Bodyweight squat', 'squat', 0, 'Hip Knee Ankle', 'body', 'Arms out front. Sit back and down, then stand tall.', '12 to 15'],
  sitstand: ['Sit-to-stand', 'squat', 0, 'Hip Knee', 'body', 'Use a sturdy chair. Stand up without using your hands if you can, then sit slowly.', '10 to 12'],
  // Hinges
  deadlift: ['Deadlift', 'hinge', 2, 'Back Hip Knee Wrist', 'low', 'Bar over mid-foot, back flat. Push the floor away and stand tall. Set it down with control.'],
  rdl: ['Romanian deadlift', 'hinge', 2, 'Back Hip Wrist', 'low', 'Knees soft. Push your hips back and slide the bar down your thighs until your hamstrings stretch.'],
  dbrdl: ['Dumbbell Romanian deadlift', 'hinge', 1, 'Back Hip Wrist', 'db', 'Dumbbells at your thighs. Push your hips back with a flat back, then stand tall.', '8 to 12'],
  kbdl: ['Light deadlift', 'hinge', 1, 'Back Hip Knee Wrist', 'db', 'Kettlebell or dumbbell between your feet. Flat back, push the floor away and stand tall.', '10 to 12'],
  hipthrust: ['Hip thrust', 'hinge', 2, 'Back Hip', 'low', 'Upper back on a bench, bar over your hips on a pad. Drive your hips up and squeeze.', '8 to 12'],
  bridge: ['Glute bridge', 'hinge', 0, 'Back Hip', 'body', 'Lie on your back, knees bent. Lift your hips, squeeze for one second, then lower.', '12 to 15'],
  legcurl: ['Leg curl', 'hamstring', 2, 'Knee', 'plate', 'Curl your heels toward you, then return slowly.', '8 to 12'],
  towelcurl: ['Towel leg curl', 'hamstring', 0, 'Knee Hip Back', 'body', 'Lie on your back, heels on a towel on a smooth floor. Lift your hips and slide your heels in and out.', '6 to 10'],
  // One leg at a time
  splitsquat: ['Split squat', 'lunge', 0, 'Hip Knee Ankle', 'body', 'Long stance. Lower your back knee toward the floor, then stand up. Hold dumbbells if you have them.', '8 to 12 each leg'],
  walklunge: ['Walking lunge', 'lunge', 0, 'Hip Knee Ankle', 'body', 'Take a long step, lower your back knee, then step through. Hold dumbbells if you have them.', '10 each leg'],
  stepup: ['Step-up', 'lunge', 0, 'Hip Knee Ankle', 'body', 'Whole foot on a low, sturdy step. Stand up through that leg, then step down slowly.', '10 each leg'],
  calf: ['Calf raise', 'calf', 0, 'Ankle', 'body', 'Hold a wall. Rise onto your toes, pause, then lower slowly.', '10 to 15'],
  sidelegraise: ['Side leg raise', 'calf', 0, 'Hip', 'body', 'Lie on your side. Lift your top leg slowly, then lower it.', '12 each side'],
  // Core
  plank: ['Plank', 'core', 0, 'Shoulder Elbow Back Neck', 'time', 'Forearms down, body in one line. Squeeze your glutes and keep breathing.', '30 sec'],
  deadbug: ['Dead bug', 'core', 0, 'Hip Shoulder', 'body', 'Lie on your back, arms and knees up. Lower the opposite arm and leg while your lower back stays down.', '8 each side'],
  curlup: ['Curl-up', 'core', 0, 'Neck Back', 'body', 'Lie on your back with one knee bent, hands under your lower back. Lift your head and shoulders a little and hold for a breath.', '8 each side'],
  kneeraise: ['Hanging knee raise', 'core', 2, 'Shoulder Elbow Wrist Hip Back', 'body', 'Hang from a bar. Bring your knees toward your chest without swinging.', '8 to 12'],
  // Arms
  curl: ['Curls', 'arms', 1, 'Elbow Wrist', 'db', 'Elbows by your sides. Curl up, then lower slowly.', '8 to 12'],
  pushdown: ['Triceps pushdown', 'arms', 2, 'Elbow Wrist', 'plate', 'Elbows by your sides. Push the handle down until your arms are straight.', '8 to 12'],
  kickback: ['Triceps kickback', 'arms', 1, 'Elbow Wrist', 'db', 'Lean forward with your upper arm by your side. Straighten your elbow behind you.', '10 to 15'],
  closepushup: ['Close push-up', 'arms', 0, 'Shoulder Elbow Wrist', 'body', 'Hands under your chest, elbows close to your ribs. Lower, then push up.', '6 to 12'],
  // Athletic work
  boxjump: ['Box jump', 'jump', 2, 'Back Hip Knee Ankle', 'form', 'Pick a height you land on softly. Step down, never jump down.'],
  lowjump: ['Low squat jump', 'jump', 0, 'Back Hip Knee Ankle', 'form', 'Dip a little, jump, and land softly with your knees bent. Reset before each jump.', '3'],
  mbthrow: ['Medicine ball throw', 'throw', 2, 'Shoulder Elbow Wrist', 'form', 'Hold the ball at your chest and throw it hard at a solid wall. Reset before each throw.'],
  fastpushup: ['Fast incline push-up', 'throw', 0, 'Shoulder Elbow Wrist', 'form', 'Hands on a sturdy bench. Lower with control, then push away fast.', '5'],
  sprint: ['Short sprint', 'run', 0, 'Hip Knee Ankle Back', 'form', 'About 20 yards. Walk back and rest until you feel fresh before the next one.'],
  punches: ['Fast punches', 'run', 0, 'Shoulder Elbow', 'form', 'Sit or stand tall and punch straight ahead, fast and light. Rest until you feel fresh.', '15 sec'],
  intervals: ['Bike, rower or run', 'cond', 0, 'Hip Knee Ankle Back', 'round', '30 seconds hard, then 90 seconds easy. That is one round.'],
  punchrounds: ['Punch rounds', 'cond', 0, 'Shoulder Elbow', 'round', '30 seconds of fast punches, then 90 seconds easy. That is one round. You can sit.', 'rounds'],
  sled: ['Sled push or circuit', 'cond', 0, 'Hip Knee Ankle Back Shoulder', 'time', 'Push a sled, or repeat squats, push-ups and a plank. Keep moving at a pace you can hold.'],
  carry: ['Farmer’s carry', 'carry', 1, 'Shoulder Elbow Wrist Back', 'db', 'Hold a heavy dumbbell in each hand. Walk about 20 yards, tall and steady.', '20 yards'],
  // Balance
  oneleg: ['One-leg stand', 'balance', 0, 'Hip Knee Ankle', 'time', 'Stand beside a wall or sturdy chair. Lift one foot and stand tall.', '20 sec each side'],
  heeltoe: ['Heel-to-toe walk', 'balance', 0, 'Ankle', 'form', 'Walk beside a wall, placing one heel right in front of the other toes.', '10 steps'],
  backwalk: ['Walking backward', 'balance', 0, 'Knee Ankle', 'form', 'Clear the floor and stay beside a wall. Take slow steps, toe first.', '10 steps'],
  march: ['Standing march', 'balance', 0, 'Hip Knee', 'body', 'Stand tall beside a wall or sturdy chair. Lift one knee at a time, slowly.', '10 each side'],
  seatmarch: ['Seated march', 'balance', 0, 'Hip', 'body', 'Sit tall on a sturdy chair. Lift one knee at a time.', '10 each side'],
};

// What to try, in order, when a lift does not fit someone's injury or gear.
const SWAPS = {
  press: ['bench', 'chestpress', 'floorpress', 'pushup', 'inclinepushup'],
  overhead: ['ohp', 'dbpress', 'lateral', 'pike'],
  row: ['row', 'cablerow', 'dbrow', 'ytw'],
  pull: ['pulldown', 'pullover', 'superman'],
  squat: ['squat', 'legpress', 'goblet', 'bwsquat', 'stepup', 'hipthrust', 'bridge', 'legcurl'],
  hinge: ['rdl', 'hipthrust', 'dbrdl', 'bridge', 'legcurl', 'towelcurl'],
  hamstring: ['legcurl', 'towelcurl', 'bridge'],
  lunge: ['splitsquat', 'stepup', 'walklunge', 'bridge', 'sidelegraise'],
  calf: ['calf', 'sidelegraise'],
  core: ['plank', 'deadbug', 'curlup'],
  arms: ['curl', 'pushdown', 'kickback', 'closepushup'],
  jump: ['boxjump', 'lowjump'],
  throw: ['mbthrow', 'fastpushup'],
  run: ['sprint', 'punches'],
  cond: ['intervals', 'punchrounds'],
  carry: ['carry', 'plank', 'deadbug'],
  balance: ['oneleg', 'heeltoe', 'backwalk', 'seatmarch'],
};
// FitReady keeps to gentler swaps, with nothing that bends the spine hard or needs a headstand position.
const FIT_SWAPS = {
  press: ['chestpress', 'inclinepushup', 'wallpush'], overhead: ['dbpress', 'lateral', 'wallpush'],
  row: ['cablerow', 'dbrow', 'ytw'], pull: ['pulldown', 'dbrow', 'ytw'],
  squat: ['sitstand', 'bridge', 'sidelegraise'], hinge: ['kbdl', 'bridge', 'sidelegraise'],
  lunge: ['stepup', 'bridge', 'sidelegraise'], calf: ['calf', 'sidelegraise'],
  carry: ['carry', 'march', 'seatmarch'], balance: ['oneleg', 'heeltoe', 'backwalk', 'seatmarch'],
};
const FIT_FILL = ['bridge', 'calf', 'march', 'sidelegraise', 'wallpush', 'ytw'];
// Used to fill a day when an injury removes most of it.
const FILL = ['deadbug', 'bridge', 'curlup', 'calf', 'sidelegraise', 'plank', 'bwsquat', 'curl'];

const LOWER = ['squat', 'hinge', 'hamstring', 'lunge', 'calf', 'jump', 'run', 'cond'];
const UPPER = ['press', 'overhead', 'row', 'pull', 'arms', 'throw', 'carry'];

// Muscles on the body map: [name, what it does, area rested when it's injured, lift type it belongs to, good lifts for it]
const MUSCLE = {
  neck: ['Neck', 'Holds up and turns your head.', 'Neck', 'core', []],
  traps: ['Traps', 'Lift and steady your shoulder blades.', 'Neck', 'row', ['carry', 'row', 'ytw']],
  shoulders: ['Shoulders', 'Lift your arms in every direction.', 'Shoulder', 'overhead', ['ohp', 'dbpress', 'lateral', 'pike']],
  chest: ['Chest', 'Pushes and brings your arms together.', null, 'press', ['bench', 'inclinedb', 'chestpress', 'floorpress', 'pushup']],
  biceps: ['Biceps', 'Bend your elbows and turn your palms up.', 'Elbow', 'arms', ['curl', 'pullup', 'cablerow']],
  triceps: ['Triceps', 'Straighten your elbows.', 'Elbow', 'arms', ['pushdown', 'kickback', 'closepushup']],
  forearms: ['Forearms', 'Grip and move your wrists.', 'Wrist', 'arms', ['carry', 'curl', 'deadlift']],
  abs: ['Abs', 'Bend your trunk and keep it from arching.', null, 'core', ['plank', 'deadbug', 'curlup', 'kneeraise']],
  sides: ['Obliques', 'Turn your trunk and keep it from tipping sideways.', null, 'core', ['carry', 'plank', 'deadbug']],
  upperback: ['Upper back', 'Pulls your shoulder blades back.', null, 'row', ['row', 'cablerow', 'dbrow', 'ytw']],
  lats: ['Lats', 'Pull your arms down and back.', null, 'pull', ['pullup', 'pulldown', 'pullover']],
  lowerback: ['Lower back', 'Holds your spine steady and straightens it.', 'Back', 'hinge', ['deadlift', 'rdl', 'superman']],
  glutes: ['Glutes', 'Drive your hips forward and keep them level.', 'Hip', 'hinge', ['hipthrust', 'squat', 'bridge', 'splitsquat']],
  inner: ['Inner thighs', 'Pull your legs together and steady your hips.', 'Hip', 'lunge', ['splitsquat', 'walklunge', 'squat']],
  quads: ['Quads', 'Straighten your knees.', 'Knee', 'squat', ['squat', 'legpress', 'goblet', 'splitsquat', 'bwsquat']],
  hams: ['Hamstrings', 'Bend your knees and drive your hips back.', 'Knee', 'hamstring', ['rdl', 'legcurl', 'dbrdl', 'towelcurl']],
  calves: ['Calves', 'Push you up onto your toes.', 'Ankle', 'calf', ['calf', 'sprint', 'lowjump']],
  shins: ['Shins', 'Lift your toes and control your foot.', 'Ankle', 'calf', ['heeltoe', 'backwalk']],
};
// What each lift works: main muscles / muscles that help
const WORKS = Object.fromEntries(`
bench chest / shoulders triceps
chestpress chest / shoulders triceps
inclinedb chest / shoulders triceps
floorpress chest / shoulders triceps
pushup chest / shoulders triceps abs
inclinepushup chest / shoulders triceps
wallpush chest / shoulders triceps
ohp shoulders / triceps traps
dbpress shoulders / triceps traps
lateral shoulders / traps
pike shoulders / triceps chest
row upperback lats / biceps traps lowerback
cablerow upperback lats / biceps traps
dbrow upperback lats / biceps
ytw upperback / traps shoulders
pullup lats / biceps upperback forearms
pulldown lats / biceps upperback
pullover lats / chest triceps
superman lowerback / glutes upperback
squat quads glutes / inner hams lowerback
legpress quads glutes / hams
goblet quads glutes / inner abs
bwsquat quads glutes / hams
sitstand quads glutes / hams
deadlift glutes hams lowerback / quads traps forearms
rdl hams glutes / lowerback forearms
dbrdl hams glutes / lowerback forearms
kbdl glutes hams / quads lowerback
hipthrust glutes / hams quads
bridge glutes / hams
legcurl hams / calves
towelcurl hams / glutes calves
splitsquat quads glutes / hams inner
walklunge quads glutes / hams inner
stepup quads glutes / hams calves
calf calves /
sidelegraise glutes /
plank abs / sides shoulders glutes
deadbug abs / sides
curlup abs / sides
kneeraise abs / sides forearms
curl biceps / forearms
pushdown triceps /
kickback triceps /
closepushup triceps / chest shoulders
boxjump quads glutes / calves hams
lowjump quads glutes / calves hams
mbthrow chest / shoulders triceps abs
fastpushup chest / triceps shoulders
sprint hams glutes / quads calves
punches shoulders / triceps abs
intervals quads / hams calves glutes
punchrounds shoulders / triceps abs
sled quads glutes / calves chest
carry forearms traps / abs sides shoulders
oneleg glutes / calves shins
heeltoe calves shins / glutes
backwalk quads / calves shins
march quads / glutes abs
seatmarch quads / abs
`.trim().split('\n').map(l => { const [a, b] = l.split('/'), [id, ...main] = a.trim().split(' '); return [id, [main, b.trim() ? b.trim().split(' ') : []]]; }));

// Exercises people add themselves, and the searchable list in more.js, become lifts here.
// The areas are on the careful side, so an injury swaps out more and not less.
const EXTRA = { press: ['Shoulder Elbow Wrist', 'up'], overhead: ['Shoulder Elbow Wrist Neck', 'up'], row: ['Shoulder Elbow Wrist Back', 'up'], pull: ['Shoulder Elbow Wrist', 'up'], squat: ['Back Hip Knee Ankle', 'low'], hinge: ['Back Hip Knee Wrist', 'low'], hamstring: ['Knee Hip Back', 'low'], lunge: ['Hip Knee Ankle Back', 'low'], calf: ['Ankle Knee', 'low'], core: ['Back Neck Hip Shoulder', 'body'], arms: ['Elbow Wrist Shoulder', 'up'], jump: ['Back Hip Knee Ankle', 'form'], throw: ['Shoulder Elbow Wrist Back', 'form'], cond: ['Hip Knee Ankle Back', 'time'] };
const FORM = {
  press: 'Shoulder blades squeezed, wrists over your elbows. Lower slowly, then press.', overhead: 'Squeeze your glutes and keep your ribs down. Lift smoothly, lower slowly.',
  row: 'Keep your back flat. Pull with your elbows, squeeze, then lower slowly.', pull: 'Start with your arms long. Pull your elbows down, then return slowly.',
  squat: 'Whole foot down, knees in line with your toes. Go as deep as feels good, then stand.', hinge: 'Push your hips back with a flat back, then squeeze your glutes to finish.',
  hamstring: 'Move slowly both ways and don’t swing.', lunge: 'Keep your front foot flat and your knee in line with your toes.', calf: 'Go through your full range and pause at the top.',
  core: 'Brace like someone’s about to poke your belly. Keep breathing.', arms: 'Keep your upper arms still. Lower slowly.', jump: 'Land softly with your knees bent. Reset before each one.',
  throw: 'Brace first, then move fast. Reset before each one.', cond: 'Start easy. You should be able to say a few words at a time.',
};
function addLift(id, name, gear, main, helps, kind) {
  let type = kind === 'c' ? 'cond' : kind === 'j' ? (['chest', 'shoulders', 'lats', 'abs', 'triceps'].includes(main) ? 'throw' : 'jump') : MUSCLE[main][3];
  if (type === 'squat' && /lunge|split|step/i.test(name)) type = 'lunge';
  if (type === 'hamstring' && !/curl|slide/i.test(name)) type = 'hinge';
  if (main === 'glutes' && /abduct|walk|leg lift|kickback/i.test(name)) type = 'calf';
  let [areas, how] = EXTRA[type];
  if (main === 'glutes' || main === 'inner') areas = 'Hip Knee Back';
  if (kind === 'c' && ['shoulders', 'chest', 'lats'].includes(main)) areas = 'Shoulder Elbow';
  if (/curl/i.test(name) && main === 'biceps') areas = 'Elbow Wrist';
  how = kind === 'd' ? 'db' : kind === 'p' ? 'plate' : kind === 'w' ? 'body' : kind === 't' ? 'time' : how === 'body' && kind === 'b' ? 'up' : how;
  const amount = { t: '30 sec', c: '10 min', j: '5' }[kind];
  LIFTS[id] = [name, type, gear, areas, how, FORM[type], amount || '8 to 12'];
  WORKS[id] = [[main], helps];
  if (kind === 'c') MY_DOSE[id] = [1, '10 min']; else if (amount) MY_DOSE[id] = [3, amount];
}

// Plans. days: name, short line, optional header color, warm-up moves, lifts [id, sets, reps, group].
// week: which day falls on Mon..Sun (null = rest).
// The "not checked by a professional" warning. Change or remove it here once someone qualified has reviewed the site.
const WARN = {
  title: 'Not checked by a professional yet.',
  sore: 'This is based on public health information we found. It can’t tell you what’s wrong, so if you’re worried, see a doctor or physical therapist.',
  plan: 'These plans and lift swaps are based on public fitness information we found. Start light, and stop if something hurts.',
  lifts: 'Lifts and swaps haven’t been checked by a professional yet.',
  short: 'LiftReady is based on public information and hasn’t been checked by a professional yet. It’s not medical advice.',
};
// The "My story" page. The first line is shown larger. Written with and approved by the person who made LiftReady.
const STORY = {
  open: 'Before I ever picked up a weight, I broke my tibia.',
  text: [
    'Physical therapy got me through it. My physical therapist did more than treat an injury. They helped me through a tough time, and somewhere along the way I realized I wanted to do the same for other people.',
    'Later, my sister’s boyfriend introduced me to lifting. I also wrestle and play soccer, so I know how much it means to be able to do what you love. But when I started lifting, I wished I had someone to guide me and help me prevent injuries.',
    'LiftReady is my way of being that guide for someone else. It’s free, because I made it to help people, not to make money.',
    'One day, I hope to be a physical therapist who helps people get back to what matters most to them. For one person, that’s playing for a top team. For another, it’s walking their grandchild to the park, or simply giving them a hug.',
  ],
  close: 'Those moments are worth protecting.',
  name: 'Carlos',
};
// The goal picked on "About you" and the plan it suggests
const GOALS = { strong: ['Get stronger', 'ss'], muscle: ['Build muscle', 'ss'], sport: ['Train for sport', 'sc'], move: ['Move better', 'fit'] };
// Adult BMI ranges (age 20 and up): https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html
const BMI_RANGES = [
  [18.5, 'Underweight', 'Under 18.5. If that’s new for you or you’re losing weight without trying, check with a doctor.'],
  [25, 'Healthy weight', 'From 18.5 up to 25.'],
  [30, 'Overweight', 'From 25 up to 30. Plenty of muscular lifters land here.'],
  [Infinity, 'Obesity', '30 and up. It’s a reason to ask a doctor about the full picture, not a reason to skip lifting.'],
];
const PLANS = {
  ss: {
    name: 'Size and Strength', count: '4 days', about: 'Build muscle and lift heavier.',
    week: [0, 1, null, 2, 3, null, null],
    why: ['Why warm up first?', 'Warm muscles move more easily, and lighter practice sets let your body rehearse the lift before it gets heavy.'],
    days: [
      { name: 'Upper body', tag: 'A', warm: ['pullapart', 'shouldercircles', 'openers', 'wallslides', 'pushups'], lifts: [['bench', 3, '5 to 8'], ['row', 3, '8 to 12'], ['dbpress', 3, '8 to 12'], ['pulldown', 3, '8 to 12'], ['curl', 3, '8 to 12']] },
      { name: 'Lower body', tag: 'A', warm: ['anklerocks', 'hipopeners', 'bridges', 'legswings', 'airsquats'], lifts: [['squat', 3, '5 to 8'], ['rdl', 3, '8 to 12'], ['legpress', 3, '8 to 12'], ['calf', 3, '8 to 12'], ['plank', 3, '30 sec']] },
      { name: 'Upper body', tag: 'B', warm: ['shouldercircles', 'wallslides', 'pullapart', 'openers', 'pushups'], lifts: [['ohp', 3, '5 to 8'], ['pullup', 3, '8 to 12'], ['inclinedb', 3, '8 to 12'], ['cablerow', 3, '8 to 12'], ['pushdown', 3, '8 to 12']] },
      { name: 'Lower body', tag: 'B', warm: ['bridges', 'hipopeners', 'anklerocks', 'legswings', 'airsquats'], lifts: [['deadlift', 2, '5'], ['splitsquat', 3, '8 to 12 each leg'], ['legcurl', 3, '8 to 12'], ['calf', 3, '8 to 12'], ['kneeraise', 3, '8 to 12']] },
    ],
  },
  sc: {
    name: 'Strength and Conditioning', count: '4 days', about: 'For athletes: power, speed and stamina.',
    week: [0, 1, null, 2, null, 3, null], season: [0, null, null, 2, null, null, null],
    why: ['Why explosive work first?', 'Jumps, throws and sprints need fast, clean effort. You do them best while your body is fresh.'],
    days: [
      { name: 'Lower body', warm: ['legswings', 'hipopeners', 'anklerocks', 'skips', 'buildups'], lifts: [['boxjump', 3, '3', 'Explosive'], ['squat', 3, '5', 'Strength'], ['rdl', 3, '8', 'Strength'], ['walklunge', 2, '10 each leg', 'Strength'], ['plank', 3, '30 sec', 'Finish']] },
      { name: 'Conditioning', warm: ['legswings', 'anklerocks', 'skips', 'hipopeners', 'buildups'], lifts: [['intervals', 8, 'rounds', 'Conditioning']] },
      { name: 'Upper body', warm: ['pullapart', 'shouldercircles', 'pushups', 'openers', 'wallslides'], lifts: [['mbthrow', 3, '5', 'Explosive'], ['bench', 3, '5', 'Strength'], ['pullup', 3, '6 to 8', 'Strength'], ['row', 3, '8', 'Strength'], ['carry', 4, '20 yards', 'Finish']] },
      { name: 'Full body', warm: ['legswings', 'skips', 'buildups', 'hipopeners', 'shouldercircles'], lifts: [['sprint', 6, '1', 'Explosive'], ['deadlift', 3, '3 to 5', 'Strength'], ['dbpress', 3, '6', 'Strength'], ['sled', 1, '8 min', 'Finish']] },
    ],
  },
  fit: {
    name: 'FitReady', count: '3 days', about: 'Move better, stay steady and get stronger at any age.',
    week: [0, null, 1, null, 2, null, null],
    why: ['Why this helps your bones', 'Bones respond to load. Lifting a little more over time helps keep them strong.'],
    days: [
      { name: 'Strength and balance', warm: ['anklecircles', 'hipcircles', 'turns', 'armraises'], lifts: [['sitstand', 2, '10 to 12', 'Strength'], ['cablerow', 2, '10 to 12', 'Strength'], ['inclinepushup', 2, '10 to 12', 'Strength'], ['oneleg', 3, '20 sec each side', 'Balance, near a wall']] },
      { name: 'Lift and carry', warm: ['hipcircles', 'anklecircles', 'turns', 'armraises'], lifts: [['kbdl', 2, '10 to 12', 'Strength'], ['dbpress', 2, '10 to 12', 'Strength'], ['carry', 2, '20 yards', 'Strength'], ['heeltoe', 3, '10 steps', 'Balance, near a wall']] },
      { name: 'Steps and steady', warm: ['anklecircles', 'hipcircles', 'armraises', 'turns'], lifts: [['stepup', 2, '10 each leg', 'Strength'], ['pulldown', 2, '10 to 12', 'Strength'], ['chestpress', 2, '10 to 12', 'Strength'], ['calf', 2, '10 to 12', 'Strength'], ['backwalk', 3, '10 steps', 'Balance, near a wall']] },
    ],
  },
};
const MY_WHY = ['Why warm up first?', PLANS.ss.why[1]];

// Suggested [sets, reps] in someone's own routine, for lifts that differ from the usual 3 sets of 8 to 12.
const MY_DOSE = { deadlift: [3, '5'], boxjump: [3, '3'], mbthrow: [3, '5'], sprint: [6, '1'], intervals: [8, 'rounds'], sled: [1, '8 min'], carry: [4, '20 yards'] };
MORE.forEach((m, i) => addLift('m' + i, m[0], m[1], m[2], m[3] ? m[3].split(' ') : [], m[4]));
// How someone likes to train in their own routine. Changes the suggested reps on weights.
const STYLES = { mixed: 'Mixed', heavy: 'Heavier, 5 to 8 reps', light: 'Lighter, 12 to 15 reps' };

// Home screen background for everyone. Put a picture in an images folder and
// write its name here, like 'images/home.jpg'. Leave empty for the red plate.
const HOME_PHOTO = 'images/home.jpg';

// Lifts shown when someone builds their own routine.
const PICKER = [
  ['Chest and shoulders', ['bench', 'inclinedb', 'chestpress', 'pushup', 'ohp', 'dbpress', 'lateral']],
  ['Back', ['row', 'cablerow', 'dbrow', 'pullup', 'pulldown']],
  ['Legs', ['squat', 'goblet', 'legpress', 'deadlift', 'rdl', 'hipthrust', 'legcurl', 'splitsquat', 'walklunge', 'stepup', 'calf']],
  ['Arms and core', ['curl', 'pushdown', 'plank', 'deadbug', 'kneeraise', 'carry']],
  ['Speed and conditioning', ['boxjump', 'mbthrow', 'sprint', 'intervals', 'sled']],
];

// Warm-up moves: [name, amount, how, why ({lift} becomes one of today's lifts),
//   areas it uses, lift types it prepares, gear]
const MOVES = {
  easy: ['Easy cardio', '', 'Walk, march in place, bike or row. You should still be able to talk.', 'This warms up your whole body.', 'Hip Knee Ankle', []],
  easyarms: ['Easy punches', '', 'Sit or stand tall and punch lightly in front of you.', 'This warms you up without using your legs.', 'Shoulder Elbow', []],
  breathe: ['Slow belly breaths', '', 'Lie on your back, knees bent. Breathe in through your nose, then out slowly.', 'This helps you relax and settle in.', '', []],
  pullapart: ['Band pull-aparts', '15 slow reps', 'Pull until the band touches your chest.', 'This gets your upper back ready to hold you steady on {lift}.', 'Shoulder', ['press', 'row', 'pull', 'overhead'], 2],
  pullbacks: ['Arm pull-backs', '15 slow reps', 'Arms straight ahead. Open them wide and squeeze your shoulder blades.', 'This wakes up your upper back for {lift}.', 'Shoulder', ['press', 'row', 'pull', 'overhead']],
  shouldercircles: ['Shoulder circles', '10 each way', 'Hands on your shoulders. Draw big, slow circles with your elbows.', 'This loosens your shoulders for {lift}.', 'Shoulder', ['overhead', 'press', 'pull', 'throw', 'row', 'carry']],
  openers: ['Upper-back rotations', '6 each side', 'On hands and knees, one hand behind your head. Turn that elbow up to the ceiling.', 'This helps your upper back turn and open for {lift}.', 'Neck Shoulder Wrist Knee Back', ['press', 'overhead', 'pull', 'row', 'squat']],
  turns: ['Standing turns', '8 each side', 'Cross your arms and turn slowly side to side. Hips stay forward.', 'This loosens your upper back for {lift}.', 'Neck Back', ['row', 'pull', 'press', 'overhead', 'carry', 'squat', 'arms']],
  wallslides: ['Wall slides', '10 slow reps', 'Back against a wall, arms like a goalpost. Slide them up, then down.', 'This helps your shoulders move overhead for {lift}.', 'Shoulder Neck', ['overhead', 'pull', 'press']],
  pushups: ['Easy push-ups', '8 reps', 'Hands on the floor or a bench. Move smoothly and stop well before you get tired.', 'This gets your chest and arms ready for {lift}.', 'Shoulder Elbow Wrist', ['press', 'throw', 'arms']],
  armraises: ['Arm raises', '10 slow reps', 'Raise both arms overhead as far as feels good, then lower.', 'This helps your shoulders reach for {lift}.', 'Shoulder Neck', ['overhead', 'press', 'pull', 'row', 'carry']],
  anklerocks: ['Ankle rocks', '10 each side', 'Kneel on one knee. Push your front knee past your toes with your heel down.', 'This helps your ankles bend for {lift}.', 'Ankle Knee', ['squat', 'lunge', 'calf', 'jump', 'run']],
  hipopeners: ['Hip openers', '6 each side', 'Kneel on one knee and squeeze that glute. Shift forward and reach up.', 'This loosens the front of your hips for {lift}.', 'Hip Knee', ['squat', 'hinge', 'lunge', 'run', 'cond', 'jump']],
  bridges: ['Glute bridges', '12 reps', 'Lie on your back, knees bent. Lift your hips and squeeze for one second.', 'This wakes up your glutes for {lift}.', 'Hip Back', ['hinge', 'squat', 'hamstring', 'lunge']],
  legswings: ['Leg swings', '10 each leg', 'Hold a wall beside you. Swing one leg forward and back, nice and loose.', 'This loosens your hips for {lift}.', 'Hip', ['hinge', 'hamstring', 'squat', 'run', 'cond', 'jump']],
  airsquats: ['Easy squats', '8 slow reps', 'No weight. Sit down as far as feels good, then stand tall.', 'This practices the bend you need for {lift}.', 'Hip Knee Ankle', ['squat', 'lunge', 'jump']],
  skips: ['Skips', '20 yards, twice', 'Skip lightly, driving one knee up at a time.', 'This gets you springy for {lift}.', 'Hip Knee Ankle', ['run', 'jump', 'cond']],
  buildups: ['Build-up runs', '2 easy runs', 'Start at a jog and speed up smoothly to about three quarters of your top speed.', 'This gets you ready to go fast for {lift}.', 'Hip Knee Ankle Back', ['run', 'cond']],
  hipcircles: ['Hip circles', '8 each way', 'Hands on your hips. Draw slow circles. Hold a chair if you need to.', 'This loosens your hips for {lift}.', 'Hip Back', ['squat', 'hinge', 'lunge', 'balance']],
  anklecircles: ['Ankle circles', '8 each way', 'Hold a chair or sit down. Lift one foot and draw circles with your toes.', 'This gets your ankles ready to keep you steady on {lift}.', 'Ankle', ['balance', 'calf', 'lunge', 'squat']],
  rockbacks: ['Rock-backs', '8 slow reps', 'On hands and knees, sit your hips back toward your heels, then return.', 'This eases your hips and back.', 'Knee Wrist Hip', []],
};
const MOBILITY = ['rockbacks', 'openers', 'hipopeners', 'anklerocks', 'legswings', 'turns', 'armraises', 'bridges'];

// Monthly mobility check. Answers go from tightest to loosest.
const CHECKS = [
  { id: 'ankle', area: 'Ankle', name: 'Ankles', how: 'Face a wall, one foot forward. Touch your knee to the wall with your heel down. Slide your foot back until you can only just do it.', ask: 'How far are your toes from the wall?', a: ['Close to touching', 'About a fist', 'More than a fist'] },
  { id: 'hip', area: 'Hip', name: 'Hips', how: 'Lie on your back near the end of a bed, or on the floor. Hug one knee to your chest and let the other leg relax.', ask: 'What does the relaxed leg do?', a: ['Lifts a lot', 'Lifts a little', 'Stays flat'] },
  { id: 'shoulder', area: 'Shoulder', name: 'Shoulders', how: 'Reach one hand over your shoulder and down your back. Reach the other hand up from below.', ask: 'How close are your hands?', a: ['Far apart', 'Within a hand', 'Fingers touch'] },
];

// Something sore?
const SORE_WHERE = ['Neck', 'Traps', 'Shoulders', 'Chest', 'Biceps', 'Triceps', 'Forearms', 'Abs', 'Obliques', 'Upper back', 'Lats', 'Lower back', 'Glutes', 'Inner thighs', 'Quads', 'Hamstrings', 'Calves', 'Shins', 'Elbow', 'Wrist', 'Hip', 'Knee', 'Ankle'];
const SORE_FEEL = ['Sore', 'Tight', 'Achy', 'Weak', 'Pinching', 'Sharp', 'Numb or tingling'];
const SORE_WHEN = ['During a lift', 'The day after', 'All the time'];
// Which off-limits area rests each spot
const SPOTS = { Neck: 'Neck', Traps: null, Shoulders: 'Shoulder', Elbow: 'Elbow', Wrist: 'Wrist', Chest: null, Biceps: null, Triceps: null, Forearms: null, Abs: null, Obliques: null, 'Upper back': null, Lats: null, 'Lower back': 'Back', Glutes: null, 'Inner thighs': null, Hip: 'Hip', Quads: null, Hamstrings: null, Knee: 'Knee', Calves: null, Shins: 'Ankle', Ankle: 'Ankle' };
// Muscles, as opposed to joints
const MUSCLES = SORE_WHERE.filter(x => !['Neck', 'Elbow', 'Wrist', 'Hip', 'Knee', 'Ankle', 'Shins'].includes(x));
// Extra warning signs for some spots
const WATCH = {
  Shins: 'Pain in one small spot on the bone can be a stress fracture, so stop running and jumping and get it checked.',
  'Inner thighs': 'A bulge in your groin needs a doctor.', Abs: 'A bulge in your belly, or belly pain with fever or vomiting, needs a doctor.',
  Calves: 'A swollen, warm or red calf needs care right away.', 'Lower back': 'Numbness in your groin, or trouble with your bladder or bowels, needs emergency care.',
  Neck: 'Pain after a fall or a hit, or with a bad headache or fever, needs care right away.', Chest: 'Call 911 for chest pain or pressure.',
};
// What each spot usually means. load: what tends to overwork it. The next five say what that feeling can mean there.
// fix: what to change in training. moves: easy moves to try. src: where to read more.
const DOMS = ['Cleveland Clinic', 'https://my.clevelandclinic.org/health/symptoms/delayed-onset-muscle-soreness'], PULLED = ['Mayo Clinic Press', 'https://mcpress.mayoclinic.org/living-well/understanding-and-treating-a-pulled-muscle/'], TENDON = ['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/tendinopathy/symptoms-causes/syc-20580660'];
const SORE = {
  Neck: { load: 'Shrugging your shoulders up during presses, or craning to look up in deadlifts and rows, makes your neck do extra work.', tight: 'Tense upper traps, a hard night’s sleep or hours looking down at a screen can all leave it stiff.', pinch: 'A pinch when you look up or turn can be a small neck joint that’s irritated.', weak: 'If holding your head up feels tiring, the muscles may just be worn out.', sharp: 'A sudden sharp pain can be a neck strain or an irritated joint.', numb: 'Tingling that runs into your arm or hand can come from a nerve in your neck.', fix: 'Keep your eyes level and your shoulders away from your ears. Skip overhead presses until turning your head feels normal.', moves: ['turns', 'shouldercircles'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/neck/neck-sprain'] },
  Traps: { load: 'Shrugs, heavy carries and deadlifts all hang weight from your traps.', tight: 'Traps often tighten when you hold your shoulders up, in lifts or at a desk.', pinch: 'A pinch near the top of your shoulder blade often shows up when you shrug or look up under load.', weak: 'If your grip and traps give out first on carries, they’re tired and need more rest.', sharp: 'A sudden grab beside your neck can be a pulled trap.', numb: 'Tingling from here into your arm usually has more to do with a nerve in your neck than the muscle.', fix: 'Use lighter carries and deadlifts, and let your shoulders hang between reps.', moves: ['shouldercircles', 'turns'], src: PULLED },
  Shoulders: { load: 'Lots of overhead work, or bench with your elbows flared wide, can irritate the rotator cuff, the small muscles that steady your shoulder.', tight: 'Tight chest and lats can pull your shoulders forward and make reaching up feel stiff.', pinch: 'Pain when you raise your arm can happen when the rotator cuff gets squeezed under the bone on top of your shoulder.', weak: 'The rotator cuff tires before your big muscles do, so presses can feel shaky.', sharp: 'Sudden sharp pain when lifting your arm can be an irritated or torn rotator cuff.', numb: 'Tingling down your arm can come from a nerve in your neck or shoulder.', fix: 'Skip overhead pressing for now. Press with your elbows closer to your sides, and stay in the range that doesn’t hurt.', moves: ['pullbacks', 'shouldercircles'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/shoulder/shoulder-impingementrotator-cuff-tendinitis'] },
  Chest: { load: 'Bench press, dips and push-ups stretch and load your chest the most at the bottom of each rep.', tight: 'A tight chest muscle is common after pressing. It feels like a stretch when you open your arms.', pinch: '', weak: '', sharp: '', numb: '', fix: 'Press lighter and stop a little above the deepest point.', moves: ['pullbacks', 'openers'], src: ['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/chest-pain/symptoms-causes/syc-20370838'] },
  Biceps: { load: 'Curls work them directly, and every row and pull-up works them again.', tight: 'They can feel short and stiff after curls, so your elbow doesn’t want to straighten all the way.', pinch: 'A pinch at the front of your shoulder during curls or rows can be the biceps tendon.', weak: 'They work in every pulling lift, so they may just need a day off from pulling.', sharp: 'A sudden pop near your elbow, then bruising or weakness, can be a torn tendon. See a doctor within a day or two, because repairs work best early.', numb: 'Tingling past your elbow points to a nerve, not the muscle.', fix: 'Skip curls and do fewer pulling sets. Lower the weight slowly without swinging.', moves: ['pullbacks', 'easyarms'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/elbow/biceps-tendon-tear-at-the-elbow'] },
  Triceps: { load: 'They help with every press, so chest day and arm day both hit them.', tight: 'They often feel stiff when you bend your elbow and reach overhead.', pinch: 'A pinch at the back of your elbow when you lock out can be the triceps tendon.', weak: 'If the top half of your press gets hard, tired triceps are a likely reason.', sharp: 'Sudden pain or a pop at the back of your elbow can be a tendon injury.', numb: 'Tingling into your ring and little fingers can come from the nerve behind your elbow.', fix: 'Skip overhead extensions and dips. Use lighter pushdowns and don’t slam your elbows straight.', moves: ['easyarms', 'shouldercircles'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/elbow/triceps-tendon-tear-at-the-elbow/'] },
  Forearms: { load: 'Deadlifts, rows, pull-ups and carries all make you hold on hard.', tight: 'Long gripping sets leave your forearms pumped and stiff. It usually eases once you let go and move your hands.', pinch: 'Pain near your elbow when you grip can be the tendon where your forearm muscles attach.', weak: 'A grip that gives out early usually means your forearms haven’t recovered.', sharp: 'Sharp pain on one spot of the bone needs a check, especially after a fall.', numb: 'Tingling in your fingers after gripping can be a squeezed nerve at your wrist or elbow.', fix: 'Use lifting straps or lighter pulls for a few days, and keep your wrists straight.', moves: ['easyarms', 'pullbacks'], src: ['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/golfers-elbow/symptoms-causes/syc-20372868'] },
  Abs: { load: 'Leg raises, crunches and heavy bracing all work them, and laughing or coughing will remind you.', tight: 'They can feel stiff when you stand tall or lean back the day after core work.', pinch: 'A pinch as you sit up can be a small strain in the muscle.', weak: 'Tired abs make it harder to brace, so go easy on heavy squats and deadlifts too.', sharp: 'Sudden sharp pain while lifting can be a strain or a hernia.', numb: 'Numb skin on your belly isn’t normal soreness, so have it checked.', fix: 'Swap leg raises and crunches for dead bugs or a short plank.', moves: ['breathe', 'rockbacks'], src: ['Cleveland Clinic', 'https://my.clevelandclinic.org/health/diseases/21807-abdominal-muscle-strain'] },
  Obliques: { load: 'Twists, one-sided carries and side planks work them. So does wrestling.', tight: 'They can feel stiff when you turn or bend sideways.', pinch: 'A pinch as you twist can be a small strain between your ribs and hip.', weak: 'If you tip sideways on carries, they’re tired. Use less weight.', sharp: 'Sharp pain when you twist, cough or breathe in can be a side strain or a sore rib.', numb: 'Tingling or burning around your side should be checked, especially with a rash.', fix: 'Skip twisting lifts and use an even weight in both hands.', moves: ['turns', 'breathe'], src: ['Cleveland Clinic', 'https://my.clevelandclinic.org/health/diseases/21807-abdominal-muscle-strain'] },
  'Upper back': { load: 'Rows and pull-ups work it hard, and it also holds you steady in squats and deadlifts.', tight: 'Sitting hunched over makes it stiff, and heavy rows add to that.', pinch: 'A pinch by your shoulder blade when you breathe or twist can be an irritated rib joint.', weak: 'If your chest drops in squats or deadlifts, your upper back may be tired.', sharp: 'Sharp pain beside your spine can be a pulled muscle or an irritated rib joint.', numb: 'Tingling around your ribs or into your arm points to a nerve.', fix: 'Try rows with your chest supported, and use less weight on lifts that bend you forward.', moves: ['openers', 'pullbacks'], src: PULLED },
  Lats: { load: 'Pull-ups, pulldowns and rows work them through a big stretch.', tight: 'Tight lats make it hard to get your arms straight overhead.', pinch: 'A pinch near your armpit at the bottom of a pull-up can be the lat or your shoulder being overstretched.', weak: 'If pull-ups drop off fast, your lats probably haven’t recovered.', sharp: 'Sudden pain near your armpit during a pull can be a strain.', numb: 'Tingling down your arm isn’t from your lats. It points to a nerve.', fix: 'Swap pull-ups for lighter pulldowns, and don’t drop into a dead hang.', moves: ['armraises', 'openers'], src: PULLED },
  'Lower back': { load: 'Rounding your back or lifting more than you’re ready for in deadlifts, squats and rows can strain the muscles there.', tight: 'It often feels stiff after heavy lifting or a long time sitting. Moving gently usually helps more than lying still.', pinch: 'A pinch when you lean back can be an irritated joint in your spine, often from arching too hard.', weak: 'If your back rounds near the end of a set, it’s tired. That’s the time to stop the set.', sharp: 'Sudden sharp pain can be a strained muscle or an irritated disk.', numb: 'Pain or tingling down your leg can mean a nerve in your back is irritated. People call it sciatica.', fix: 'Skip deadlifts and bent-over rows for now. Use hip thrusts, leg press or rows with your chest supported.', moves: ['rockbacks', 'bridges'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/back/low-back-pain'] },
  Glutes: { load: 'Hip thrusts, deep squats and lunges work them hardest, mostly while they’re stretched.', tight: 'They can feel stiff when you sit or bend, especially after lunges.', pinch: 'A pinch deep in your buttock can be the hamstring tendon or a nerve that runs through there.', weak: 'If your knees cave in on squats, your glutes may be tired.', sharp: 'Sudden pain low in your buttock can be a hamstring pulled near the top.', numb: 'Tingling from your buttock down your leg can be sciatica, a nerve irritated in your lower back.', fix: 'Do bodyweight bridges in place of hip thrusts and lunges.', moves: ['hipcircles', 'bridges'], src: DOMS },
  'Inner thighs': { load: 'Wide squats, lunges, wrestling shots and quick side steps all load them.', tight: 'They tighten when they’re not used to wide stances.', pinch: 'A pinch up by your groin in a deep squat may be your hip joint, not the muscle.', weak: 'If squeezing your knees together is weak or hurts, it can be a mild groin strain.', sharp: 'Sudden pain while changing direction or spreading your legs can be a groin strain.', numb: 'Numbness in your groin can be an emergency. Get care right away.', fix: 'Bring your feet in on squats and skip lunges and side-to-side work.', moves: ['hipcircles', 'legswings'], src: ['Mayo Clinic', 'https://sportsmedicine.mayoclinic.org/condition/muscle-strains/'] },
  Quads: { load: 'Squats, lunges and leg press work them hardest, especially on the way down.', tight: 'They can feel stiff on stairs or when you pull your heel to your butt.', pinch: 'A pinch just above or below your kneecap is often the tendon there, not the muscle.', weak: 'Wobbly legs on stairs after leg day just mean your quads are still recovering.', sharp: 'Sudden pain in the front of your thigh while sprinting or kicking can be a quad strain.', numb: 'Numbness on the outside of your thigh can come from a squeezed nerve near your hip. Tight belts can cause it.', fix: 'Use hip thrusts or leg curls today, or squat lighter and not as deep.', moves: ['legswings', 'airsquats'], src: DOMS },
  Hamstrings: { load: 'Romanian deadlifts and leg curls stretch them under load, and sprinting works them hard.', tight: 'They often feel tight after deadlifts. Easy swings beat a hard stretch on a sore muscle.', pinch: 'A pinch right where you sit can be the tendon at the top of your hamstring.', weak: 'Weak and sore after sprints or deadlifts can be a mild strain, so test it slowly.', sharp: 'A sudden pain or pop at the back of your thigh is how a pulled hamstring usually feels.', numb: 'Tingling down the back of your leg can be sciatica, which starts in your lower back.', fix: 'Skip Romanian deadlifts and sprints. Bridges and easy cycling are gentler.', moves: ['legswings', 'bridges'], src: ['NHS', 'https://www.nhs.uk/conditions/hamstring-injury/'] },
  Calves: { load: 'Calf raises, jumping, running and jump rope all pile up on them.', tight: 'Tight calves can stop your heels from staying down in a squat.', pinch: 'A pinch at the back of your heel can be your Achilles tendon.', weak: 'If you can’t rise onto your toes like normal, let them recover before you jump or run.', sharp: 'A sudden pop in your calf or heel can be a torn calf or Achilles tendon. See a doctor right away.', numb: 'Tingling in your foot can come from a nerve near your ankle or in your lower back.', fix: 'Skip jumps and runs. Bike instead, and do slow calf raises only if they don’t hurt.', moves: ['anklecircles', 'anklerocks'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/foot-ankle/achilles-tendinitis'] },
  Shins: { load: 'A jump in running or jumping can cause shin splints, a soreness along the inside of your shinbone.', tight: 'The muscle beside your shin can feel tight after a lot of running or walking uphill.', pinch: 'Pain in one spot you can cover with a fingertip needs more care than soreness spread along the bone.', weak: 'If your foot slaps down when you walk, get it checked.', sharp: 'Sharp pain in one spot on the bone can be a stress fracture.', numb: 'Numbness with a very tight, swelling shin can be an emergency. Get care right away.', fix: 'Trade running and jumping for biking until walking and hopping don’t hurt. Then build back up slowly.', moves: ['anklecircles', 'anklerocks'], src: ['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/shin-splints/symptoms-causes/syc-20354105'] },
  Elbow: { load: 'Lots of gripping, curling and pulling can irritate the tendons. On the outside people call it tennis elbow, and on the inside golfer’s elbow.', tight: 'It can feel stiff after heavy pulling, or if you curl with bent wrists.', pinch: 'A pinch when you lock out a press can be the back of the joint or the triceps tendon.', weak: 'A weak grip with a sore elbow often means a tendon is irritated.', sharp: 'Sudden sharp pain or a pop can be a tendon tear or a joint injury.', numb: 'Tingling in your ring and little fingers can come from the nerve on the inside of your elbow.', fix: 'Do fewer curls and pull-ups for a couple of weeks. Keep your wrists straight and use a lighter grip.', moves: ['easyarms', 'shouldercircles'], src: ['Mayo Clinic', 'https://www.mayoclinic.org/diseases-conditions/golfers-elbow/symptoms-causes/syc-20372868'] },
  Wrist: { load: 'Push-ups and bars that bend your wrist back put a lot of pressure on it.', tight: 'It can feel stiff when you’re not used to bending it back, like in push-ups.', pinch: 'A pinch on the back of your wrist in push-ups usually comes from bending it too far under load.', weak: 'A weak or painful grip can be an irritated tendon.', sharp: 'Sharp pain after a fall can be a break, even if you can still move it.', numb: 'Tingling in your thumb and first fingers can be carpal tunnel, a squeezed nerve at your wrist.', fix: 'Do push-ups on dumbbells or your fists so your wrist stays straight, and stack the bar over your forearm.', moves: ['easyarms', 'pullbacks'], src: ['Cleveland Clinic', 'https://my.clevelandclinic.org/health/symptoms/17667-wrist-pain'] },
  Hip: { load: 'Deep squats, lunges and running all ask a lot from your hips.', tight: 'Sitting a lot can leave the front of your hips tight, and you feel it in lunges and squats.', pinch: 'A pinch in your groin at the bottom of a squat can happen when the hip joint runs out of room.', weak: 'If your hips drop or sway on one leg, the muscles on the side may be tired.', sharp: 'A stabbing pain when you twist or squat can be a problem inside the joint.', numb: 'Tingling from your hip down your leg can be a nerve in your lower back.', fix: 'Squat a little higher and try a wider stance with your toes turned out. Skip lunges if they hurt.', moves: ['hipcircles', 'legswings'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/hip-thigh/femoroacetabular-impingement'] },
  Knee: { load: 'A quick jump in squats, running or stairs can irritate the area around your kneecap.', tight: 'Tight quads can make the front of your knee feel stiff, mostly after sitting.', pinch: 'A pinch at the bottom of a squat can come from around your kneecap or inside the joint.', weak: 'A knee that feels weak is often one that hurts, because pain makes your quad switch off.', sharp: 'Sudden sharp pain, or a knee that locks or gives way, can be a ligament or cartilage injury.', numb: 'Numbness around or below your knee points to a nerve.', fix: 'Try hip thrusts, or squat to a box at a height that doesn’t hurt. Skip jumping and running.', moves: ['legswings', 'bridges'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/kneelower-leg/patellofemoral-pain-syndrome'] },
  Ankle: { load: 'Jumping, running and deep squats load your ankle and Achilles tendon.', tight: 'A stiff ankle can make your heels lift in a squat.', pinch: 'A pinch at the front of your ankle in a deep squat usually means the joint is out of room.', weak: 'An ankle that feels wobbly is often left over from an old sprain.', sharp: 'Sharp pain after a roll can be a sprain or a break. If you can’t take four steps, get an X-ray.', numb: 'Tingling in the bottom of your foot can be a squeezed nerve at your ankle.', fix: 'Put your heels on small plates when you squat, and bike in place of running or jumping.', moves: ['anklecircles', 'anklerocks'], src: ['OrthoInfo', 'https://www.orthoinfo.org/bodypart/foot-ankle/achilles-tendinitis'] },
};
// How the feeling and the timing change the answer: [title, why, what to do today]. joint is for places that aren't muscles.
// {Your} becomes "Your quads", {is} becomes is or are, {it} becomes it or they.
const ANSWERS = {
  Sore: {
    'During a lift': ['{Your} may still be recovering', 'If {it} hurt{s} from the first set, your last workout probably hasn’t worn off yet.', 'Do your warm-up sets first. If {it} loosen{s} up, train light. If not, train something else.'],
    'The day after': ['This sounds like normal training soreness', 'Hard or new lifts stress a muscle, and it feels sore one to three days later while it heals. You’ll feel it most when you move or press on it.', 'Easy movement helps. Work other muscles until this one feels normal again.'],
    'All the time': ['{Your} may need a real break', 'After a big workout, soreness can hang around for a few days even when you rest. If you didn’t train hard lately, soreness that never lets up has another cause.', 'Rest {them} fully for a few days and only do easy movement.'],
    joint: ['The day after', '{Your} got a lot of work', 'Joints don’t get sore the way muscles do. The tendons and muscles around them do, and they take longer to recover.', 'Go lighter on anything that brings the soreness back.'],
  },
  Tight: {
    'During a lift': ['{Your} may need a longer warm-up', 'Tightness that eases as you go usually means the area is cold or not used to that range.', 'Pick the full warm-up. Start with the empty bar and go a little deeper each set.'],
    'The day after': ['This sounds like stiffness from training', 'Sore muscles swell a little and don’t like being stretched, so you feel stiff until they heal.', 'Keep moving with walks and easy reps. Don’t force a hard stretch.'],
    'All the time': ['This may come from your day, not your lifts', 'Sitting or holding one position for hours can keep an area stiff. A muscle can also stay tense to protect something sore nearby.', 'Get up and move for a minute or two every hour, and try the moves below each day for a week.'],
  },
  Achy: {
    'During a lift': ['{Your} may be doing more than {it} {is} ready for', 'A dull ache that builds with each set often means weight, reps or training days went up too fast.', 'Drop the weight until the ache is gone or barely there. If it keeps building, stop that lift for today.'],
    'The day after': ['{Your} got more work than usual', 'An ache the next day is a sign the last workout was a big step up.', 'Do about half your usual sets for this area next time, then build back up.'],
    'All the time': ['This could be an overworked tendon or joint', 'An ache that’s there even when you rest is past normal soreness.', 'Stop the lifts that bring it on, and book a visit with a doctor or physical therapist.'],
  },
  Weak: {
    'During a lift': ['{Your} {is} probably tired', 'A muscle can’t push as hard until it has recovered. Poor sleep and not eating enough do the same thing.', 'Take off some weight and stop two or three reps early.'],
    'The day after': ['This is part of normal recovery', 'A hard workout leaves a muscle weaker for a few days. It comes back stronger if you let it.', 'Rest {them} today. Eat, sleep and try again in a day or two.'],
    'All the time': ['Weakness that stays needs a check', 'Tired muscles bounce back in days. Weakness that doesn’t can come from an injury or a nerve.', 'Don’t test it with heavy weight. See a doctor or physical therapist soon.'],
  },
  Pinching: {
    'During a lift': ['Something may be getting squeezed in that position', 'A pinch at one point of a lift usually means that range or angle doesn’t suit you right now.', 'Stop just before the pinch. If it still pinches, swap the lift.'],
    'The day after': ['{Your} may be irritated from the last workout', 'Something got bothered, and now it complains when you move a certain way.', 'Stay out of the position that pinches for a few days.'],
    'All the time': ['This is more than a bad position', 'If it pinches even when you’re not lifting, something is staying irritated.', 'Rest it from lifting and book a visit with a doctor or physical therapist.'],
  },
  Sharp: {
    'During a lift': ['Stop that lift', 'Sharp pain during a lift is a warning, not something to push through.', 'Stop training this area today. Don’t test it with another set.'],
    'The day after': ['This isn’t normal soreness', 'Normal soreness is dull. A sharp pain the next day can mean a strain.', 'Rest it completely today.'],
    'All the time': ['Get this checked soon', 'Sharp pain that doesn’t stop when you rest can be an injury.', 'Don’t train this area. See a doctor in the next day or so.'],
  },
  'Numb or tingling': {
    'During a lift': ['A nerve may be getting squeezed', 'Numbness and tingling come from nerves, not tired muscles.', 'Stop the lift. If the feeling is gone in a few minutes, skip that lift until you’ve had it checked.'],
    'The day after': ['A nerve may be irritated', 'Muscle soreness doesn’t make you numb. A nerve that’s still tingling a day later is irritated.', 'Skip training this area and get it checked.'],
    'All the time': ['Get this checked soon', 'Numbness that doesn’t go away means a nerve is under pressure or hurt.', 'Don’t train this area. See a doctor as soon as you can.'],
  },
};
// When to get help, by timing
const HELP = {
  'During a lift': 'See a professional if it still hurts after two weeks of lighter training, or sooner if it’s getting worse.',
  'The day after': 'Training soreness usually fades within about five days. See a professional if it lasts more than a week.',
  'All the time': 'See a professional if it isn’t clearly better within a week. Go sooner if it wakes you up at night or you have a fever.',
};
