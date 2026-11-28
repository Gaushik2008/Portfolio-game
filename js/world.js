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
const INTER = new Map(), NPCS = [], TAGS = [], HELD = {}, ZONES = [], PICS = [];
const BID = { brick: 10, bookshelf: 11, glowstone: 12, ore_gold: 13, ore_iron: 14, ore_diamond: 15, ore_redstone: 16, ore_coal: 17, ore_lapis: 18, obsidian: 19, w_white: 20, w_red: 21, w_blue: 22, w_green: 23, w_yellow: 24, w_orange: 25, w_purple: 26, w_black: 27, quartz: 28, ironblock: 36 };
const TP = { spawn: [64.5, 106.5, 0], about: [56.5, 91.5, Math.PI / 2], skills: [71.5, 75.5, -Math.PI / 2], projects: [51.5, 60.5, Math.PI / 2], certs: [77.5, 44.5, -Math.PI / 2], contact: [64.5, 29.5, 0] };
const reg = (x, y, z, panel, label, held) => INTER.set(x + ',' + y + ',' + z, { panel, label, held });
const tag = (x, y, z, text, r) => TAGS.push({ x, y, z, text, r });
function sign(x, z, panel, label, text) {
  set(x, 10, z, 40); set(x, 11, z, 5);
  reg(x, 10, z, panel, label); reg(x, 11, z, panel, label);
  tag(x + .5, 12.6, z + .5, text);
}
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
const LAMPS = [];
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
// halls grow with the number of items: projects get pedestals, certificates hang in frames on the walls
function hallDims(side, ax, zc, n, pr) {
  const rows = Math.ceil(n / 2), Li = Math.max(9, rows * (pr ? 4 : 8) + (pr ? 3 : 5)), z0 = zc - 5, z1 = zc + 5;
  return side === 'w' ? { x0: ax - Li - 1, x1: ax, z0, z1 } : { x0: ax, x1: ax + Li + 1, z0, z1 };
}
function hall(side, zc, items, pr, name, sec, d) {
  const { x0, x1, z0, z1 } = d;
  house(x0, z0, x1 - x0 + 1, 11, pr ? 5 : 6, pr ? { wall: 33, floor: 33, roof: 44, trim: 34, door: 'e', ridge: 'x', wide: 1, win: true } : { wall: 27, floor: 29, roof: 45, trim: 36, door: 'w', ridge: 'x', wide: 1, win: false });
  fill(x0 + 1, 9, zc, x1 - 1, 9, zc, pr ? 22 : 21);
  for (let x = x0 + 3; x <= x1 - 3; x += 4) set(x, pr ? 14 : 15, zc, 47);
  ZONES.push({ sec, name, x0, x1, z0, z1 });
  tag(side === 'w' ? x1 + .5 : x0 + .5, 19.5, zc + .5, name.toUpperCase(), 48);
  items.forEach((it, i) => {
    const row = i >> 1, north = !(i & 1);
    if (pr) {
      const x = side === 'w' ? x1 - 3 - row * 4 : x0 + 3 + row * 4, z = north ? z0 + 2 : z1 - 2;
      const held = { tile: T[it.bn], name: it.label, panel: it.panel }, lab = 'Pick up ' + it.label;
      HELD[it.panel] = held;
      set(x, 10, z, 36); set(x, 11, z, BID[it.bn] || 12);
      reg(x, 10, z, it.panel, lab, held); reg(x, 11, z, it.panel, lab, held);
      tag(x + .5, 12.9, z + .5, it.label.length > 24 ? it.label.slice(0, 23) + '…' : it.label, 12);
    } else {
      const cx = x0 + 7 + row * 8, wz = north ? z0 : z1, rz = north ? z0 + 1 : z1 - 1;
      const held = { pic: it.idx, name: it.label, panel: it.panel }, lab = 'View ' + it.label;
      HELD[it.panel] = held;
      for (let x = cx - 3; x <= cx + 2; x++) for (let y = 10; y <= 14; y++) reg(x, y, wz, it.panel, lab, held);
      set(cx - 2, 15, rz, 47); set(cx + 1, 15, rz, 47);
      tag(cx + .5, 10.2, north ? z0 + 1.6 : z1 - .6, it.label.length > 28 ? it.label.slice(0, 27) + '…' : it.label, 9);
      PICS.push({ i: it.idx, x: cx - 3, y: 10.55, z: north ? z0 + 1.015 : z1 - .015, w: 6, h: 4.24, dir: north ? 1 : -1 });
    }
  });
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
  for (let z = 88; z <= 112; z++) {
    const cx = 86 + 2.2 * Math.sin(z * .21), wd = z < 91 || z > 109 ? 3.3 : 2.1;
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
  const pItems = Object.keys(DATA.projects).map((id, i) => ({ panel: id, label: DATA.projects[id].name, bn: DATA.projects[id].block || PB[i % PB.length] }));
  const cItems = DATA.certs.map((c, i) => ({ panel: 'cert' + i, label: c.title, idx: i }));
  const sItems = DATA.skills.map((s, i) => ({ panel: 'skill' + i, label: s.name, logo: s.logo, cat: s.cat }));
  const hp = hallDims('w', 48, 60, pItems.length, true), hc = hallDims('e', 80, 44, cItems.length, false), hs = hallDims('w', 48, 30, sItems.length, false);
  const rects = [{ x0: 58, x1: 70, z0: 100, z1: 112 }, { x0: 40, x1: 52, z0: 86, z1: 96 }, { x0: 74, x1: 86, z0: 70, z1: 80 }, hp, hc, hs, { x0: 58, x1: 70, z0: 16, z1: 26 },
    { x0: 88, x1: 96, z0: 27, z1: 35 }, { x0: 95, x1: 106, z0: 91, z1: 101 }];
  const trunk = spline([[64, 101], [61, 94], [67, 88], [64, 80], [58, 73], [63, 65], [70, 57], [67, 48], [61, 40], [66, 32], [64, 24]], .6);
  const paths = [trunk,
    spline([[61, 94], [57, 92], [54, 91]], .6),                                   // about
    spline([[64, 80], [69, 77], [72, 75]], .6),                                   // skills library
    spline([[58, 73], [54, 67], [50, 60]], .6),                                   // projects
    spline([[70, 57], [75, 50], [78, 44]], .6),                                   // certificates
    spline([[64, 80], [61, 70], [55, 60], [50, 45], [48, 30]], .6),               // skills hall
    spline([[62, 91], [57, 84], [52, 77], [54, 67]], .6),                         // loop: about -> projects
    spline([[66, 32], [76, 35], [84, 32], [90, 31]], .6),                         // lookout
    spline([[70, 104], [77, 103], [84, 103], [91, 100], [99, 96]], .6)];          // stream bridge and campfire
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

  sign(60, 103, 'welcome', 'Read the welcome sign', 'START');
  sign(58, 96, 'about', 'Read the About sign', 'ABOUT');
  sign(68, 83, 'skills', 'Read the Skills sign', 'SKILLS');
  sign(56, 71, 'projects', 'Read the Projects sign', 'PROJECTS');
  sign(72, 52, 'certs', 'Read the Certificate hall sign', 'CERTIFICATE HALL');
  sign(48, 30, 'skills', 'Read the Skills hall sign', 'SKILLS HALL');
  sign(60, 25, 'contact', 'Read the Contact sign', 'CONTACT');

  // About: a cosy cottage with a brick chimney
  house(40, 86, 13, 11, 4, { wall: 5, floor: 33, roof: 42, trim: 6, door: 'e', ridge: 'x', chimney: [44, 88] });
  fill(41, 10, 87, 42, 10, 87, 20); fill(41, 10, 88, 42, 10, 89, 21);
  fill(44, 10, 90, 47, 10, 90, 11); fill(49, 10, 94, 50, 10, 94, 5); set(46, 13, 91, 47);
  fill(44, 10, 87, 44, 10, 87, 10); set(44, 11, 87, 12);
  ZONES.push({ sec: 'about', name: 'About house', x0: 40, x1: 52, z0: 86, z1: 96 });
  garden(40, 86, 52, 96, 3, .3);

  // Skills: a mossy stone library with a blue roof
  house(74, 70, 13, 11, 4, { wall: 48, floor: 5, roof: 43, trim: 34, door: 'w', ridge: 'x', win: false });
  fill(75, 10, 71, 85, 11, 71, 11); fill(85, 10, 72, 85, 11, 79, 11); fill(75, 10, 79, 79, 11, 79, 11); fill(81, 10, 79, 85, 11, 79, 11);
  set(82, 10, 75, 19); set(82, 11, 75, 15); set(80, 13, 75, 47); set(78, 13, 75, 47);
  ZONES.push({ sec: 'skills', name: 'Skills library', x0: 74, x1: 86, z0: 70, z1: 80 });
  garden(74, 70, 86, 80, 3, .22);

  hall('w', 60, pItems, true, 'Project hall', 'projects', hp);
  hall('e', 44, cItems, false, 'Certificate hall', 'certs', hc);
  hall('w', 30, sItems, false, 'Skills hall', 'skills', hs);
  garden(hp.x0, hp.z0, hp.x1, hp.z1, 3, .2); garden(hc.x0, hc.z0, hc.x1, hc.z1, 3, .22); garden(hs.x0, hs.z0, hs.x1, hs.z1, 3, .22);

  // Contact: portal on a stone terrace
  fill(58, 9, 16, 70, 9, 24, 29); fill(59, 9, 17, 69, 9, 23, 4);
  fill(62, 9, 20, 66, 13, 20, 19); fill(63, 10, 20, 65, 12, 20, 31);
  fill(61, 10, 20, 61, 12, 20, 47); fill(67, 10, 20, 67, 12, 20, 47);
  for (let y = 9; y <= 13; y++) for (let x = 62; x <= 66; x++) reg(x, y, 20, 'contact', 'Step into the Contact portal');
  tag(64.5, 15, 20.5, 'CONTACT');
  [[59, 17], [69, 17], [59, 23], [69, 23]].forEach(([x, z]) => lamp(x, z));
  garden(58, 16, 70, 24, 2, .25);

  // Lookout tower and campfire clearing
  tower(92, 31);
  tag(92.5, 34, 31.5, 'LOOKOUT', 50);
  fill(99, 10, 96, 99, 10, 96, 40); set(99, 11, 96, 47);
  for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) { set(99 + a, 10, 96 + b, 33); set(99 + a, 9, 96 + b, 33); }
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(99 + a, 9, 96 + b, 4);
  tag(99.5, 13.2, 96.5, 'CAMPFIRE', 24); LAMPS.push([99, 96]);
  garden(95, 91, 106, 101, 2, .3);

  npc(60.5, 104.5, 'welcome', 'Talk to the guide', 'robe_g', Math.PI / 2);
  npc(46.5, 91.5, 'about', 'Talk to the villager (About)', 'robe', Math.PI / 2);
  npc(80.5, 75.5, 'skills', 'Talk to the librarian (Skills)', 'robe_p', -Math.PI / 2);
  npc(46.5, 62.5, 'projects', 'Talk to the curator (Projects)', 'robe_g', Math.PI / 2);
  npc(83.5, 46.5, 'certs', 'Talk to the curator (Certificate hall)', 'robe', -Math.PI / 2);
  npc(46.5, 32.5, 'skills', 'Talk to the curator (Skills hall)', 'robe_g', Math.PI / 2);
  npc(60.5, 27.5, 'contact', 'Talk to the portal keeper (Contact)', 'robe_p', Math.PI / 2);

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
