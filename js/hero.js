/* Hero: four solid, lit objects that break into tens of thousands of points to morph between each other. Plain WebGL. */
{
const cv = document.getElementById('stage'), pins = document.getElementById('pins');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, N = innerWidth < 700 ? 26000 : 46000;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const TAU = Math.PI * 2, sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/* A shape is a list of surfaces: f(u, v) gives a point, c gives its colour, o the inside point its normal faces away from.
   Points are spread evenly by area, 9 numbers each: position, normal, colour. */
const E = 1e-3, at = (s, u, v) => {
    const p = s.f(u, v), a = s.f(u + E, v), b = s.f(u, v + E), d = a.map((x, i) => (x - p[i]) / E), e = b.map((x, i) => (x - p[i]) / E);
    let m = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]; const J = Math.hypot(...m) || 1e-9; m = m.map(x => x / J);
    const o = s.o ? s.o(p, u, v) : [0, 0, 0]; let g = Math.sign(m.reduce((q, x, i) => q + x * (p[i] - o[i]), 0)) || 1; if (s.two && rnd() < .5) g = -g;
    return [p, m.map(x => x * g), J];
};
function build(surfs, n) {
  for (const s of surfs) { const j = Array.from({ length: 240 }, () => at(s, rnd(), rnd())[2]).sort((a, b) => a - b); s.cap = j[225]; s.area = j.reduce((a, b) => a + Math.min(b, s.cap), 0) / 240 * (s.k || 1); }
  const tot = surfs.reduce((a, s) => a + s.area, 0), out = [];
  for (const s of surfs) { const want = Math.ceil(s.area / tot * n); for (let i = 0; i < want;) { const u = rnd(), v = rnd(), [p, m, J] = at(s, u, v); if (rnd() * s.cap > J) continue; out.push([...p, ...m, ...s.c(p, u, v)]); i++; } }
  out.length = n; out.mesh = mesh(surfs); return out;
}
/* the same surfaces as triangles, for the resting state */
function mesh(surfs) {
  const v = [];
  for (const s of surfs) {
    const [U, V] = s.g || [48, 24], P = [];
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const u = i / U + 1.3e-4, w = Math.min(1, Math.max(1e-5, j / V)), [p, m] = at({ ...s, two: 0 }, u, w); P.push([...p, ...m, ...s.c(p, u, w)]); }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; for (const k of [a, b, a + 1, a + 1, b, b + 1]) v.push(...P[k]); }
  }
  return new Float32Array(v);
}
function tooth() {
  const half = y => y > .3 ? .86 - .12 * ((y - .3) / .42) ** 2 : .62 + .24 * Math.sin((y + .12) / .42 * Math.PI / 2);
  const cs = u => [sp(Math.cos(u * TAU), .7), sp(Math.sin(u * TAU), .7)], enamel = [.985, .97, .93], neck = [.96, .89, .74];
  const cusp = (x, z) => Math.exp(-((Math.abs(x) - .4) ** 2 + (Math.abs(z) - .37) ** 2) / .06) * .17;
  const root = m => ({ f: (u, v) => { const w = Math.sqrt(1 - v ** 2.2 * .985); return [m * (.34 + .26 * Math.sin(v * 2.3)) + Math.cos(u * TAU) * .27 * w, .2 - v * 1.32, Math.sin(u * TAU) * .5 * w]; }, o: (p, u, v) => [m * (.34 + .26 * Math.sin(v * 2.3)), p[1], 0], c: (p, u, v) => mixc([.95, .84, .62], [.86, .7, .47], v) });
  return build([
    { f: (u, v) => { const y = -.12 + v * .84, w = half(y), [c, s] = cs(u); return [c * w, y + .3 + cusp(c * w, s * w * .92) * v ** 8, s * w * .92]; }, g: [120, 48], o: p => [0, p[1] - .05, 0], c: (p, u, v) => mixc(neck, enamel, Math.min(1, v * 2.6)) },
    { f: (u, v) => { const k = Math.sqrt(v) * .74, [c, s] = cs(u), x = c * k, z = s * k * .92; return [x, 1.02 + cusp(x, z) - .1 * (1 - k / .74), z]; }, g: [120, 40], o: p => [p[0], 0, p[2]], c: p => mixc([.9, .82, .68], enamel, Math.min(1, cusp(p[0], p[2]) * 7 + Math.hypot(p[0], p[2]) * .5)) },
    root(1), root(-1),
    { f: (u, v) => { const [c, s] = cs(u), a = v * TAU, r = .6 + .115 * Math.cos(a), y = .14 + .05 * Math.cos(u * TAU * 4) + .15 * Math.sin(a); return [c * r, y, s * r * .92]; }, o: (p, u) => { const [c, s] = cs(u); return [c * .6, .14 + .05 * Math.cos(u * TAU * 4), s * .55]; }, g: [120, 28], c: (p, u, v) => mixc([.93, .47, .52], [.98, .66, .67], .5 + .5 * Math.sin(v * TAU)) }
  ], N);
}
function net() {
  const L = [4, 8, 10, 8, 3], col = [[.15, .45, .96], [.45, .32, .95], [.93, .27, .5], [.98, .5, .16], [.98, .75, .1]], nodes = [];
  L.forEach((n, l) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + l * .5, r = i % 3 === 0 && n > 7 ? .4 : .34 + n * .06; nodes.push([(l - 2) * .62, Math.cos(a) * r, Math.sin(a) * r, l]); } });
  const s = nodes.map(n => ({ g: [28, 18], f: (u, v) => { const b = v * Math.PI, r = .115; return [n[0] + r * Math.sin(b) * Math.cos(u * TAU), n[1] + r * Math.cos(b), n[2] + r * Math.sin(b) * Math.sin(u * TAU)]; }, o: () => n, c: () => col[n[3]] }));
  nodes.forEach(p => nodes.forEach(q => { if (q[3] !== p[3] + 1 || rnd() > .4) return;
    const d = [0, 1, 2].map(i => q[i] - p[i]), a = Math.hypot(d[0], d[1]), n1 = [-d[1] / a, d[0] / a, 0], l = Math.hypot(...d), n2 = [d[1] * n1[2] - d[2] * n1[1], d[2] * n1[0] - d[0] * n1[2], d[0] * n1[1] - d[1] * n1[0]].map(x => x / l), mid = v => p.slice(0, 3).map((x, i) => x + d[i] * v);
    s.push({ g: [8, 6], f: (u, v) => mid(v).map((x, i) => x + .011 * (n1[i] * Math.cos(u * TAU) + n2[i] * Math.sin(u * TAU))), o: (z, u, v) => mid(v), k: 1.3, c: (z, u, v) => mixc(col[p[3]], col[q[3]], v).map(x => x * .5 + .42) }); }));
  return build(s, N);
}
const ll = (lon, lat, r) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a)]; };
function globe() {
  const o = [], P = 70;
  for (const c of CV.cities) for (let i = 0; i < P; i++) { const m = ll(c[1], c[2], 1), u = 2 * rnd() - 1, a = rnd() * TAU, q = Math.sqrt(1 - u * u), n = [q * Math.cos(a), u, q * Math.sin(a)]; o.push([...m.map((x, k) => x * 1.17 + n[k] * .026), ...n, .95, .16, .2]); }
  o.mesh = mesh([{ g: [96, 64], f: (u, v) => ll(u * 360, 90 - v * 180, 1.15), c: () => [-1, -1, -1] }, ...CV.cities.map(c => { const m = ll(c[1], c[2], 1.17); return { g: [14, 10], f: (u, v) => ll(u * 360, 90 - v * 180, .026).map((x, k) => x + m[k]), o: () => m, c: () => [.95, .16, .2] }; })]);
  const M = N - o.length;
  for (let i = 0; i < M; i++) { const lat = Math.asin(1 - 2 * (i + .5) / M) * 180 / Math.PI, lon = (i * 137.50776405) % 360 - 180; o.push([...ll(lon, lat, 1.15), ...ll(lon, lat, 1), .1, .35, .7]); }
  return o;
}
function headset() {
  const strap = [.42, .44, .5];
  return build([
    { g: [260, 170], f: (u, v) => { const b = (v - .5) * Math.PI, a = u * TAU, cb = sp(Math.cos(b), .42); return [1.02 * cb * sp(Math.cos(a), .5), .52 * sp(Math.sin(b), .6), .55 + .42 * cb * sp(Math.sin(a), .5)]; }, o: () => [0, 0, .55],
      c: p => { const rim = (p[0] / .93) ** 4 + (p[1] / .43) ** 4, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, glass = (1 - sm(.93, 1.03, rim)) * sm(.7, .76, p[2]);
        return mixc([.93, .94, .965], mixc(mixc([.07, .08, .13], [.2, .3, .92], Math.max(0, p[1] * 1.5 + .25 - p[0] * .25)), [.86, .26, .66], Math.max(0, p[0] * .5 - p[1] * .5)), glass); } },
    ...[1, -1].map(m => ({ g: [24, 2], f: (u, v) => [Math.cos(u * TAU) * v * .16, m * .5195, .55 + Math.sin(u * TAU) * v * .07], o: () => [0, 0, .55], c: () => [.93, .94, .965] })),
    { f: (u, v) => { const t = u * Math.PI; return [1 * Math.cos(t), (v - .5) * .3, .4 - 1.4 * Math.sin(t)]; }, two: 1, c: () => strap },
    { f: (u, v) => { const t = u * Math.PI; return [(v - .5) * .26, .46 + .36 * Math.sin(t) - .36 * u, .4 - .7 * (1 - Math.cos(t))]; }, two: 1, c: () => strap }
  ], N);
}
const flat = pts => { while (pts.length < N) pts.push(pts[pts.length * rnd() | 0]); const ord = [...pts.keys()]; for (let i = N - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; } const f = new Float32Array(N * 9); ord.forEach((k, i) => f.set(pts[k], i * 9)); f.ord = ord; f.mesh = pts.mesh; return f; };

const yaw0 = [.5, .5, -2.1, -.62], tilt0 = [.3, .15, .2, .26];
const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
let from = 0, to = 0, t = 1, yaw = yaw0[0], tilt = tilt0[0], vy = 0, drag = null, seen = true, mx = 9, my = 9, prev = 0, raf = 0, moved = 0, rest = 0;
const pulse = [0, 0, 9];
const tags = CV.cities.filter(c => c[3]).map(c => { const e = document.createElement('span'); e.textContent = c[0]; e.hidden = true; pins.append(e); return [e, ll(c[1], c[2], 1.2)]; });

if (gl) {
  const make = [tooth, net, globe, headset], shapes = [], bufs = [], solid = [];
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 pa,na,ca,pb,nb,cb;attribute float r;uniform float t,yaw,tilt,sz,gloss;uniform vec2 sc,m;uniform vec3 pu;varying vec3 c;
  vec3 rot(vec3 p){float cy=cos(yaw),sy=sin(yaw),cx=cos(tilt),sx=sin(tilt);p=vec3(cy*p.x+sy*p.z,p.y,cy*p.z-sy*p.x);return vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);}
  void main(){float k=clamp(t*1.6-r*.6,0.,1.);k=k*k*(3.-2.*k);float fly=sin(k*3.1416);
  vec3 p=rot(mix(pa,pb,k)+fly*.42*vec3(sin(r*91.),cos(r*57.),sin(r*33.))),n=rot(normalize(mix(na,nb,k)+.0001));
  float w=4.2/(4.2-p.z);vec2 q=p.xy*w*sc,d=(q-m)/sc,e=(q-pu.xy)/sc;
  float lift=exp(-dot(d,d)*16.)*.07,ring=exp(-pow((length(e)-pu.z*2.2)*6.,2.))*max(0.,1.-pu.z/1.3);
  p+=n*(lift+ring*.13);w=4.2/(4.2-p.z);q=p.xy*w*sc;
  vec3 eye=normalize(vec3(0.,0.,4.2)-p),L=normalize(vec3(-.5,.75,.8));float face=dot(n,eye);
  if(face<-.05&&fly<.05){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}
  gl_Position=vec4(q,-p.z*.3,1.);gl_PointSize=sz*w*(1.-.35*fly);
  float df=max(dot(n,L),0.),s=pow(max(dot(n,normalize(L+eye)),0.),48.);
  vec3 col=mix(ca,cb,k);c=col*(.6+.5*df)+s*gloss+ring*.18;}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 c;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(c,1.);}'));
  gl.linkProgram(pr); gl.useProgram(pr);
  const mp = gl.createProgram();
  gl.attachShader(mp, sh(gl.VERTEX_SHADER, `attribute vec3 p,n,c;uniform float yaw,tilt;uniform vec2 sc,m;uniform vec3 pu;varying vec3 P,V,C,O;varying float g;
  vec3 rot(vec3 p){float cy=cos(yaw),sy=sin(yaw),cx=cos(tilt),sx=sin(tilt);p=vec3(cy*p.x+sy*p.z,p.y,cy*p.z-sy*p.x);return vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);}
  void main(){vec3 q=rot(p);V=rot(n);O=n;float w=4.2/(4.2-q.z);vec2 s=q.xy*w*sc,d=(s-m)/sc,e=(s-pu.xy)/sc;g=exp(-pow((length(e)-pu.z*2.2)*6.,2.))*max(0.,1.-pu.z/1.3);
  q+=V*(g*.1+exp(-dot(d,d)*16.)*.03);w=4.2/(4.2-q.z);P=q;C=c;gl_Position=vec4(q.xy*w*sc,-q.z*.3,1.);}`));
  gl.attachShader(mp, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec3 P,V,C,O;varying float g;uniform sampler2D map;uniform float gloss;
  void main(){vec3 n=normalize(V),eye=normalize(vec3(0.,0.,4.2)-P),L=normalize(vec3(-.5,.75,.8)),col=C;if(dot(n,eye)<0.)n=-n;float sp=gloss;
  float rim=pow(1.-max(dot(n,eye),0.),3.);
  if(C.r<0.){vec3 o=normalize(O);vec2 uv=vec2(atan(o.x,o.z)/6.28318530718+.5,.5-asin(clamp(o.y,-1.,1.))/3.14159265359);col=pow(texture2D(map,uv).rgb,vec3(.74))+vec3(.01,.015,.05);sp=.12;col=mix(col,vec3(.55,.78,1.),rim*.75);}
  float df=max(dot(n,L),0.),fill=max(dot(n,normalize(vec3(.8,-.2,.5))),0.);vec3 h=normalize(L+eye);
  gl_FragColor=vec4(col*(.6+.48*df+.1*fill)+pow(max(dot(n,h),0.),60.)*sp+rim*.06+g*.16,1.);}`));
  gl.linkProgram(mp);
  const mu = {}; for (const n of ['yaw', 'tilt', 'sc', 'm', 'pu', 'gloss']) mu[n] = gl.getUniformLocation(mp, n);
  const mA = ['p', 'n', 'c'].map(n => gl.getAttribLocation(mp, n));
  const tex = gl.createTexture(); let texOK = false;
  const u = {}; for (const n of ['t', 'yaw', 'tilt', 'sz', 'gloss', 'sc', 'm', 'pu']) u[n] = gl.getUniformLocation(pr, n);
  const A = {}; for (const n of ['pa', 'na', 'ca', 'pb', 'nb', 'cb', 'r']) { A[n] = gl.getAttribLocation(pr, n); }
  const rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(N).map(rnd), gl.STATIC_DRAW); 
  /* shapes are built when first needed, so the page opens fast */
  const need = i => { if (bufs[i]) return; shapes[i] = flat(make[i]()); bufs[i] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]); gl.bufferData(gl.ARRAY_BUFFER, shapes[i], gl.STATIC_DRAW); solid[i] = [gl.createBuffer(), shapes[i].mesh.length / 9]; gl.bindBuffer(gl.ARRAY_BUFFER, solid[i][0]); gl.bufferData(gl.ARRAY_BUFFER, shapes[i].mesh, gl.STATIC_DRAW); if (i === 2) paint(); };
  /* colour the globe from the NASA image */
  const img = new Image(); let px = null;
  const paint = () => {
    if (!px || !shapes[2]) return; const f = shapes[2], first = CV.cities.length * 70;
    for (let i = 0; i < N; i++) { if (f.ord[i] < first) continue; const o = i * 9, lat = Math.asin(f[o + 4]), lon = Math.atan2(f[o + 3], f[o + 5]); const x = Math.min(2047, (lon / TAU + .5) * 2048 | 0), y = Math.min(1023, (.5 - lat / Math.PI) * 1024 | 0), k = (y * 2048 + x) * 4; for (let j = 0; j < 3; j++) f[o + 6 + j] = Math.pow(px[k + j] / 255, .72) * .97 + (j === 2 ? .05 : .01); }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[2]); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); kick();
  };
  img.onload = () => { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); x.drawImage(img, 0, 0); px = x.getImageData(0, 0, 2048, 1024).data;
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); texOK = true; paint(); };
  gl.enable(gl.DEPTH_TEST);

  const frame = now => {
    raf = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now;
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr | 0; cv.height = h * dpr | 0; gl.viewport(0, 0, cv.width, cv.height); }
    if (t < 1) { t = Math.min(1, t + dt / 1.6); yaw += (yaw0[to] - yaw) * Math.min(1, dt * 3); tilt += (tilt0[to] - tilt) * Math.min(1, dt * 3); }
    else if (!drag && !still) { if (to === 0 || to === 3) { rest += dt; yaw += vy * dt + (yaw0[to] + Math.sin(rest * .45) * .42 - yaw) * dt * (Math.abs(vy) > .1 ? 0 : .9); } else yaw += dt * (.16 + vy); vy *= .95; }
    const R = Math.min(w * .29, h * .33); pulse[2] += dt;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const at3 = (l, _, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, o * 12); };
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    if (t === 1 && (to !== 2 || texOK)) {
      gl.useProgram(mp); gl.bindBuffer(gl.ARRAY_BUFFER, solid[to][0]); mA.forEach((l, k) => at3(l, 0, k));
      gl.uniform1f(mu.yaw, yaw); gl.uniform1f(mu.tilt, tilt); gl.uniform1f(mu.gloss, .5); gl.uniform2f(mu.sc, 2 * R / w, 2 * R / h); gl.uniform2f(mu.m, mx, my); gl.uniform3f(mu.pu, ...pulse);
      gl.drawArrays(gl.TRIANGLES, 0, solid[to][1]);
    } else {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.enableVertexAttribArray(A.r); gl.vertexAttribPointer(A.r, 1, gl.FLOAT, false, 0, 0);
      [[from, ['pa', 'na', 'ca']], [to, ['pb', 'nb', 'cb']]].forEach(([i, ns]) => { gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]); ns.forEach((n, k) => at3(A[n], 0, k)); });
      gl.uniform1f(u.t, t); gl.uniform1f(u.yaw, yaw); gl.uniform1f(u.tilt, tilt); gl.uniform1f(u.sz, R * .034 * Math.sqrt(46000 / N) * dpr); gl.uniform1f(u.gloss, to === 2 ? .1 : .38);
      gl.uniform2f(u.sc, 2 * R / w, 2 * R / h); gl.uniform2f(u.m, mx, my); gl.uniform3f(u.pu, ...pulse); gl.drawArrays(gl.POINTS, 0, N);
    }
    const show = to === 2 && t === 1, cy = Math.cos(yaw), s = Math.sin(yaw), cx = Math.cos(tilt), sn = Math.sin(tilt);
    for (const [e, p] of tags) {
      const x = cy * p[0] + s * p[2], z0 = cy * p[2] - s * p[0], y = cx * p[1] - sn * z0, z = sn * p[1] + cx * z0;
      e.hidden = !show || z < .4; if (e.hidden) continue; const k = 4.2 / (4.2 - z);
      e.style.transform = `translate(${w / 2 + x * k * R + 12}px,${h / 2 - y * k * R - 13}px)`;
    }
    if (seen && (!still || t < 1 || drag)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  need(0); img.src = window.EARTH;
  /* build the rest one at a time while the page is idle */
  [1, 2, 3].forEach((i, k) => setTimeout(() => need(i), 500 + k * 450));
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }); io.observe(cv);
  const ro = new ResizeObserver(kick); ro.observe(cv);
  const spot = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); kick(); });
  cv.addEventListener('pointermove', e => {
    [mx, my] = spot(e);
    if (drag) { const d = e.clientX - drag[0]; moved += Math.abs(d) + Math.abs(e.clientY - drag[1]); yaw += d * .008; vy = Math.max(-3, Math.min(3, d * .1)); tilt = Math.max(-1, Math.min(1, tilt + (e.clientY - drag[1]) * .006)); drag = [e.clientX, e.clientY]; }
    kick();
  });
  cv.addEventListener('pointerup', e => { if (moved < 6 && !still) { [pulse[0], pulse[1]] = spot(e); pulse[2] = 0; } drag = null; });
  cv.addEventListener('pointercancel', () => { drag = null; });
  cv.addEventListener('pointerleave', () => { mx = my = 9; kick(); });
  window.morphTo = i => {
    if (i === to) return; need(i); from = to; to = i; t = still ? 1 : 0;
    yaw = ((yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; if (still) { yaw = yaw0[i]; tilt = tilt0[i]; } kick();
  };
} else { window.morphTo = () => {}; }
}
