/* AI lab: trains the network in net.js live and shows how it does at two clinics. */
{
const $ = id => document.getElementById(id), { Net, xray, score, S } = DecayNet, TOTAL = 2400;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tests = [0, 1].map(c => Array.from({ length: 100 }, (_, i) => [xray(c, i % 2), i % 2]));
let net, log, run = 0;

[0, 1].forEach(c => { for (let i = 0; i < 8; i++) {
  const box = document.createElement('div'), cv = document.createElement('canvas'), x = cv.getContext('2d'), im = x.createImageData(S, S);
  cv.width = cv.height = S; tests[c][i][0].forEach((v, k) => { const g = Math.max(0, Math.min(255, v * 270)); im.data.set([g * .95, g * .98, g, 255], k * 4); });
  x.putImageData(im, 0, 0); box.append(cv); $('f' + c).append(box);
} });

const curve = () => {
  if (!$('curve').clientWidth) return;
  const w = $('curve').clientWidth, h = $('curve').clientHeight, l = 44, X = n => l + n / TOTAL * (w - l - 4), Y = a => 12 + (1 - a) / .7 * (h - 44);
  const line = (k, col) => `<path d="${log.map((p, i) => `${i ? 'L' : 'M'}${X(p[2]).toFixed(1)} ${Y(Math.max(.3, p[k])).toFixed(1)}`).join('')}" fill="none" stroke="${col}" stroke-width="2.500" stroke-linejoin="round"/>`;
  const e = log[log.length - 1], ys = [Y(e[0]) + 22, Y(Math.max(.3, e[1])) + 22]; if (Math.abs(ys[0] - ys[1]) < 20) ys[1] = ys[0] + 20;
  $('curve').innerHTML = [1, .5].map(a => `<path d="M${l} ${Y(a)}H${w}" stroke="var(--line)"/><text x="0" y="${Y(a) + 5}">${a * 100}%</text>`).join('')
    + `<text x="${l}" y="${h - 4}">0 images</text><text x="${w}" y="${h - 4}" text-anchor="end">${TOTAL} images seen</text>`
    + line(0, 'var(--mint)') + line(1, 'var(--acc)')
    + (log.length > 6 ? `<text x="${w - 4}" y="${ys[0]}" text-anchor="end" style="fill:var(--mint)">City hospital</text><text x="${w - 4}" y="${ys[1]}" text-anchor="end" style="fill:var(--acc)">Rural clinic</text>` : '');
};
const show = done => {
  const [a, b] = tests.map(t => score(net, t)); log.push([a, b, net.seen]); curve();
  [a, b].forEach((v, c) => { $('acc' + c).textContent = Math.round(v * 100) + '%'; [...$('f' + c).children].forEach((d, i) => d.classList.toggle('bad', (net.run(tests[c][i][0]) > .5) !== !!tests[c][i][1])); });
  if (!done) return;
  const m = +$('mix').value, B = Math.round(b * 100), gap = Math.round((a - b) * 100);
  $('lesson').textContent = gap > 25 ? `It looks excellent at the city hospital. At the rural clinic it is right ${B}% of the time${B <= 60 ? ', about as good as a coin toss' : ''}. Reporting one overall score would hide that.`
    : gap > 4 ? `The rural clinic is still ${gap} points behind. Try giving the network more of its images.`
    : m ? `With ${m}% of its training images from the rural clinic, the network serves both. Fairness here came from the data, not a cleverer algorithm.` : 'Both clinics scored alike this time. Train again to see how fragile that is.';
};
const batch = n => { const m = $('mix').value / 100; for (let i = 0; i < n; i++) { const y = Math.random() < .5 ? 1 : 0; net.learn(xray(Math.random() < m ? 1 : 0, y), y); } };
const start = instant => {
  const id = ++run; net = new Net(); log = []; $('mix-o').textContent = $('mix').value + '%'; show();
  if (instant || still) { while (net.seen < TOTAL) { batch(60); show(net.seen >= TOTAL); } return; }
  $('lesson').textContent = 'Training…';
  const tick = () => { if (id !== run) return; batch(15); if (net.seen % 60 === 0) show(net.seen >= TOTAL); if (net.seen < TOTAL) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
$('mix').oninput = () => start(); $('train').onclick = () => start();
start(true);
const ro = new ResizeObserver(curve); ro.observe($('curve'));
}
