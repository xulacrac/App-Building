// Draws the lifter on the warm-up screens.
// A pose is a set of joint positions: h head, s shoulders, e elbows, w wrists,
// h(L/R) hips, k knees, f feet, a(L/R) foot tilt. L is the far side in side views.
// Two poses move back and forth. Three or more play as a loop.
const FRONT = { h: [195, 58], sL: [168, 120], sR: [222, 120], hL: [180, 190], hR: [210, 190], eL: [144, 160], wL: [140, 202], eR: [246, 160], wR: [250, 202], kL: [174, 246], fL: [168, 300], kR: [216, 246], fR: [222, 300] };
const SIDE = { side: 1, h: [203, 58], sL: [195, 120], sR: [195, 120], hL: [193, 192], hR: [193, 192], eL: [184, 160], wL: [202, 196], eR: [186, 160], wR: [208, 198], kL: [199, 246], fL: [190, 300], kR: [201, 246], fR: [195, 300], aL: 0, aR: 0 };
const mix = (base, o) => ({ ...base, ...o });
const QUAD = mix(SIDE, { h: [300, 172], sL: [250, 196], sR: [250, 196], hL: [152, 204], hR: [152, 204], eL: [252, 246], wL: [256, 296], eR: [256, 246], wR: [264, 298], kL: [152, 292], fL: [98, 290], kR: [160, 294], fR: [106, 292], aL: 58, aR: 58 });
const LIE = mix(SIDE, { h: [62, 276], sL: [120, 288], sR: [120, 288], hL: [205, 290], hR: [205, 290], eL: [152, 300], wL: [190, 302], eR: [152, 300], wR: [190, 302], kL: [258, 236], fL: [268, 300], kR: [266, 236], fR: [276, 300] });
const KNEEL = mix(SIDE, { h: [185, 100], sL: [176, 160], sR: [176, 160], hL: [170, 230], hR: [170, 230], eL: [180, 202], wL: [220, 218], eR: [184, 202], wR: [228, 220], kL: [160, 294], fL: [106, 290], kR: [238, 238], fR: [238, 300], aL: 58 });
const PLANK = mix(SIDE, { h: [326, 176], sL: [274, 204], sR: [274, 204], hL: [186, 240], hR: [186, 240], kL: [130, 264], kR: [132, 266], fL: [78, 284], fR: [82, 286], eL: [272, 252], wL: [276, 298], eR: [276, 252], wR: [282, 299], aL: 64, aR: 64 });
const LOW = mix(PLANK, { h: [330, 234], sL: [276, 258], sR: [276, 258], hL: [186, 268], hR: [186, 268], kL: [130, 278], kR: [132, 280], eL: [234, 248], wL: [276, 298], eR: [238, 250], wR: [282, 299] });
const other = p => ({ ...p, eL: p.eR, wL: p.wR, kL: p.kR, fL: p.fR, aL: p.aR, eR: p.eL, wR: p.wL, kR: p.kL, fR: p.fL, aR: p.aL });
const up = (p, d) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? [v[0], v[1] - d] : v]));
const lift = mix(SIDE, { kR: [238, 200], fR: [224, 252], aR: 12, eL: [220, 154], wL: [242, 122], eR: [160, 150], wR: [170, 188] });
const pass = mix(SIDE, { h: [203, 62], sL: [195, 124], sR: [195, 124], eL: [182, 162], wL: [212, 186], eR: [184, 162], wR: [214, 186], kR: [212, 240], fR: [194, 288], aR: 8 });
const runA = mix(SIDE, { h: [222, 58], sL: [208, 120], sR: [208, 120], kR: [244, 202], fR: [240, 258], aR: -6, kL: [168, 240], fL: [118, 262], aL: 52, eL: [238, 154], wL: [262, 120], eR: [168, 146], wR: [172, 188] });
const runB = mix(SIDE, { h: [222, 64], sL: [208, 126], sR: [208, 126], kL: [222, 236], fL: [160, 262], aL: 40, kR: [212, 246], fR: [200, 300], eL: [198, 166], wL: [234, 160], eR: [196, 166], wR: [232, 160] });
const guard = mix(SIDE, { h: [207, 60], eL: [190, 160], wL: [228, 124], eR: [178, 160], wR: [218, 130] });
const punch = mix(SIDE, { h: [211, 60], sL: [199, 120], sR: [199, 120], eR: [244, 122], wR: [292, 120], eL: [180, 160], wL: [220, 128] });
const open = [mix(FRONT, { eL: [136, 150], wL: [172, 146], eR: [254, 150], wR: [218, 146] }), mix(FRONT, { eL: [116, 124], wL: [62, 122], eR: [274, 124], wR: [328, 122] })];
const circle = (n, f) => Array.from({ length: n }, (_, i) => f(Math.cos(i / n * 2 * Math.PI), Math.sin(i / n * 2 * Math.PI)));
const POSES = {
  easy: [lift, pass, other(lift), other(pass)],
  easyarms: [punch, guard, mix(other(punch), {}), guard],
  breathe: [LIE, mix(LIE, { h: [62, 274], sL: [120, 285], sR: [120, 285] })],
  pullapart: open, pullbacks: open,
  shouldercircles: circle(8, (x, y) => mix(FRONT, { eL: [128 - x * 10, 118 + y * 32], wL: [160, 112 + y * 4], eR: [262 + x * 10, 118 + y * 32], wR: [230, 112 + y * 4] })),
  openers: [mix(QUAD, { eR: [270, 246], wR: [294, 204] }), mix(QUAD, { h: [298, 160], eR: [232, 138], wR: [278, 146] })],
  turns: [mix(FRONT, { h: [184, 58], sL: [166, 120], sR: [204, 120], eL: [146, 158], wL: [190, 142], eR: [200, 164], wR: [160, 144] }), mix(FRONT, { h: [206, 58], sL: [186, 120], sR: [224, 120], eL: [190, 164], wL: [230, 144], eR: [244, 158], wR: [200, 142] })],
  wallslides: [mix(FRONT, { eL: [122, 136], wL: [122, 84], eR: [268, 136], wR: [268, 84] }), mix(FRONT, { eL: [132, 78], wL: [146, 28], eR: [258, 78], wR: [244, 28] })],
  pushups: [PLANK, LOW],
  armraises: [[158, 26, 138, 74], [80, 108, 122, 116], [140, 202, 144, 160], [80, 124, 122, 122]].map(([x, y, ex, ey]) => mix(FRONT, { eL: [ex, ey], wL: [x, y], eR: [390 - ex, ey], wR: [390 - x, y] })),
  anklerocks: [KNEEL, mix(KNEEL, { h: [207, 102], sL: [197, 162], sR: [197, 162], hL: [190, 232], hR: [190, 232], kR: [274, 244], eL: [208, 202], wL: [254, 222], eR: [212, 202], wR: [262, 224] })],
  hipopeners: [KNEEL, mix(KNEEL, { h: [203, 104], sL: [194, 164], sR: [194, 164], hL: [198, 238], hR: [198, 238], kR: [266, 244], eL: [178, 112], wL: [168, 60], eR: [214, 206], wR: [252, 224] })],
  bridges: [LIE, mix(LIE, { hL: [204, 230], hR: [204, 230], sL: [122, 284], sR: [122, 284] })],
  legswings: [mix(SIDE, { eL: [226, 146], wL: [262, 150], kR: [166, 240], fR: [124, 272], aR: 36, eR: [216, 158], wR: [234, 192] }), mix(SIDE, { eL: [226, 146], wL: [262, 150], kR: [232, 232], fR: [276, 262], aR: -30, eR: [170, 156], wR: [160, 194] })],
  airsquats: [mix(SIDE, { eL: [234, 132], wL: [280, 128], eR: [236, 134], wR: [284, 130] }), mix(SIDE, { h: [226, 118], sL: [200, 174], sR: [200, 174], hL: [148, 236], hR: [148, 236], kL: [222, 240], kR: [228, 240], eL: [242, 172], wL: [288, 164], eR: [244, 174], wR: [292, 166] })],
  skips: [up(mix(lift, { aL: 38 }), 11), pass, up(mix(other(lift), { aR: 38 }), 11), other(pass)],
  buildups: [up(runA, 10), runB, up(other(runA), 10), other(runB)],
  hipcircles: circle(8, (x, y) => mix(FRONT, { h: [195 - x * 4, 60], hL: [180 + x * 20, 190 + y * 6], hR: [210 + x * 20, 190 + y * 6], eL: [128 + x * 5, 158], wL: [164 + x * 17, 184 + y * 5], eR: [262 + x * 5, 158], wR: [226 + x * 17, 184 + y * 5], kL: [174 + x * 9, 246], kR: [216 + x * 9, 246] })),
  anklecircles: circle(8, (x, y) => mix(SIDE, { eL: [158, 160], wL: [140, 186], kR: [234, 222], fR: [250 + x * 3, 270 + y * 3], aR: y * 32, eR: [190, 160], wR: [222, 190] })),
  rockbacks: [QUAD, mix(QUAD, { h: [254, 250], sL: [204, 250], sR: [204, 250], hL: [118, 250], hR: [118, 250], eL: [234, 280], wL: [256, 297], eR: [240, 282], wR: [264, 299] })],
};
// Lifts. PROPS says what is in the lifter's hands, SCENE what is standing in the gym.
const HOLD = mix(SIDE, { eL: [198, 160], wL: [204, 200], eR: [200, 160], wR: [207, 201] });
const RACKED = mix(SIDE, { eL: [168, 160], wL: [178, 122], eR: [170, 162], wR: [178, 122] });
const SAT = mix(SIDE, { h: [226, 118], sL: [200, 174], sR: [200, 174], hL: [148, 236], hR: [148, 236], kL: [222, 240], kR: [228, 240] });
const HINGE = mix(SIDE, { h: [270, 136], sL: [217, 162], sR: [217, 162], hL: [150, 194], hR: [150, 194], kL: [192, 246], kR: [196, 247], eL: [217, 204], wL: [216, 244], eR: [219, 204], wR: [219, 244] });
const BENCH = mix(SIDE, { h: [70, 216], sL: [128, 224], sR: [128, 224], hL: [212, 230], hR: [212, 230], kL: [262, 242], fL: [256, 300], kR: [268, 242], fR: [264, 300], eL: [130, 184], wL: [131, 142], eR: [132, 184], wR: [133, 142] });
const FLOOR = mix(LIE, { eL: [122, 246], wL: [122, 206], eR: [124, 246], wR: [125, 206] });
const ROWER = mix(SIDE, { h: [150, 104], sL: [142, 166], sR: [142, 166], hL: [134, 238], hR: [134, 238], kL: [190, 222], fL: [244, 246], kR: [194, 224], fR: [248, 248], aL: -62, aR: -62, eL: [182, 174], wL: [222, 184], eR: [184, 176], wR: [224, 186] });
const LUNGE = mix(SIDE, { h: [198, 66], sL: [190, 128], sR: [190, 128], hL: [188, 200], hR: [188, 200], kR: [226, 242], fR: [234, 300], kL: [166, 250], fL: [122, 288], aL: 44, eL: [188, 168], wL: [192, 206], eR: [192, 168], wR: [197, 207] });
const HANG = mix(FRONT, { h: [195, 84], sL: [168, 144], sR: [222, 144], hL: [180, 212], hR: [210, 212], eL: [150, 106], wL: [138, 64], eR: [240, 106], wR: [252, 64], kL: [176, 260], fL: [180, 292], kR: [214, 260], fR: [210, 292] });
const SEAT = mix(FRONT, { h: [195, 96], sL: [168, 156], sR: [222, 156], hL: [180, 226], hR: [210, 226], kL: [162, 246], fL: [160, 300], kR: [228, 246], fR: [230, 300] });
Object.assign(POSES, {
  squat: [RACKED, mix(SAT, { eL: [172, 212], wL: [182, 174], eR: [174, 214], wR: [182, 174] })],
  goblet: [mix(SIDE, { eL: [200, 158], wL: [226, 132], eR: [202, 160], wR: [228, 134] }), mix(SAT, { eL: [212, 212], wL: [234, 186], eR: [214, 214], wR: [236, 188] })],
  sitstand: [mix(SIDE, { eL: [226, 140], wL: [262, 142], eR: [228, 142], wR: [266, 144] }), mix(SAT, { eL: [238, 178], wL: [276, 180], eR: [240, 180], wR: [280, 182] })],
  deadlift: [mix(HINGE, { h: [262, 132], sL: [216, 174], sR: [216, 174], hL: [150, 206], hR: [150, 206], kL: [204, 240], kR: [208, 242], eL: [216, 216], wL: [214, 258], eR: [218, 216], wR: [217, 258] }), HOLD],
  rdl: [HOLD, HINGE],
  row: [HINGE, mix(HINGE, { eL: [176, 150], wL: [192, 188], eR: [178, 152], wR: [194, 190] })],
  dbrow: [mix(HINGE, { eL: [244, 196], wL: [268, 226] }), mix(HINGE, { eL: [244, 196], wL: [268, 226], eR: [178, 152], wR: [194, 190] })],
  bench: [mix(BENCH, { eL: [150, 254], wL: [138, 202], eR: [152, 254], wR: [140, 202] }), BENCH],
  floorpress: [mix(FLOOR, { eL: [142, 298], wL: [130, 256], eR: [144, 298], wR: [133, 256] }), FLOOR],
  ohp: [mix(FRONT, { eL: [140, 158], wL: [146, 112], eR: [250, 158], wR: [244, 112] }), mix(FRONT, { eL: [146, 80], wL: [148, 34], eR: [244, 80], wR: [242, 34] })],
  lateral: [mix(FRONT, { eL: [144, 162], wL: [140, 204], eR: [246, 162], wR: [250, 204] }), mix(FRONT, { eL: [122, 126], wL: [78, 122], eR: [268, 126], wR: [312, 122] })],
  curl: [mix(FRONT, { eL: [146, 164], wL: [142, 206], eR: [244, 164], wR: [248, 206] }), mix(FRONT, { eL: [144, 164], wL: [146, 124], eR: [246, 164], wR: [244, 124] })],
  pushdown: [mix(SIDE, { eL: [190, 164], wL: [230, 152], eR: [192, 166], wR: [232, 154] }), mix(SIDE, { eL: [192, 164], wL: [214, 202], eR: [194, 166], wR: [217, 204] })],
  pullup: [HANG, mix(up(HANG, 40), { eL: [136, 122], wL: [138, 64], eR: [254, 122], wR: [252, 64] })],
  pulldown: [mix(SEAT, { eL: [146, 112], wL: [132, 68], eR: [244, 112], wR: [258, 68] }), mix(SEAT, { eL: [138, 188], wL: [132, 144], eR: [252, 188], wR: [258, 144] })],
  cablerow: [ROWER, mix(ROWER, { h: [140, 104], sL: [134, 166], sR: [134, 166], eL: [112, 204], wL: [160, 200], eR: [114, 206], wR: [162, 202] })],
  splitsquat: [LUNGE, mix(LUNGE, { h: [196, 104], sL: [188, 166], sR: [188, 166], hL: [184, 238], hR: [184, 238], kR: [238, 244], kL: [164, 286], eL: [186, 206], wL: [190, 244], eR: [190, 206], wR: [195, 245] })],
  calf: [mix(SIDE, { eL: [226, 146], wL: [262, 150] }), mix(up(SIDE, 16), { fL: [192, 290], fR: [197, 290], aL: 34, aR: 34, eL: [226, 136], wL: [262, 150] })],
  plank: [mix(PLANK, { sL: [270, 230], sR: [270, 230], h: [326, 212], eL: [268, 288], wL: [310, 298], eR: [272, 290], wR: [316, 300], hL: [186, 250], hR: [186, 250], kL: [130, 268], kR: [132, 270] }), mix(PLANK, { sL: [270, 227], sR: [270, 227], h: [326, 209], eL: [268, 288], wL: [310, 298], eR: [272, 290], wR: [316, 300], hL: [186, 248], hR: [186, 248], kL: [130, 267], kR: [132, 269] })],
  deadbug: [[0, 0], [1, 0], [0, 0], [0, 1]].map(([a, b]) => mix(FLOOR, { kL: [212 + a * 44, 236 + a * 40], fL: [264 + a * 42, 236 + a * 46], kR: [218 + b * 44, 236 + b * 40], fR: [270 + b * 42, 236 + b * 46], aL: -70, aR: -70, eL: [122 - b * 34, 246 + b * 6], wL: [122 - b * 72, 206 + b * 28], eR: [124 - a * 34, 246 + a * 6], wR: [125 - a * 72, 206 + a * 28] })),
  march: [lift, SIDE, other(lift), SIDE],
  carry: [lift, pass, other(lift), other(pass)].map(p => mix(p, { eL: [194, 162], wL: [196, 202], eR: [198, 162], wR: [201, 203] })),
});
// Which drawing each lift uses. Lifts that aren't here show the muscle map only.
const ANIM = { bench: 'bench', floorpress: 'floorpress', pushup: 'pushups', closepushup: 'pushups', ohp: 'ohp', dbpress: 'ohp', lateral: 'lateral', row: 'row', dbrow: 'dbrow', cablerow: 'cablerow', pullup: 'pullup', pulldown: 'pulldown', squat: 'squat', goblet: 'goblet', bwsquat: 'airsquats', sitstand: 'sitstand', deadlift: 'deadlift', kbdl: 'deadlift', rdl: 'rdl', dbrdl: 'rdl', bridge: 'bridges', splitsquat: 'splitsquat', calf: 'calf', plank: 'plank', deadbug: 'deadbug', curl: 'curl', pushdown: 'pushdown', sprint: 'buildups', punches: 'easyarms', punchrounds: 'easyarms', intervals: 'easy', carry: 'carry', march: 'march' };
const PROPS = { bench: 'plate', squat: 'plate', deadlift: 'plate', row: 'plate', rdl: 'plate', ohp: 'bar', dbpress: 'bells', dbrow: 'bell', floorpress: 'bell', dbrdl: 'bell', kbdl: 'bell', goblet: 'bell', carry: 'bell', curl: 'bells', lateral: 'bells', pulldown: 'pull', cablerow: 'cable', pushdown: 'rope' };
const STEEL = '#15171c', bell = (p, w = 13) => `<path d="M${(p[0] - w).toFixed(2)} ${p[1].toFixed(2)}h${w * 2}" stroke="${STEEL}" stroke-width="7"/><path d="M${(p[0] - w).toFixed(2)} ${(p[1] - 6).toFixed(2)}v12M${(p[0] + w).toFixed(2)} ${(p[1] - 6).toFixed(2)}v12" stroke="${STEEL}" stroke-width="12"/>`;
function prop(kind, p) {
  const y = (p.wL[1] + p.wR[1]) / 2, cy = y.toFixed(2);
  if (kind === 'plate') return dot(p.wR, 34, '#dc3327') + dot(p.wR, 23, '#a81f15') + dot(p.wR, 9, '#d9dce2');
  if (kind === 'bar') return `<path d="M44 ${cy}H346" stroke="${STEEL}" stroke-width="7"/><path d="M62 ${(y - 26).toFixed(2)}v52M328 ${(y - 26).toFixed(2)}v52" stroke="#dc3327" stroke-width="15"/>`;
  if (kind === 'bells') return bell(p.wL) + bell(p.wR);
  if (kind === 'bell') return bell(p.wR);
  if (kind === 'pull') return `<path d="M195 -60V${cy}" stroke="${STEEL}" stroke-width="4"/><path d="M104 ${(y + 8).toFixed(2)}L122 ${cy}H268L286 ${(y + 8).toFixed(2)}" stroke="${STEEL}" stroke-width="8"/>`;
  if (kind === 'cable') return `<path d="M${pt(p.wR)}L352 190" stroke="${STEEL}" stroke-width="4"/>`;
  if (kind === 'rope') return `<path d="M${pt(p.wR)}L258 20" stroke="${STEEL}" stroke-width="4"/>`;
  return '';
}
const post = (d, w = 14, c = '#8d939e') => `<path d="${d}" fill="none" stroke="${STEEL}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SCENE = {
  bench: () => post('M92 262V312M218 262V312', 8) + post('M52 260H234', 12, '#12298a'), sitstand: () => post('M84 262V314M160 262V314M84 170V262', 7, '#8d5a2b') + post('M84 262H164', 9, '#8d5a2b'),
  pullup: () => post('M60 314V64H330V314', 9), pulldown: () => post('M140 262H250M195 262V314', 10, '#12298a'),
  cablerow: () => post('M90 268H200M112 268V314M184 268V314', 8, '#12298a') + post('M352 314V60', 18) + post('M264 226V290', 8), pushdown: () => post('M300 314V14H258', 12),
  dbrow: () => post('M256 246V314M340 246V314', 8) + post('M244 244H352', 11, '#12298a'), calf: () => post('M270 318V40', 10),
};
const MATS = ['breathe', 'openers', 'pushups', 'anklerocks', 'hipopeners', 'bridges', 'rockbacks', 'floorpress', 'plank', 'deadbug'];
// Little arrows that show which way to move
const ARROWS = {
  pullapart: 'M44 84H14m12-12L14 84l12 12M346 84h30m-12-12l12 12-12 12', pullbacks: 'M44 84H14m12-12L14 84l12 12M346 84h30m-12-12l12 12-12 12',
  shouldercircles: 'M84 92a34 34 0 0 0 0 54m-2-17l2 17-17 1M306 92a34 34 0 0 1 0 54m2-17l-2 17 17 1',
  turns: 'M112 176c-14-14-14-34 0-48m-16 1l16-1 1 16M278 176c14-14 14-34 0-48m16 1l-16-1-1 16',
  wallslides: 'M90 112V58m-12 12l12-12 12 12M300 112V58m-12 12l12-12 12 12', armraises: 'M100 134V70m-12 12l12-12 12 12M290 134V70m-12 12l12-12 12 12',
  hipcircles: 'M112 214c18 26 148 26 166 0m-17 2l17-2 3 17', bridges: 'M204 196v-44m-12 12l12-12 12 12', openers: 'M206 146a60 60 0 0 1 28-44m-17 1l17-1-3 17',
  anklerocks: 'M296 196h36m-12-12l12 12-12 12', hipopeners: 'M296 196h36m-12-12l12 12-12 12', airsquats: 'M112 150v56m-12-12l12 12 12-12', rockbacks: 'M150 160h-46m12-12l-12 12 12 12',
};

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Where the body is at time t (0 to 1) of one full repeat
function poseAt(frames, t) {
  const n = frames.length;
  if (n === 2) { // a slow wave out and back
    const k = (1 - Math.cos(t * 2 * Math.PI)) / 2;
    return between(frames, k, (a, b) => a + (b - a) * k);
  }
  const at = t * n, i = Math.floor(at) % n, u = at - Math.floor(at), f = j => frames[(i + j + n) % n];
  const curve = (a, b, c, d) => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  return between([f(-1), f(0), f(1), f(2)], u, curve);
}
function between(fr, u, fn) {
  const out = {};
  for (const k in fr[0]) out[k] = Array.isArray(fr[0][k]) ? [0, 1].map(j => fn(...fr.map(p => p[k][j]))) : k === 'side' ? 1 : fn(...fr.map(p => p[k] || 0));
  return out;
}
const pt = p => p.map(v => v.toFixed(2)).join(' ');
const way = (...ps) => 'M' + ps.map(pt).join('L');
const ln = (path, c, w, cap = '') => `<path d="${path}" stroke="${c}" stroke-width="${w}"${cap && ` stroke-linecap="${cap}"`}/>`;
const dot = (p, r, c, s = '') => `<circle cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="${r}" fill="${c}" ${s}/>`;

const shoe = (f, a, side) => `<g transform="translate(${pt(f)}) rotate(${(a || 0).toFixed(2)})"><path d="${side ? 'M-5 6H20' : 'M-2 6H2'}" stroke="#fff" stroke-width="19"/></g>`;
// The lifter: flat shapes, no outlines and no face, so the movement is what you notice.
function person(p, band, held) {
  const SKIN = '#8a4f32', SHIRT = '#1a3fc4', PANTS = '#12298a', farSkin = p.side ? '#703d25' : SKIN, farPants = p.side ? '#0c1d66' : PANTS;
  const neck = lerp(p.sL, p.sR, .5), hip = lerp(p.hL, p.hR, .5), dx = p.h[0] - p.sR[0], dy = p.h[1] - p.sR[1];
  const ang = p.side ? Math.atan2(dx, -dy) * 180 / Math.PI : (hip[0] - neck[0]) * -.15;
  const limb = (a, b, c, color, w) => ln(way(p[a], p[b], p[c]), color, w);
  const sleeve = (s, e) => ln(way(p[s], lerp(p[s], p[e], .42)), SHIRT, 25);
  const back = ['bar', 'pull'].includes(held), kit = held ? prop(held, p) : '';
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
${back ? kit : ''}${p.side ? limb('sL', 'eL', 'wL', farSkin, 19) : ''}${limb('hL', 'kL', 'fL', farPants, 29)}${shoe(p.fL, p.aL, p.side)}${limb('hR', 'kR', 'fR', PANTS, 29)}${shoe(p.fR, p.aR, p.side)}
${ln(way(neck, p.h), SKIN, 20)}<path d="${way(p.sL, p.sR, p.hR, p.hL)}Z" fill="${SHIRT}" stroke="${SHIRT}" stroke-width="${p.side ? 46 : 28}"/>
<g transform="translate(${pt(p.h)}) rotate(${ang.toFixed(2)})"><circle r="28" fill="${SKIN}"/><path d="${p.side ? 'M-28 4C-33 -35 21 -39 26 -10C8 -14 -8 -10 -12 6C-16 12 -27 14 -28 4Z' : 'M-28 -2C-30 -37 30 -37 28 -2C18 -16 -18 -16 -28 -2Z'}" fill="#15171c"/></g>
${p.side ? '' : limb('sL', 'eL', 'wL', SKIN, 20) + sleeve('sL', 'eL')}${limb('sR', 'eR', 'wR', SKIN, 20)}${sleeve('sR', 'eR')}
${back ? [p.wL, p.wR].map(w => dot(w, 11, SKIN)).join('') : kit}
${band ? ln(`M${pt(p.wL)}Q195 ${(p.wL[1] + 14).toFixed(2)} ${pt(p.wR)}`, '#dc3327', 8) + [p.wL, p.wR].map(w => dot(w, 12, SKIN)).join('') : ''}</g>`;
}
// The gym behind the lifter. Kept in soft yellows so the lifter stands out.
function gym(id) {
  const D = 'var(--gym1)', E = 'var(--gym2)', bell = (x, y, r) => `<path d="M${x - r * 1.5} ${y}h${r * 3}" stroke="${E}" stroke-width="6"/><path d="M${x - r * 1.5} ${y - r}v${r * 2}M${x + r * 1.5} ${y - r}v${r * 2}" stroke="${E}" stroke-width="${r}" stroke-linecap="round"/>`;
  return `${id === 'wallslides' ? `<path d="M70 -60H320V306H70Z" fill="var(--gym3)"/><path d="M70 40H320M70 130H320M70 220H320M150 -60V40M240 40V130M150 130V220M240 220V306" stroke="var(--gym1)" stroke-width="5"/>`
    : `<g fill="none"><rect x="-150" y="44" width="150" height="112" rx="8" fill="${D}"/><rect x="390" y="44" width="150" height="112" rx="8" fill="${D}"/><path d="M8 306V196M102 306V196M0 214H110M0 262H110" stroke="${D}" stroke-width="9" stroke-linecap="round"/>${bell(32, 200, 11)}${bell(80, 200, 11)}${bell(32, 248, 13)}${bell(80, 248, 13)}
<path d="M300 306V96M372 306V96M300 104H372" stroke="${D}" stroke-width="10" stroke-linecap="round"/><path d="M280 160H392" stroke="${E}" stroke-width="7" stroke-linecap="round"/><circle cx="318" cy="160" r="30" fill="${E}"/><circle cx="318" cy="160" r="9" fill="${D}"/></g>`}
<path d="M-400 302H800V360H-400Z" fill="var(--floor)"/><path d="M-400 302H800" stroke="var(--floor2)" stroke-width="5"/><path d="M-400 328H800M-120 304V328M40 328V360M150 304V328M260 328V360M340 304V328M520 328V360" stroke="var(--floor2)" stroke-opacity=".5" stroke-width="3"/>
${MATS.includes(id) ? '<path d="M34 314H362L380 334H16Z" fill="#1a3fc4" stroke="#15171c" stroke-width="3.5" stroke-linejoin="round"/><path d="M16 334H380V341H16Z" fill="#12298a" stroke="#15171c" stroke-width="3.5" stroke-linejoin="round"/>' : ''}
${id === 'legswings' ? '<path d="M262 318V40" stroke="#15171c" stroke-width="17" stroke-linecap="round"/><path d="M262 318V40" stroke="#8d939e" stroke-width="10" stroke-linecap="round"/><path d="M240 319H284" stroke="#15171c" stroke-width="10" stroke-linecap="round"/>' : ''}
${id === 'anklecircles' ? ['#15171c 14', '#8d5a2b 7'].map(v => { const [c, w] = v.split(' '); return `<path d="M140 196V318M140 256H84M88 256V318M140 206H134" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('') : ''}
${SCENE[id] ? SCENE[id]() : ''}
${ARROWS[id] ? `<path d="${ARROWS[id]}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
`;
}
let figTimer = 0;
function figureAt(id, t, held = PROPS[id]) {
  const p = poseAt(POSES[id], t);
  const xs = [p.fL[0], p.fR[0], p.hL[0]].concat(MATS.includes(id) ? [p.wR[0], p.h[0]] : []), a = Math.min(...xs), b = Math.max(...xs);
  return `<ellipse cx="${((a + b) / 2 + 6).toFixed(2)}" cy="321" rx="${((b - a) / 2 + 34).toFixed(2)}" ry="7" fill="#15171c" opacity=".2"/>${person(p, id === 'pullapart', held)}`;
}
// The drawing is built once. After that only the numbers that moved are changed, which keeps it smooth on phones.
const MOVING = / (d|cx|cy|rx|transform)="([^"]*)"/g;
function drawFigure(g, id, t, held) {
  const html = figureAt(id, t, held), vals = [...html.matchAll(MOVING)];
  if (!g.parts || g.parts.length !== vals.length) {
    g.innerHTML = html;
    g.parts = [...g.querySelectorAll('*')].flatMap(el => [...el.attributes].filter(a => ['d', 'cx', 'cy', 'rx', 'transform'].includes(a.name)).map(a => ({ el, name: a.name, v: a.value })));
    return;
  }
  vals.forEach(([, name, v], i) => { const p = g.parts[i]; if (p.v !== v) { p.el.setAttribute(name, v); p.v = v; } });
}
function startFigure(id, held) {
  cancelAnimationFrame(figTimer);
  const g = document.getElementById('person');
  if (!g || !POSES[id]) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return drawFigure(g, id, POSES[id].length === 2 ? .5 : 0, held);
  const speed = { buildups: 1000, skips: 1500, easy: 1700, easyarms: 1800, breathe: 6000, legswings: 2400, armraises: 4400, shouldercircles: 3600, hipcircles: 3600, anklecircles: 3000, march: 3200, carry: 2000, plank: 5000, deadbug: 6400 }[id] || 3600;
  let start = 0;
  const tick = now => {
    if (!g.isConnected) return;
    start = start || now;
    drawFigure(g, id, (now - start) / speed % 1, held);
    figTimer = requestAnimationFrame(tick);
  };
  figTimer = requestAnimationFrame(tick);
  drawFigure(g, id, 0, held);
}
function plate(cx, cy, r, c, dk, lt) {
  const o = (R, f, s = '') => `<circle cx="${cx}" cy="${cy}" r="${(r * R).toFixed(0)}" fill="${f}" ${s}/>`;
  return `<circle cx="${cx + 10}" cy="${cy + 14}" r="${r}" fill="#0c1d66"/>${o(1, c)}${o(.93, 'none', `stroke="${lt}" stroke-width="3"`)}${o(.7, dk)}${o(.66, c)}${o(.3, '#8d939e')}${o(.27, '#d9dce2')}${o(.13, '#5c626d')}${o(.1, '#eceef2')}`;
}
const RED_PLATE = ['#dc3327', '#a81f15', '#f58a80'], YELLOW_PLATE = ['#ffcb2e', '#d9a200', '#ffe48f'];
