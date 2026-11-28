'use strict';
const cv = document.getElementById('c');
const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
const GL_OK = !!gl;
const SKY = [0.53, 0.78, 0.98];
const FOG = [0.64, 0.82, 0.96];
let prog, U = {};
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
uniform sampler2D u_tex; uniform vec3 u_fog; uniform vec2 u_fr; uniform float u_tint;
in vec2 v_uv; in float v_l; in float v_d; out vec4 o;
void main(){ vec4 c=texture(u_tex,v_uv); if(c.a<0.5) discard;
  vec3 col=c.rgb*v_l; col=mix(col, col*vec3(1.04,1.0,0.94), u_tint);
  float f=clamp((v_d-u_fr.x)/(u_fr.y-u_fr.x),0.0,1.0); o=vec4(mix(col,u_fog,f),1.0); }`;
function shader(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
function initGL() {
  prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  for (const n of ['u_mvp', 'u_cam', 'u_tex', 'u_fog', 'u_fr', 'u_tint']) U[n] = gl.getUniformLocation(prog, n);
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
const FD = [
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], sh: .8, t: 2 },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], sh: .8, t: 2 },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], sh: .66, t: 2 },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], sh: .66, t: 2 },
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
        p.push([x + c[0], y + c[1], z + c[2]]);
        uv.push([u0 + us * UVC[i][0], v0 + us * UVC[i][1]]);
        if (FULL[b]) { ls.push(1); continue; }
        const bx = x + n[0], by = y + n[1], bz = z + n[2];
        const s1 = [0, 0, 0], s2 = [0, 0, 0];
        s1[t1] = c[t1] * 2 - 1; s2[t2] = c[t2] * 2 - 1;
        const a = op(bx + s1[0], by + s1[1], bz + s1[2]), d = op(bx + s2[0], by + s2[1], bz + s2[2]);
        const e = op(bx + s1[0] + s2[0], by + s1[1] + s2[1], bz + s1[2] + s2[2]);
        const ao = (a && d) ? 0 : 3 - (a + d + e);
        ls.push(F.sh * (.55 + .45 * ao / 3));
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
  if (!o.length) return;
  gl.bindVertexArray(dynVAO); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLES, 0, o.length / 6);
}
let MVP = M.id();
function resize() {
  const d = Math.min(window.devicePixelRatio || 1, 1.75), w = Math.floor(innerWidth * d), h = Math.floor(innerHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h);
}
function draw(cam, hand) {
  resize();
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(prog);
  const asp = cv.width / cv.height, fov = asp < 1 ? 1.4 : 1.2;
  const V = M.mul(M.rotX(-cam.pitch), M.mul(M.rotY(-cam.yaw), M.tr(-cam.x, -cam.y, -cam.z)));
  MVP = M.mul(M.persp(fov, asp, .05, 300), V);
  gl.uniformMatrix4fv(U.u_mvp, false, MVP);
  gl.uniform3f(U.u_cam, cam.x, cam.y, cam.z); gl.uniform2f(U.u_fr, 45, 110); gl.uniform1f(U.u_tint, 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  for (const c of chunks) {
    const dx = c.x - cam.x, dz = c.z - cam.z, d = Math.hypot(dx, dz);
    if (d > 140) continue;
    if (d > 26 && (dx * fx + dz * fz) / d < -.25) continue;
    gl.bindVertexArray(c.vao); gl.drawArrays(gl.TRIANGLES, 0, c.n);
  }
  drawNPCs(cam);
  if (hand) drawHeld(cam, hand);
}
// first-person arm and the item in your hand, drawn on top of the world
function drawHeld(cam, h) {
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), t = h.t;
  const f = [-s * cp, sp, -c * cp], r = [c, 0, -s], u = [s * sp, cp, c * sp], bob = Math.sin(t * 2) * .012;
  const at = (a, b, d) => [cam.x + f[0] * a + r[0] * b + u[0] * d, cam.y + f[1] * a + r[1] * b + u[1] * d, cam.z + f[2] * a + r[2] * b + u[2] * d];
  const o = [], arm = at(.55, .42, -.5 + bob);
  box(o, arm[0], arm[1], arm[2], .16, .16, .75, cam.yaw + .35, [T.skin, T.skin, T.skin, T.skin, T.skin, T.skin]);
  if (h.held) {
    const p = at(.62, .2, -.2 + bob * 2), ang = cam.yaw + Math.sin(t * 1.3) * .35, k = h.held.tile, tl = [k, k, k, k, k, k];
    if (h.held.flat) box(o, p[0], p[1], p[2], .34, .44, .03, ang, tl); else box(o, p[0], p[1], p[2], .26, .26, .26, ang, tl);
  }
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.bindVertexArray(dynVAO); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLES, 0, o.length / 6);
}
function project(x, y, z) {
  const m = MVP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (w <= .05) return null;
  const cx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, cy = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
  return [(cx * .5 + .5) * innerWidth, (1 - (cy * .5 + .5)) * innerHeight, w];
}
