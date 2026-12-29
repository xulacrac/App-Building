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

// Plans. days: name, short line, optional header color, warm-up moves, lifts [id, sets, reps, group].
// week: which day falls on Mon..Sun (null = rest).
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
const SORE_WHERE = ['Neck', 'Shoulder', 'Elbow', 'Wrist', 'Chest', 'Upper back', 'Lower back', 'Hip', 'Quads', 'Hamstrings', 'Knee', 'Calves', 'Ankle'];
const SORE_FEEL = ['Sore', 'Tight', 'Achy', 'Weak', 'Pinching', 'Sharp', 'Numb or tingling'];
const SORE_WHEN = ['During a lift', 'The day after', 'All the time'];
// Which off-limits area rests each spot, and what usually works it hardest.
const SPOTS = {
  Neck: ['Neck', 'Shrugging during presses and looking up during lifts can both strain it.'],
  Shoulder: ['Shoulder', 'Pressing and overhead lifts work it hardest.'],
  Elbow: ['Elbow', 'Lots of gripping, curling and pressing works it hardest.'],
  Wrist: ['Wrist', 'Push-ups and bars that bend your wrist back work it hardest.'],
  Chest: [null, 'Bench press and push-ups work it hardest.'],
  'Upper back': [null, 'Rows, pulldowns and carries work it hardest.'],
  'Lower back': ['Back', 'Deadlifts, squats and bent-over rows work it hardest.'],
  Hip: ['Hip', 'Deep squats, lunges and running work it hardest.'],
  Quads: [null, 'Squats, lunges and leg press work them hardest.'],
  Hamstrings: [null, 'Deadlifts, leg curls and sprints work them hardest.'],
  Knee: ['Knee', 'Deep squats, lunges and jumping work it hardest.'],
  Calves: [null, 'Calf raises, jumping and running work them hardest.'],
  Ankle: ['Ankle', 'Jumping, running and deep squats work it hardest.'],
};
const MUSCLES = ['Chest', 'Upper back', 'Lower back', 'Quads', 'Hamstrings', 'Calves'];
// Each card: title, why it happens, what to do today.
const CARDS = {
  normal: ['This could be normal muscle soreness', 'Hard or new exercise stresses a muscle. It gets sore while it recovers.', 'Take the full warm-up and go lighter, or train something else.'],
  around: ['This could be soreness in the muscles around it', 'The muscles near a joint work hard too, and they can feel sore for a day or two.', 'Take the full warm-up and use lighter weight. Skip any lift that makes it worse.'],
  stiff: ['This could be stiffness', 'Muscles can feel tight when they are cold, tired or not used to that range.', 'Take the full warm-up. Start with light sets and only go as deep as feels good.'],
  load: ['This could be more work than it’s used to', 'An area can ache when weight, reps or training days go up faster than it can adapt.', 'Drop the weight until it feels fine. If it still aches, stop that lift today.'],
  pinch: ['This could be an irritated area', 'A pinch can happen when a joint or the tissue around it gets bothered in one position.', 'Stop the lift that causes it. Try a shorter range or a swap that doesn’t pinch.'],
  tired: ['This could be tired muscles', 'A muscle can’t push as hard until it has recovered.', 'Go lighter today, or take a rest day. Food and sleep help too.'],
  look: ['This one needs a closer look', 'Soreness from training usually fades. Something you feel all the time could have many causes, and an app can’t sort them out.', 'Rest that area and book a visit with a doctor or physical therapist.'],
};
