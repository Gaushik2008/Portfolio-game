'use strict';
const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
const GL_OK = !!gl;
const FOG = [0.80, 0.91, 1.0];
const SUN = (() => { const v = [0.5, 0.62, -0.6], l = Math.hypot(...v); return v.map(a => a / l); })();
let prog, sprog, U = {}, SU = {};
const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  id() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; },
  rotX(a) { const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
  rotY(a) { const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
  tr(x, y, z) { const m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; }
};
const VS = `#version 300 es
layout(location=0) in vec3 a_pos; layout(location=1) in vec2 a_uv; layout(location=2) in float a_l;
uniform mat4 u_mvp; uniform vec3 u_cam;
out vec2 v_uv; out float v_l; out float v_d;
void main(){ gl_Position=u_mvp*vec4(a_pos,1.0); v_uv=a_uv; v_l=a_l; v_d=length(a_pos-u_cam); }`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D u_tex; uniform vec3 u_fog; uniform vec2 u_fr; uniform float u_tint; uniform float u_time; uniform float u_fx;
in vec2 v_uv; in float v_l; in float v_d; out vec4 o;
void main(){
  float w=step(1.5,v_l); float l=v_l-2.0*w;
  vec2 uv=v_uv+w*0.004*vec2(sin(u_time*1.5+v_uv.y*90.0),cos(u_time*1.3+v_uv.x*90.0));
  vec4 c=texture(u_tex,uv);
  if(u_fx>0.5){ float f2=clamp((v_d-u_fr.x)/(u_fr.y-u_fr.x),0.0,1.0); o=vec4(c.rgb*l*(1.0-f2),c.a*(1.0-f2)); return; }
  if(c.a<0.5) discard;
  vec3 col=c.rgb*l*(1.0+w*0.12*sin(u_time*2.0+v_uv.x*120.0));
  float sun=smoothstep(0.45,1.0,l); col*=mix(vec3(0.80,0.90,1.12),vec3(1.16,1.08,0.94),sun);
  float g=dot(col,vec3(0.30,0.59,0.11)); col=mix(vec3(g),col,1.16); col=pow(col,vec3(0.92));
  col=mix(col,col*vec3(1.04,1.0,0.94),u_tint);
  float f=clamp((v_d-u_fr.x)/(u_fr.y-u_fr.x),0.0,1.0); f=f*f*(3.0-2.0*f);
  o=vec4(mix(col,u_fog,f),1.0); }`;
const SVS = `#version 300 es
out vec2 v_p;
void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); v_p=p*2.0-1.0; gl_Position=vec4(v_p,0.999,1.0); }`;
const SFS = `#version 300 es
precision highp float;
uniform vec3 u_f; uniform vec3 u_r; uniform vec3 u_u; uniform vec2 u_tan; uniform vec3 u_sun; uniform vec3 u_pos; uniform float u_time;
in vec2 v_p; out vec4 o;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y); }
float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.03; a*=0.5; } return s; }
void main(){
  vec3 d=normalize(u_f+u_r*v_p.x*u_tan.x+u_u*v_p.y*u_tan.y);
  float t=clamp(d.y*1.6+0.04,0.0,1.0);
  vec3 col=mix(vec3(0.86,0.93,1.0),vec3(0.13,0.40,0.88),pow(t,0.55));
  float s=max(dot(d,normalize(u_sun)),0.0);
  col+=vec3(1.0,0.78,0.44)*pow(s,4.0)*0.30*(1.0-t*0.6)+vec3(1.0,0.95,0.80)*pow(s,300.0)*1.8;
  col=mix(col,vec3(1.0,0.90,0.74),exp(-abs(d.y)*9.0)*0.35);
  if(d.y>0.012){
    vec2 q=(d.xz/(d.y+0.02))*0.34+(u_pos.xz*0.004)+vec2(u_time*0.012,u_time*0.006)+vec2(3.1,1.7);
    float n=fbm(q), n2=fbm(q+vec2(0.05,0.08)), cov=smoothstep(0.50,0.72,n), fade=smoothstep(0.012,0.14,d.y);
    vec3 cc=mix(vec3(1.0,0.99,0.97),vec3(0.70,0.78,0.92),clamp((n-n2)*7.0+0.35,0.0,1.0));
    cc+=vec3(1.0,0.82,0.55)*pow(s,6.0)*0.25*cov;
    col=mix(col,cc,cov*fade*0.95);
  }
  o=vec4(col,1.0); }`;
function shader(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
function program(v, f) {
  const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
function initGL() {
  prog = program(VS, FS); sprog = program(SVS, SFS);
  for (const n of ['u_f', 'u_r', 'u_u', 'u_tan', 'u_sun', 'u_pos', 'u_time']) SU[n] = gl.getUniformLocation(sprog, n);
  gl.useProgram(prog);
  for (const n of ['u_mvp', 'u_cam', 'u_tex', 'u_fog', 'u_fr', 'u_tint', 'u_time', 'u_fx']) U[n] = gl.getUniformLocation(prog, n);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  gl.clearColor(FOG[0], FOG[1], FOG[2], 1);
  gl.uniform1i(U.u_tex, 0); gl.uniform3fv(U.u_fog, FOG);
  atlasTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, PX);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  dynBuf = gl.createBuffer(); dynVAO = gl.createVertexArray(); gl.bindVertexArray(dynVAO); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); attribs();
  initFX();
}
let atlasTex, dynBuf, dynVAO, beamTex, goldTex;
const FX = { beam: null };
function initFX() {
  const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  beamTex = mk(32, 256, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,224,120,0)'); v.addColorStop(.55, 'rgba(255,214,100,.45)'); v.addColorStop(1, 'rgba(255,240,170,.95)');
    g.fillStyle = v; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in';
    const hz = g.createLinearGradient(0, 0, w, 0); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(.5, 'rgba(0,0,0,1)'); hz.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hz; g.fillRect(0, 0, w, h);
  });
  goldTex = mk(4, 4, g => { g.fillStyle = '#d9a52a'; g.fillRect(0, 0, 4, 4); });
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
}
const h01 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function tileUV(name) { const t = T[name], u0 = (t & 15) * TS + EPS, v0 = (t >> 4) * TS + EPS, us = TS - 2 * EPS; return [[u0, v0 + us], [u0 + us, v0 + us], [u0 + us, v0], [u0, v0]]; }
function drawFX(cam, t) {
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.uniform1f(U.u_fx, 1);
  const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), rx = c, rz = -s;
  if (FX.beam) {
    gl.uniform2f(U.u_fr, 90, 260);
    const [bx, bz] = FX.beam, w = .85, y0 = 9, y1 = 62, pulse = .85 + .2 * Math.sin(t * 2.2);
    for (const [ax, az] of [[1, 0], [0, 1]]) texQuad(beamTex, [[bx - ax * w, y0, bz - az * w], [bx + ax * w, y0, bz + az * w], [bx + ax * w, y1, bz + az * w], [bx - ax * w, y1, bz - az * w]], pulse);
  }
  gl.bindTexture(gl.TEXTURE_2D, atlasTex); gl.uniform2f(U.u_fr, 30, 64);
  const o = [], quad = (x, y, z, sz, uv, l) => {
    const P = [[x - rx * sz, y - sz, z - rz * sz], [x + rx * sz, y - sz, z + rz * sz], [x + rx * sz, y + sz, z + rz * sz], [x - rx * sz, y + sz, z - rz * sz]];
    pushTri(o, P, uv, [l, l, l, l], 0, 1, 2); pushTri(o, P, uv, [l, l, l, l], 0, 2, 3);
  };
  const uvY = tileUV('spark_y'), uvP = tileUV('spark_p'), uvW = tileUV('spark_w');
  for (let i = 0; i < 44; i++) {   // fireflies drifting around the player
    const a = h01(i, 1), b = h01(i, 2), d = h01(i, 3);
    const x = cam.x + (a - .5) * 46 + Math.sin(t * .35 + i) * 2.2, z = cam.z + (b - .5) * 46 + Math.cos(t * .3 + i * 1.7) * 2.2;
    const ty = get(Math.floor(x), 20, Math.floor(z)) ? 20 : 9;
    let gy = 9; for (let y = 30; y > 4; y--) { const q = get(Math.floor(x), y, Math.floor(z)); if (q && q !== 41 && q !== 39 && !CROSS[q]) { gy = y; break; } }
    quad(x, gy + 1.6 + d * 2.4 + Math.sin(t * .8 + i * 2) * .5, z, .07 + d * .04, uvY, Math.max(0, .15 + 1.1 * (.5 + .5 * Math.sin(t * 1.9 + i * 3.1))));
  }
  if (Math.hypot(cam.x - PORTAL.x, cam.z - PORTAL.z) < 70) for (let i = 0; i < 18; i++) {   // contact portal sparks
    const k = (t * .45 + i / 18) % 1;
    quad(PORTAL.x - .6 + Math.cos(i * 5 + t) * .3, 10 + k * 3.2, PORTAL.z + Math.sin(i * 7 + t * 1.3) * 1.2, .1, i % 3 ? uvP : uvW, 1 - k * .8);
  }
  for (const L of LAMPS) {   // soft glow around every lantern post
    if (Math.hypot(L[0] - cam.x, L[1] - cam.z) > 48) continue;
    quad(L[0] + .5, 14.1, L[1] + .5, 1.15 + .08 * Math.sin(t * 3 + L[0]), uvY, .32);
  }
  if (o.length) flush(o);
  gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.uniform1f(U.u_fx, 0); gl.uniform2f(U.u_fr, 55, 120);
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
}
function attribs() {
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 24, 20);
}
// picture-card textures: drawn on demand at high resolution, mip-mapped and anisotropically filtered so they stay sharp.
// A small cache keeps video memory in check: textures that have not been looked at for a while are released.
const texCache = new Map(); let texFrame = 0, ANISO = null, ANISO_MAX = 1;
function uploadTex(tex, src) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (ANISO) gl.texParameterf(gl.TEXTURE_2D, ANISO.TEXTURE_MAX_ANISOTROPY_EXT, ANISO_MAX);
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
}
function getTex(i) {
  let e = texCache.get(i);
  if (!e) {
    if (!ANISO) { ANISO = gl.getExtension('EXT_texture_filter_anisotropic') || false; if (ANISO) ANISO_MAX = Math.min(8, gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)); }
    const ex = EXH[i]; e = { tex: gl.createTexture(), used: texFrame };
    texCache.set(i, e); uploadTex(e.tex, exhibitCanvas(ex));
    loadExhibitAssets(ex, () => { if (texCache.get(i) === e) uploadTex(e.tex, exhibitCanvas(ex)); });
    if (texCache.size > 14) {
      let old = null, oi = -1;
      for (const [k, v] of texCache) if (k !== i && v.used < texFrame - 30 && (!old || v.used < old.used)) { old = v; oi = k; }
      if (old) { gl.deleteTexture(old.tex); texCache.delete(oi); }
    }
  }
  e.used = texFrame; return e.tex;
}

// ---------------------------------------------------------------- meshing
const FD = [
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], sh: .84, t: 2 },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], sh: .84, t: 2 },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], sh: .7, t: 2 },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], sh: .7, t: 2 },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], sh: 1, t: 0 },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], sh: .5, t: 1 }
];
const UVC = [[0, 1], [1, 1], [1, 0], [0, 0]];
const TS = 1 / 16, EPS = .0003;
const op = (x, y, z) => OPAQ[get(x, y, z)];
function pushTri(o, p, uv, ls, a, b, c) {
  for (const i of [a, b, c]) o.push(p[i][0], p[i][1], p[i][2], uv[i][0], uv[i][1], ls[i]);
}
function pushQuad(o, p, uv, ls) {
  if (ls[0] + ls[2] > ls[1] + ls[3]) { pushTri(o, p, uv, ls, 1, 2, 3); pushTri(o, p, uv, ls, 1, 3, 0); }
  else { pushTri(o, p, uv, ls, 0, 1, 2); pushTri(o, p, uv, ls, 0, 2, 3); }
}
function meshChunk(cx, cz) {
  const o = [], x0 = cx * 16, z0 = cz * 16;
  for (let y = 0; y < H; y++) for (let z = z0; z < z0 + 16; z++) for (let x = x0; x < x0 + 16; x++) {
    const b = world[idx(x, y, z)]; if (!b) continue;
    if (CROSS[b]) {   // flowers and tall grass: two crossed quads, visible from both sides
      const tile = BT[b][0], u0 = (tile & 15) * TS + EPS, v0 = (tile >> 4) * TS + EPS, us = TS - 2 * EPS, hh = b === 54 ? .85 : .75;
      const uv = [[u0, v0 + us], [u0 + us, v0 + us], [u0 + us, v0], [u0, v0]], L = [1, 1, 1, 1];
      for (const [ax, az, bx, bz] of [[.12, .12, .88, .88], [.88, .12, .12, .88]]) {
        const p = [[x + ax, y, z + az], [x + bx, y, z + bz], [x + bx, y + hh, z + bz], [x + ax, y + hh, z + az]];
        pushQuad(o, p, uv, L); pushQuad(o, [p[1], p[0], p[3], p[2]], [uv[1], uv[0], uv[3], uv[2]], L);
      }
      continue;
    }
    for (let f = 0; f < 6; f++) {
      const F = FD[f], n = F.n, nb = get(x + n[0], y + n[1], z + n[2]);
      if (nb && (OPAQ[nb] || nb === b)) continue;
      const tile = BT[b][F.t], u0 = (tile & 15) * TS + EPS, v0 = (tile >> 4) * TS + EPS, us = TS - 2 * EPS;
      const t1 = n[0] ? 1 : 0, t2 = n[2] ? 1 : 2;
      const p = [], uv = [], ls = [];
      for (let i = 0; i < 4; i++) {
        const c = F.c[i];
        p.push([x + c[0], y + c[1] * (b === 39 ? .88 : 1), z + c[2]]);
        uv.push([u0 + us * UVC[i][0], v0 + us * UVC[i][1]]);
        if (b === 39) { ls.push(2 + F.sh); continue; }
        if (FULL[b]) { ls.push(1); continue; }
        const bx = x + n[0], by = y + n[1], bz = z + n[2];
        const s1 = [0, 0, 0], s2 = [0, 0, 0];
        s1[t1] = c[t1] * 2 - 1; s2[t2] = c[t2] * 2 - 1;
        const a = op(bx + s1[0], by + s1[1], bz + s1[2]), d = op(bx + s2[0], by + s2[1], bz + s2[2]);
        const e = op(bx + s1[0] + s2[0], by + s1[1] + s2[1], bz + s1[2] + s2[2]);
        const ao = (a && d) ? 0 : 3 - (a + d + e);
        ls.push(F.sh * (.6 + .4 * ao / 3));
      }
      pushQuad(o, p, uv, ls);
    }
  }
  return o;
}
const chunks = [];
function upload(cx, cz, arr) {
  if (!arr.length) return;
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); attribs();
  chunks.push({ vao, n: arr.length / 6, x: cx * 16 + 8, z: cz * 16 + 8 });
}
async function buildMeshes(cb) {
  const nc = W / 16; let done = 0;
  for (let cz = 0; cz < nc; cz++) for (let cx = 0; cx < nc; cx++) {
    upload(cx, cz, meshChunk(cx, cz)); done++;
    if (done % 4 === 0) { cb(done / (nc * nc)); await new Promise(r => setTimeout(r, 0)); }
  }
  cb(1);
}

// ---------------------------------------------------------------- dynamic geometry
function flush(o) {
  gl.bindVertexArray(dynVAO); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLES, 0, o.length / 6);
}
function box(o, cx, cy, cz, sx, sy, sz, ang, tiles) {
  const cs = Math.cos(ang), sn = Math.sin(ang);
  for (let f = 0; f < 6; f++) {
    const F = FD[f], tile = tiles[f], u0 = (tile & 15) * TS + EPS, v0 = (tile >> 4) * TS + EPS, us = TS - 2 * EPS;
    const p = [], uv = [], ls = [];
    for (let i = 0; i < 4; i++) {
      const c = F.c[i], lx = (c[0] - .5) * sx, ly = (c[1] - .5) * sy, lz = (c[2] - .5) * sz;
      p.push([cx + lx * cs + lz * sn, cy + ly, cz - lx * sn + lz * cs]);
      uv.push([u0 + us * UVC[i][0], v0 + us * UVC[i][1]]); ls.push(F.sh);
    }
    pushTri(o, p, uv, ls, 0, 1, 2); pushTri(o, p, uv, ls, 0, 2, 3);
  }
}
function texQuad(tex, p, light) {
  const o = [], ls = [light, light, light, light];
  pushTri(o, p, UVC, ls, 0, 1, 2); pushTri(o, p, UVC, ls, 0, 2, 3);
  gl.bindTexture(gl.TEXTURE_2D, tex); flush(o);
}
function drawNPCs(cam) {
  const o = [];
  for (const n of NPCS) {
    if (Math.hypot(n.x - cam.x, n.z - cam.z) > 70) continue;
    const rt = T[n.robe], R6 = [rt, rt, rt, rt, rt, rt], b = n.base;
    const hs = Math.sin(n.ang), hc = Math.cos(n.ang), bs = Math.sin(b), bc = Math.cos(b);
    box(o, n.x, n.y + .65, n.z, .62, 1.3, .42, b, R6);
    box(o, n.x + .2 * bs, n.y + .95, n.z + .2 * bc, .8, .26, .26, b, R6);
    box(o, n.x, n.y + 1.58, n.z, .5, .56, .5, n.ang, [T.skin, T.skin, T.vface, T.skin, T.skin, T.skin]);
    box(o, n.x + .3 * hs, n.y + 1.5, n.z + .3 * hc, .12, .22, .14, n.ang, [T.nose, T.nose, T.nose, T.nose, T.nose, T.nose]);
  }
  if (o.length) flush(o);
}
// certificates hanging on the hall walls
function drawPics(cam) {
  for (const q of PICS) {
    if (Math.hypot(q.x + 3 - cam.x, q.z - cam.z) > 42) continue;
    const x = q.x, y = q.y, z = q.z, w = q.w, h = q.h;
    const p = q.dir > 0 ? [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]] : [[x + w, y, z], [x, y, z], [x, y + h, z], [x + w, y + h, z]];
    const e = .16, gz = q.dir > 0 ? z - .009 : z + .009;
    const gp = q.dir > 0 ? [[x - e, y - e, gz], [x + w + e, y - e, gz], [x + w + e, y + h + e, gz], [x - e, y + h + e, gz]] : [[x + w + e, y - e, gz], [x - e, y - e, gz], [x - e, y + h + e, gz], [x + w + e, y + h + e, gz]];
    texQuad(goldTex, gp, 1.0);
    texQuad(getTex(q.i), p, 1.12);
  }
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
}
// first-person arm, held block, and the certificate you are looking at
function drawHeld(cam, h) {
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), t = h.t;
  const f = [-s * cp, sp, -c * cp], r = [c, 0, -s], u = [s * sp, cp, c * sp];
  const bob = Math.sin(t * 2) * .012, k = Math.sin((h.sw || 0) * Math.PI);
  const at = (a, b, d) => [cam.x + f[0] * a + r[0] * b + u[0] * d, cam.y + f[1] * a + r[1] * b + u[1] * d, cam.z + f[2] * a + r[2] * b + u[2] * d];
  gl.clear(gl.DEPTH_BUFFER_BIT);
  const o = [], rb = T.robe_g, sk = T.skin, ang = cam.yaw + .35 - k * .3;
  const sl = at(.42 + .2 * k, .44 - .1 * k, -.52 + bob + .1 * k), hd = at(.66 + .2 * k, .38 - .1 * k, -.46 + bob + .14 * k);
  box(o, sl[0], sl[1], sl[2], .17, .17, .55, ang, [rb, rb, rb, rb, rb, rb]);
  box(o, hd[0], hd[1], hd[2], .15, .15, .2, ang, [sk, sk, sk, sk, sk, sk]);
  const hl = h.held;
  if (hl && hl.pic == null) {
    const p = at(.66, .2, -.2 + bob * 2), a2 = cam.yaw + Math.sin(t * 1.3) * .35, q = [hl.tile, hl.tile, hl.tile, hl.tile, hl.tile, hl.tile];
    box(o, p[0], p[1], p[2], .26, .26, .26, a2, q);
  }
  flush(o);
  const showPic = (i, cc, hw, hh) => {
    const P = (a, b, d) => [cc[0] + r[0] * a * hw + u[0] * b * hh + f[0] * (d || 0), cc[1] + r[1] * a * hw + u[1] * b * hh + f[1] * (d || 0), cc[2] + r[2] * a * hw + u[2] * b * hh + f[2] * (d || 0)];
    const e = 1.03;
    texQuad(goldTex, [P(-e, -e * 1.03, .004), P(e, -e * 1.03, .004), P(e, e * 1.03, .004), P(-e, e * 1.03, .004)], 1.0);
    texQuad(getTex(i), [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], 1.15);
  };
  // the card fills most of the screen when pinned: size it from the real field of view so it is always shown at full sharpness
  const fit = (d, fill) => { const hh = d * VIEW.ty, hw = hh * VIEW.asp, w = Math.min(hw * fill, hh * fill * 1.415); return [w, w / 1.415]; };
  if (hl && hl.pic != null && h.inspect) { const [w, hh] = fit(.62, .86); showPic(hl.pic, at(.62, 0, 0), w, hh); }
  else if (h.hover != null) { const [w, hh] = fit(.62, .6); showPic(h.hover, at(.62, 0, 0), w, hh); }
  else if (hl && hl.pic != null) showPic(hl.pic, at(.55, .24, -.18 + bob), .16, .113);
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
}

// ---------------------------------------------------------------- frame
let MVP = M.id(); const VIEW = { asp: 1, ty: .7 };
function resize() {
  const d = Math.min(window.devicePixelRatio || 1, 2), w = Math.floor(innerWidth * d), h = Math.floor(innerHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h);
}
function draw(cam, hand, time) {
  resize();
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const asp = cv.width / cv.height, fov = asp < 1 ? 1.4 : 1.2, ty = Math.tan(fov / 2); VIEW.asp = asp; VIEW.ty = ty; texFrame++;
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
  gl.disable(gl.DEPTH_TEST); gl.useProgram(sprog); gl.bindVertexArray(null);
  gl.uniform3f(SU.u_f, -s * cp, sp, -c * cp); gl.uniform3f(SU.u_r, c, 0, -s); gl.uniform3f(SU.u_u, s * sp, cp, c * sp);
  gl.uniform2f(SU.u_tan, ty * asp, ty); gl.uniform3fv(SU.u_sun, SUN); gl.uniform3f(SU.u_pos, cam.x, cam.y, cam.z); gl.uniform1f(SU.u_time, time || 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.DEPTH_TEST); gl.useProgram(prog);
  const V = M.mul(M.rotX(-cam.pitch), M.mul(M.rotY(-cam.yaw), M.tr(-cam.x, -cam.y, -cam.z)));
  MVP = M.mul(M.persp(fov, asp, .05, 300), V);
  gl.uniformMatrix4fv(U.u_mvp, false, MVP);
  gl.uniform3f(U.u_cam, cam.x, cam.y, cam.z); gl.uniform2f(U.u_fr, 55, 120); gl.uniform1f(U.u_tint, 0); gl.uniform1f(U.u_time, time || 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  const fx = -s, fz = -c;
  for (const q of chunks) {
    const dx = q.x - cam.x, dz = q.z - cam.z, d = Math.hypot(dx, dz);
    if (d > 150) continue;
    if (d > 26 && (dx * fx + dz * fz) / d < -.25) continue;
    gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n);
  }
  drawNPCs(cam); drawPics(cam); drawFX(cam, time || 0);
  if (hand) drawHeld(cam, hand);
}
function project(x, y, z) {
  const m = MVP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (w <= .05) return null;
  const cx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, cy = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
  return [(cx * .5 + .5) * innerWidth, (1 - (cy * .5 + .5)) * innerHeight, w];
}
