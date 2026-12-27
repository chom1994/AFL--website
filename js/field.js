/* Background: a fixed grid of dots behind every page. Dots swell, colour and lean away as the cursor passes; clicks send a ripple. */
{
const cv = document.getElementById('field'), c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, G = 26, RAD = 230;
const COL = [[91, 157, 255], [167, 139, 250], [255, 122, 102], [255, 194, 75]];
let W = 0, H = 0, mx = -999, my = -999, x = -999, y = -999, heat = 0, last = 0, waves = [];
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
const loop = now => { requestAnimationFrame(loop); if (document.hidden) return; const busy = heat > .02 || waves.length; if (!busy && now - last < 50) return; last = now; x += (mx - x) * .16; y += (my - y) * .16; heat += ((mx > -900 ? 1 : 0) - heat) * .08; draw(now); };
const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); if (still) draw(0); };
addEventListener('resize', size); size();
if (!still) {
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (mx < -900) { x = e.clientX; y = e.clientY; } mx = e.clientX; my = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mx = my = -999; heat = 0; });
  window.ripple = (a, b) => { waves.push([a, b, performance.now()]); if (waves.length > 4) waves.shift(); };
  addEventListener('pointerdown', e => ripple(e.clientX, e.clientY), { passive: true }); requestAnimationFrame(loop);
}
}
