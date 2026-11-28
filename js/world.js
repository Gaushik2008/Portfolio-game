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
  'chicken', 'chickface', 'cloud', 'sun', 'robe_p'];
const T = {}; TN.forEach((n, i) => T[n] = i);
const PX = new Uint8ClampedArray(128 * 128 * 4);
const R = mulberry(7);
const nz = (c, v) => { const k = (R() - .5) * 2 * v; return [c[0] + k, c[1] + k, c[2] + k]; };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function paint(name, fn) {
  const i = T[name], tx = (i % 8) * 16, ty = (i >> 3) * 16;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const c = fn(x, y), o = ((ty + y) * 128 + tx + x) * 4;
    PX[o] = c[0]; PX[o + 1] = c[1]; PX[o + 2] = c[2]; PX[o + 3] = c.length > 3 ? c[3] : 255;
  }
}
const GREEN = [98, 160, 56], DIRTC = [134, 96, 67];
paint('grass_top', () => nz(GREEN, 14));
paint('dirt', () => nz(DIRTC, 13));
paint('grass_side', (x, y) => y < 3 + (hash2(x, 7) > .55 ? 1 : 0) ? nz(GREEN, 14) : nz(DIRTC, 13));
paint('stone', () => nz([127, 127, 127], 11));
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
paint('glowstone', (x, y) => { const k = hash2(x >> 1, y >> 1); return k < .3 ? [190, 140, 60] : k > .7 ? [255, 230, 150] : nz([245, 196, 100], 12); });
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
bt(40, 'spruce_log'); bt(41, 'cloud'); OPAQ[41] = 0; FULL[41] = 1;

const INTER = new Map(), NPCS = [], TAGS = [];
const TP = { spawn: [64.5, 106.5, 0], about: [62.5, 93.5, Math.PI / 2], skills: [66.5, 79.5, -Math.PI / 2], projects: [62.5, 62.5, Math.PI / 2], certs: [66.5, 45.5, -Math.PI / 2], contact: [64.5, 29.5, 0] };
const HELD = {}, ZONES = [];
const BID = { brick: 10, bookshelf: 11, glowstone: 12, ore_gold: 13, ore_iron: 14, ore_diamond: 15, ore_redstone: 16, ore_coal: 17, ore_lapis: 18, obsidian: 19, w_white: 20, w_red: 21, w_blue: 22, w_green: 23, w_yellow: 24, w_orange: 25, w_purple: 26, w_black: 27, quartz: 28, ironblock: 36 };
const reg = (x, y, z, panel, label, held) => INTER.set(x + ',' + y + ',' + z, { panel, label, held });
function regBox(x0, y0, z0, x1, y1, z1, panel, label) {
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) reg(x, y, z, panel, label);
}
const tag = (x, y, z, text, r) => TAGS.push({ x, y, z, text, r });
function sign(x, z, panel, label, text) {
  set(x, 10, z, 40); set(x, 11, z, 5);
  reg(x, 10, z, panel, label); reg(x, 11, z, panel, label);
  tag(x + .5, 12.6, z + .5, text);
}
function npc(x, z, panel, label, robe) {
  const base = Math.atan2(64.5 - x, .001);
  NPCS.push({ x, y: 10, z, panel, label, robe, ang: base, base });
}
function house(x0, z0, w, d, hgt, wall, floor, roofB, door) {
  const x1 = x0 + w - 1, z1 = z0 + d - 1;
  fill(x0, 9, z0, x1, 9, z1, floor);
  fill(x0, 10, z0, x1, 9 + hgt, z1, wall);
  fill(x0 + 1, 10, z0 + 1, x1 - 1, 9 + hgt, z1 - 1, 0);
  for (let k = 0; k <= 3; k++) {
    const a = x0 - 1 + k, b = z0 - 1 + k, c = x1 + 1 - k, e = z1 + 1 - k;
    if (a > c || b > e) break;
    fill(a, 10 + hgt + k, b, c, 10 + hgt + k, e, roofB);
  }
  for (const z of [z0 + 2, z1 - 2]) { set(x0, 11, z, 9); set(x1, 11, z, 9); }
  for (const x of [x0 + 3, x1 - 3]) { set(x, 11, z0, 9); set(x, 11, z1, 9); }
  const dx = door === 'e' ? x1 : x0, dz = z0 + ((d - 1) >> 1);
  fill(dx, 10, dz, dx, 11, dz, 0);
}
function tree(x, z) {
  const h = 4 + (hash2(x, z + 9) * 2 | 0);
  fill(x, 10, z, x, 9 + h, z, 6);
  for (let dy = h - 1; dy <= h + 1; dy++) {
    const r = dy >= h + 1 ? 1 : 2;
    for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
      if (Math.abs(dx) === r && Math.abs(dz) === r && hash2(x + dx, z + dz + dy) < .5) continue;
      if (get(x + dx, 10 + dy, z + dz) === 0) set(x + dx, 10 + dy, z + dz, 7);
    }
  }
}
function lamp(x, z) { fill(x, 10, z, x, 12, z, 40); set(x, 13, z, 12); }

// A walk-in hall with one pedestal per item (two rows along the walls). Grows with the number of items.
function hall(side, zc, items, kind, name, sec) {
  const n = items.length, rows = Math.ceil(n / 2), Li = Math.max(9, rows * 4 + 3), z0 = zc - 5, z1 = zc + 5, pr = kind === 'p';
  const x1 = side === 'w' ? 58 : 70 + Li + 1, x0 = side === 'w' ? 58 - Li - 1 : 70;
  house(x0, z0, x1 - x0 + 1, 11, 5, pr ? 29 : 28, pr ? 33 : 28, pr ? 4 : 29, side === 'w' ? 'e' : 'w');
  fill(x0 + 1, 9, zc, x1 - 1, 9, zc, pr ? 21 : 22);
  for (let x = x0 + 3; x <= x1 - 3; x += 4) set(x, 14, zc, 12);
  ZONES.push({ sec, name, x0, x1, z0, z1 });
  tag(side === 'w' ? 58.5 : 70.5, 19.5, zc + .5, name.toUpperCase(), 48);
  items.forEach((it, i) => {
    const row = i >> 1, x = side === 'w' ? x1 - 3 - row * 4 : x0 + 3 + row * 4, z = (i & 1) ? z1 - 2 : z0 + 2;
    const held = { tile: T[it.bn], flat: !pr, name: it.label, panel: it.panel }, lab = (pr ? 'Pick up ' : 'Take ') + it.label;
    HELD[it.panel] = held;
    set(x, 10, z, 36); set(x, 11, z, BID[it.bn] || 12);
    reg(x, 10, z, it.panel, lab, held); reg(x, 11, z, it.panel, lab, held);
    tag(x + .5, 12.9, z + .5, it.label.length > 24 ? it.label.slice(0, 23) + '…' : it.label, 12);
  });
}
function buildWorld() {
  fill(0, 0, 0, W - 1, 5, D - 1, 3); fill(0, 6, 0, W - 1, 8, D - 1, 2); fill(0, 9, 0, W - 1, 9, D - 1, 1);
  fill(62, 9, 21, 66, 9, 99, 32);
  fill(58, 9, 100, 70, 9, 112, 29); fill(59, 9, 101, 69, 9, 111, 4);
  for (let z = 26; z <= 96; z += 10) { lamp(60, z); lamp(68, z); }
  [[59, 101], [69, 101], [59, 111], [69, 111]].forEach(([x, z]) => lamp(x, z));

  sign(60, 103, 'welcome', 'Read the welcome sign', 'START');
  sign(60, 92, 'about', 'Read the About sign', 'ABOUT');
  sign(68, 81, 'skills', 'Read the Skills sign', 'SKILLS');
  sign(60, 59, 'projects', 'Read the Projects sign', 'PROJECTS');
  sign(68, 43, 'certs', 'Read the Certificates sign', 'CERTIFICATES');
  sign(60, 23, 'contact', 'Read the Contact sign', 'CONTACT');

  house(46, 88, 13, 11, 4, 5, 33, 10, 'e');
  fill(47, 10, 89, 48, 10, 89, 20); fill(47, 10, 90, 48, 10, 91, 21);
  fill(50, 10, 89, 53, 11, 89, 11); fill(55, 10, 96, 56, 10, 96, 5); set(52, 13, 93, 12);

  house(70, 74, 13, 11, 4, 29, 5, 4, 'w');
  fill(71, 10, 75, 81, 11, 75, 11); fill(81, 10, 76, 81, 11, 83, 11); fill(71, 10, 83, 75, 11, 83, 11);
  set(78, 10, 79, 19); set(78, 11, 79, 15); set(76, 13, 79, 12);

  ZONES.push({ sec: 'about', name: 'About house', x0: 46, x1: 58, z0: 88, z1: 98 }, { sec: 'skills', name: 'Skills library', x0: 70, x1: 82, z0: 74, z1: 84 });
  const PB = ['w_yellow', 'w_orange', 'w_blue', 'w_purple', 'w_green', 'w_red', 'ore_diamond', 'glowstone'], CB = ['ore_gold', 'ore_diamond', 'ore_redstone', 'ore_iron', 'ore_lapis', 'quartz'];
  hall('w', 62, Object.keys(DATA.projects).map((id, i) => ({ panel: id, label: DATA.projects[id].name, bn: DATA.projects[id].block || PB[i % PB.length] })), 'p', 'Project hall', 'projects');
  hall('e', 45, DATA.certs.map((c, i) => ({ panel: 'cert' + i, label: c.title, bn: c.block || CB[i % CB.length] })), 'c', 'Certificate hall', 'certs');

  fill(62, 9, 20, 66, 13, 20, 19); fill(63, 10, 20, 65, 12, 20, 31);
  fill(61, 10, 20, 61, 12, 20, 12); fill(67, 10, 20, 67, 12, 20, 12);
  regBox(62, 9, 20, 66, 13, 20, 'contact', 'Step into the Contact portal'); tag(64.5, 15, 20.5, 'CONTACT');

  npc(60.5, 104.5, 'welcome', 'Talk to the guide', 'robe_g');
  npc(54.5, 93.5, 'about', 'Talk to the villager (About)', 'robe');
  npc(74.5, 79.5, 'skills', 'Talk to the librarian (Skills)', 'robe_p');
  npc(57.5, 60.5, 'projects', 'Talk to the curator (Projects)', 'robe_g');
  npc(71.5, 47.5, 'certs', 'Talk to the curator (Certificates)', 'robe');
  npc(58.5, 26.5, 'contact', 'Talk to the portal keeper (Contact)', 'robe_p');

  fill(27, 9, 95, 35, 9, 102, 8); fill(29, 9, 97, 33, 9, 100, 39);
  for (let z = 3; z < D - 3; z++) for (let x = 3; x < W - 3; x++) {
    if (x > 14 && x < 114 && z > 10 && z < 118) continue;
    if (x > 24 && x < 38 && z > 92 && z < 105) continue;
    if (hash2(x * 7, z * 13) < .018) tree(x, z);
  }
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (vnoise(x * .09, z * .09) > .64) set(x, 40, z, 41);
}
