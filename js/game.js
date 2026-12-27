/* Sugar rush: catch sugar on the toothbrush, fluoride repairs teeth. */
{
const $ = id => document.getElementById(id), cv = $('arena'), c = cv.getContext('2d'), M = 7, LEN = 45;
let W = 0, H = 0, x = .5, hp = Array(M).fill(3), items = [], puffs = [], score = 0, time = LEN, on = false, keys = {}, last = 0, next = 0, best = 0;
try { best = +localStorage.getItem('sugar-best') || 0; } catch {}
$('best').textContent = best;
const tw = () => W / M, top = () => H - Math.min(120, W / M * 1.25);
const rr = (a, b, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, b, w, h, r); c.fill(); };
const brushW = () => Math.max(84, Math.min(150, W * .16));

function tooth(i) {
  const w = tw(), a = i * w + w * .06, b = top(), v = w * .88, h = H - b, s = hp[i];
  c.save(); c.beginPath(); c.moveTo(a, H); c.lineTo(a, b + h * .3); c.bezierCurveTo(a, b - h * .08, a + v * .4, b - h * .02, a + v / 2, b + h * .08); c.bezierCurveTo(a + v * .6, b - h * .02, a + v, b - h * .08, a + v, b + h * .3); c.lineTo(a + v, H); c.closePath(); c.clip();
  c.fillStyle = ['#8a6f5c', '#e6d3a8', '#f7efda', '#fff'][s]; c.fillRect(a, b - 10, v, h + 10);
  c.fillStyle = ['#6b5344', '#cfb987', '#e2dabf', '#d3ebe8'][s]; c.fillRect(a + v * .78, b - 10, v * .22, h + 10);
  if (s < 3) { c.fillStyle = '#4d2f23'; for (let k = 0; k < 3 - s; k++) { c.beginPath(); c.ellipse(a + v * (.3 + .22 * k), b + h * (.3 + .13 * (k % 2)), v * .1, v * .075, 0, 0, 7); c.fill(); } }
  c.restore();
  c.strokeStyle = '#4d0a26'; c.lineWidth = Math.max(2, w * .025); c.lineCap = 'round';
  const m = a + v / 2, y = b + h * .6; c.beginPath();
  if (s) { c.moveTo(m - v * .16, y); c.lineTo(m - v * .16, y + 4); c.moveTo(m + v * .16, y); c.lineTo(m + v * .16, y + 4); c.moveTo(m - v * .08, y + (s > 1 ? 7 : 11)); c.quadraticCurveTo(m, y + (s > 1 ? 14 : 5), m + v * .08, y + (s > 1 ? 7 : 11)); }
  else for (const q of [-1, 1]) { const e = m + q * v * .16; c.moveTo(e - 4, y - 2); c.lineTo(e + 4, y + 6); c.moveTo(e + 4, y - 2); c.lineTo(e - 4, y + 6); }
  c.stroke();
}
function draw() {
  c.clearRect(0, 0, W, H); c.fillStyle = '#ffd9e6'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ffc2d7'; c.beginPath(); c.ellipse(W / 2, H * 1.02, W * .62, H * .72, 0, 0, 7); c.fill();
  c.fillStyle = '#ffadc9'; c.beginPath(); c.ellipse(W / 2, H * 1.05, W * .46, H * .5, 0, 0, 7); c.fill();
  for (let i = 0; i < M; i++) tooth(i);
  c.fillStyle = '#e4487f'; c.beginPath(); c.moveTo(0, H); for (let i = 0; i < M; i++) c.quadraticCurveTo((i + .5) * tw(), H - 32, (i + 1) * tw(), H - 6); c.lineTo(W, H); c.fill();
  for (const o of items) {
    c.save(); c.translate(o.x * W, o.y);
    if (o.f) { c.fillStyle = '#1487c9'; c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(20, 4, 14, 17, 0, 17); c.bezierCurveTo(-14, 17, -20, 4, 0, -20); c.fill(); c.fillStyle = '#fff'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.fillText('F', 0, 9); }
    else { c.rotate(o.r); rr(-15, -15, 30, 30, 5, '#fff'); rr(7, -15, 8, 30, 4, '#e3c4d0'); c.fillStyle = '#e3c4d0'; for (const [a, b] of [[-8, -7], [0, 1], [-7, 8], [1, -9]]) c.fillRect(a, b, 3, 3); }
    c.restore();
  }
  const b = brushW(), a = x * W - b / 2, y = top() - 46;
  rr(a + b * .55, y - 13, W, 13, 6, '#0a4a4c'); rr(a, y - 15, b, 16, 7, '#0a4a4c'); rr(a + 4, y - 15, b - 8, 5, 3, '#3a8f8b');
  for (let i = 0; i < 7; i++) rr(a + 6 + i * (b - 12) / 7, y - 33, (b - 12) / 7 - 2, 19, 3, i % 2 ? '#fff' : '#f0337c');
  for (const p of puffs) { c.globalAlpha = p.l; c.fillStyle = p.c; for (let k = 0; k < 6; k++) { const q = k * 1.05; c.beginPath(); c.arc(p.x + Math.cos(q) * (1 - p.l) * 44, p.y + Math.sin(q) * (1 - p.l) * 44, 6 * p.l + 1, 0, 7); c.fill(); } } c.globalAlpha = 1;
}
function end() {
  on = false; const ok = hp.filter(Boolean).length, won = time <= 0;
  let rec = score > best; if (rec) { best = score; $('best').textContent = best; try { localStorage.setItem('sugar-best', best); } catch {} }
  $('msg').textContent = `${won ? `Time! You kept ${ok} of ${M} teeth` : 'Too much sugar got through'}, with ${score} points${rec ? ', your best yet' : ''}. In real life: brush twice a day with fluoride toothpaste, and keep sugar to mealtimes.`;
  $('play').textContent = 'Play again'; $('over').hidden = false;
}
function step(now) {
  const dt = Math.min(.04, (now - last) / 1000); last = now;
  if (on) {
    time -= dt; next -= dt; const hard = 1 - time / LEN;
    x = Math.max(.04, Math.min(.96, x + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 1.1));
    if (next <= 0) { next = .85 - hard * .45; items.push({ x: .06 + Math.random() * .88, y: -20, r: Math.random() * 6, v: H * (.3 + hard * .32) * (.85 + Math.random() * .3), f: Math.random() < .13 }); }
    const y = top() - 72, b = brushW();
    items = items.filter(o => {
      const was = o.y; o.y += o.v * dt; o.r += dt * 2;
      if (o.y > y && was < y + 34 && Math.abs(o.x * W - x * W) < b / 2 + 13) {
        puffs.push({ x: o.x * W, y: o.y, l: 1, c: o.f ? '#1487c9' : '#fff' });
        if (o.f) { const m = Math.min(...hp); if (m < 3) hp[hp.indexOf(m)]++; score += 5; } else score += 10; return false;
      }
      if (o.y > top() + 14) { const i = Math.min(M - 1, o.x * M | 0); if (!o.f) hp[i] = Math.max(0, hp[i] - 1); puffs.push({ x: o.x * W, y: o.y, l: 1, c: o.f ? '#1487c9' : '#7a3b22' }); return false; }
      return true;
    });
    $('score').textContent = score; $('time').textContent = Math.max(0, Math.ceil(time));
    if (time <= 0 || hp.filter(h => !h).length >= 3) end();
  }
  puffs = puffs.filter(p => (p.l -= dt * 2.2) > 0); draw();
  if (on || puffs.length) requestAnimationFrame(step);
}
const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); draw(); };
const ro = new ResizeObserver(size); ro.observe(cv);
cv.onpointermove = cv.onpointerdown = e => { const b = cv.getBoundingClientRect(); x = Math.max(.04, Math.min(.96, (e.clientX - b.left) / b.width)); if (!on) draw(); };
cv.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { keys[e.key] = true; e.preventDefault(); } };
cv.onkeyup = e => { keys[e.key] = false; }; cv.onblur = () => { keys = {}; };
$('play').onclick = () => { if (on) return; hp = Array(M).fill(3); items = []; puffs = []; score = 0; time = LEN; next = .3; on = true; keys = {}; $('over').hidden = true; cv.focus({ preventScroll: true }); last = performance.now(); requestAnimationFrame(step); };
}
