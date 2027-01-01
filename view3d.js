/* Mostra um infectado em 3D com as mesmas caixas, a mesma pintura e o mesmo jeito de andar do jogo. WebGL puro, sem biblioteca. */
(() => {
  const PIV = { right_arm: [-5, 2, 0], left_arm: [5, 2, 0], right_leg: [-1.9, 12, 0], left_leg: [1.9, 12, 0] };
  const COMMON = { s: 64, v: PIV, p: [["head", 0, 0, -4, -8, -4, 8, 8, 8, 0], ["head", 32, 0, -4, -8, -4, 8, 8, 8, .5], ["body", 16, 16, -4, 0, -2, 8, 12, 4, 0], ["right_arm", 40, 16, -3, -2, -2, 4, 12, 4, 0], ["left_arm", 32, 48, -1, -2, -2, 4, 12, 4, 0], ["right_leg", 0, 16, -2, 0, -2, 4, 12, 4, 0], ["left_leg", 16, 48, -2, 0, -2, 4, 12, 4, 0]].map(a => ({ b: a[0], c: [a.slice(1)] })) };
  const PARTS = ["head", "body", "right_arm", "left_arm", "right_leg", "left_leg"];
  const mul = (a, b) => a.map((_, i) => { const r = i / 3 | 0, c = i % 3; return a[r * 3] * b[c] + a[r * 3 + 1] * b[c + 3] + a[r * 3 + 2] * b[c + 6]; });
  const rot = ([x, y, z]) => {
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
    return mul(mul([cz, -sz, 0, sz, cz, 0, 0, 0, 1], [cy, 0, sy, 0, 1, 0, -sy, 0, cy]), [1, 0, 0, 0, cx, -sx, 0, sx, cx]);
  };
  const app = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  function box([u, v, bx, by, bz, bw, bh, bd, f], size) {
    const c = n => Math.ceil(n - 1e-6), w = c(bw), h = c(bh), d = c(bd), gx = (bw - w) / 2 + f, gy = (bh - h) / 2 + f, gz = (bd - d) / 2 + f;
    const x0 = bx + (bw - w) / 2 - gx, y0 = by + (bh - h) / 2 - gy, z0 = bz + (bd - d) / 2 - gz, x1 = x0 + w + 2 * gx, y1 = y0 + h + 2 * gy, z1 = z0 + d + 2 * gz;
    const a = [x0, y0, z0], b = [x1, y0, z0], e = [x1, y1, z0], g = [x0, y1, z0], i = [x0, y0, z1], j = [x1, y0, z1], k = [x1, y1, z1], l = [x0, y1, z1];
    return [[[j, i, a, b], u + d, v, u + d + w, v + d], [[e, g, l, k], u + d + w, v + d, u + d + 2 * w, v], [[a, i, l, g], u, v + d, u + d, v + d + h], [[b, a, g, e], u + d, v + d, u + d + w, v + d + h], [[j, b, e, k], u + d + w, v + d, u + 2 * d + w, v + d + h], [[i, j, k, l], u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h]]
      .map(([q, s0, t0, s1, t1]) => [q, [[s1, t0], [s0, t0], [s0, t1], [s1, t1]].map(p => [p[0] / size, p[1] / size])]);
  }

  function build(shape) {
    const out = {};
    for (const p of PARTS) out[p] = [];
    for (const q of shape.p) {
      const G = q.r ? rot(q.r) : null, at = q.a || [0, 0, 0];
      for (const c of q.c) for (const [pos, uv] of box(c, shape.s)) {
        const P = pos.map(p => { const r = G ? app(G, p) : p; return [r[0] + at[0], r[1] + at[1], r[2] + at[2]]; });
        const A = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], B = [P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]];
        let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const s = Math.hypot(...n) || 1; n = n.map(k => -k / s);
        for (const i of [0, 1, 2, 0, 2, 3]) out[q.b].push(...P[i], ...uv[i], ...n);
      }
    }
    return out;
  }

  /* a mesma conta do InfectedRenderer.setupAnim */
  function pose(o, t, walk) {
    const { sin, cos, PI } = Math, L = (k, a, b) => a + (b - a) * k, { run, angry, scream, brute, rn, side } = o;
    const P = {}; for (const p of PARTS) P[p] = { r: [0, 0, 0], o: [0, 0, 0] };
    P.right_leg.r[0] = cos(walk * .6662); P.left_leg.r[0] = cos(walk * .6662 + PI);
    const bent = (brute ? .16 : .10) + (brute ? .05 : .14) * rn[2], limp = run || brute ? 0 : .35 + .5 * rn[3], breath = sin(t * .07) * .03, lean = bent + .16 * run + .10 * angry - .34 * scream;
    P.body.r[0] = lean; const bz = side * (.05 + .05 * sin(walk * .55)) * (1 - scream) * (brute ? .4 : 1); P.body.r[2] = bz; const back = lean * 11.5;
    for (const l of ["right_leg", "left_leg"]) { P[l].o[2] = back; P[l].o[0] = -bz * 9; }
    P.head.o[1] = lean * .6; P.right_arm.o[2] = P.left_arm.o[2] = lean * .6;
    P.head.r[2] = side * (.13 + .16 * rn[4]) * (1 - scream) * (brute ? .4 : 1); P.head.r[0] = .10 * (1 - angry) + breath - .55 * scream;
    const bad = P[side > 0 ? "right_leg" : "left_leg"].r; bad[0] = bad[0] * (1 - limp) + .16 * limp; bad[1] += side * .3 * limp;
    const loose = sin(walk * .6 + 1.1) * .35, grab = angry * (.75 + .25 * run) * (brute ? .35 : 1); let ra = .10 + loose + breath, la = .10 - loose + breath; const one = brute ? 0 : .35 + .6 * rn[5];
    if (side > 0) la -= one; else ra -= one;
    if (run) { ra = sin(walk * .8) * 1.1 - .25; la = -sin(walk * .8 + .5) - .35; }
    const claw = sin(t * .42) * .16; ra = L(grab, ra, -1.32 + claw); la = L(grab, la, -1.18 - claw); const op = brute ? .12 : 0;
    P.right_arm.r = [L(scream, ra, .55), -.16 * grab, .10 + op + breath + .95 * scream + .22 * run]; P.left_arm.r = [L(scream, la, .55), .16 * grab, -.10 - op - breath - .95 * scream - .22 * run];
    return P;
  }

  const VS = `attribute vec3 p;attribute vec2 u;attribute vec3 n;uniform mat3 R,V;uniform vec3 O,C;uniform float S,A;varying vec2 t;varying vec3 m;
void main(){vec3 q=R*p+O;q=vec3(-q.x,24.-q.y,q.z)-C;vec3 k=R*n;m=V*vec3(-k.x,-k.y,k.z);q=V*q*S;gl_Position=vec4(q.x/A,q.y,-q.z*.3,1.+(-q.z)*.18);t=u;}`;
  const FS = `precision mediump float;uniform sampler2D T;uniform float K,N;varying vec2 t;varying vec3 m;
void main(){float x=clamp(t.x,.0005,.9995);vec4 c=texture2D(T,vec2((x+K)/N,t.y));if(c.a<.35)discard;vec3 n=normalize(m);float d=max(dot(n,normalize(vec3(.55,.6,.75))),0.),r=max(dot(n,normalize(vec3(-.8,.35,-.35))),0.);
vec3 b=pow(c.rgb,vec3(.74));vec3 k=b*(vec3(.50,.52,.56)+vec3(.95,.92,.86)*d*.68)+b*vec3(1.,.5,.38)*r*.35;float e=texture2D(T,vec2((x+N-1.)/N,t.y)).a;gl_FragColor=vec4(mix(k,vec3(1.,.30,.16)+c.rgb*.25,e),1.);}`;

  window.View3D = class {
    constructor(canvas) {
      this.c = canvas; const g = this.g = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false }); if (!g) { this.off = true; return; }
      const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; };
      const P = this.P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); g.useProgram(P); g.enable(g.DEPTH_TEST);
      this.u = {}; for (const k of ["R", "V", "O", "C", "S", "A", "T", "K", "N"]) this.u[k] = g.getUniformLocation(P, k);
      this.yaw = .42; this.tilt = .06; this.spin = true; this.moving = true; this.t = 0; this.zoom = 1; this.token = 0;
      let drag = null;
      canvas.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); this.spin = false; });
      canvas.addEventListener("pointermove", e => { if (!drag) return; this.yaw += (e.clientX - drag[0]) * .012; this.tilt = Math.max(-.5, Math.min(.7, this.tilt + (e.clientY - drag[1]) * .006)); drag = [e.clientX, e.clientY]; this.kick(); });
      for (const k of ["pointerup", "pointercancel"]) canvas.addEventListener(k, () => drag = null);
      canvas.addEventListener("keydown", e => { const d = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); this.spin = false; this.yaw += d; this.kick(); } });
      this.calm = matchMedia("(prefers-reduced-motion:reduce)").matches; if (this.calm) this.spin = this.moving = false;
      new ResizeObserver(() => this.kick()).observe(canvas);
    }
    tex(src) {
      return new Promise((ok, no) => { const i = new Image(); i.onload = () => { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); ok(t); }; i.onerror = no; i.src = src; });
    }
    async show(shape, strip, count, o) {
      if (this.off) return false; const my = ++this.token, g = this.g, a = await this.tex(strip); if (my !== this.token) return false; this.count = count; this.pick = 0;
      const s = shape || COMMON; this.piv = { ...PIV, ...s.v }; this.skin = a;
      const d = build(s); this.buf = {}; let lo = [9e9, 9e9], hi = [-9e9, -9e9];
      for (const p of PARTS) { const q = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, q); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d[p]), g.STATIC_DRAW); this.buf[p] = [q, d[p].length / 8]; const v = this.piv[p] || [0, 0, 0]; for (let i = 0; i < d[p].length; i += 8) { const x = d[p][i] + v[0], y = d[p][i + 1] + v[1]; lo = [Math.min(lo[0], x), Math.min(lo[1], y)]; hi = [Math.max(hi[0], x), Math.max(hi[1], y)]; } }
      const h = hi[1] - lo[1], w = hi[0] - lo[0]; this.mid = 24 - (hi[1] + lo[1]) / 2; this.fit = Math.max(h * 1.12, w * 1.15, 30);
      let n = o.seed * 7919 + 13; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; const rn = Array.from({ length: 9 }, r);
      this.o = { run: 0, angry: 0, scream: 0, brute: false, ...o, rn, side: rn[1] < .5 ? -1 : 1 }; this.kick(); this.c.dataset.ready = "1"; return true;
    }
    kick() { if (!this.raf && this.o) this.raf = requestAnimationFrame(n => this.frame(n)); }
    stop() { this.token++; cancelAnimationFrame(this.raf); this.raf = 0; this.o = null; }
    frame(now) {
      this.raf = 0; if (!this.o || !this.c.isConnected) return; const g = this.g, u = this.u, d = Math.min(50, now - (this.last || now)) / 50; this.last = now;
      if (this.moving) this.t += d; if (this.spin) this.yaw += d * .014;
      const k = Math.min(2, devicePixelRatio || 1), W = Math.round(this.c.clientWidth * k), H = Math.round(this.c.clientHeight * k); if (!W) return; if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
      g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      const A = W / H, S = Math.min(2 / this.fit, 2 * A / (this.fit * .86)), y = this.yaw + Math.PI, t = this.tilt, [c, s, a, b] = [Math.cos(y), Math.sin(y), Math.cos(t), Math.sin(t)];
      const V = [c, 0, s, b * s, a, -b * c, -a * s, b, a * c]; const T = m => new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
      g.uniformMatrix3fv(u.V, false, T(V)); g.uniform3f(u.C, 0, this.mid, 0); g.uniform1f(u.S, S); g.uniform1f(u.A, A);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.skin); g.uniform1i(u.T, 0); g.uniform1f(u.K, this.pick); g.uniform1f(u.N, this.count);
      const P = pose(this.o, this.t * 1, this.t * (this.o.run ? .55 : .28) + 2); const at = n => g.getAttribLocation(this.P, n);
      for (const p of PARTS) { const [q, n] = this.buf[p]; if (!n) continue; const v = this.piv[p] || [0, 0, 0], o = P[p].o; g.uniformMatrix3fv(u.R, false, T(rot(P[p].r))); g.uniform3f(u.O, v[0] + o[0], v[1] + o[1], v[2] + o[2]); g.bindBuffer(g.ARRAY_BUFFER, q); [["p", 3, 0], ["u", 2, 12], ["n", 3, 20]].forEach(([a, c, f]) => { const l = at(a); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, c, g.FLOAT, false, 32, f); }); g.drawArrays(g.TRIANGLES, 0, n); }
      if (this.moving || this.spin) this.kick();
    }
  };
})();
