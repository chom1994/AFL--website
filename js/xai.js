/* Explainable caries risk: a concept demo. The model's weights are invented; the explanation uses exact Shapley values,
   worked out by trying every combination of findings against a set of made-up comparison patients. */
{
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* key, label, min, max, step, unit, words when it raises risk, words when it lowers risk */
const F = [
  ['sugar', 'Sugary snacks or drinks a day', 0, 6, 1, '', 'frequent sugar', 'little sugar'],
  ['plaque', 'Plaque score', 0, 100, 5, '%', 'heavy plaque', 'low plaque'],
  ['saliva', 'Saliva flow, ml a minute', .2, 2, .1, '', 'a dry mouth', 'good saliva flow'],
  ['brush', 'Brushing times a day', 0, 3, 1, '', 'too little brushing', 'regular brushing'],
  ['fluoride', 'Fluoride toothpaste', 0, 1, 1, 'yn', 'no fluoride', 'fluoride toothpaste'],
  ['visit', 'Regular dental visits', 0, 1, 1, 'yn', 'irregular dental visits', 'regular dental visits']
];
const IC = ['candy', 'bug', 'drops', 'brush', 'shield', 'calendar'];
const PRE = { 'Sweet tooth': [5, 65, 1.2, 1, 1, 0], 'Dry mouth': [2, 40, .3, 2, 1, 1], 'Well protected': [1, 15, 1.5, 2, 1, 1] };
const risk = x => 1 / (1 + Math.exp(-(-1.15 + .27 * x[0] + .012 * x[1] + .0045 * x[0] * x[1] + 2.6 * Math.max(0, .9 - x[2]) - .5 * x[3] - .75 * x[4] - .35 * x[5])));
const BG = Array.from({ length: 32 }, (_, i) => [i * 3 % 6, 10 + i * 37 % 75, .4 + (i * 7 % 15) / 10, [1, 2, 2, 3][i % 4], i % 5 ? 1 : 0, i % 3 ? 1 : 0]);
const fact = [1, 1, 2, 6, 24, 120, 720];
const explain = x => {
  const n = F.length, v = Array.from({ length: 1 << n }, (_, s) => BG.reduce((a, b) => a + risk(x.map((q, i) => s >> i & 1 ? q : b[i])), 0) / BG.length);
  return [v[0], x.map((_, i) => { let p = 0; for (let s = 0; s < 1 << n; s++) if (!(s >> i & 1)) { let k = 0; for (let j = 0; j < n; j++) k += s >> j & 1; p += fact[k] * fact[n - k - 1] / fact[n] * (v[s | 1 << i] - v[s]); } return p; })];
};
let x = [...PRE['Sweet tooth']];
const show = (i, v) => F[i][5] === 'yn' ? (v ? 'Yes' : 'No') : i === 2 ? v.toFixed(1) : v + F[i][5];
$('x-in').innerHTML = F.map((f, i) => f[5] === 'yn' ? `<label class="tog" for="x-${f[0]}"><span>${ic(IC[i])}${f[1]}</span><input type="checkbox" id="x-${f[0]}" data-i="${i}"></label>` : `<div><label for="x-${f[0]}"><span>${ic(IC[i])}${f[1]}</span> <output id="xo-${f[0]}"></output></label><input type="range" id="x-${f[0]}" data-i="${i}" min="${f[2]}" max="${f[3]}" step="${f[4]}"></div>`).join('');
$('x-pre').innerHTML = Object.keys(PRE).map(k => `<button type="button" class="line">${k}</button>`).join('');
$('x-bars').innerHTML = F.map((f, i) => `<div class="xb" id="xb-${i}"><span></span><i><u></u></i><b></b></div>`).join('');
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
const draw = () => {
  const p = risk(x), [base, phi] = explain(x), lvl = p < .33 ? 'Low' : p < .66 ? 'Moderate' : 'High', top = Math.max(.12, ...phi.map(Math.abs)), rank = phi.map((_, i) => i).sort((a, b) => Math.abs(phi[b]) - Math.abs(phi[a]));
  F.forEach((f, i) => { const e = $('x-' + f[0]); if (f[5] === 'yn') e.checked = !!x[i]; else { e.value = x[i]; $('xo-' + f[0]).textContent = show(i, x[i]); } });
  $('x-lvl').textContent = lvl + ' risk'; $('x-lvl').className = lvl; $('x-pin').style.left = clamp(p * 100, 1, 99) + '%';
  rank.forEach((i, r) => { const e = $('xb-' + i), v = phi[i], w = Math.abs(v) / top * 50; e.style.order = r; e.className = 'xb ' + (v >= 0 ? 'up' : 'down'); e.children[0].textContent = F[i][5] === 'yn' ? `${F[i][1]}: ${show(i, x[i]).toLowerCase()}` : `${F[i][1].split(/ a day|, ml/)[0]}: ${show(i, x[i])}`; const u = e.querySelector('u'); u.style.width = w + '%'; u.style.left = (v >= 0 ? 50 : 50 - w) + '%'; const n = Math.round(v * 100); e.children[2].textContent = (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); });
  const up = rank.filter(i => phi[i] > .03).slice(0, 2).map(i => F[i][6]), dn = rank.filter(i => phi[i] < -.03).slice(0, 2).map(i => F[i][7]);
  const say = lvl === 'Low' ? [dn, 'helped by', up, 'Watch'] : [up, 'mainly because of', dn, 'Working in this patient’s favour:'];
  $('x-say').textContent = `“${lvl} risk${say[0].length ? `, ${say[1]} ${list(say[0])}` : ''}.${say[2].length ? ` ${say[3]} ${list(say[2])}.` : ''}”`;
};
$('x-in').oninput = e => { const i = +e.target.dataset.i; x[i] = F[i][5] === 'yn' ? +e.target.checked : +e.target.value; draw(); };
$('x-pre').onclick = e => { const b = e.target.closest('button'); if (b) { x = [...PRE[b.textContent]]; draw(); } };
draw();
window.XAI = { risk, explain, BG };
}
