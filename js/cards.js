'use strict';
// High-resolution picture cards for the frames inside the halls.
// Every exhibit (EXH, built in world.js) is drawn on a 2D canvas at 1536x1086 and uploaded as a mip-mapped texture,
// so frames stay sharp from across the room and when you step up to read them.
const CW = 1536, CH = 1086;
const ACC = { about: '#a9701c', skills: '#2f6fb3', projects: '#2e8b57', courses: '#b8860b', hackathons: '#b8402f', contact: '#7b3fb5' };
const KICK = { about: 'ABOUT', skills: 'SKILLS', projects: 'PROJECTS', courses: 'COURSES', hackathons: 'HACKATHONS', contact: 'CONTACT' };
const SERIF = 'Georgia, "Times New Roman", serif', SANS = 'Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif';

function cardBase(sec, title) {
  const k = document.createElement('canvas'); k.width = CW; k.height = CH;
  const g = k.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const bg = g.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, '#fbf4e2'); bg.addColorStop(1, '#eadcb8');
  g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
  const a = ACC[sec] || '#a9701c';
  g.strokeStyle = a; g.lineWidth = 18; g.strokeRect(24, 24, CW - 48, CH - 48); g.lineWidth = 4; g.strokeRect(58, 58, CW - 116, CH - 116);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillStyle = a; g.font = '700 34px ' + SANS; g.fillText((KICK[sec] || '').split('').join(' '), 100, 132);
  if (title) { g.fillStyle = '#1d1d1d'; g.font = '700 84px ' + SERIF; }
  return { k, g, a };
}
function wrap(g, text, x, y, maxW, lh, maxLines) {
  const words = String(text).split(/\s+/); let line = '', n = 0;
  for (let i = 0; i < words.length; i++) {
    const t = line ? line + ' ' + words[i] : words[i];
    if (g.measureText(t).width > maxW && line) {
      n++; if (maxLines && n >= maxLines) { g.fillText(line + '…', x, y); return y + lh; }
      g.fillText(line, x, y); y += lh; line = words[i];
    } else line = t;
  }
  if (line) { g.fillText(line, x, y); y += lh; }
  return y;
}
function chipsRow(g, items, x, y, a, size) {
  g.font = '600 ' + size + 'px ' + SANS;
  for (const t of items) {
    const w = g.measureText(t).width + 40;
    if (x + w > CW - 100) { x = 100; y += size * 2; }
    g.fillStyle = 'rgba(0,0,0,.07)'; g.strokeStyle = a; g.lineWidth = 3;
    g.beginPath(); g.roundRect ? g.roundRect(x, y - size - 8, w, size + 26, 10) : g.rect(x, y - size - 8, w, size + 26); g.fill(); g.stroke();
    g.fillStyle = '#2b2b2b'; g.fillText(t, x + 20, y + 6); x += w + 16;
  }
  return y + size * 2;
}
function drawFit(g, img, x, y, w, h, cover) {
  const r = cover ? Math.max(w / img.width, h / img.height) : Math.min(w / img.width, h / img.height), dw = img.width * r, dh = img.height * r;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); g.restore();
}

function exhibitCanvas(ex) {
  const sec = ex.sec, A = ACC[sec], im = ex.imgs || [];
  const m = DATA.me;
  if (ex.kind === 'cert') {
    const c = ex.cert, img = im[0];
    const k = document.createElement('canvas'); k.width = CW; k.height = CH; const g = k.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const mat = g.createLinearGradient(0, 0, 0, CH); mat.addColorStop(0, '#fbf4e2'); mat.addColorStop(1, '#eadcb8'); g.fillStyle = mat; g.fillRect(0, 0, CW, CH);
    if (img) {   // your real certificate, scaled smoothly to fit the frame
      const mg = 36, bw = CW - mg * 2, bh = CH - mg * 2, r = Math.min(bw / img.width, bh / img.height), w = img.width * r, h = img.height * r;
      g.fillStyle = '#fff'; g.fillRect((CW - w) / 2, (CH - h) / 2, w, h); g.drawImage(img, (CW - w) / 2, (CH - h) / 2, w, h);
      return k;
    }
    g.strokeStyle = A; g.lineWidth = 18; g.strokeRect(24, 24, CW - 48, CH - 48); g.lineWidth = 4; g.strokeRect(58, 58, CW - 116, CH - 116);
    g.textAlign = 'center'; g.fillStyle = '#7a5410'; g.font = '700 50px ' + SERIF; g.fillText(c.org.toUpperCase(), CW / 2, 285);
    g.fillStyle = '#1d1d1d'; g.font = '700 90px ' + SERIF;
    const words = c.title.split(' '), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 1200 && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line); lines.slice(0, 3).forEach((l, i) => g.fillText(l, CW / 2, 450 + i * 112));
    g.font = 'italic 44px ' + SERIF; g.fillStyle = '#6b5a36'; g.fillText('Awarded to ' + m.name, CW / 2, 878);
    return k;
  }
  if (ex.kind === 'profile') {
    const { k, g, a } = cardBase(sec);
    const px = 110, py = 190, ps = 700;
    g.fillStyle = '#fff'; g.fillRect(px - 14, py - 14, ps + 28, ps + 28);
    if (im[0]) drawFit(g, im[0], px, py, ps, ps, true); else { g.fillStyle = '#d9c9a0'; g.fillRect(px, py, ps, ps); g.fillStyle = a; g.font = '700 300px ' + SERIF; g.textAlign = 'center'; g.fillText(m.short[0], px + ps / 2, py + ps / 2 + 100); g.textAlign = 'left'; }
    g.strokeStyle = a; g.lineWidth = 8; g.strokeRect(px - 14, py - 14, ps + 28, ps + 28);
    const tx = 880; g.fillStyle = '#1d1d1d'; g.font = '700 74px ' + SERIF; let y = wrap(g, m.name, tx, 270, 560, 86);
    g.fillStyle = a; g.font = '700 38px ' + SANS; y = wrap(g, m.role, tx, y + 18, 560, 50);
    g.fillStyle = '#3b3b3b'; g.font = '400 36px ' + SANS; y = wrap(g, m.tagline, tx, y + 30, 570, 50, 6);
    g.fillStyle = '#6b5a36'; g.font = '600 32px ' + SANS; g.fillText('📍 ' + m.loc, tx, 860);
    return k;
  }
  if (ex.kind === 'bio') {
    const { k, g, a } = cardBase(sec);
    g.fillStyle = '#1d1d1d'; g.font = '700 96px ' + SERIF; g.fillText('About me', 100, 260);
    g.fillStyle = '#2b2b2b'; g.font = '400 46px ' + SANS; wrap(g, DATA.about, 100, 360, CW - 200, 70, 9);
    g.fillStyle = a; g.font = '700 30px ' + SANS; g.fillText('F O C U S', 100, 900); chipsRow(g, DATA.focus, 100, 970, a, 38);
    return k;
  }
  if (ex.kind === 'edu') {
    const { k, g, a } = cardBase(sec);
    g.fillStyle = '#1d1d1d'; g.font = '700 96px ' + SERIF; g.fillText('Education', 100, 260);
    g.fillStyle = '#2b2b2b'; g.font = '600 52px ' + SANS; wrap(g, m.edu, 100, 370, CW - 200, 70, 3);
    g.fillStyle = a; g.font = '700 190px ' + SERIF; g.fillText(m.cgpa, 100, 700);
    g.fillStyle = '#6b5a36'; g.font = '600 40px ' + SANS; g.fillText('CGPA', 100, 760);
    g.fillStyle = '#1d1d1d'; g.font = '700 50px ' + SANS; wrap(g, '🏅 ' + m.badge, 640, 640, 780, 66, 2);
    g.fillStyle = a; g.font = '700 46px ' + SANS; wrap(g, '★ ' + m.sem, 640, 780, 780, 62, 2);
    g.fillStyle = '#6b5a36'; g.font = '600 38px ' + SANS; g.fillText('📍 ' + m.loc, 640, 960);
    return k;
  }
  if (ex.kind === 'stats') {
    const { k, g, a } = cardBase(sec);
    g.fillStyle = '#1d1d1d'; g.font = '700 96px ' + SERIF; g.fillText('Highlights', 100, 260);
    DATA.stats.slice(0, 4).forEach((s, i) => {
      const x = 100 + (i % 2) * 680, y = 470 + Math.floor(i / 2) * 300;
      g.fillStyle = a; g.font = '700 150px ' + SERIF; g.fillText(s[0], x, y);
      g.fillStyle = '#3b3b3b'; g.font = '600 44px ' + SANS; g.fillText(s[1], x, y + 66);
    });
    return k;
  }
  if (ex.kind === 'skillboard') {
    const { k, g, a } = cardBase(sec);
    const list = DATA.skills.filter(s => s.cat === ex.ref);
    g.fillStyle = '#1d1d1d'; g.font = '700 96px ' + SERIF; g.fillText(ex.ref, 100, 250);
    const cols = 3, cw = (CW - 200) / cols, rows = Math.ceil(list.length / cols), ch = Math.min(330, (CH - 380) / rows);
    list.forEach((s, i) => {
      const cx = 100 + (i % cols) * cw, cy = 320 + Math.floor(i / cols) * ch, ls = Math.min(190, ch - 100);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.fillRect(cx + 10, cy, cw - 30, ch - 22); g.strokeRect(cx + 10, cy, cw - 30, ch - 22);
      const logo = im[i];
      if (logo && logo.width) { try { drawFit(g, logo, cx + cw / 2 - 15 - ls / 2, cy + 22, ls, ls, false); } catch (e) { /* unreadable logo */ } }
      g.fillStyle = '#1d1d1d'; g.font = '700 40px ' + SANS; g.textAlign = 'center'; g.fillText(s.name, cx + cw / 2 - 5, cy + ch - 46); g.textAlign = 'left';
    });
    return k;
  }
  if (ex.kind === 'project') {
    const p = DATA.projects[ex.ref], { k, g, a } = cardBase(sec);
    g.fillStyle = '#6b5a36'; g.font = '600 40px ' + SANS; g.fillText(p.tag, 100, 215);
    g.fillStyle = '#1d1d1d'; g.font = '700 110px ' + SERIF; let y = wrap(g, p.name, 100, 345, CW - 200, 120, 2);
    g.fillStyle = '#2b2b2b'; g.font = '400 44px ' + SANS; y = wrap(g, p.desc, 100, y + 30, CW - 200, 64, 7);
    if (p.stack) chipsRow(g, p.stack, 100, 930, a, 36);
    g.fillStyle = a; g.font = '600 32px ' + SANS; g.textAlign = 'right'; g.fillText(p.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), CW - 100, 1000); g.textAlign = 'left';
    return k;
  }
  if (ex.kind === 'contact') {
    const { k, g, a } = cardBase(sec), lx = 110, ly = 250, ls = 420;
    g.fillStyle = 'rgba(255,255,255,.75)'; g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 4; g.fillRect(lx - 40, ly - 40, ls + 80, ls + 80); g.strokeRect(lx - 40, ly - 40, ls + 80, ls + 80);
    if (im[0] && im[0].width) drawFit(g, im[0], lx, ly, ls, ls, false);
    else if (ex.icon === 'email') {   // envelope
      g.fillStyle = a; g.fillRect(lx, ly + 90, ls, ls - 180); g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.moveTo(lx + 6, ly + 96); g.lineTo(lx + ls / 2, ly + ls / 2 + 20); g.lineTo(lx + ls - 6, ly + 96); g.stroke();
    } else {   // document
      g.fillStyle = a; g.fillRect(lx + 70, ly, ls - 140, ls); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) g.fillRect(lx + 110, ly + 70 + i * 52, ls - 220 - (i % 3) * 30, 18);
    }
    const tx = 660; g.fillStyle = '#1d1d1d'; g.font = '700 110px ' + SERIF; g.fillText(ex.label, tx, 400);
    let fs = 46; g.font = '700 ' + fs + 'px ' + SANS; while (g.measureText(ex.text).width > CW - tx - 100 && fs > 24) { fs -= 2; g.font = '700 ' + fs + 'px ' + SANS; }
    g.fillStyle = a; g.fillText(ex.text, tx, 500);
    g.fillStyle = '#3b3b3b'; g.font = '600 38px ' + SANS; g.fillText('Press  E  to open in a new tab', tx, 700);
    return k;
  }
  return cardBase(sec).k;
}
// load the pictures an exhibit needs (photo, certificate scan, skill logos), then call done()
function loadExhibitAssets(ex, done) {
  if (ex.imgs || !ex.srcs || !ex.srcs.length) { ex.imgs = ex.imgs || []; return; }
  ex.imgs = new Array(ex.srcs.length); let left = ex.srcs.length;
  ex.srcs.forEach((src, i) => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    const fin = ok => { if (ok) ex.imgs[i] = im; if (--left === 0) done(); };
    im.onload = () => {
      if (!im.naturalWidth) { fin(false); return; }
      if (/\.svg(\?|$)/i.test(src)) { im.width = 512; im.height = 512 * (im.naturalHeight / im.naturalWidth || 1); }
      fin(true);
    };
    im.onerror = () => fin(false); im.src = src;
  });
}
