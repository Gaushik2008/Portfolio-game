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
precision mediump float;
uniform sampler2D u_tex; uniform vec3 u_fog; uniform vec2 u_fr; uniform float u_tint; uniform float u_time;
in vec2 v_uv; in float v_l; in float v_d; out vec4 o;
void main(){
  float w=step(1.5,v_l); float l=v_l-2.0*w;
  vec2 uv=v_uv+w*0.004*vec2(sin(u_time*1.5+v_uv.y*90.0),cos(u_time*1.3+v_uv.x*90.0));
  vec4 c=texture(u_tex,uv); if(c.a<0.5) discard;
  vec3 col=c.rgb*l*(1.0+w*0.12*sin(u_time*2.0+v_uv.x*120.0));
  col*=vec3(1.12,1.06,0.97); col=pow(col,vec3(0.9));
  col=mix(col,col*vec3(1.04,1.0,0.94),u_tint);
  float f=clamp((v_d-u_fr.x)/(u_fr.y-u_fr.x),0.0,1.0); f=f*f*(3.0-2.0*f);
  o=vec4(mix(col,u_fog,f),1.0); }`;
const SVS = `#version 300 es
out vec2 v_p;
void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); v_p=p*2.0-1.0; gl_Position=vec4(v_p,0.999,1.0); }`;
const SFS = `#version 300 es
precision mediump float;
uniform vec3 u_f; uniform vec3 u_r; uniform vec3 u_u; uniform vec2 u_tan; uniform vec3 u_sun;
in vec2 v_p; out vec4 o;
void main(){
  vec3 d=normalize(u_f+u_r*v_p.x*u_tan.x+u_u*v_p.y*u_tan.y);
  float t=clamp(d.y*1.5+0.05,0.0,1.0);
  vec3 col=mix(vec3(0.80,0.91,1.0),vec3(0.20,0.50,0.93),pow(t,0.6));
  float s=max(dot(d,normalize(u_sun)),0.0);
  col+=vec3(1.0,0.82,0.5)*pow(s,5.0)*0.28+vec3(1.0,0.96,0.82)*pow(s,260.0)*1.6;
  o=vec4(col,1.0); }`;
function shader(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
function program(v, f) {
  const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
function initGL() {
  prog = program(VS, FS); sprog = program(SVS, SFS);
  for (const n of ['u_f', 'u_r', 'u_u', 'u_tan', 'u_sun']) SU[n] = gl.getUniformLocation(sprog, n);
  gl.useProgram(prog);
  for (const n of ['u_mvp', 'u_cam', 'u_tex', 'u_fog', 'u_fr', 'u_tint', 'u_time']) U[n] = gl.getUniformLocation(prog, n);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  gl.clearColor(FOG[0], FOG[1], FOG[2], 1);
  gl.uniform1i(U.u_tex, 0); gl.uniform3fv(U.u_fog, FOG);
  atlasTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 128, 128, 0, gl.RGBA, gl.UNSIGNED_BYTE, PX);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  dynBuf = gl.createBuffer(); dynVAO = gl.createVertexArray(); gl.bindVertexArray(dynVAO); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); attribs();
}
let atlasTex, dynBuf, dynVAO;
function attribs() {
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 24, 20);
}
// certificate textures (a canvas or a loaded image per certificate)
const certTex = [];
function setCertTex(i, src) {
  let t = certTex[i]; if (!t) { t = gl.createTexture(); certTex[i] = t; }
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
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
const TS = 1 / 8, EPS = .0004;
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
    for (let f = 0; f < 6; f++) {
      const F = FD[f], n = F.n, nb = get(x + n[0], y + n[1], z + n[2]);
      if (nb && (OPAQ[nb] || nb === b)) continue;
      const tile = BT[b][F.t], u0 = (tile & 7) * TS + EPS, v0 = (tile >> 3) * TS + EPS, us = TS - 2 * EPS;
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
    const F = FD[f], tile = tiles[f], u0 = (tile & 7) * TS + EPS, v0 = (tile >> 3) * TS + EPS, us = TS - 2 * EPS;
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
    if (!certTex[q.i] || Math.hypot(q.x - cam.x, q.z - cam.z) > 45) continue;
    const x = q.x, y = q.y, z = q.z, w = q.w, h = q.h;
    const p = q.dir > 0 ? [[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]] : [[x + w, y, z], [x, y, z], [x, y + h, z], [x + w, y + h, z]];
    texQuad(certTex[q.i], p, 1.12);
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
  if (hl && hl.pic != null && certTex[hl.pic]) {
    const big = h.inspect, cc = big ? at(.8, 0, 0) : at(.55, .24, -.18 + bob), hw = big ? .42 : .16, hh = big ? .3 : .113;
    const P = (a, b) => [cc[0] + r[0] * a * hw + u[0] * b * hh, cc[1] + r[1] * a * hw + u[1] * b * hh, cc[2] + r[2] * a * hw + u[2] * b * hh];
    texQuad(certTex[hl.pic], [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], 1.15);
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  }
}

// ---------------------------------------------------------------- frame
let MVP = M.id();
function resize() {
  const d = Math.min(window.devicePixelRatio || 1, 1.75), w = Math.floor(innerWidth * d), h = Math.floor(innerHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h);
}
function draw(cam, hand, time) {
  resize();
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const asp = cv.width / cv.height, fov = asp < 1 ? 1.4 : 1.2, ty = Math.tan(fov / 2);
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw);
  gl.disable(gl.DEPTH_TEST); gl.useProgram(sprog); gl.bindVertexArray(null);
  gl.uniform3f(SU.u_f, -s * cp, sp, -c * cp); gl.uniform3f(SU.u_r, c, 0, -s); gl.uniform3f(SU.u_u, s * sp, cp, c * sp);
  gl.uniform2f(SU.u_tan, ty * asp, ty); gl.uniform3fv(SU.u_sun, SUN);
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
  drawNPCs(cam); drawPics(cam);
  if (hand) drawHeld(cam, hand);
}
function project(x, y, z) {
  const m = MVP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (w <= .05) return null;
  const cx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, cy = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
  return [(cx * .5 + .5) * innerWidth, (1 - (cy * .5 + .5)) * innerHeight, w];
}
