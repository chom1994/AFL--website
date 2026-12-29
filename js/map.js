/* Presentations: a dotted map with routes from Kuala Lumpur, linked to the list. */
{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* name, test on the talk's place, lon, lat, label offset */
const HUB = [['Kuala Lumpur and Selangor', /Kuala Lumpur|Selangor|UiTM|Klang/, 101.7, 3.1, -1, 8], ['Pahang', /Pahang/, 103.3, 3.9, 1, -6], ['Siem Reap', /Siem Reap/, 103.9, 13.4, -1, -8], ['Ho Chi Minh City', /Ho Chi Minh/, 106.7, 10.8, 1, 2], ['Bali', /Bali/, 115.2, -8.4, 1, 0], ['Taiwan', /^Taiwan/, 121.3, 24.6, 1, 4], ['Busan', /Busan/, 129, 35.2, -1, 0], ['Osaka', /Osaka/, 135.5, 34.7, 0, 22], ['Tokyo', /Tokyo/, 139.7, 35.7, 1, 0], ['Niigata', /Niigata/, 139, 37.9, 0, -22], ['London', /London/, -.1, 51.5, 1, 0], ['Putrajaya', /Putrajaya/, 101.7, 2.7, 1, 0], ['Melaka', /Melaka/, 102.2, 2.2, 1, 20], ['Penang', /Penang/, 100.3, 5.4, -1, -14]];
const T = [...CV.talks.map((t, i) => [t, 0, MORE.talkKinds[i]]), ...CV.exhibits.map(t => [t, 1, 'X' + (t[5] || '')])].map(([t, x, k], i) => ({ i, y: t[0], t: t[1], e: t[2], p: t[3], a: t[4], x, k, h: HUB.findIndex(h => h[1].test(t[3] || '')) })).reverse().sort((a, b) => b.y - a.y);
/* 0 all talks, 1 award winners of both kinds, 3 exhibitions, or a year of talks */
const fits = t => year === 3 ? t.x : year === 1 ? t.a : !t.x && (!year || t.y === year);
const hue = ['#5b9dff', '#a78bfa', '#ff7a66', '#ffc24b', '#f472b6'], cv = $('map'), c = cv.getContext('2d');
let year = 0, hub = -1, hot = -1, W = 0, H = 0, S = 1, X0 = 0, Y0 = 0, mx = -999, my = -999, raf = 0;
const G = LANDGRID, bits = atob(G.bits), land = []; for (let r = 0; r < G.rows; r++) for (let k = 0; k < G.cols; k++) { const n = r * G.cols + k; if (bits.charCodeAt(n >> 3) >> (7 - n % 8) & 1) land.push([G.lon + k * G.step, G.lat - r * G.step]); }
const px = (lon, lat) => [X0 + (lon - G.lon) * S, Y0 + (G.lat - lat) * S * 1.12];
/* oral, poster and the rest, as coloured ovals above the list */
let kind = ''; const KIND = { oral: t => /[OB]/.test(t.k), poster: t => /[PB]/.test(t.k), clinic: t => /T/.test(t.k), exhib: t => /X/.test(t.k) }, KN = [['oral', 'Oral'], ['poster', 'Poster'], ['clinic', 'Table clinic'], ['exhib', 'Exhibition or competition']], isKind = t => !kind || KIND[kind](t);
const list = () => T.filter(t => fits(t) && isKind(t) && (hub < 0 || t.h === hub));
const base = () => T.filter(t => fits(t) && isKind(t));

const draw = now => {
  raf = 0; if (!W) return; c.clearRect(0, 0, W, H); const s0 = Math.max(1.3, S * .42);
  for (const p of land) { const [x, y] = px(p[0], p[1]); if (y < -4 || y > H + 4) continue; const d = Math.hypot(x - mx, y - my), k = d < 110 ? (1 - d / 110) ** 2 : 0, s = s0 * (1 + k * 1.3); c.fillStyle = k > .01 ? `rgba(${120 + k * 120 | 0},${150 + k * 90 | 0},${215 + k * 40 | 0},${.38 + k * .62})` : 'rgba(120,138,175,.38)'; const a = k ? (x - mx) / (d + 1) * k * 7 : 0, b = k ? (y - my) / (d + 1) * k * 7 : 0; c.fillRect(x + a - s / 2, y + b - s / 2, s, s); }
  const n = HUB.map((_, i) => base().filter(t => t.h === i).length), O = px(HUB[0][2], HUB[0][3]);
  HUB.forEach((h, i) => {
    if (!n[i]) return; const [x, y] = px(h[2], h[3]), on = hub < 0 && hot < 0 || hub === i || hot === i, col = hue[i % 5];
    if (i > 1 && i < 11) { const l = Math.hypot(x - O[0], y - O[1]), qx = (x + O[0]) / 2, qy = (y + O[1]) / 2 - l * .24; c.strokeStyle = col; c.globalAlpha = on ? .75 : .13; c.lineWidth = hot === i || hub === i ? 1.8 : 1; c.beginPath(); c.moveTo(...O); c.quadraticCurveTo(qx, qy, x, y); c.stroke();
      if (on && !still) for (let k = 0; k < 9; k++) { const f = ((now * .00018 + i * .37) % 1) - k * .012; if (f < 0) continue; const g = 1 - f; c.globalAlpha = 1 - k / 9; c.fillStyle = '#fff'; c.fillRect(g * g * O[0] + 2 * g * f * qx + f * f * x - 1.2, g * g * O[1] + 2 * g * f * qy + f * f * y - 1.2, 2.4, 2.4); } }
    c.globalAlpha = on ? 1 : .25; c.fillStyle = col; c.beginPath(); c.arc(x, y, 2.6 + Math.sqrt(n[i]) * 1.1, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 1; c.globalAlpha *= .5; c.beginPath(); c.arc(x, y, 6 + Math.sqrt(n[i]) * 2.4 + (still ? 0 : Math.sin(now * .002 + i) * 1.2), 0, 7); c.stroke(); c.globalAlpha = 1;
  });
  if (!still) raf = requestAnimationFrame(draw);
};
const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
const place = () => HUB.forEach((h, i) => { const b = $('hubs').children[i]; if (!b || b.hidden) return; const [x, y] = px(h[2], h[3]), w = b.offsetWidth, l = h[4] > 0 ? x + 15 : h[4] < 0 ? x - w - 15 : x - w / 2; b.style.transform = `translate(${Math.max(2, Math.min(W - w - 2, l))}px,${y - 13 + h[5]}px)`; });
const show = () => {
  const r = list(), B = base();
  $('years').innerHTML = [[0, 'All'], [2022, 2022], [2023, 2023], [2024, 2024], [2025, 2025], [2026, 2026], [3, 'Exhibitions'], [1, 'Award winners']].map(([v, t]) => `<button type="button" data-y="${v}" aria-pressed="${v === year}">${v === 3 ? ic('medal') : v === 1 ? ic('trophy') : ''}${t}</button>`).join('');
  $('hubs').innerHTML = HUB.map((h, i) => { const n = B.filter(t => t.h === i).length; return `<button type="button" data-h="${i}" aria-pressed="${hub === i}"${n ? '' : ' hidden'} class="${hub >= 0 && hub !== i ? 'off' : ''}">${h[0]}<small>${n}</small></button>`; }).join('');
  const ex = r.filter(t => t.x).length, pr = r.length - ex, say = [pr && `${pr} ${pr === 1 ? 'presentation' : 'presentations'}`, ex && `${ex} exhibition or competition ${ex === 1 ? 'entry' : 'entries'}`].filter(Boolean).join(' and ');
  $('talk-n').textContent = year === 3 && hub < 0 && !kind ? `${ex} entries: 1 Diamond, 3 Gold, 3 Silver, a 1st Place and a 2nd Place` : `${say}${hub >= 0 ? ' in ' + HUB[hub][0] : ''}`;
  const near = T.filter(t => fits(t) && (hub < 0 || t.h === hub));
  $('talk-list').innerHTML = ovalBar('Filter by type', [['', 'All', '', near.length], ...KN.map(([k, n]) => [k, n, k, near.filter(KIND[k]).length])], kind) + r.map(t => `<li data-h="${t.h}"><span>${t.y}</span><div><p class="ovals">${KN.filter(([k]) => KIND[k](t)).map(([k, n]) => oval(k, n)).join('')}${t.a ? oval(/Diamond/.test(t.a) ? 'dia' : /^(Silver|2nd|Finalist)/.test(t.a) ? 'sil' : 'gold', esc(t.a)) : ''}</p>${esc(t.t)}<p>${esc(t.e)}</p>${t.p ? `<p>${ic('pin')}${esc(t.p)}</p>` : ''}</div></li>`).join('');
  $('talk-list').scrollTop = 0; place(); kick();
};
$('years').onclick = e => { const b = e.target.closest('button'); if (!b) return; year = +b.dataset.y; hub = -1; kind = ''; show(); $('years').querySelector('[aria-pressed=true]').focus(); };
$('talk-list').onclick = e => { const b = e.target.closest('.sf button'); if (!b) return; kind = b.dataset.s; show(); $('talk-list').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); };
$('hubs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.h; hub = hub === i ? -1 : i; show(); $('hubs').children[i].focus(); };
$('hubs').onpointerover = e => { const b = e.target.closest('button'); hot = b ? +b.dataset.h : -1; kick(); }; $('hubs').onpointerout = () => { hot = -1; kick(); };
$('talk-list').onpointerover = e => { const l = e.target.closest('li[data-h]'); hot = l ? +l.dataset.h : -1; kick(); }; $('talk-list').onpointerleave = () => { hot = -1; kick(); };
const box = cv.parentElement; box.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; kick(); }); box.addEventListener('pointerleave', () => { mx = my = -999; kick(); });
const ro = new ResizeObserver(() => { W = cv.clientWidth; H = cv.clientHeight; if (!W) return; const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); S = (W - (W < 500 ? 30 : 58)) / (G.cols * G.step); X0 = 0; Y0 = (H - G.rows * G.step * S * 1.12) / 2; place(); kick(); }); ro.observe(cv);
document.fonts.ready.then(() => { if (W) place(); }); show();
}
