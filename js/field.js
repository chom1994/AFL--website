/* Background: a fixed grid of dots behind every page. Dots swell, colour and lean away as the cursor passes; clicks send a ripple
   and sparks that trace a route from dot to dot, like current on a circuit board. */
{
const cv = document.getElementById('field'), c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, G = 26, RAD = 230;
const COL = [[91, 157, 255], [167, 139, 250], [255, 122, 102], [255, 194, 75]];
let W = 0, H = 0, mx = -999, my = -999, x = -999, y = -999, heat = 0, last = 0, waves = [], sparks = [];
const tint = p => { const k = Math.max(0, Math.min(.999, p)) * 3, i = k | 0, f = k - i; return COL[i].map((v, j) => v + (COL[i + 1][j] - v) * f | 0); };
const draw = now => {
  c.clearRect(0, 0, W, H);
  if (heat > .02) { const t = tint(x / W), g = c.createRadialGradient(x, y, 0, x, y, 340); g.addColorStop(0, `rgba(${t[0]},${t[1]},${t[2]},${.13 * heat})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 340, y - 340, 680, 680); }
  waves = waves.filter(w => now - w[2] < 1500);
  for (let gy = G / 2; gy < H; gy += G) for (let gx = G / 2; gx < W; gx += G) {
    const dx = gx - x, dy = gy - y, d = Math.hypot(dx, dy); let k = d < RAD ? (1 - d / RAD) ** 2 * heat : 0, ox = 0, oy = 0;
    if (k) { ox = dx / (d + 1) * k * 18; oy = dy / (d + 1) * k * 18; }
    for (const w of waves) { const e = (now - w[2]) / 1500, r = Math.hypot(gx - w[0], gy - w[1]), q = Math.exp(-(((r - e * 900) / 60) ** 2)) * (1 - e); if (q > .02) { k = Math.max(k, q * .8); ox += (gx - w[0]) / (r + 1) * q * 12; oy += (gy - w[1]) / (r + 1) * q * 12; } }
    const amb = still ? .5 : .5 + .5 * Math.sin(gx * .006 + gy * .009 + now * .00035), s = 1.1 + k * 2.6;
    if (k > .02) { const t = tint((gx + ox) / W); c.fillStyle = `rgba(${t[0]},${t[1]},${t[2]},${.2 + k * .8})`; } else c.fillStyle = `rgba(255,255,255,${.06 + amb * .1})`;
    c.fillRect(gx + ox - s / 2, gy + oy - s / 2, s, s);
  }
};
const spark = (a, b) => { const X = Math.round((a - G / 2) / G), Y = Math.round((b - G / 2) / G), q = performance.now(); for (let i = 0; i < 6; i++) { let d = i % 4, px = X, py = Y; const p = [[px, py]]; for (let s = 0; s < 8 + Math.random() * 8; s++) { if (s && Math.random() < .42) d = (d + (Math.random() < .5 ? 1 : 3)) % 4; px += [1, 0, -1, 0][d]; py += [0, 1, 0, -1][d]; p.push([px, py]); } sparks.push({ p, q: q + i * 40, c: COL[i % 4] }); } if (sparks.length > 24) sparks.splice(0, 6); };
const trace = now => { sparks = sparks.filter(s => now - s.q < s.p.length * 48 + 900); c.lineWidth = 1.2; for (const s of sparks) { const t = (now - s.q) / 48; if (t < 0) continue; const n = Math.min(t, s.p.length - 1), k = n | 0, f = n - k, at = i => [s.p[i][0] * G + G / 2, s.p[i][1] * G + G / 2], fade = Math.max(0, 1 - Math.max(0, t - s.p.length) * 48 / 900), [r, g, b] = s.c; c.strokeStyle = `rgba(${r},${g},${b},${.65 * fade})`; c.beginPath(); c.moveTo(...at(0)); for (let i = 1; i <= k; i++) c.lineTo(...at(i)); const A = at(k), B = at(Math.min(k + 1, s.p.length - 1)), hx = A[0] + (B[0] - A[0]) * f, hy = A[1] + (B[1] - A[1]) * f; c.lineTo(hx, hy); c.stroke(); c.fillStyle = `rgba(${r},${g},${b},${fade})`; for (let i = 0; i <= k; i++) { const q = at(i); c.fillRect(q[0] - 1.6, q[1] - 1.6, 3.2, 3.2); } c.fillStyle = `rgba(255,255,255,${fade})`; c.beginPath(); c.arc(hx, hy, 2.6, 0, 7); c.fill(); } };
/* if the page runs slowly here, drop the blur behind the glass panels and keep the rest */
let pf = 0, fr = 0, slow = 0; const watch = now => { const d = now - pf; pf = now; if (d > 250 || document.documentElement.dataset.lite) { fr = slow = 0; return; } fr++; if (d > 24) slow++; if (fr === 45) { if (slow > 20) document.documentElement.dataset.lite = '1'; fr = slow = 0; } };
const loop = now => { requestAnimationFrame(loop); if (document.hidden) return; watch(now); const busy = heat > .02 || waves.length || sparks.length; if (!busy && now - last < 50) return; last = now; x += (mx - x) * .16; y += (my - y) * .16; heat += ((mx > -900 ? 1 : 0) - heat) * .08; draw(now); trace(now); };
const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); if (still) draw(0); };
addEventListener('resize', size); size();
if (!still) {
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (mx < -900) { x = e.clientX; y = e.clientY; } mx = e.clientX; my = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mx = my = -999; heat = 0; });
  window.ripple = (a, b) => { waves.push([a, b, performance.now()]); if (waves.length > 4) waves.shift(); };
  addEventListener('pointerdown', e => { ripple(e.clientX, e.clientY); if (!e.target.closest('button,a,input,label,.card,.name,dialog,header,footer')) spark(e.clientX, e.clientY); }, { passive: true }); requestAnimationFrame(loop);
}
}
