/* Dot shapes. Each dot: x y z, r g b, size, tag, and for the network a position along its link.
   The home page moves every dot with simple spring physics, so the cursor can push through the shape and inspect it. */
{
const TAU = Math.PI * 2, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* on a light page, pale dots are deepened so they stay visible; strong colours keep their hue */
let light = false; const deep = (r, g, b) => { if (!light) return 1; const l = .3 * r + .55 * g + .15 * b; return 1 - .6 * l ** 1.3; };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/* evenly spaced dots along nv slices of a surface, like a scanner's contour lines */
const slices = (out, f, nv, gap, col, tag, size = 1, v0 = 0, v1 = 1) => { for (let j = 0; j < nv; j++) {
  const v = v0 + (v1 - v0) * (nv > 1 ? j / (nv - 1) : 0), p = [], len = [0]; for (let i = 0; i <= 96; i++) { p.push(f(i / 96, v)); if (i) len.push(len[i - 1] + Math.hypot(...p[i].map((x, k) => x - p[i - 1][k]))); }
  const n = Math.max(1, Math.round(len[96] / gap)); let s = 1; for (let i = 0; i < n; i++) { const t = (i + (j % 2) / 2) / n * len[96]; while (s < 96 && len[s] < t) s++; const q = mix(p[s - 1], p[s], (t - len[s - 1]) / (len[s] - len[s - 1] || 1)); out.push([...q, ...col(q, (i + .5) / n, v), size, tag, -1]); }
} };

function tooth(o = [], k = 1) {
  const half = y => y > .3 ? .86 - .12 * ((y - .3) / .42) ** 2 : .62 + .24 * Math.sin((y + .12) / .42 * Math.PI / 2), cs = u => [sp(Math.cos(u * TAU), .7), sp(Math.sin(u * TAU), .7)];
  const cusp = (x, z) => Math.exp(-((Math.abs(x) - .4) ** 2 + (Math.abs(z) - .37) ** 2) / .06) * .2;
  slices(o, (u, v) => { const y = -.12 + v * .84, w = half(y), [c, s] = cs(u); return [c * w, y + .3 + cusp(c * w, s * w * .92) * v ** 8, s * w * .92]; }, 24 / k | 0, .05 * k, (p, u, v) => mix([.93, .84, .68], [.97, .97, .95], Math.min(1, v * 2.4)), 'Enamel');
  slices(o, (u, v) => { const r = .03 + v * .7, [c, s] = cs(u), x = c * r, z = s * r * .92; return [x, 1.02 + cusp(x, z) - .1 * (1 - r / .74), z]; }, 13 / k | 0, .05 * k, p => mix([.8, .66, .5], [1, 1, .98], Math.min(1, cusp(p[0], p[2]) * 7 + Math.hypot(p[0], p[2]) * .4)), 'Occlusal surface');
  const ax = v => .34 + .26 * Math.sin(v * 2.3);
  for (const m of [1, -1]) {
    slices(o, (u, v) => { const w = Math.sqrt(1 - v ** 2.2 * .985); return [m * ax(v) + Math.cos(u * TAU) * .27 * w, .16 - v * 1.28, Math.sin(u * TAU) * .5 * w]; }, 26 / k | 0, .058 * k, (p, u, v) => mix([.96, .8, .5], [.78, .56, .3], v), 'Root');
    /* artery, vein and nerve inside each root */
    [[[1, .2, .24], -.05], [[.32, .5, 1], .05], [[1, .82, .25], 0]].forEach(([c, d], q) => { for (let i = 0; i < 60 / k; i++) { const v = i / (60 / k) * .95; o.push([m * ax(v) * (.25 + .75 * Math.min(1, v * 2.4)) + d * (1 - v * .7), .5 - v * 1.56, (q - 1) * .07 * (1 - v), ...c, 1.15, 'Pulp: artery, vein and nerve', -1]); } });
  }
  slices(o, (u, v) => { const b = v * Math.PI, r = Math.sin(b); return [Math.cos(u * TAU) * r * .36, .52 + Math.cos(b) * .15, Math.sin(u * TAU) * r * .27]; }, 9, .06 * k, () => [1, .3, .34], 'Pulp chamber', 1.1);
  slices(o, (u, v) => { const [c, s] = cs(u), a = -.9 + v * 2.6, r = .62 + .1 * Math.cos(a); return [c * r, .1 + .05 * Math.cos(u * TAU * 4) + .17 * Math.sin(a), s * r * .92]; }, 9, .045 * k, (p, u, v) => mix([.9, .32, .42], [1, .6, .64], v), 'Gingiva');
  return o;
}
function net() {
  const L = [4, 8, 10, 8, 3], col = [[.36, .62, 1], [.65, .55, .98], [1, .48, .62], [1, .6, .3], [1, .8, .3]], T = ['Input layer', 'Hidden layer 1', 'Hidden layer 2', 'Hidden layer 3', 'Output layer'], nodes = [], o = [];
  L.forEach((n, l) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + l * .5, r = i % 3 === 0 && n > 7 ? .4 : .34 + n * .06; nodes.push([(l - 2) * .62, Math.cos(a) * r, Math.sin(a) * r, l]); } });
  for (const n of nodes) for (let i = 0; i < 90; i++) { const y = 1 - 2 * (i + .5) / 90, q = Math.sqrt(1 - y * y), a = i * 2.39996; o.push([n[0] + .105 * q * Math.cos(a), n[1] + .105 * y, n[2] + .105 * q * Math.sin(a), ...col[n[3]], 1, T[n[3]], -1]); }
  for (const p of nodes) for (const q of nodes) if (q[3] === p[3] + 1 && rnd() < .5) { const off = rnd(), n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / .03); for (let i = 3; i < n - 2; i++) { const v = i / n; o.push([...mix(p.slice(0, 3), q.slice(0, 3), v), ...mix(col[p[3]], col[q[3]], v).map(x => x * .62), .75, 'Connection', off + 2 - v]); } }
  return o;
}
const ll = (lon, lat, r) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a)]; };
function globe() {
  const b = atob(EARTH), o = [], at = i => b.charCodeAt(i);
  for (let i = 0; i < b.length; i += 7) { const lon = (at(i) + at(i + 1) * 256) / 182 - 180, lat = (at(i + 2) + at(i + 3) * 256) / 364 - 90, land = at(i + 6) & 1; o.push([...ll(lon, lat, 1.15), at(i + 4) / 255, at(i + 5) / 255, at(i + 6) / 255, land ? 1.1 : .7, [lon, lat], -1]); }
  for (const c of CV.cities) for (let i = 0; i < 22; i++) { const a = i / 8 * TAU, r = i < 8 ? 1.1 : i < 21 ? 2.2 : 0, q = i < 8 ? a : (i - 8) / 13 * TAU; o.push([...ll(c[1] + Math.cos(q) * r / Math.cos(c[2] * Math.PI / 180), c[2] + Math.sin(q) * r, 1.17), 1, .3, .3, 1.15, [c[1], c[2], c[0]], -1]); }
  return o;
}
function headset(o = [], k = 1) {
  const body = [.86, .88, .93], strap = [.5, .53, .62];
  slices(o, (u, v) => { const b = (v - .5) * Math.PI * .97, a = u * TAU, cb = sp(Math.cos(b), .42); return [1.02 * cb * sp(Math.cos(a), .5), .52 * sp(Math.sin(b), .6), .55 + .42 * cb * sp(Math.sin(a), .5)]; }, 34 / k | 0, .046 * k,
    p => { const rim = (p[0] / .93) ** 4 + (p[1] / .43) ** 4; return p[2] > .76 && rim < 1 ? mix([.25, .5, 1], [.92, .35, .85], Math.max(0, Math.min(1, p[0] * .5 + .5 - p[1] * .3))) : body; }, 'Display');
  for (const q of o) if (q[6] === 1 && q[3] === body[0]) q[7] = 'Housing';
  for (const m of [1, -1]) for (let r = 1; r < 5 / k + 1; r++) for (let i = 0; i < 12 * r; i++) { const a = i / (12 * r) * TAU; o.push([m * .44 + Math.cos(a) * r * .062 * k, Math.sin(a) * r * .062 * k, .28, 1, .75, .35, 1, 'Lens', -1]); }
  slices(o, (u, v) => { const t = u * Math.PI; return [Math.cos(t), (v - .5) * .3, .4 - 1.4 * Math.sin(t)]; }, 7, .05 * k, () => strap, 'Strap');
  slices(o, (u, v) => { const t = u * Math.PI; return [(v - .5) * .26, .5 + .32 * Math.sin(t) - .36 * u, .4 - .7 * (1 - Math.cos(t))]; }, 6, .05 * k, () => strap, 'Strap');
  return o;
}

/* ---- small dot figures for the innovation cards ---- */
const FIG = {
  orbit: () => { const o = tooth([], 1.55).map(p => [p[0] * .78, p[1] * .78 - .05, p[2] * .78, ...p.slice(3)]); for (let r = 0; r < 4; r++) for (let i = 0; i < 150; i++) { const a = i / 150 * TAU, q = 1.16 + r * .06; o.push([Math.cos(a) * q, Math.sin(a) * .28, Math.sin(a) * q, ...mix([1, .76, .3], [1, .45, .4], r / 3), .9, '', -1]); } return o; },
  voxels: () => { const o = [], C = [[.36, .62, 1], [1, .6, .3], [.65, .55, .98], [.9, .92, .97], [1, .78, .3]], n = 7, on = [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 1], [0, 1, 1], [0, 2, 0]]; on.forEach((q, i) => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (const f of [0, n - 1]) for (const [x, y, z] of [[a, b, f], [a, f, b], [f, a, b]]) o.push([(q[0] + x / (n - 1) * .9 - .95) * .8, (q[1] + y / (n - 1) * .9 - 1.4) * .8, (q[2] + z / (n - 1) * .9 - .95) * .8, ...C[i % 5], .9, '', -1]); }); return o; },
  headset: () => headset([], 1.5),
  /* a tablet with a full dental chart; flagged teeth feed a small network above the screen */
  kapel: () => {
    const o = [], W = 1.5, H = 1.02, put = (x, y, z, c, s = 1) => o.push([x, y, z, ...c, s, '', -1]), white = [.9, .92, .97], dim = [.6, .67, .84], blue = [.36, .62, 1], coral = [1, .46, .4], gold = [1, .78, .32], violet = [.66, .56, .98];
    /* rounded frame, evenly dotted, four layers deep */
    const edge = (w, h, r, gap, f) => { const sx = w - r, sy = h - r, q = r * Math.PI / 2, seg = [2 * sy, q, 2 * sx, q, 2 * sy, q, 2 * sx, q], L = seg.reduce((a, b) => a + b), n = Math.round(L / gap); for (let i = 0; i < n; i++) { let d = i / n * L, k = 0; while (d > seg[k]) d -= seg[k++]; const t = d / seg[k], arc = (cx, cy, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)], P = Math.PI / 2; f(...[() => [w, -sy + 2 * sy * t], () => arc(sx, sy, t * P), () => [sx - 2 * sx * t, h], () => arc(-sx, sy, P + t * P), () => [-w, sy - 2 * sy * t], () => arc(-sx, -sy, 2 * P + t * P), () => [-sx + 2 * sx * t, -h], () => arc(sx, -sy, 3 * P + t * P)][k]()); } };
    [-.2, -.13, -.06, .02].forEach((z, i) => edge(W + (i % 3 ? .02 : 0), H + (i % 3 ? .02 : 0), .2, .045, (x, y) => put(x, y, z, i === 3 ? white : [.55, .6, .72], i === 3 ? 1.25 : .9))); edge(W - .08, H - .08, .15, .06, (x, y) => put(x, y, .03, [.3, .45, .85], .8));
    for (let a = -21; a <= 21; a++) for (let b = -14; b <= 14; b++) put(a / 21 * W * .9, b / 14 * H * .86, 0, [.2, .3, .56], .7);
    const flag = { 3: coral, 9: gold, 20: coral, 27: violet }, tops = [];
    for (let i = 0; i < 32; i++) { const up = i < 16, k = (i % 16 + .5) / 16, a = Math.PI * (up ? 1 - k : 1 + k), x = -.62 + Math.cos(a) * .56, y = Math.sin(a) * .74 + (up ? .05 : -.05), c = flag[i] || white, r = .05 + .018 * Math.abs(Math.cos(a)); const lift = flag[i] ? .3 : .16; for (let z = .04; z <= lift; z += .06) for (let j = 0; j < 9; j++) { const q = j / 9 * TAU; put(x + Math.cos(q) * r, y + Math.sin(q) * r, z, c, flag[i] ? 1.25 : 1.05); } for (let j = 0; j < 4; j++) put(x + Math.cos(j * 1.57) * r * .5, y + Math.sin(j * 1.57) * r * .5, lift, c, 1.1); if (flag[i]) tops.push([x, y, c]); }
    [[.72, .62], [.52, .5], [.6, .38]].forEach(([w, y]) => { for (let x = .22; x < .22 + w; x += .045) put(x, y, .06, dim); });
    [.2, .42, .3, .62, .5, .78].forEach((h, i) => { for (let y = 0; y < h * .62; y += .05) for (const d of [0, .05]) for (const z of [.05, .13]) put(.26 + i * .17 + d, -.42 + y, z, blue, 1.1); });
    for (let x = .22; x < 1.26; x += .045) put(x, -.47, .06, dim);
    for (let t = 0; t <= 1; t += .07) { if (t < .4) put(1.02 + t * .3, -.68 - t * .3, .06, gold, 1.4); put(1.12 + t * .22, -.8 + t * .26, .06, gold, 1.4); }
    const hub = [[-.95, .34, .72, violet], [-.4, .42, .8, blue], [-.66, -.2, .86, coral], [-.12, .02, .76, gold]], node = (x, y, z, c, r) => { for (let i = 0; i < 34; i++) { const v = 1 - 2 * (i + .5) / 34, q = Math.sqrt(1 - v * v), a = i * 2.4; put(x + r * q * Math.cos(a), y + r * v, z + r * q * Math.sin(a), c); } }, wire = (a, b, c) => { const n = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / .045; for (let i = 2; i < n - 1; i++) put(...mix(a, b, i / n), c.map(v => v * .75), .8); };
    hub.forEach(h => node(...h, .085)); hub.forEach((h, i) => hub.slice(i + 1).forEach(g => wire(h.slice(0, 3), g.slice(0, 3), dim.map(v => v * 1.4)))); tops.forEach((t, i) => wire([t[0], t[1], .32], hub[i % 3].slice(0, 3), t[2]));
    return o;
  }
};
/* Each figure's outline over every angle it can reach (idle turn, sway and cursor), so the drawing always fits its card. */
const TILT = { kapel: .4 }, START = { voxels: .7, kapel: -.42, headset: -.4 }, YAWC = .7, PITC = .36, SWAY = .28, fits = {};
const fit = (kind, pts) => fits[kind] ||= (() => {
  const sway = kind === 'headset' || kind === 'kapel', y0 = sway ? START[kind] : 0, dy = sway ? SWAY + YAWC / 2 : Math.PI, t0 = TILT[kind] || .28; let xm = 0, lo = 9, hi = -9;
  for (let a = 0; a <= 16; a++) for (const X of [t0 - PITC / 2, t0, t0 + PITC / 2]) { const Y = y0 - dy + a / 16 * 2 * dy, cy = Math.cos(Y), sy = Math.sin(Y), cx = Math.cos(X), sx = Math.sin(X); for (let i = 0; i < pts.length; i += 5) { const p = pts[i], z0 = cy * p[2] - sy * p[0], w = 4.4 / (4.4 - sx * p[1] - cx * z0), x = Math.abs(cy * p[0] + sy * p[2]) * w, y = (cx * p[1] - sx * z0) * w; if (x > xm) xm = x; if (y < lo) lo = y; if (y > hi) hi = y; } }
  return { x: xm, h: hi - lo, mid: (hi + lo) / 2 };
})();
window.dotCard = (cv, kind) => {
  const c = cv.getContext('2d'); let pts, sway = kind === 'headset' || kind === 'kapel', yaw = START[kind] ?? -.5, tx = 0, ty = 0, ax = 0, ay = 0, W = 0, H = 0, raf = 0, last = 0;
  const draw = now => {
    raf = 0; if (!W) return; pts ||= FIG[kind](); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!still) yaw += dt * (sway ? 0 : .22);
    ax += (tx - ax) * .1; ay += (ty - ay) * .1; const Y = yaw + ax * YAWC + (sway && !still ? Math.sin(now * .0005) * SWAY : 0), X = (TILT[kind] || .28) + ay * PITC, cy = Math.cos(Y), sy = Math.sin(Y), cx = Math.cos(X), sx = Math.sin(X), B = fit(kind, pts), R = Math.min(W * .47 / B.x, H * .94 / B.h);
    c.clearRect(0, 0, W, H);
    for (const p of pts) { const x = cy * p[0] + sy * p[2], z0 = cy * p[2] - sy * p[0], y = cx * p[1] - sx * z0, z = sx * p[1] + cx * z0, w = 4.4 / (4.4 - z), s = p[6] * 1.7 * w * Math.max(1, Math.min(1.5, R / 105)); c.globalAlpha = Math.max(.1, Math.min(1, .5 + z * .55)); if (p.l !== light) { const q = 255 * deep(p[3], p[4], p[5]); p.f = `rgb(${p[3] * q | 0},${p[4] * q | 0},${p[5] * q | 0})`; p.l = light; } c.fillStyle = p.f; c.fillRect(W / 2 + x * w * R - s / 2, H / 2 + (B.mid - y * w) * R - s / 2, s, s); }
    if (!still && seen) raf = requestAnimationFrame(draw);
  };
  let seen = false; const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); kick(); }); ro.observe(cv);
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }); io.observe(cv);
  addEventListener('look', () => { light = document.documentElement.dataset.look === 'light'; kick(); }); const card = cv.parentElement; card.addEventListener('pointermove', e => { const b = card.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; }); card.addEventListener('pointerleave', () => { tx = ty = 0; });
};

/* ---- home page ---- */
const cv = document.getElementById('stage'), pv = document.getElementById('probe'), pc = pv.getContext('2d'), gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
const make = [tooth, net, globe, headset], cap = innerWidth < 760 ? 5200 : 11000, yaw0 = [.5, .5, -1.95, -.6], tilt0 = [.2, .15, .18, .24];
let N = cap; const sets = [];
const get = i => sets[i] ||= (() => { let p = make[i](); for (let k = p.length - 1; k > 0; k--) { const j = rnd() * (k + 1) | 0; [p[k], p[j]] = [p[j], p[k]]; } const f = new Float32Array(N * 8), tag = []; for (let k = 0; k < N; k++) { const q = p[k % p.length]; f.set([q[0], q[1], q[2], q[3], q[4], q[5], k < p.length ? q[6] : 0, q[8]], k * 8); tag.push(q[7]); } return { f, tag, big: Math.min(1.35, Math.sqrt(Math.max(1, p.length / N))) }; })();
let from = 0, to = 0, t = 1, yaw = yaw0[0], tilt = tilt0[0], spin = 0, rest = 0, ly = 0, lx = 0, W = 0, H = 0, raf = 0, prev = 0, drag = null, moved = 0, seen = true;
const cur = { x: 0, y: 0, vx: 0, vy: 0, in: false, a: 0 }; let shock = null;
const off = new Float32Array(N * 4), rs = new Float32Array(N).map(rnd), buf = new Float32Array(N * 7);
if (gl) {
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform vec2 r;varying vec4 k;void main(){k=c;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);gl_PointSize=p.z;}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 k;void main(){float a=k.a*smoothstep(.5,.34,length(gl_PointCoord-.5));gl_FragColor=vec4(k.rgb*a,a);}'));
  gl.linkProgram(pr); gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  [['p', 3, 0], ['c', 4, 12]].forEach(([n, k, o]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 28, o); });
  const uR = gl.getUniformLocation(pr, 'r'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const LENS = 105, PUSH = 74;

  const frame = now => {
    raf = 0; const dt = Math.min(.04, (now - prev) / 1000 || .016), q = dt * 60; prev = now; if (!W) return;
    const d = Math.min(2, devicePixelRatio || 1), small = W < 760, ox = small ? W / 2 : W * .69, oy = H * (small ? .5 : .5), R = Math.min(W * (small ? .3 : .21), H * .335);
    if (t < 1) { t = Math.min(1, t + dt / 1.5); yaw += (yaw0[to] - yaw) * Math.min(1, dt * 3); }
    else if (!drag && !still) { if (to === 0 || to === 3) { rest += dt; yaw += (yaw0[to] + Math.sin(rest * .4) * .5 - yaw) * dt * (Math.abs(spin) > .1 ? 0 : .8); } else yaw += dt * .13; yaw += spin * dt; spin *= Math.pow(.95, q); }
    if (!drag) tilt += (tilt0[to] - tilt) * Math.min(1, dt * 1.2);
    /* the shape turns to face the cursor */
    const hx = cur.in && !drag ? (cur.x - ox) / W : 0, hy = cur.in && !drag ? (cur.y - oy) / H : 0; ly += (hx * .7 - ly) * .06 * q; lx += (hy * .5 - lx) * .06 * q; cur.a += ((cur.in ? 1 : 0) - cur.a) * .15 * q;
    const cy = Math.cos(yaw + ly), sy = Math.sin(yaw + ly), cx = Math.cos(tilt + lx), sx = Math.sin(tilt + lx), A = get(from), B = get(to), a = A.f, e = B.f, globeK = to === 2 ? t : from === 2 ? 1 - t : 0, near = [], ds = R / 105 * d * (small ? 1.25 : 1) * (A.big + (B.big - A.big) * t);
    if (shock) { shock.t += dt; if (shock.t > 1.1) shock = null; }
    let best = -1, bd = 26 * 26;
    for (let i = 0; i < N; i++) {
      const j = i * 8, m = i * 4, o = i * 7; let k = t * 1.6 - rs[i] * .6; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k); const fly = 4 * k * (1 - k) * .4;
      const X = a[j] + (e[j] - a[j]) * k + fly * Math.sin(rs[i] * 91), Y = a[j + 1] + (e[j + 1] - a[j + 1]) * k + fly * Math.cos(rs[i] * 57), Z = a[j + 2] + (e[j + 2] - a[j + 2]) * k + fly * Math.sin(rs[i] * 33);
      const x = cy * X + sy * Z, z0 = cy * Z - sy * X, y = cx * Y - sx * z0, z = sx * Y + cx * z0, w = 4.4 / (4.4 - z), px = ox + x * w * R, py = oy - y * w * R;
      let vx = off[m + 2], vy = off[m + 3], fx = px + off[m], fy = py + off[m + 1], g = 0;
      if (cur.a > .02) { const dx = fx - cur.x, dy = fy - cur.y, dd = dx * dx + dy * dy; if (dd < LENS * LENS) { const r = Math.sqrt(dd); g = (1 - r / LENS) * cur.a; if (r < PUSH && !still) { const f = (1 - r / PUSH) ** 2 * cur.a * q; vx += dx / (r + 1) * f * 1.5 + cur.vx * f * .1; vy += dy / (r + 1) * f * 1.5 + cur.vy * f * .1; } if (z > .05 && e[j + 6]) { if (near.length < 70 && r < 92 && rs[i] < .55) near.push(i); if (dd < bd) { bd = dd; best = i; } } } }
      if (shock) { const dx = fx - shock.x, dy = fy - shock.y, r = Math.hypot(dx, dy) + 1, f = Math.exp(-(((r - shock.t * 620) / 46) ** 2)) * (1 - shock.t / 1.1) * q; vx += dx / r * f * 3.4; vy += dy / r * f * 3.4; g = Math.max(g, f * .8); }
      vx = (vx - off[m] * .055 * q) * Math.pow(.87, q); vy = (vy - off[m + 1] * .055 * q) * Math.pow(.87, q); off[m] += vx * q; off[m + 1] += vy * q; off[m + 2] = vx; off[m + 3] = vy;
      let al = .5 + z * .52; al = al < .13 ? .13 : al > 1 ? 1 : al; if (globeK) al += ((z > .1 ? .35 + z * .75 : .045) - al) * globeK; if (al > 1) al = 1;
      let s = a[j + 6] + (e[j + 6] - a[j + 6]) * k, L = 1; const lk = to === 1 && k > .9 ? e[j + 7] : -1; if (lk >= 0 && !still) { const f = (now * .00028 + lk) % 1, h = f < .12 ? 1 - f / .12 : 0; L += h * 1.3; s += h * .9; al = Math.min(1, al + h * .4); }
      buf[o] = (px + off[m]) * d; buf[o + 1] = (py + off[m + 1]) * d; buf[o + 2] = s ? (s * 2.2 * w + g * 1.5 * s) * ds : 0;
      const cr = a[j + 3] + (e[j + 3] - a[j + 3]) * k, cg = a[j + 4] + (e[j + 4] - a[j + 4]) * k, cb = a[j + 5] + (e[j + 5] - a[j + 5]) * k, dk = deep(cr, cg, cb) * (light ? 1 : L), gl2 = light ? -g * .12 : g * .22;
      buf[o + 3] = Math.max(0, Math.min(1, cr * dk + gl2)); buf[o + 4] = Math.max(0, Math.min(1, cg * dk + gl2)); buf[o + 5] = Math.max(0, Math.min(1, cb * dk + gl2)); buf[o + 6] = Math.min(1, al + g * .45);
    }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(uR, cv.width, cv.height); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); gl.drawArrays(gl.POINTS, 0, N);

    /* probe: links the dots under the cursor and names what it is touching */
    pc.clearRect(0, 0, W, H);
    if (cur.a > .05 && !drag) {
      pc.lineWidth = .7; for (let i = 0; i < near.length; i++) { const p = near[i] * 7, x = buf[p] / d, y = buf[p + 1] / d; let c = 0; for (let j = i + 1; j < near.length && c < 3; j++) { const r = near[j] * 7, x2 = buf[r] / d, y2 = buf[r + 1] / d, l = Math.hypot(x - x2, y - y2); if (l < 30) { c++; const f = 1 - Math.hypot(x - cur.x, y - cur.y) / 125; if (f <= 0) continue; pc.strokeStyle = `rgba(${buf[p + 3] * 255 | 0},${buf[p + 4] * 255 | 0},${buf[p + 5] * 255 | 0},${f * (1 - l / 30) * cur.a})`; pc.beginPath(); pc.moveTo(x, y); pc.lineTo(x2, y2); pc.stroke(); } } }
      if (best >= 0 && t === 1) {
        let T = B.tag[best]; if (Array.isArray(T)) { const [lo, la, n] = T; T = n || `${Math.abs(la).toFixed(1)}° ${la < 0 ? 'S' : 'N'}, ${Math.abs(lo).toFixed(1)}° ${lo < 0 ? 'W' : 'E'}`; }
        pc.strokeStyle = `rgba(255,255,255,${.55 * cur.a})`; pc.lineWidth = 1; pc.font = '400 13px PlexMono, monospace'; const tw = pc.measureText(T).width, dir = cur.x + 80 + tw > W - 12 ? -1 : 1, x1 = cur.x + dir * 34, x2 = cur.x + dir * 56, y1 = cur.y - 34;
        pc.beginPath(); pc.moveTo(cur.x + dir * 12, cur.y - 12); pc.lineTo(x1, y1); pc.lineTo(x2, y1); pc.stroke(); pc.fillStyle = `rgba(8,9,12,${.78 * cur.a})`; pc.fillRect(dir > 0 ? x2 + 2 : x2 - tw - 14, y1 - 12, tw + 12, 24); pc.fillStyle = `rgba(255,255,255,${cur.a})`; pc.fillText(T, dir > 0 ? x2 + 8 : x2 - tw - 8, y1 + 4.5);
      }
    }
    cur.vx *= .8; cur.vy *= .8;
    if (seen && (!still || t < 1 || drag)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
  const ro = new ResizeObserver(() => { W = cv.clientWidth; H = cv.clientHeight; const d = Math.min(2, devicePixelRatio || 1); cv.width = pv.width = W * d; cv.height = pv.height = H * d; pc.setTransform(d, 0, 0, d, 0, 0); if (W) kick(); }); ro.observe(cv);
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }); io.observe(cv);
  const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, home = cv.parentElement;
  home.addEventListener('pointermove', e => { const [x, y] = pos(e); if (cur.in) { cur.vx = x - cur.x; cur.vy = y - cur.y; } cur.x = x; cur.y = y; cur.in = e.pointerType !== 'touch' || !!drag; if (drag) { const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 5) { yaw += dx * .008; spin = Math.max(-4, Math.min(4, dx * .12)); tilt = Math.max(-1, Math.min(1, tilt + dy * .006)); } drag = [e.clientX, e.clientY]; } kick(); });
  home.addEventListener('pointerleave', () => { cur.in = false; });
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointerup', e => { if (moved < 6 && !still) { const [x, y] = pos(e); shock = { x, y, t: 0 }; } drag = null; if (e.pointerType === 'touch') cur.in = false; }); cv.addEventListener('pointercancel', () => { drag = null; cur.in = false; });
  addEventListener('look', () => { light = document.documentElement.dataset.look === 'light'; if (W) kick(); });
  window.morphTo = i => { if (i === to) return; from = to; to = i; t = still ? 1 : 0; yaw = ((yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; if (still) { yaw = yaw0[i]; tilt = tilt0[i]; } kick(); };
} else window.morphTo = () => {};
}
