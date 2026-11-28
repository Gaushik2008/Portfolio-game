'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const S = {
  started: false, locked: false, drag: false, panel: null, touch: matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window,
  fly: false, vy: 0, ground: false, muted: false, visited: new Set(), keys: {}, joy: [0, 0], look: [0, 0], time: 0, target: null, portalCool: 0, finished: false
};
try { (JSON.parse(localStorage.getItem('gk_visited') || '[]')).forEach(v => S.visited.add(v)); } catch (e) { /* ignore */ }
S.menu = false; S.inspect = false; S.sw = 0; S.next = null; S.finished = S.visited.size >= 5;
const P = { x: 64.5, y: 10.01, z: 106.5 };
const EYE = 1.62, RAD = .3, HGT = 1.8;
let yaw = 0, pitch = 0;
const CAM = { x: 64, y: 24, z: 20, yaw: 0, pitch: -.3 };
const save = () => { try { localStorage.setItem('gk_visited', JSON.stringify([...S.visited])); } catch (e) { /* ignore */ } };

let AC = null;
function beep(f, d, type, v, when) {
  if (S.muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (when || 0);
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) { /* audio blocked */ }
}
const sfx = { click: () => beep(520, .07, 'square', .04), open: () => { beep(440, .08, 'triangle', .06); beep(660, .12, 'triangle', .06, .07); }, win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .22, 'triangle', .07, i * .1)) };

const A = (href, text, cls) => `<a class="btn ${cls || ''}" href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;
const statGrid = () => `<div class="stats">${DATA.stats.map(s => `<div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div>`;
const chips = a => `<div class="chips">${a.map(t => `<span>${esc(t)}</span>`).join('')}</div>`;
const projCard = id => { const p = DATA.projects[id]; return `<div class="card"><small>${esc(p.tag)}</small><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="row">${A(p.url, 'View on GitHub ↗')}<button class="btn ghost" data-panel="${id}">Details</button></div></div>`; };
const PANELS = {
  welcome: () => ({ icon: '🧭', title: "Welcome to Gaushik's World", html: `<p class="lead">Hi, I'm <b>${esc(DATA.me.short)}</b> — ${esc(DATA.me.role.toLowerCase())}.</p><p>${esc(DATA.me.tagline)}</p>${statGrid()}<p>Follow the winding trails across the island, or just wander: there is a stream, a lookout tower and a campfire to find. Each building is a section of my portfolio: <b>About</b>, <b>Skills</b>, <b>Projects</b>, <b>Certificate hall</b>, <b>Skills hall</b> and <b>Contact</b>. Talk to villagers and read signs with <kbd>E</kbd>.</p><div class="row">${A(DATA.me.resume, '📄 Resume')}${A(DATA.me.site, '🌐 Classic portfolio')}</div>` }),
  help: () => ({ icon: '🎮', title: 'How to play', html: `<ul class="keys"><li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</li><li><kbd>Mouse</kbd> look around</li><li><kbd>Space</kbd> jump · <kbd>Shift</kbd> sprint</li><li><kbd>E</kbd> or click: talk / read / inspect</li><li><kbd>1</kbd>–<kbd>6</kbd> teleport to a section · <kbd>7</kbd> resume · <kbd>8</kbd> GitHub · <kbd>9</kbd> LinkedIn</li><li><kbd>F</kbd> fly mode (Space up, Shift down) · <kbd>M</kbd> mute</li><li>Look at a certificate to see it at once · <kbd>E</kbd> or click pins it · <kbd>,</kbd> <kbd>.</kbd> or the mouse wheel browse · <kbd>Q</kbd> puts it away</li><li><kbd>E</kbd> on a pedestal: hold the project</li><li><kbd>Esc</kbd> pause / close windows</li></ul><p>On a phone: left thumb to move, drag the right side to look, tap the ✋ button to interact.</p>` }),
  about: () => ({ icon: '🏠', title: 'About me', html: `<div class="two"><img class="portrait" src="assets/photo.jpg" alt="Portrait of ${esc(DATA.me.short)}" onerror="this.parentNode.style.display='block';this.remove()"><div><p class="lead">${esc(DATA.me.name)}</p><p>${esc(DATA.about)}</p></div></div>${statGrid()}<h3>EDUCATION</h3><p>${esc(DATA.me.edu)}</p><p class="muted">📍 ${esc(DATA.me.loc)} · 🏅 ${esc(DATA.me.badge)}</p><h3>FOCUS</h3>${chips(DATA.focus)}` }),
  skills: () => ({ icon: '📚', title: 'Skills library', html: `<h3>LANGUAGES</h3>${chips(DATA.languages)}<h3>TOOLS</h3>${chips(DATA.tools)}<h3>FOCUS AREAS</h3>${chips(DATA.focus)}` }),
  skillshall: () => ({ icon: '🏛️', title: 'Skills hall', html: `<p>Browse the skills on display. Each frame shows a skill logo and name.</p><div class="skills-grid">${DATA.skills.map((s, i) => `<div class="skill-card"><img class="skill-logo" src="${esc(s.logo)}" alt="${esc(s.name)} logo" loading="lazy"><span class="skill-name">${esc(s.name)}</span><span class="skill-cat">${esc(s.cat)}</span></div>`).join('')}</div>` }),
  projects: () => ({ icon: '🚀', title: 'Project hall', html: `<p>Walk into the hall, pick any exhibit up from its pedestal and flip through the details.</p><div class="cards">${Object.keys(DATA.projects).map(projCard).join('')}</div>` }),
  contact: () => ({ icon: '🌀', title: 'Contact portal', html: `<p class="lead">Let's build something together.</p><p>${esc(DATA.me.loc)}</p><div class="links">${A('mailto:' + DATA.me.email, '✉️ ' + esc(DATA.me.email))}${A(DATA.me.github, '🐙 GitHub')}${A(DATA.me.linkedin, '💼 LinkedIn')}${A(DATA.me.resume, '📄 Resume')}${A(DATA.me.site, '🌐 Classic portfolio')}</div>` })
};
const PIDS = Object.keys(DATA.projects), nxt = (arr, i, d) => arr[(i + d + arr.length) % arr.length];
const navRow = (a, b, all) => `<div class="row"><button class="btn ghost" data-panel="${a}">◀ Prev</button><button class="btn ghost" data-panel="${b}">Next ▶</button><button class="btn ghost" data-panel="${all}">☰ All</button></div>`;
PIDS.forEach((id, i) => {
  PANELS[id] = () => { const p = DATA.projects[id]; return { icon: '🧱', title: p.name, html: `<p class="muted">${esc(p.tag)} · ${i + 1} / ${PIDS.length}</p><p>${esc(p.desc)}</p>${p.stack ? chips(p.stack) : ''}<div class="row">${A(p.url, 'View on GitHub ↗')}</div>${navRow(nxt(PIDS, i, -1), nxt(PIDS, i, 1), 'projects')}` }; };
});
const SECOF = { about: 'about', skills: 'skills', projects: 'projects', certs: 'certs', contact: 'contact', skillshall: 'skills' };
Object.keys(DATA.projects).forEach(id => SECOF[id] = 'projects');
SECOF.certs = 'certs'; DATA.certs.forEach((c, i) => SECOF['cert' + i] = 'certs');
DATA.skills.forEach((s, i) => SECOF['skill' + i] = 'skills');

const QUEST = [['about', 'About house', '🏠', [46, 91]], ['skills', 'Skills library', '📚', [80, 75]], ['projects', 'Project hall', '🚀', [40, 60]],
  ['certs', 'Certificate hall', '🏆', [88, 44]], ['skillshall', 'Skills hall', '🏛️', [48, 30]], ['contact', 'Contact portal', '🌀', [64, 21]]];
const HOT = [['1', '🧭', 'Start', 'spawn'], ['2', '🏠', 'About', 'about'], ['3', '📚', 'Skills', 'skills'], ['4', '🚀', 'Projects', 'projects'],
  ['5', '🏆', 'Certificate hall', 'certs'], ['6', '🏛️', 'Skills hall', 'skillshall'], ['7', '🌀', 'Contact', 'contact'], ['8', '📄', 'Resume', 'link:resume'], ['9', '🐙', 'GitHub', 'link:github'], ['0', '💼', 'LinkedIn', 'link:linkedin']];

let toastT = 0;
function toast(icon, title, text) {
  const t = $('toast');
  t.innerHTML = `<b>${icon}</b><div><strong>${esc(title)}</strong><span>${esc(text)}</span></div>`;
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3400);
}
function updateHud() {
  const n = S.visited.size, tot = QUEST.length;
  $('prog').style.width = (n / tot * 100) + '%';
  $('progTxt').textContent = n + ' / ' + tot + ' sections discovered';
  S.next = QUEST.find(q => !S.visited.has(q[0])) || null;
  $('qText').textContent = S.next ? 'Visit the ' + S.next[1] : 'All discovered! Explore freely.';
  document.querySelectorAll('#hotbar .slot').forEach((s, i) => s.classList.toggle('done', S.visited.has(HOT[i][3])));
}
function mark(sec) {
  if (!sec || S.visited.has(sec)) return;
  S.visited.add(sec); save(); updateHud();
  const q = QUEST.find(x => x[0] === sec);
  toast(q[2], 'Achievement get!', q[1] + ' discovered'); sfx.win();
  if (S.visited.size >= QUEST.length && !S.finished) {
    S.finished = true;
    setTimeout(() => { toast('🏆', 'Quest complete!', 'You found every section'); sfx.win(); }, 3800);
  }
}
function relock() {
  if (S.touch || !S.started || S.panel || S.menu) return;
  try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch (e) { /* ignore */ }
}
function show(id) {
  const p = PANELS[id]; if (!p) return;
  const d = p();
  $('pIcon').textContent = d.icon; $('pTitle').textContent = d.title; $('pBody').innerHTML = d.html;
  $('panel').hidden = false; $('pBody').scrollTop = 0; S.panel = id; S.keys = {}; S.joy = [0, 0];
  if (document.pointerLockElement) document.exitPointerLock();
  mark(SECOF[id]); if (HELD[id]) S.held = HELD[id];
}
function closePanel() { $('panel').hidden = true; S.panel = null; relock(); }
function openMenu() { S.menu = true; $('menu').hidden = false; S.keys = {}; if (document.pointerLockElement) document.exitPointerLock(); }
function closeMenu() { S.menu = false; $('menu').hidden = true; relock(); }
function teleport(name) {
  const t = TP[name]; if (!t) return;
  P.x = t[0]; P.y = 10.01; P.z = t[1]; yaw = t[2]; pitch = 0; S.vy = 0; sfx.click();
  if (S.menu) closeMenu();
}
function act(go) {
  if (go.startsWith('link:')) { window.open(DATA.me[go.slice(5)], '_blank', 'noopener'); sfx.click(); } else teleport(go);
}
function showCert(i) { S.held = HELD['cert' + i]; S.inspect = true; mark('certs'); }
function browseCert(d) {
  if (!S.held || S.held.pic == null) return;
  const n = DATA.certs.length; showCert((S.held.pic + d + n) % n); sfx.click();
}
function interact() {
  const t = S.target; S.sw = 1;
  if (t && t.held && t.held.pic != null) {   // certificates: pinned in front of you right away, no window
    sfx.open(); mark('certs');
    if (S.held === t.held) S.inspect = !S.inspect; else { S.held = t.held; S.inspect = true; }
    return;
  }
  if (t && t.panel === 'certs') { sfx.open(); showCert(0); toast('🏆', 'Certificate hall', 'Browse with , and . or the mouse wheel'); return; }
  if (t) { sfx.open(); if (t.held) toast('✋', 'In your hand', t.held.name); show(t.panel); }
  else if (S.held) { sfx.open(); if (S.held.pic != null) S.inspect = !S.inspect; else show(S.held.panel); }
}

function hit(x, y, z) {
  const x0 = Math.floor(x - RAD), x1 = Math.floor(x + RAD), y0 = Math.floor(y), y1 = Math.floor(y + HGT - .001), z0 = Math.floor(z - RAD), z1 = Math.floor(z + RAD);
  for (let a = x0; a <= x1; a++) for (let b = y0; b <= y1; b++) for (let c = z0; c <= z1; c++) {
    const t = get(a, b, c); if (t && t !== 31 && t !== 39 && t !== 41 && !CROSS[t]) return true;
  }
  return false;
}
function rayBox(o, d, mn, mx, tmax) {
  let t0 = 0, t1 = tmax;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) { if (o[i] < mn[i] || o[i] > mx[i]) return -1; continue; }
    let a = (mn[i] - o[i]) / d[i], b = (mx[i] - o[i]) / d[i]; if (a > b) { const s = a; a = b; b = s; }
    t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return -1;
  }
  return t0;
}
function ray() {
  const REACH = 5.5, cp = Math.cos(pitch), dx = -Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = -Math.cos(yaw) * cp;
  const ox = P.x, oy = P.y + EYE, oz = P.z;
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz), best = null;
  const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
  const ddx = dx ? Math.abs(1 / dx) : 1e9, ddy = dy ? Math.abs(1 / dy) : 1e9, ddz = dz ? Math.abs(1 / dz) : 1e9;
  let tx = dx ? (sx > 0 ? x + 1 - ox : ox - x) * ddx : 1e9, ty = dy ? (sy > 0 ? y + 1 - oy : oy - y) * ddy : 1e9, tz = dz ? (sz > 0 ? z + 1 - oz : oz - z) * ddz : 1e9;
  let t = 0;
  for (let i = 0; i < 24 && t <= REACH; i++) {
    const b = get(x, y, z);
    if (b && b !== 39 && b !== 41 && !CROSS[b]) { const it = INTER.get(x + ',' + y + ',' + z); if (it) best = { t, panel: it.panel, label: it.label }; break; }
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += ddx; } else if (ty < tz) { y += sy; t = ty; ty += ddy; } else { z += sz; t = tz; tz += ddz; }
  }
  for (const n of NPCS) {
    if (Math.hypot(n.x - ox, n.z - oz) > REACH + 1) continue;
    const tt = rayBox([ox, oy, oz], [dx, dy, dz], [n.x - .4, n.y, n.z - .4], [n.x + .4, n.y + 1.9, n.z + .4], best ? best.t : REACH);
    if (tt >= 0) best = { t: tt, panel: n.panel, label: n.label };
  }
  return best;
}
function update(dt) {
  S.portalCool -= dt;
  yaw -= S.look[0] * .006; pitch -= S.look[1] * .006; S.look[0] = S.look[1] = 0;
  pitch = Math.max(-1.55, Math.min(1.55, pitch));
  const k = S.keys, sh = k.ShiftLeft || k.ShiftRight;
  const fw = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - S.joy[1];
  const st = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + S.joy[0];
  let wx = -Math.sin(yaw) * fw + Math.cos(yaw) * st, wz = -Math.cos(yaw) * fw - Math.sin(yaw) * st;
  const l = Math.hypot(wx, wz); if (l > 1) { wx /= l; wz /= l; }
  const sp = S.fly ? 10 : (sh || (S.touch && l > .9) ? 7.2 : 4.4), vx = wx * sp, vz = wz * sp;
  if (S.fly) S.vy = ((k.Space ? 1 : 0) - (sh ? 1 : 0)) * 8;
  else { S.vy = Math.max(-32, S.vy - 28 * dt); if (k.Space && S.ground) S.vy = 8.8; }
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(vx), Math.abs(vz), Math.abs(S.vy)) * dt / .3)), h = dt / n;
  S.ground = false;
  for (let i = 0; i < n; i++) {
    const nx = P.x + vx * h; if (!hit(nx, P.y, P.z)) P.x = nx;
    const nz = P.z + vz * h; if (!hit(P.x, P.y, nz)) P.z = nz;
    const ny = P.y + S.vy * h;
    if (hit(P.x, ny, P.z)) {
      if (S.vy < 0) { P.y = Math.floor(ny) + 1.0001; S.ground = true; } else P.y = Math.ceil(ny + HGT) - HGT - .0001;
      S.vy = 0;
    } else P.y = ny;
  }
  if (get(Math.floor(P.x), Math.floor(P.y + .6), Math.floor(P.z)) === 31 && S.portalCool <= 0) { S.portalCool = 4; sfx.open(); show('contact'); return; }
  let zn = null; for (const q of ZONES) if (P.y < 15 && P.x >= q.x0 && P.x < q.x1 + 1 && P.z >= q.z0 && P.z < q.z1 + 1) { zn = q; break; }
  if (zn) mark(zn.sec); setZone(zn ? zn.name : '');
  S.target = ray();
}

const tagEls = [];
function updateOverlay(dt) {
  for (const n of NPCS) {
    const dd = Math.hypot(P.x - n.x, P.z - n.z), want = S.started && dd < 9 ? Math.atan2(P.x - n.x, P.z - n.z) : n.base;
    let df = want - n.ang; df = Math.atan2(Math.sin(df), Math.cos(df)); n.ang += df * Math.min(1, dt * 6);
  }
  if (!S.started) return;
  const pr = $('prompt'), cr = $('cross'), busy = S.panel || S.menu;
  if (S.target && !busy) { pr.textContent = (S.touch ? '' : '[E] ') + S.target.label; pr.classList.add('on'); cr.classList.add('hot'); }
  else { pr.classList.remove('on'); cr.classList.remove('hot'); }
  const ar = $('arrow');
  if (S.next) {
    const dx = S.next[3][0] - P.x, dz = S.next[3][1] - P.z, rel = Math.atan2(-dx, -dz) - yaw;
    ar.textContent = '▲'; ar.style.transform = 'rotate(' + (-rel) + 'rad)'; $('dist').textContent = Math.round(Math.hypot(dx, dz)) + ' m';
  } else { ar.textContent = '★'; ar.style.transform = 'none'; $('dist').textContent = ''; }
  TAGS.forEach((t, i) => {
    const el = tagEls[i], p = project(t.x, t.y, t.z), d = Math.hypot(t.x - P.x, t.z - P.z);
    const rg = t.r || 42;
    if (!p || d > rg || busy) { el.style.display = 'none'; return; }
    el.style.display = 'block'; el.style.opacity = Math.min(1, (rg - d) / 8);
    el.style.transform = 'translate(' + p[0].toFixed(0) + 'px,' + p[1].toFixed(0) + 'px) translate(-50%,-50%)';
  });
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; S.time += dt; S.sw = Math.max(0, (S.sw || 0) - dt * 3);
  if (S.started) {
    if (!S.panel && !S.menu) update(dt);
    CAM.x = P.x; CAM.y = P.y + EYE; CAM.z = P.z; CAM.yaw = yaw; CAM.pitch = pitch;
  } else {
    const a = S.time * .06, cx = 64 + Math.cos(a) * 42, cz = 64 + Math.sin(a) * 42, dx = 64 - cx, dz = 62 - cz;
    CAM.x = cx; CAM.y = 36; CAM.z = cz; CAM.yaw = Math.atan2(-dx, -dz); CAM.pitch = Math.atan2(-22, Math.hypot(dx, dz));
  }
  const tg = S.target, hov = S.started && !S.panel && !S.menu && tg && tg.held && tg.held.pic != null ? tg.held.pic : null;
  FX.beam = S.started && S.next ? [S.next[3][0] + .5, S.next[3][1] + .5] : null;
  draw(CAM, S.started ? { held: S.held, inspect: S.inspect, hover: hov, sw: S.sw, t: S.time } : null, S.time); updateOverlay(dt); if (S.started) { drawMini(); heldTag(); }
}

addEventListener('keydown', e => {
  if (!S.started) return;
  if (e.code === 'Escape') { if (S.panel) closePanel(); else if (S.menu) closeMenu(); else openMenu(); return; }
  if (S.panel || S.menu) return;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  S.keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'KeyE') interact();
  else if (e.code === 'Comma' || e.code === 'BracketLeft') browseCert(-1);
  else if (e.code === 'Period' || e.code === 'BracketRight') browseCert(1);
  else if (e.code === 'KeyQ') { if (S.held) { S.held = null; S.inspect = false; toast('📦', 'Put away', 'Back where it belongs'); } }
  else if (e.code === 'KeyF') { S.fly = !S.fly; S.vy = 0; toast(S.fly ? '🕊️' : '🚶', S.fly ? 'Fly mode on' : 'Fly mode off', S.fly ? 'Space up, Shift down' : 'Back on the ground'); }
  else if (e.code === 'KeyM') { S.muted = !S.muted; $('menuMute').textContent = 'Sound: ' + (S.muted ? 'off' : 'on'); }
  else { const m = /^Digit([1-9])$/.exec(e.code); if (m) act(HOT[m[1] - 1][3]); }
});
addEventListener('wheel', e => { if (S.started && !S.panel && !S.menu && S.held && S.held.pic != null) browseCert(e.deltaY > 0 ? 1 : -1); }, { passive: true });
addEventListener('keyup', e => { S.keys[e.code] = false; });
addEventListener('blur', () => { S.keys = {}; });
cv.addEventListener('mousedown', e => {
  if (!S.started || S.panel || S.menu || S.touch) return;
  if (document.pointerLockElement === cv) { if (e.button === 0) interact(); } else { S.drag = true; relock(); }
});
addEventListener('mouseup', () => { S.drag = false; });
addEventListener('mousemove', e => {
  if (!S.started || S.panel || S.menu) return;
  if (document.pointerLockElement === cv || S.drag) { yaw -= e.movementX * .0022; pitch -= e.movementY * .0022; pitch = Math.max(-1.55, Math.min(1.55, pitch)); }
});
document.addEventListener('pointerlockchange', () => {
  S.locked = document.pointerLockElement === cv;
  if (!S.locked && S.started && !S.panel && !S.menu && !S.touch) openMenu();
});
if (S.touch) {
  document.body.classList.add('touch');
  let jid = null, lid = null, jo = [0, 0], lp = [0, 0];
  const joy = $('joy'), stick = $('stick');
  cv.addEventListener('touchstart', e => {
    e.preventDefault(); if (!S.started || S.panel || S.menu) return;
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth * .45 && jid === null) { jid = t.identifier; jo = [t.clientX, t.clientY]; joy.style.display = 'block'; joy.style.left = (jo[0] - 60) + 'px'; joy.style.top = (jo[1] - 60) + 'px'; }
      else if (lid === null) { lid = t.identifier; lp = [t.clientX, t.clientY]; }
    }
  }, { passive: false });
  cv.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === jid) {
        let dx = (t.clientX - jo[0]) / 50, dy = (t.clientY - jo[1]) / 50; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
        S.joy = [dx, dy]; stick.style.transform = 'translate(' + dx * 30 + 'px,' + dy * 30 + 'px)';
      } else if (t.identifier === lid) { S.look[0] += t.clientX - lp[0]; S.look[1] += t.clientY - lp[1]; lp = [t.clientX, t.clientY]; }
    }
  }, { passive: false });
  const end = e => {
    for (const t of e.changedTouches) {
      if (t.identifier === jid) { jid = null; S.joy = [0, 0]; joy.style.display = 'none'; stick.style.transform = 'none'; }
      if (t.identifier === lid) lid = null;
    }
  };
  cv.addEventListener('touchend', end); cv.addEventListener('touchcancel', end);
  const jb = $('tJump');
  jb.addEventListener('pointerdown', () => { S.keys.Space = true; });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => jb.addEventListener(ev, () => { S.keys.Space = false; }));
  $('tUse').addEventListener('click', interact);
  $('tMenu').addEventListener('click', openMenu);
}

$('pClose').onclick = closePanel;
$('panel').addEventListener('click', e => { if (e.target.id === 'panel') closePanel(); });
$('pBody').addEventListener('click', e => { const b = e.target.closest('[data-panel]'); if (b) { sfx.click(); show(b.dataset.panel); } });
$('helpBtn').onclick = () => show('help');
$('resume').onclick = closeMenu;
$('menuHelp').onclick = () => { S.menu = false; $('menu').hidden = true; show('help'); };
$('menuMute').onclick = () => { S.muted = !S.muted; $('menuMute').textContent = 'Sound: ' + (S.muted ? 'off' : 'on'); };
$('menuReset').onclick = () => { S.visited.clear(); S.finished = false; save(); updateHud(); toast('🔄', 'Quest reset', 'Go find every section again'); };
$('menuExit').onclick = exitToTitle;

function exitToTitle() {
  S.started = false; S.panel = null; S.menu = false; S.held = null; S.inspect = false; S.fly = false; S.vy = 0;
  $('hud').hidden = true; $('title').hidden = false; $('menu').hidden = true; $('panel').hidden = true;
  P.x = 64.5; P.y = 10.01; P.z = 106.5; yaw = 0; pitch = 0;
  sfx.click();
}
$('menuTp').innerHTML = [['spawn', '🧭', 'Start']].concat(QUEST.map(q => [q[0], q[2], q[1]])).map(t => `<button class="btn" data-go="${t[0]}">${t[1]} ${esc(t[2])}</button>`).join('');
$('menuTp').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) teleport(b.dataset.go); });
$('hotbar').innerHTML = HOT.map((h, i) => `<div class="slot" data-i="${i}"><i>${h[0]}</i><span>${h[1]}</span><em>${esc(h[2])}</em></div>`).join('');
$('hotbar').addEventListener('click', e => { const s = e.target.closest('.slot'); if (s) act(HOT[+s.dataset.i][3]); });

$('playBtn').onclick = () => {
  sfx.click(); $('title').hidden = true; $('hud').hidden = false; S.started = true;
  updateHud(); show('welcome');
};

// ---------------------------------------------------------------- minimap, held-item label, location banner
let miniBg, miniCtx, heldEl, locEl, locT = 0;
function initExtras() {
  const c = document.createElement('canvas'); c.id = 'mini'; c.width = c.height = 128; $('hud').appendChild(c); miniCtx = c.getContext('2d');
  miniBg = document.createElement('canvas'); miniBg.width = miniBg.height = 128;
  const g = miniBg.getContext('2d'), im = g.createImageData(128, 128);
  const COL = { 1: [98, 160, 56], 2: [134, 96, 67], 3: [127, 127, 127], 4: [120, 120, 120], 5: [160, 122, 72], 6: [100, 80, 50], 7: [40, 100, 30], 8: [218, 206, 160], 9: [160, 200, 220], 10: [150, 76, 60], 12: [245, 196, 100], 19: [40, 20, 70], 28: [238, 232, 225], 29: [128, 128, 128], 31: [130, 60, 220], 32: [150, 145, 140], 33: [112, 82, 48], 36: [220, 220, 220], 37: [52, 52, 58], 38: [52, 52, 58], 39: [52, 124, 222], 42: [176, 64, 52], 43: [58, 96, 168], 44: [38, 142, 130], 45: [214, 164, 52], 47: [255, 214, 100], 48: [118, 124, 112], 49: [168, 48, 40], 20: [235, 235, 235], 21: [168, 48, 40], 22: [52, 66, 170], 23: [84, 120, 38], 24: [240, 200, 40], 40: [58, 38, 20] };
  for (let z = 0; z < 128; z++) for (let x = 0; x < 128; x++) {
    let b = 0, hy = 9; for (let y = H - 1; y >= 0; y--) { const v = get(x, y, z); if (v && v !== 41 && !CROSS[v]) { b = v; hy = y; break; } }
    const k = COL[b] || [150, 150, 150], o = (z * 128 + x) * 4; const fa = Math.max(.6, Math.min(1.25, .85 + (hy - 9) * .02)); im.data[o] = k[0] * fa; im.data[o + 1] = k[1] * fa; im.data[o + 2] = k[2] * fa; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  heldEl = document.createElement('div'); heldEl.id = 'heldTag'; heldEl.onclick = () => { S.held = null; };
  locEl = document.createElement('div'); locEl.id = 'loc';
  $('hud').appendChild(heldEl); $('hud').appendChild(locEl);
  DATA.certs.forEach((c, i) => {   // procedural certificate first, replaced by your real image when it loads
    setCertTex(i, certCanvas(c));
    const im = new Image(); im.onload = () => { try { setCertTex(i, certCanvas(c, im)); } catch (e) { /* tainted canvas */ } }; im.src = c.img;
  });
}
function certCanvas(c, img) {
  const k = document.createElement('canvas'); k.width = 1024; k.height = 724; const g = k.getContext('2d');
  const mat = g.createLinearGradient(0, 0, 0, 724); mat.addColorStop(0, '#fbf4e2'); mat.addColorStop(1, '#eadcb8'); g.fillStyle = mat; g.fillRect(0, 0, 1024, 724);
  if (img) {
    const m = 26, bw = 1024 - m * 2, bh = 724 - m * 2, r = Math.min(bw / img.width, bh / img.height), w = img.width * r, h = img.height * r;
    g.fillStyle = '#fff'; g.fillRect((1024 - w) / 2, (724 - h) / 2, w, h); g.drawImage(img, (1024 - w) / 2, (724 - h) / 2, w, h);
    return k;
  }
  g.strokeStyle = '#b8860b'; g.lineWidth = 14; g.strokeRect(24, 24, 976, 676); g.lineWidth = 3; g.strokeRect(50, 50, 924, 624);
  g.textAlign = 'center'; g.fillStyle = '#7a5410'; g.font = 'bold 34px Georgia,serif'; g.fillText(c.org.toUpperCase(), 512, 190);
  g.fillStyle = '#1d1d1d'; g.font = 'bold 60px Georgia,serif';
  const lines = []; let line = '';
  for (const w of c.title.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 800 && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line); lines.slice(0, 3).forEach((l, i) => g.fillText(l, 512, 300 + i * 76));
  g.font = 'italic 30px Georgia,serif'; g.fillStyle = '#6b5a36'; g.fillText('Completed by ' + DATA.me.name, 512, 585);
  return k;
}
function drawMini() {
  const g = miniCtx; g.drawImage(miniBg, 0, 0);
  if (S.next) { g.strokeStyle = '#ffe94a'; g.lineWidth = 2; g.beginPath(); g.arc(S.next[3][0], S.next[3][1], 5, 0, 6.3); g.stroke(); }
  g.save(); g.translate(P.x, P.z); g.rotate(-yaw); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, -6); g.lineTo(4.5, 4.5); g.lineTo(-4.5, 4.5); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function heldTag() {
  if (S.held && !S.panel && !S.menu) { heldEl.style.display = 'block'; heldEl.textContent = '✋ ' + S.held.name + (S.touch ? ' · tap to put away' : (S.held.pic != null ? ' · , . browse · E zoom · Q put away' : ' · E inspect · Q put away')); }
  else heldEl.style.display = 'none';
}
function setZone(n) {
  if (n === S.zone) return; S.zone = n;
  if (n) { locEl.textContent = n; locEl.classList.add('on'); clearTimeout(locT); locT = setTimeout(() => locEl.classList.remove('on'), 2400); }
}

async function boot() {
  const msg = t => { $('loadMsg').textContent = t; }, bar = p => { $('loadBar').firstElementChild.style.width = p + '%'; };
  if (!GL_OK) { msg('WebGL2 is not available in this browser. Try the classic portfolio instead.'); return; }
  try {
    msg('Digging the world…'); await new Promise(r => setTimeout(r, 30));
    buildWorld(); bar(25); msg('Compiling shaders…'); initGL(); bar(35); msg('Placing blocks…');
    await buildMeshes(p => bar(35 + p * 65));
    initExtras();
    TAGS.forEach(t => {
      const el = document.createElement('div'); el.textContent = t.text;
      el.style.cssText = 'position:absolute;left:0;top:0;display:none;padding:4px 7px;background:rgba(0,0,0,.5);border:2px solid #000;font:400 9px "Press Start 2P",monospace;color:#fff;text-shadow:1px 1px 0 #000;white-space:nowrap;pointer-events:none';
      $('hud').appendChild(el); tagEls.push(el);
    });
    $('loading').classList.add('done'); $('playBtn').disabled = false; msg('Ready');
    requestAnimationFrame(frame);
  } catch (err) { console.error(err); msg('Could not start: ' + err.message); }
}
boot();
