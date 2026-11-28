'use strict';
const W = 128, D = 128, H = 48, GY = 10;
const world = new Uint8Array(W * D * H);
const idx = (x, y, z) => x + z * W + y * W * D;
function get(x, y, z) {
  if (y < 0) return 3;
  if (y >= H) return 0;
  if (x < 0 || z < 0 || x >= W || z >= D) return 3;
  return world[idx(x, y, z)];
}
function set(x, y, z, b) {
  if (x < 0 || z < 0 || x >= W || z >= D || y < 0 || y >= H) return;
  world[idx(x, y, z)] = b;
}
function fill(x0, y0, z0, x1, y1, z1, b) {
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y, z, b);
}
function mulberry(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const hash2 = (x, z) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const s = t => t * t * (3 - 2 * t);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  const u = s(xf), v = s(zf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

const TN = ['grass_top', 'grass_side', 'dirt', 'stone', 'cobble', 'planks', 'log_side', 'log_top', 'leaves', 'sand', 'glass', 'brick',
  'bookshelf', 'glowstone', 'ore_gold', 'ore_iron', 'ore_diamond', 'ore_redstone', 'ore_coal', 'ore_lapis', 'obsidian', 'w_white', 'w_red',
  'w_blue', 'w_green', 'w_yellow', 'w_orange', 'w_purple', 'w_black', 'quartz', 'stonebrick', 'sandstone', 'portal', 'gravel', 'spruce',
  'spruce_log', 'hay_side', 'hay_top', 'ironblock', 'asphalt', 'lane', 'water', 'skin', 'vface', 'robe', 'robe_g', 'nose', 'pig', 'pigface',
  'chicken', 'chickface', 'cloud', 'sun', 'robe_p',
  'shingle_r', 'shingle_b', 'shingle_t', 'shingle_g', 'door', 'lantern', 'mossy', 'flower_r', 'flower_y', 'flower_b', 'flower_w', 'tallgrass',
  'spark_y', 'spark_p', 'spark_w', 'banner'];
const T = {}; TN.forEach((n, i) => T[n] = i);
const PX = new Uint8ClampedArray(256 * 256 * 4);
const R = mulberry(7);
const nz = (c, v) => { const k = (R() - .5) * 2 * v; return [c[0] + k, c[1] + k, c[2] + k]; };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function paint(name, fn) {
  const i = T[name], tx = (i % 16) * 16, ty = (i >> 4) * 16;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const c = fn(x, y), o = ((ty + y) * 256 + tx + x) * 4;
    PX[o] = c[0]; PX[o + 1] = c[1]; PX[o + 2] = c[2]; PX[o + 3] = c.length > 3 ? c[3] : 255;
  }
}
const GREEN = [98, 160, 56], DIRTC = [134, 96, 67];
paint('grass_top', (x, y) => { const k = hash2(x * 5 + 1, y * 3 + 2); const c = k < .18 ? [78, 138, 44] : k > .86 ? [128, 190, 74] : GREEN; return nz(c, 9); });
paint('dirt', () => nz(DIRTC, 13));
paint('grass_side', (x, y) => y < 3 + (hash2(x, 7) > .55 ? 1 : 0) ? nz(GREEN, 14) : nz(DIRTC, 13));
paint('stone', (x, y) => { const k = hash2(x * 3, y * 7 + 9); const base = k < .12 ? 104 : k > .9 ? 148 : 127; return nz([base, base, base + 3], 7); });
paint('cobble', (x, y) => {
  const o = (y >> 2 & 1) * 2, cx = (x + o) >> 2, cy = y >> 2, base = 95 + hash2(cx, cy) * 55;
  const e = ((x + o) % 4 === 0 || y % 4 === 0) ? -26 : 0, k = base + e + (R() - .5) * 12;
  return [k, k, k];
});
const plankFn = c => (x, y) => {
  const b = y % 4 === 3 ? -24 : 0, j = ((x + ((y >> 2) % 2) * 8) % 16 === 0) ? -12 : 0;
  return nz(c, 8).map(v => v + b + j);
};
paint('planks', plankFn([160, 122, 72]));
paint('spruce', plankFn([112, 82, 48]));
paint('log_side', (x) => { const c = hash2(x, 3) * 30; return [96 + c + (R() - .5) * 8, 76 + c * .8 + (R() - .5) * 8, 46 + c * .5]; });
paint('spruce_log', (x) => { const c = hash2(x, 5) * 22; return [58 + c + (R() - .5) * 6, 38 + c * .8, 20 + c * .5]; });
paint('log_top', (x, y) => {
  const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
  return d > 6.5 ? [102, 80, 48] : nz(Math.floor(d) % 2 ? [150, 118, 70] : [176, 140, 86], 6);
});
paint('leaves', (x, y) => { const k = hash2(x * 3, y * 7); return k < .25 ? [34, 84, 24] : k > .8 ? [78, 150, 50] : nz([52, 118, 36], 10); });
paint('sand', () => nz([218, 206, 160], 8));
paint('glass', (x, y) => (x % 15 === 0 || y % 15 === 0) ? [205, 235, 245, 255] : ((x === 3 && y === 3) || (x === 4 && y === 4) || (x === 2 && y === 4)) ? [255, 255, 255, 255] : [0, 0, 0, 0]);
paint('brick', (x, y) => { const o = (y >> 2 & 1) * 4, cx = (x + o) % 8; return (y % 4 === 3 || cx === 7) ? nz([186, 176, 166], 6) : nz([150, 76, 60], 14); });
paint('bookshelf', (x, y) => {
  if (y < 2 || y > 13 || (y > 6 && y < 9)) return plankFn([160, 122, 72])(x, y);
  const col = [[150, 50, 50], [50, 90, 150], [60, 130, 60], [190, 150, 50], [120, 60, 140]][Math.floor(hash2(x >> 1, y >> 3) * 5)];
  const e = (x & 1) ? -18 : 0;
  return col.map(v => v + e + (R() - .5) * 10);
});
paint('glowstone', (x, y) => { const k = hash2(x >> 1, y >> 1); return k < .3 ? [225, 165, 70] : k > .7 ? [255, 248, 190] : nz([255, 218, 110], 10); });
function ore(name, col, seed) {
  paint(name, (x, y) => {
    for (let i = 0; i < 6; i++) {
      const cx = hash2(seed + i, 1) * 13 + 1.5, cy = hash2(seed + i, 2) * 13 + 1.5;
      if (Math.abs(x - cx) < 1.6 && Math.abs(y - cy) < 1.6) return nz(col, 18);
    }
    return nz([127, 127, 127], 11);
  });
}
ore('ore_gold', [250, 210, 60], 1); ore('ore_iron', [216, 175, 147], 2); ore('ore_diamond', [90, 230, 225], 3);
ore('ore_redstone', [210, 30, 30], 4); ore('ore_coal', [30, 30, 30], 5); ore('ore_lapis', [40, 80, 190], 6);
paint('obsidian', (x, y) => hash2(x, y + 50) > .9 ? [70, 40, 120] : nz([22, 14, 38], 6));
[['w_white', [235, 235, 235]], ['w_red', [168, 48, 40]], ['w_blue', [52, 66, 170]], ['w_green', [84, 120, 38]],
  ['w_yellow', [240, 200, 40]], ['w_orange', [230, 120, 30]], ['w_purple', [120, 50, 170]], ['w_black', [28, 28, 32]]]
  .forEach(([n, c]) => paint(n, () => nz(c, 7)));
paint('quartz', (x, y) => (y === 0 || x === 0) ? nz([218, 212, 205], 4) : nz([238, 232, 225], 5));
paint('stonebrick', (x, y) => { const o = (y >> 3 & 1) * 4; return (y % 8 === 7 || (x + o) % 8 === 7) ? nz([80, 80, 80], 5) : nz([128, 128, 128], 9); });
paint('sandstone', (x, y) => (y === 3 || y === 12) ? nz([196, 180, 130], 5) : nz([218, 202, 152], 7));
paint('portal', (x, y) => { const a = Math.sin(x * .7 + y * .4) + Math.sin(y * .9 - x * .3); return [96 + a * 30 + R() * 20, 24 + a * 10, 190 + a * 30 + R() * 20]; });
paint('gravel', () => { const k = R(); return k < .3 ? nz([110, 106, 102], 8) : k < .7 ? nz([140, 134, 128], 10) : nz([160, 156, 150], 8); });
paint('hay_side', (x, y) => (y === 4 || y === 11) ? nz([120, 90, 30], 6) : nz([205, 168, 36], 12));
paint('hay_top', (x, y) => { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return d > 6 ? nz([140, 105, 30], 6) : nz(Math.floor(d) % 2 ? [210, 172, 40] : [190, 150, 30], 8); });
paint('ironblock', (x, y) => (x === 0 || y === 0 || x === 15 || y === 15) ? nz([200, 200, 200], 4) : nz([225, 225, 225], 5));
paint('asphalt', () => nz([52, 52, 58], 7));
paint('lane', (x, y) => (y >= 7 && y <= 8 && x % 8 < 5) ? [236, 200, 44] : nz([52, 52, 58], 7));
paint('water', (x, y) => { const a = Math.sin(x * .8 + y * .5) * 8; return [40 + a, 100 + a, 205 + a]; });
paint('skin', () => nz([190, 142, 108], 6));
paint('vface', (x, y) => {
  if (y === 4 && ((x >= 2 && x <= 6) || (x >= 9 && x <= 13))) return [70, 45, 30];
  if (y >= 5 && y <= 6 && ((x >= 3 && x <= 5) || (x >= 10 && x <= 12))) return (x === 4 || x === 11) ? [60, 150, 70] : [240, 240, 240];
  return nz([190, 142, 108], 5);
});
paint('robe', (x) => nz(x % 4 === 0 ? [78, 52, 30] : [96, 66, 38], 5));
paint('robe_g', (x) => nz(x % 4 === 0 ? [58, 110, 60] : [72, 128, 72], 5));
paint('robe_p', (x) => nz(x % 4 === 0 ? [96, 56, 130] : [114, 72, 150], 5));
paint('nose', () => nz([160, 110, 86], 6));
[['pig', [236, 160, 168]], ['pigface', [236, 160, 168]], ['chicken', [240, 240, 240]], ['chickface', [240, 240, 240]], ['sun', [255, 230, 80]], ['cloud', [255, 255, 255]]]
  .forEach(([n, c]) => paint(n, () => nz(c, 4)));


// roofs, doors, lanterns, plants and glow sprites (second pass of the atlas)
function shingle(name, c) {
  paint(name, (x, y) => {
    const row = y >> 2, off = (row & 1) * 4, cx = (x + off) % 8, edge = y % 4 === 3 ? -34 : y % 4 === 0 ? 14 : 0;
    const side = (cx === 7) ? -18 : 0, k = (hash2(row * 3 + ((x + off) >> 3), 11) - .5) * 26;
    return [c[0] + edge + side + k, c[1] + edge + side + k, c[2] + edge + side + k];
  });
}
shingle('shingle_r', [176, 64, 52]); shingle('shingle_b', [58, 96, 168]); shingle('shingle_t', [38, 142, 130]); shingle('shingle_g', [214, 164, 52]);
paint('door', (x, y) => {
  if (x === 0 || x === 15 || y === 0 || y === 15) return nz([58, 38, 20], 4);
  if (x >= 11 && x <= 12 && y >= 7 && y <= 8) return [236, 190, 60];
  const plank = x % 5 === 4 ? -22 : 0; return nz([126 + plank, 88 + plank, 52 + plank * .6], 6);
});
paint('lantern', (x, y) => {
  const bar = x === 0 || x === 15 || y === 0 || y === 15 || x === 7 || x === 8;
  if (bar) return nz([44, 40, 36], 4);
  const k = hash2(x >> 1, y >> 1); return k < .3 ? [255, 190, 70] : nz([255, 232, 140], 8);
});
paint('mossy', (x, y) => {
  const o = (y >> 3 & 1) * 4, joint = (y % 8 === 7 || (x + o) % 8 === 7), m = hash2(x >> 1, y >> 1) + (y < 5 ? .12 : 0);
  if (m > .78) return nz([68, 118, 52], 8);
  return joint ? nz([80, 80, 80], 5) : nz([124, 126, 122], 9);
});
function plant(name, petal, core) {
  paint(name, (x, y) => {
    const stem = (x === 7 || x === 8) && y >= 7;
    const leaf = (y >= 10 && y <= 11 && (x === 5 || x === 6 || x === 9 || x === 10));
    if (stem || leaf) return nz([58, 128, 40], 10);
    const d = Math.hypot(x - 7.5, y - 5), cd = Math.hypot(x - 7.5, y - 5);
    if (cd < 1.2) return core;
    if (d < 3.6 && !(d > 2.6 && hash2(x, y) < .35)) return nz(petal, 14);
    return [0, 0, 0, 0];
  });
}
plant('flower_r', [216, 52, 62], [255, 224, 96]); plant('flower_y', [248, 206, 52], [210, 120, 30]);
plant('flower_b', [92, 128, 238], [255, 255, 255]); plant('flower_w', [246, 246, 240], [250, 200, 70]);
paint('tallgrass', (x, y) => {
  const blades = [[3, 7], [5, 10], [7, 12], [9, 9], [11, 11], [13, 6]];
  for (const [bx, h] of blades) if (Math.abs(x - bx) <= (y > 12 ? 1 : 0) && y >= 15 - h) return nz([84 + (bx * 3) % 30, 158, 52], 12);
  return [0, 0, 0, 0];
});
function glowDot(name, c) {
  paint(name, (x, y) => { const d = Math.hypot(x - 7.5, y - 7.5) / 8, a = Math.max(0, 1 - d); return [c[0], c[1], c[2], Math.round(255 * a * a)]; });
}
glowDot('spark_y', [255, 226, 120]); glowDot('spark_p', [196, 110, 255]); glowDot('spark_w', [255, 255, 255]);
paint('banner', (x, y) => (y < 2 || y > 13) ? [236, 190, 60] : (x > 5 && x < 10) ? [236, 190, 60] : nz([168, 48, 40], 6));

const BT = [], OPAQ = new Uint8Array(64), FULL = new Uint8Array(64);
const bt = (id, t, b, s) => { BT[id] = [T[t], T[b == null ? t : b], T[s == null ? t : s]]; OPAQ[id] = 1; };
bt(1, 'grass_top', 'dirt', 'grass_side'); bt(2, 'dirt'); bt(3, 'stone'); bt(4, 'cobble'); bt(5, 'planks');
bt(6, 'log_top', 'log_top', 'log_side'); bt(7, 'leaves'); OPAQ[7] = 0; bt(8, 'sand'); bt(9, 'glass'); OPAQ[9] = 0;
bt(10, 'brick'); bt(11, 'planks', 'planks', 'bookshelf'); bt(12, 'glowstone'); FULL[12] = 1;
bt(13, 'ore_gold'); bt(14, 'ore_iron'); bt(15, 'ore_diamond'); bt(16, 'ore_redstone'); bt(17, 'ore_coal'); bt(18, 'ore_lapis'); bt(19, 'obsidian');
['w_white', 'w_red', 'w_blue', 'w_green', 'w_yellow', 'w_orange', 'w_purple', 'w_black'].forEach((n, i) => bt(20 + i, n));
bt(28, 'quartz'); bt(29, 'stonebrick'); bt(30, 'sandstone'); bt(31, 'portal'); OPAQ[31] = 0; FULL[31] = 1;
bt(32, 'gravel'); bt(33, 'spruce'); bt(34, 'log_top', 'log_top', 'spruce_log'); bt(35, 'hay_top', 'hay_top', 'hay_side');
bt(36, 'ironblock'); bt(37, 'asphalt'); bt(38, 'lane', 'asphalt', 'asphalt'); bt(39, 'water'); OPAQ[39] = 0;
bt(40, 'spruce_log'); bt(41, 'cloud'); OPAQ[41] = 0;
bt(42, 'shingle_r'); bt(43, 'shingle_b'); bt(44, 'shingle_t'); bt(45, 'shingle_g'); bt(46, 'door'); bt(47, 'lantern'); FULL[47] = 1; bt(48, 'mossy');
bt(49, 'banner');
const CROSS = new Uint8Array(64);
[[50, 'flower_r'], [51, 'flower_y'], [52, 'flower_b'], [53, 'flower_w'], [54, 'tallgrass']].forEach(([id, n]) => { bt(id, n); OPAQ[id] = 0; CROSS[id] = 1; });

// ---------------------------------------------------------------- island layout
const INTER = new Map(), NPCS = [], TAGS = [], HELD = {}, ZONES = [], PICS = [], EXH = [], GRP = {};
const BID = { brick: 10, bookshelf: 11, glowstone: 12, ore_gold: 13, ore_iron: 14, ore_diamond: 15, ore_redstone: 16, ore_coal: 17, ore_lapis: 18, obsidian: 19, w_white: 20, w_red: 21, w_blue: 22, w_green: 23, w_yellow: 24, w_orange: 25, w_purple: 26, w_black: 27, quartz: 28, ironblock: 36 };
// six walk-in halls: west halls open east onto the road, east halls open west
const CONTACT_ITEMS = [
  { label: 'Email', text: DATA.me.email, url: 'mailto:' + DATA.me.email },
  { label: 'GitHub', text: DATA.me.github.replace(/^https?:\/\//, '').replace(/\/$/, ''), url: DATA.me.github },
  { label: 'LinkedIn', text: DATA.me.linkedin.replace(/^https?:\/\//, '').replace(/\/$/, ''), url: DATA.me.linkedin },
  { label: 'Resume', text: 'Download my resume (PDF)', url: DATA.me.resume }
];
const ABOUT_KINDS = [['profile', 'About me'], ['bio', 'My story'], ['edu', 'Education'], ['stats', 'Highlights']];
const SKILL_CATS = [...new Set(DATA.skills.map(s => s.cat))];
const hallDims = (side, ax, zc, n) => {
  const rows = Math.max(1, Math.ceil(n / 2)), Li = rows * 8 + 5, z0 = zc - 5, z1 = zc + 5;
  return side === 'w' ? { x0: ax - Li - 1, x1: ax, z0, z1 } : { x0: ax, x1: ax + Li + 1, z0, z1 };
};
const HALLDEF = [
  { id: 'about', name: 'About hall', icon: '🏠', side: 'w', zc: 88, n: ABOUT_KINDS.length, robe: 'robe', npcLabel: 'Talk to the guide (About)', style: { wall: 5, floor: 33, roof: 42, trim: 6, carpet: 21 } },
  { id: 'skills', name: 'Skills hall', icon: '📚', side: 'e', zc: 88, n: SKILL_CATS.length, robe: 'robe_p', npcLabel: 'Talk to the librarian (Skills)', style: { wall: 48, floor: 5, roof: 43, trim: 34, carpet: 22 } },
  { id: 'projects', name: 'Projects hall', icon: '🚀', side: 'w', zc: 64, n: Object.keys(DATA.projects).length, robe: 'robe_g', npcLabel: 'Talk to the curator (Projects)', pedestals: true, style: { wall: 33, floor: 33, roof: 44, trim: 34, carpet: 23 } },
  { id: 'courses', name: 'Courses hall', icon: '🎓', side: 'e', zc: 64, n: DATA.certs.length, robe: 'robe', npcLabel: 'Talk to the registrar (Courses)', style: { wall: 27, floor: 29, roof: 45, trim: 36, carpet: 21 } },
  { id: 'hackathons', name: 'Hackathons hall', icon: '🏆', side: 'w', zc: 40, n: DATA.hackathons.length, robe: 'robe_p', npcLabel: 'Talk to the organiser (Hackathons)', style: { wall: 10, floor: 29, roof: 45, trim: 34, carpet: 20 } },
  { id: 'contact', name: 'Contact hall', icon: '🌀', side: 'e', zc: 40, n: CONTACT_ITEMS.length, robe: 'robe_g', npcLabel: 'Talk to the portal keeper (Contact)', style: { wall: 29, floor: 28, roof: 44, trim: 19, carpet: 26 } }
];
HALLDEF.forEach(h => { h.ax = h.side === 'w' ? 48 : 80; h.d = hallDims(h.side, h.ax, h.zc, h.n); });
const TP = { spawn: [64.5, 106.5, 0] };
HALLDEF.forEach(h => { TP[h.id] = h.side === 'w' ? [h.ax + 3.5, h.zc + .5, Math.PI / 2] : [h.ax - 3.5, h.zc + .5, -Math.PI / 2]; });
const reg = (x, y, z, panel, label, held) => INTER.set(x + ',' + y + ',' + z, { panel, label, held });
const tag = (x, y, z, text, r) => TAGS.push({ x, y, z, text, r });
function npc(x, z, panel, label, robe, face) { NPCS.push({ x, y: 10, z, panel, label, robe, ang: face, base: face }); }
const sm = t => t * t * (3 - 2 * t);
function spline(pts, step) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2], n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(a => .5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]); return out;
}
function stampPath(sp) {
  for (const [px, pz] of sp) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    const x = Math.round(px) + dx, z = Math.round(pz) + dz;
    if (Math.hypot(x - px, z - pz) <= 1.8) set(x, 9, z, hash2(x * 3, z * 5) < .12 ? 4 : 32);
  }
}
const LAMPS = [], PORTAL = { x: 0, z: 0 };
// A timber-framed building with a pitched shingle roof. o = { wall, floor, roof, trim, door: 'e'|'w'|'n'|'s', ridge: 'x'|'z', win, wide, chimney }
function house(x0, z0, w, d, hgt, o) {
  const x1 = x0 + w - 1, z1 = z0 + d - 1, top = 9 + hgt;
  fill(x0, 9, z0, x1, 9, z1, o.floor);
  fill(x0, 10, z0, x1, top, z1, o.wall);
  fill(x0 + 1, 10, z0 + 1, x1 - 1, top, z1 - 1, 0);
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) fill(x, 10, z, x, top, z, o.trim);
  for (let x = x0; x <= x1; x++) { set(x, top, z0, o.trim); set(x, top, z1, o.trim); }
  for (let z = z0; z <= z1; z++) { set(x0, top, z, o.trim); set(x1, top, z, o.trim); }
  for (let x = x0; x <= x1; x++) { set(x, 10, z0, 4); set(x, 10, z1, 4); }
  for (let z = z0; z <= z1; z++) { set(x0, 10, z, 4); set(x1, 10, z, 4); }
  if (o.ridge === 'z') for (let k = 0; ; k++) { const a = x0 - 1 + k, b = x1 + 1 - k; if (a > b) break; fill(a, 10 + hgt + k, z0 - 1, b, 10 + hgt + k, z1 + 1, o.roof); }
  else for (let k = 0; ; k++) { const a = z0 - 1 + k, b = z1 + 1 - k; if (a > b) break; fill(x0 - 1, 10 + hgt + k, a, x1 + 1, 10 + hgt + k, b, o.roof); }
  const door = o.door || 'e', half = o.wide ? Math.min(4, ((door === 'e' || door === 'w' ? d : w) - 5) >> 1) : 1;
  const mx = x0 + ((w - 1) >> 1), mz = z0 + ((d - 1) >> 1);
  const dxs = door === 'e' ? [x1, x1] : door === 'w' ? [x0, x0] : null, dzs = door === 'n' ? [z0, z0] : door === 's' ? [z1, z1] : null;
  const cx = dxs ? dxs[0] : mx, cz = dzs ? dzs[0] : mz;
  for (let k = -half; k <= half; k++) {
    const gx = dxs ? cx : cx + k, gz = dxs ? cz + k : cz;
    fill(gx, 10, gz, gx, 12, gz, 0);
  }
  const post = [dxs ? [cx, cz - half - 1] : [cx - half - 1, cz], dxs ? [cx, cz + half + 1] : [cx + half + 1, cz]];
  for (const [px, pz] of post) { fill(px, 10, pz, px, 12, pz, o.trim); }
  for (let k = -half - 1; k <= half + 1; k++) { const gx = dxs ? cx : cx + k, gz = dxs ? cz + k : cz; set(gx, 13, gz, o.trim); }
  const out = door === 'e' ? [2, 0] : door === 'w' ? [-2, 0] : door === 'n' ? [0, -2] : [0, 2], sd = dxs ? [0, half + 2] : [half + 2, 0];
  lamp(cx + out[0] + sd[0], cz + out[1] + sd[1]); lamp(cx + out[0] - sd[0], cz + out[1] - sd[1]);
  if (o.win !== false) {
    const long = o.ridge === 'z' ? 'z' : 'x';
    if (long === 'x') for (let x = x0 + 3; x <= x1 - 3; x += 4) for (const z of [z0, z1]) { fill(x, 11, z, x, hgt >= 4 ? 12 : 11, z, 9); set(x - 1, 11, z, o.trim); set(x + 1, 11, z, o.trim); }
    else for (let z = z0 + 3; z <= z1 - 3; z += 4) for (const x of [x0, x1]) { fill(x, 11, z, x, hgt >= 4 ? 12 : 11, z, 9); set(x, 11, z - 1, o.trim); set(x, 11, z + 1, o.trim); }
    if (door !== 'e' && door !== 'w') { /* gable ends keep the wall */ }
  }
  if (o.chimney) {
    const [qx, qz] = o.chimney, k = Math.max(0, Math.min(qz - (z0 - 1), z1 + 1 - qz));
    fill(qx, 10 + hgt, qz, qx, 10 + hgt + k + 3, qz, 10); set(qx, 10 + hgt + k + 4, qz, 4);
  }
}
// every hall is a building you walk into: framed picture cards on both side walls, a carpet, lanterns and a docent
function hall(H, items) {
  const { x0, x1, z0, z1 } = H.d, zc = H.zc, west = H.side === 'w', st = H.style;
  house(x0, z0, x1 - x0 + 1, 11, 6, { wall: st.wall, floor: st.floor, roof: st.roof, trim: st.trim, door: west ? 'e' : 'w', ridge: 'x', wide: 1, win: false });
  fill(x0 + 1, 9, zc - 1, x1 - 1, 9, zc + 1, st.carpet);
  for (let x = x0 + 3; x <= x1 - 3; x += 4) set(x, 15, zc, 47);
  ZONES.push({ sec: H.id, name: H.name, x0, x1, z0, z1 });
  tag(west ? x1 + .5 : x0 + .5, 16.6, zc + .5, H.name.toUpperCase(), 34);
  GRP[H.id] = [];
  items.forEach((it, i) => {
    const row = i >> 1, north = !(i & 1), cx = west ? x1 - 6 - row * 8 : x0 + 7 + row * 8, wz = north ? z0 : z1, rz = north ? z0 + 1 : z1 - 1;
    const e = { kind: it.kind, ref: it.ref, label: it.label, text: it.text, url: it.url, srcs: it.srcs, sec: H.id, grp: H.id, i: EXH.length };
    EXH.push(e); GRP[H.id].push(e.i);
    const held = { pic: e.i, name: it.label, panel: 'x' + e.i }, lab = (it.url ? 'Open ' : 'View ') + it.label;
    HELD[held.panel] = held;
    for (let x = cx - 3; x <= cx + 2; x++) for (let y = 10; y <= 14; y++) reg(x, y, wz, held.panel, lab, held);
    set(cx - 2, 15, rz, 47); set(cx + 1, 15, rz, 47);
    tag(cx + .5, 10.25, north ? z0 + 1.6 : z1 - .6, it.label.length > 28 ? it.label.slice(0, 27) + '…' : it.label, 9);
    PICS.push({ i: e.i, x: cx - 3, y: 10.55, z: north ? z0 + 1.015 : z1 - .015, w: 6, h: 4.24, dir: north ? 1 : -1 });
    if (H.pedestals && it.bn) {   // project hall: a pedestal in front of each card holds the project block
      const px = cx, pz = north ? z0 + 4 : z1 - 4, pheld = { tile: T[it.bn], name: it.label, panel: it.panel }, plab = 'Pick up ' + it.label;
      HELD[it.panel] = pheld;
      set(px, 10, pz, 36); set(px, 11, pz, BID[it.bn] || 12);
      reg(px, 10, pz, it.panel, plab, pheld); reg(px, 11, pz, it.panel, plab, pheld);
      tag(px + .5, 12.9, pz + .5, it.label.length > 24 ? it.label.slice(0, 23) + '…' : it.label, 12);
    }
  });
  const far = west ? x0 + 1 : x1 - 1;   // decoration on the far end wall
  if (H.id === 'about' || H.id === 'courses') for (let z = zc - 3; z <= zc + 3; z++) { set(far, 10, z, 11); set(far, 11, z, 11); }
  if (H.id === 'skills') for (let z = zc - 3; z <= zc + 3; z += 1) { set(far, 10, z, 36); set(far, 11, z, [13, 14, 15, 18, 16, 17, 13][z - zc + 3]); }
  if (H.id === 'projects' || H.id === 'hackathons') { for (let z = zc - 2; z <= zc + 2; z++) set(far, 10, z, 28); set(far, 11, zc, 13); }
  const dx = west ? x1 - 2.5 : x0 + 2.5;
  NPCS.push({ x: dx, y: 10, z: zc + 3.6, panel: H.id, label: H.npcLabel, robe: H.robe, ang: west ? Math.PI / 2 : -Math.PI / 2, base: west ? Math.PI / 2 : -Math.PI / 2 });
}
function lamp(x, z) { fill(x, 10, z, x, 12, z, 40); set(x, 13, z, 47); set(x, 14, z, 47); LAMPS.push([x, z]); }
function tree(x, z, gy, sp) {
  const h = sp ? 6 + (hash2(x, z + 9) * 3 | 0) : 4 + (hash2(x, z + 9) * 2 | 0);
  fill(x, gy + 1, z, x, gy + h, z, sp ? 34 : 6);
  if (sp) {
    for (let dy = 2; dy <= h + 2; dy++) {
      const r = Math.min(2, Math.floor((h + 2 - dy) / 2));
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (r > 1 && Math.abs(dx) === r && Math.abs(dz) === r) continue;
        if (get(x + dx, gy + dy, z + dz) === 0) set(x + dx, gy + dy, z + dz, 7);
      }
    }
    return;
  }
  for (let dy = h - 1; dy <= h + 1; dy++) {
    const r = dy >= h + 1 ? 1 : 2;
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) === r && Math.abs(dz) === r && hash2(x + dx, z + dz + dy) < .5) continue;
      if (get(x + dx, gy + 1 + dy, z + dz) === 0) set(x + dx, gy + 1 + dy, z + dz, 7);
    }
  }
}
// rolling terrain: flat around trails and buildings, hills and lakes elsewhere, a mountain wall around the island
function terrain(rects, spts) {
  const HM = new Uint8Array(W * D), DD = new Float32Array(W * D);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    let dd = 99;
    for (const q of spts) { const d = Math.hypot(q[0] - x, q[1] - z) - 1.8; if (d < dd) dd = d; }
    for (const r of rects) { const d = Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)); if (d < dd) dd = d; }
    const m = sm(Math.max(0, Math.min(1, (dd - 4) / 12)));
    const n = vnoise(x * .045 + 11, z * .045 + 7) * .65 + vnoise(x * .11, z * .11 + 3) * .35;
    const e = sm(Math.max(0, 1 - Math.min(x, z, W - 1 - x, D - 1 - z) / 16));
    const h = Math.max(3, Math.min(44, 9 + Math.round((n - .45) * 18 * m + e * 22)));
    const top = h <= 8 ? 8 : h >= 28 ? 20 : h >= 19 ? 3 : 1, sub = h <= 8 ? 8 : h >= 19 ? 3 : 2;
    for (let y = 0; y <= h; y++) world[idx(x, y, z)] = y === h ? top : y >= h - 3 ? sub : 3;
    for (let y = h + 1; y <= 8; y++) world[idx(x, y, z)] = 39;
    HM[x + z * W] = h; DD[x + z * W] = dd;
  }
  return { HM, DD };
}

function garden(x0, z0, x1, z1, m, dens) {   // flowers and grass tufts around a building
  for (let z = z0 - m; z <= z1 + m; z++) for (let x = x0 - m; x <= x1 + m; x++) {
    if (x >= x0 - 1 && x <= x1 + 1 && z >= z0 - 1 && z <= z1 + 1) continue;
    if (get(x, 9, z) !== 1 || get(x, 10, z) !== 0) continue;
    const r = hash2(x * 9 + 3, z * 7 + 1);
    if (r < dens) set(x, 10, z, 50 + ((hash2(x, z * 3) * 4) | 0)); else if (r < dens * 1.8) set(x, 10, z, 54);
  }
}
function carveStream(HM) {   // a winding stream east of the plaza; the trail crosses it on a plank bridge
  const cells = new Set();
  for (let z = 97; z <= 112; z++) {
    const cx = 86 + 2.2 * Math.sin(z * .21), wd = z < 100 || z > 109 ? 3.3 : 2.1;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -4; dx <= 4; dx++) {
      const x = Math.round(cx) + dx, zz = z + dz, d = Math.hypot(x - cx, dz);
      if (d <= wd) {
        const h = HM[x + zz * W];
        for (let y = 10; y <= h; y++) set(x, y, zz, 0);
        set(x, 9, zz, 39); set(x, 8, zz, 39); set(x, 7, zz, 2); cells.add(x + ',' + zz);
      } else if (d <= wd + 1.4 && get(x, HM[x + zz * W], zz) === 1) set(x, HM[x + zz * W], zz, 8);
    }
  }
  let xmin = 999, xmax = -1;
  for (const c of cells) { const [x, z] = c.split(',').map(Number); if (z >= 101 && z <= 105) { set(x, 9, z, 5); xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); } }
  for (let x = xmin - 1; x <= xmax + 1; x++) for (const z of [100, 106]) { set(x, 10, z, 33); if ((x - xmin) % 3 === 0) set(x, 11, z, 40); }
  for (const z of [100, 106]) { set(xmin - 1, 12, z, 47); set(xmax + 1, 12, z, 47); set(xmin - 1, 11, z, 40); set(xmax + 1, 11, z, 40); }
}
function tower(cx, cz) {   // lookout landmark: tapering stone tower with a lantern crown and a banner
  for (let y = 10; y <= 24; y++) {
    const r = y < 18 ? 2 : 1;
    fill(cx - r, y, cz - r, cx + r, y, cz + r, y % 6 === 5 ? 29 : 48);
  }
  fill(cx - 3, 25, cz - 3, cx + 3, 25, cz + 3, 36); fill(cx - 2, 26, cz - 2, cx + 2, 26, cz + 2, 0);
  for (let k = -3; k <= 3; k++) for (const [a, b] of [[k, -3], [k, 3], [-3, k], [3, k]]) if ((k & 1) === 0) set(cx + a, 26, cz + b, 29);
  fill(cx, 26, cz, cx, 31, cz, 40); set(cx, 32, cz, 47);
  for (let y = 28; y <= 31; y++) { set(cx + 1, y, cz, 49); set(cx + 2, y, cz, 49); }
  for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { fill(cx + a, 26, cz + b, cx + a, 28, cz + b, 40); set(cx + a, 29, cz + b, 47); }
  fill(cx - 1, 10, cz + 3, cx + 1, 10, cz + 3, 29);
}

function buildWorld() {
  const PB = ['w_yellow', 'w_orange', 'w_blue', 'w_purple', 'w_green', 'w_red', 'ore_diamond', 'glowstone'];
  const pIds = Object.keys(DATA.projects);
  const items = {
    about: ABOUT_KINDS.map(([kind, label]) => ({ kind, label, srcs: kind === 'profile' ? ['assets/photo.jpg'] : null })),
    skills: SKILL_CATS.map(c => ({ kind: 'skillboard', ref: c, label: c, srcs: DATA.skills.filter(s => s.cat === c).map(s => s.logo) })),
    projects: pIds.map((id, i) => ({ kind: 'project', ref: id, label: DATA.projects[id].name, panel: id, bn: DATA.projects[id].block || PB[i % PB.length] })),
    courses: DATA.certs.map((c, i) => ({ kind: 'course', ref: i, label: c.title, srcs: [c.img] })),
    hackathons: DATA.hackathons.map((h, i) => ({ kind: 'hack', ref: i, label: h.name })),
    contact: CONTACT_ITEMS.map(c => ({ kind: 'contact', label: c.label, text: c.text, url: c.url }))
  };
  const plaza = { x0: 58, x1: 70, z0: 100, z1: 112 }, towerR = { x0: 88, x1: 96, z0: 18, z1: 26 }, campR = { x0: 95, x1: 106, z0: 99, z1: 109 };
  const rects = [plaza, towerR, campR, ...HALLDEF.map(h => h.d)];
  const trunk = spline([[64, 101], [62, 95], [66, 89], [64, 80], [61, 72], [65, 64], [62, 54], [66, 47], [64, 40], [64, 30]], .6);
  const paths = [trunk,
    ...HALLDEF.map(h => spline(h.side === 'w' ? [[64, h.zc], [57, h.zc], [h.ax + 2, h.zc]] : [[64, h.zc], [72, h.zc], [h.ax - 2, h.zc]], .6)),
    spline([[64, 30], [74, 29], [84, 28], [91, 27]], .6),                       // lookout
    spline([[70, 104], [77, 103], [84, 103], [91, 102], [99, 104]], .6)];       // stream bridge and campfire
  const { HM, DD } = terrain(rects, paths.flat());
  paths.forEach(stampPath);
  carveStream(HM);
  let acc = 0, side = 1;
  for (let i = 1; i < trunk.length; i++) {
    const dx = trunk[i][0] - trunk[i - 1][0], dz = trunk[i][1] - trunk[i - 1][1], l = Math.hypot(dx, dz) || 1; acc += l;
    if (acc > 11) { acc = 0; lamp(Math.round(trunk[i][0] - dz / l * side * 3), Math.round(trunk[i][1] + dx / l * side * 3)); side = -side; }
  }
  // spawn plaza with a fountain
  fill(58, 9, 100, 70, 9, 112, 29); fill(59, 9, 101, 69, 9, 111, 4);
  for (let k = 59; k <= 69; k++) { set(k, 9, 106, 36); }
  for (let k = 101; k <= 111; k++) { set(64, 9, k, 36); }
  fill(63, 10, 109, 65, 10, 111, 28); set(64, 10, 110, 39); fill(64, 11, 110, 64, 12, 110, 28); set(64, 13, 110, 47);
  [[59, 101], [69, 101], [59, 111], [69, 111]].forEach(([x, z]) => lamp(x, z));
  garden(58, 100, 70, 112, 2, .25);

  for (const H of HALLDEF) { hall(H, items[H.id]); garden(H.d.x0, H.d.z0, H.d.x1, H.d.z1, 3, .22); }

  // Contact hall: the portal fills the far end wall (walk into it to open the contact window)
  { const H = HALLDEF[5], { x1, z0, z1 } = H.d, zc = H.zc;
    fill(x1, 9, zc - 2, x1, 13, zc + 2, 19); fill(x1, 10, zc - 1, x1, 12, zc + 1, 31);
    fill(x1, 10, zc - 3, x1, 12, zc - 3, 47); fill(x1, 10, zc + 3, x1, 12, zc + 3, 47);
    for (let y = 9; y <= 13; y++) for (let z = zc - 2; z <= zc + 2; z++) reg(x1, y, z, 'contact', 'Step into the Contact portal');
    PORTAL.x = x1 + .5; PORTAL.z = zc + .5; tag(x1 - .5, 14.4, zc + .5, 'PORTAL', 14); }

  // Lookout tower and campfire clearing
  tower(92, 22);
  tag(92.5, 25, 22.5, 'LOOKOUT', 50);
  fill(99, 10, 104, 99, 10, 104, 40); set(99, 11, 104, 47);
  for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) { set(99 + a, 10, 104 + b, 33); set(99 + a, 9, 104 + b, 33); }
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(99 + a, 9, 104 + b, 4);
  tag(99.5, 13.2, 104.5, 'CAMPFIRE', 24); LAMPS.push([99, 104]);
  garden(95, 99, 106, 109, 2, .3);

  npc(60.5, 104.5, 'welcome', 'Talk to the guide', 'robe_g', Math.PI / 2);

  // trees, boulders, meadow flowers and tall grass
  for (let z = 3; z < D - 3; z++) for (let x = 3; x < W - 3; x++) {
    const i = x + z * W, h = HM[i];
    if (get(x, h, z) !== 1 || get(x, h + 1, z) !== 0) continue;
    const f = vnoise(x * .08 + 50, z * .08 + 20), dens = .004 + (f > .55 ? (f - .55) * .35 : 0), r = hash2(x * 7, z * 13);
    if (DD[i] > 5 && r < dens) tree(x, z, h, h >= 15);
    else if (DD[i] > 5 && hash2(x * 5 + 1, z * 11) < .0016) {
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) set(x + dx, h + 1, z + dz, hash2(x + dx, z + dz) < .4 ? 4 : 3);
      set(x, h + 2, z, 3);
    } else if (DD[i] > 1.5) {
      const m = vnoise(x * .16 + 3, z * .16 + 9), q = hash2(x * 3, z * 17);
      if (m > .6 && q < .5) set(x, h + 1, z, 50 + ((hash2(x, z) * 4) | 0));
      else if (q < .09) set(x, h + 1, z, 54);
    }
  }
}
