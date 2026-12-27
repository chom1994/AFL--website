/* Hero: one cloud of points that morphs between four shapes. Plain WebGL, no library. */
{
const N = 7000, cv = document.getElementById('stage'), pins = document.getElementById('pins');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const TAU = Math.PI * 2, sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);

/* Every builder returns N points as [x, y, z, heat]; heat 1 is drawn in pink. */
function tooth() {
  const o = [];
  const half = y => y > .3 ? .86 - .12 * ((y - .3) / .42) ** 2 : .62 + .24 * Math.sin((y + .12) / .42 * Math.PI / 2);
  while (o.length < N) {
    const r = rnd(), a = rnd() * TAU, c = sp(Math.cos(a), .62), s = sp(Math.sin(a), .62);
    if (r < .42) {
      const y = -.12 + rnd() * .84, w = half(y), hot = y < .1 + .07 * Math.sin(a * 4) && rnd() < .85;
      o.push([c * w, y + .3, s * w * .92, hot ? 1 : 0]);
    } else if (r < .7) {
      const k = Math.sqrt(rnd()) * .74, x = c * k, z = s * k * .92;
      const cusp = Math.exp(-((Math.abs(x) - .4) ** 2 + (Math.abs(z) - .37) ** 2) / .05) * .24;
      o.push([x, .72 + cusp - .1 * (1 - k / .74) + .3, z, 0]);
    } else {
      const t = Math.pow(rnd(), .8), m = rnd() < .5 ? -1 : 1, w = 1 - t * .8;
      o.push([m * (.33 + .2 * Math.sin(t * 2.2)) + Math.cos(a) * .3 * w, .2 - t * 1.32, Math.sin(a) * .5 * w, 0]);
    }
  }
  return o;
}
function net() {
  const L = [4, 9, 12, 9, 3], nodes = [], o = [];
  L.forEach((n, l) => { for (let i = 0; i < n; i++) {
    const a = i / n * TAU + l * .5, r = n > 9 && i % 3 === 0 ? .35 : .3 + n * .06;
    nodes.push([(l - 2) * .62, Math.cos(a) * r, Math.sin(a) * r, l]);
  } });
  const E = []; nodes.forEach(p => nodes.forEach(q => { if (q[3] === p[3] + 1 && rnd() < .42) E.push([p, q, rnd() < .16]); }));
  while (o.length < N) {
    if (rnd() < .52) {
      const n = nodes[rnd() * nodes.length | 0], u = 2 * rnd() - 1, a = rnd() * TAU, r = .085, q = Math.sqrt(1 - u * u);
      o.push([n[0] + r * q * Math.cos(a), n[1] + r * u, n[2] + r * q * Math.sin(a), n[3] === 4 ? 1 : 0]);
    } else {
      const [p, q, h] = E[rnd() * E.length | 0], t = rnd();
      o.push([0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t).concat(h ? 1 : 0));
    }
  }
  return o;
}
const ll = (lon, lat, r) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a)]; };
function globe() {
  const o = [], land = window.LAND;
  for (const c of CV.cities) for (let i = 0; i < 16; i++) o.push([...ll(c[1] + (rnd() - .5) * 2.4, c[2] + (rnd() - .5) * 2.4, 1.17 + rnd() * .03), 1]);
  for (let k = 0; k < 2; k++) for (let i = 0; i < land.length; i += 2) if (o.length < N) o.push([...ll(land[i] + k * 1.1, land[i + 1] + k * .8, 1.15), 0]);
  while (o.length < N) { const u = 2 * rnd() - 1; o.push([...ll(rnd() * 360, Math.asin(u) * 180 / Math.PI, 1.13), -1]); }
  return o;
}
function headset() {
  const o = [];
  while (o.length < N) {
    const r = rnd(), a = rnd() * TAU;
    if (r < .5) {
      const b = Math.asin(2 * rnd() - 1), cb = sp(Math.cos(b), .35);
      o.push([1.02 * cb * sp(Math.cos(a), .4), .5 * sp(Math.sin(b), .5), .55 + .4 * cb * sp(Math.sin(a), .4), 0]);
    } else if (r < .66) {
      const m = rnd() < .5 ? -1 : 1, k = .3 + (rnd() < .5 ? 0 : -rnd() * .3);
      o.push([m * .46 + Math.cos(a) * k, Math.sin(a) * k, .99, 1]);
    } else if (r < .9) {
      const t = Math.PI * rnd(); o.push([1.02 * Math.cos(t), (rnd() - .5) * .28, .35 - 1.3 * Math.sin(t), 0]);
    } else {
      const t = rnd() * Math.PI; o.push([(rnd() - .5) * .2, .45 + .5 * Math.sin(t), .3 - .62 + .62 * Math.cos(t) - .1, 0]);
    }
  }
  return o;
}
/* Shuffle so a point travels to an unrelated place; the same shuffle for each shape keeps the globe tidy. */
const flat = pts => { for (let i = N - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; } return new Float32Array(pts.flat()); };
const shapes = [tooth(), net(), globe(), headset()].map(flat);
const yaw0 = [.5, .45, -2.15, -.75], tilt0 = [.32, .15, .22, .3];

const gl = cv.getContext('webgl', { alpha: true, antialias: true });
let from = 0, to = 0, t = 1, yaw = yaw0[0], tilt = tilt0[0], vy = 0, drag = null, seen = true, mx = 9, my = 9, prev = 0, raf = 0, moved = 0;
const pulse = [0, 0, 9];

const tags = CV.cities.filter(c => c[3]).map(c => { const e = document.createElement('span'); e.textContent = c[0]; e.hidden = true; pins.append(e); return [e, ll(c[1], c[2], 1.2)]; });

if (gl) {
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec4 a,b;attribute float r;uniform float t,yaw,tilt,sz;uniform vec2 sc,m;uniform vec3 pu;varying vec4 c;
  void main(){float k=clamp(t*1.7-r*.7,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(a.xyz,b.xyz,k);p+=sin(k*3.1416)*.5*vec3(sin(r*91.),cos(r*57.),sin(r*33.));
  float cy=cos(yaw),sy=sin(yaw),cx=cos(tilt),sx=sin(tilt);p=vec3(cy*p.x+sy*p.z,p.y,cy*p.z-sy*p.x);p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  float w=4.2/(4.2-p.z);vec2 q=p.xy*w*sc;vec2 d=(q-m)/sc;float f=exp(-dot(d,d)*14.)*.16;q+=normalize(d+.0001)*f*sc;
  vec2 e=(q-pu.xy)/sc;float el=length(e),ring=exp(-pow((el-pu.z*2.2)*6.,2.))*max(0.,1.-pu.z/1.3);q+=e/(el+.001)*ring*.14*sc;gl_Position=vec4(q,0.,1.);float h=mix(a.w,b.w,k),dep=smoothstep(-1.3,1.2,p.z);
  gl_PointSize=sz*w*(.65+.6*dep)*(h>.5?1.35:1.);vec3 col=h>.5?vec3(1.,.36,.6):mix(vec3(.35,.72,.7),vec3(1.),dep);
  col=mix(col,vec3(1.,.42,.62),ring);c=vec4(col,max(ring,(h<-.5?.18:1.)*mix(.12,1.,dep)));}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=c.a*smoothstep(.5,.38,d);gl_FragColor=vec4(c.rgb*a,a);}`));
  gl.linkProgram(pr); gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), u = { t: U('t'), yaw: U('yaw'), tilt: U('tilt'), sz: U('sz'), sc: U('sc'), m: U('m'), pu: U('pu') };
  const bufs = shapes.map(s => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW); return b; });
  const rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(N).map(rnd), gl.STATIC_DRAW);
  const bind = (n, b, k) => { const l = gl.getAttribLocation(pr, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0); };
  bind('r', rb, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const frame = now => {
    raf = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now;
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr | 0; cv.height = h * dpr | 0; gl.viewport(0, 0, cv.width, cv.height); }
    if (t < 1) { t = Math.min(1, t + dt / 1.5); yaw += (yaw0[to] - yaw) * Math.min(1, dt * 3); tilt += (tilt0[to] - tilt) * Math.min(1, dt * 3); }
    else if (!drag && !still) { yaw += dt * (.16 + vy); vy *= .95; }
    const R = Math.min(w * .285, h * .335), sx = 2 * R / w, sy = 2 * R / h;
    bind('a', bufs[from], 4); bind('b', bufs[to], 4);
    gl.uniform1f(u.t, t); gl.uniform1f(u.yaw, yaw); gl.uniform1f(u.tilt, tilt); gl.uniform1f(u.sz, R / 82 * dpr); gl.uniform2f(u.sc, sx, sy); gl.uniform2f(u.m, mx, my); pulse[2] += dt; gl.uniform3f(u.pu, ...pulse);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
    const show = to === 2 && t === 1, cy = Math.cos(yaw), s = Math.sin(yaw), cx = Math.cos(tilt), sn = Math.sin(tilt);
    for (const [e, p] of tags) {
      const x = cy * p[0] + s * p[2], z0 = cy * p[2] - s * p[0], y = cx * p[1] - sn * z0, z = sn * p[1] + cx * z0;
      e.hidden = !show || z < .35; if (e.hidden) continue; const k = 4.2 / (4.2 - z);
      e.style.transform = `translate(${w / 2 + x * k * R + 14}px,${h / 2 - y * k * R - 13}px)`;
    }
    if (seen && (!still || t < 1 || drag)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }); io.observe(cv);
  const ro = new ResizeObserver(kick); ro.observe(cv);
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); kick(); });
  cv.addEventListener('pointermove', e => {
    const b = cv.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width * 2 - 1; my = 1 - (e.clientY - b.top) / b.height * 2;
    if (drag) { const d = e.clientX - drag[0]; moved += Math.abs(d) + Math.abs(e.clientY - drag[1]); yaw += d * .008; vy = Math.max(-3, Math.min(3, d * .1)); tilt = Math.max(-1, Math.min(1, tilt + (e.clientY - drag[1]) * .006)); drag = [e.clientX, e.clientY]; }
    kick();
  });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, event => { if (n === 'pointerup' && moved < 6 && !still) { const b = cv.getBoundingClientRect(); pulse[0] = (event.clientX - b.left) / b.width * 2 - 1; pulse[1] = 1 - (event.clientY - b.top) / b.height * 2; pulse[2] = 0; } drag = null; if (still) vy = 0; });
  cv.addEventListener('pointerleave', () => { mx = my = 9; kick(); });
  window.morphTo = i => {
    if (i === to) return; from = to; to = i; t = still ? 1 : 0;
    yaw = ((yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; if (still) { yaw = yaw0[i]; tilt = tilt0[i]; } kick();
  };
} else { window.morphTo = () => {}; }
}
