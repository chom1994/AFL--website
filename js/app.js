{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---- hero buttons ---- */
let auto = 0;
const pick = i => {
  morphTo(i); const s = CV.shapes[i];
  [...$('morph').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('cap').innerHTML = `${esc(s.text)}<br><a href="${s.to}"${s.topic ? ` data-topic="${s.topic}"` : ''}>${esc(s.link)}</a>`;
};
$('morph').innerHTML = CV.shapes.map(s => `<button type="button">${esc(s.name)}</button>`).join('');
$('morph').onclick = e => { const i = [...$('morph').children].indexOf(e.target.closest('button')); if (i >= 0) pick(i); };
$('cap').onclick = e => { const k = e.target.dataset.topic; if (k) { topic = CV.topics.indexOf(k); $('q').value = ''; papers(); } };
pick(0);

/* ---- dental chart ---- */
/* FDI numbers, clockwise from upper right wisdom tooth; talks run in the same order, oldest first. */
const FDI = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 38, 37, 36, 35, 34, 33, 32, 31, 41, 42, 43, 44, 45, 46, 47, 48];
const names = ['', 'central incisor', 'lateral incisor', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar', 'wisdom tooth'];
const size = [0, [21, 13], [18, 13], [18, 17], [18, 22], [19, 23], [28, 27], [27, 27], [24, 24]];
const nameOf = f => `${(f / 10 | 0) < 3 ? 'Upper' : 'Lower'} ${[1, 4].includes(f / 10 | 0) ? 'right' : 'left'} ${names[f % 10]}`;
/* place teeth edge to edge along a half ellipse */
const arch = (list, up) => {
  const A = 178, B = up ? 246 : 232, cy = up ? 296 : 344, pts = []; let len = 0;
  for (let i = 0; i <= 600; i++) { const a = Math.PI * (1 - i / 600), x = 260 + A * Math.cos(a), y = cy - (up ? 1 : -1) * B * Math.sin(a); if (i) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); pts.push([x, y, len]); }
  const tot = list.reduce((s, f) => s + size[f % 10][0] * 2, 0); let run = 0;
  return list.map(f => {
    const w = size[f % 10][0] * 2, at = (run + w / 2) / tot * len; run += w;
    const i = Math.max(1, pts.findIndex(p => p[2] >= at)), p = pts[i], q = pts[i - 1];
    return { f, x: p[0], y: p[1], w: w / 2 * len / tot * .94, d: size[f % 10][1], r: Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI };
  });
};
const spots = [...arch(FDI.slice(0, 16), true), ...arch([...FDI.slice(16)].reverse(), false).reverse()];
const blob = (w, h, n) => { let d = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, k = n > 5 ? 1 + .05 * Math.cos(4 * a + Math.PI) : 1, c = Math.cos(a), s = Math.sin(a), e = n > 5 ? .6 : n > 3 ? .8 : .85; d += `${i ? 'L' : 'M'}${(Math.sign(c) * Math.abs(c) ** e * w * k).toFixed(1)} ${(Math.sign(s) * Math.abs(s) ** e * h * k).toFixed(1)}`; } return d + 'Z'; };
const groove = (w, h, n) => n > 5 ? `M${-w * .55} 0Q0 ${h * .2} ${w * .55} 0M0 ${-h * .55}Q${w * .15} 0 0 ${h * .55}` : n > 3 ? `M${-w * .4} 0Q0 ${h * .2} ${w * .4} 0` : `M${-w * .45} ${h * .1}H${w * .45}`;
$('mouth').innerHTML = spots.map((s, i) => {
  const n = s.f % 10, t = CV.talks[i], a = Math.atan2(s.y - 320, (s.x - 260) * 1.25), nx = Math.cos(s.r * Math.PI / 180 + Math.PI / 2), ny = Math.sin(s.r * Math.PI / 180 + Math.PI / 2);
  const side = (nx * (s.x - 260) + ny * (s.y - 320)) < 0 ? 1 : -1, k = (s.d + 15) * side;
  return `<g data-i="${i}" class="${t[4] ? 'w' : ''}" role="button" tabindex="${i === 31 ? 0 : -1}" aria-label="${s.f}, ${esc(t[1])}, ${t[0]}${t[4] ? ', award winner' : ''}"><g transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.r.toFixed(1)})"><path class="t" d="${blob(s.w, s.d, n)}"/><path class="f" d="${groove(s.w, s.d, n)}"/></g><text x="${(s.x + nx * k).toFixed(1)}" y="${(s.y + ny * k).toFixed(1)}">${s.f}</text></g>`;
}).join('');
const teeth = [...document.querySelectorAll('#mouth > g')];
let cur = 31;
const exam = (i, focus) => {
  cur = (i + 32) % 32; const t = CV.talks[cur], f = spots[cur].f;
  teeth.forEach((g, k) => { g.classList.toggle('on', k === cur); g.tabIndex = k === cur ? 0 : -1; });
  $('exam').innerHTML = `<p>Tooth ${f}, ${nameOf(f).toLowerCase()}</p><h3>${esc(t[1])}</h3>${t[4] ? `<span class="aw">${esc(t[4])}</span>` : ''}<p>${esc(t[2])}<br>${t[3] ? esc(t[3]) + ', ' : ''}${t[0]}</p><div class="row"><button type="button" class="line" data-d="-1">Earlier</button><button type="button" class="line" data-d="1">Later</button><button type="button" data-w="1">Next award</button></div>`;
  if (focus) teeth[cur].focus();
};
$('mouth').onclick = e => { const g = e.target.closest('[data-i]'); if (g) exam(+g.dataset.i); };
$('mouth').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (d) { e.preventDefault(); exam(cur + d, true); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); exam(+e.target.dataset.i); }
};
$('exam').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const key = b.dataset.w ? '[data-w]' : `[data-d="${b.dataset.d}"]`;
  if (b.dataset.w) { let i = cur; do i = (i + 1) % 32; while (!CV.talks[i][4]); exam(i); } else exam(cur + +b.dataset.d);
  $('exam').querySelector(key).focus({ preventScroll: true });
};
exam(31);

/* ---- prevention budget: illustrative numbers only ---- */
/* name, note, effect per coin in the better-off town, and in the underserved town */
const P = [['Fluoride in the water', 'Reaches every home on the supply', .07, .08], ['Brushing at school', 'Daily, supervised, with fluoride toothpaste', .05, .1], ['Social media campaign', 'Mostly heard by those already listening', .08, .02], ['Mobile dental clinic', 'Goes where there is no dentist', .005, .13]];
let coins = [0, 0, 0, 0];
const T = 'M10 3C13 0 18 2 17 8 16 12 15 18 13 18S11 13 10 13 9 18 7 18 4 12 3 8C2 2 7 0 10 3Z';
/* a fixed scatter, so the same child is always the next to be spared */
const order = [...Array(100).keys()].map(i => [i, (i * 61 + 17) % 100]);
for (const id of ['ta', 'tb']) $(id).innerHTML = `<defs><path id="${id}k" d="${T}"/></defs>` + order.map(([i]) => `<use href="#${id}k" x="${i % 10 * 20}" y="${(i / 10 | 0) * 20}"/>`).join('');
$('progs').innerHTML = P.map((p, i) => `<div class="prog"><h3>${p[0]}</h3><p>${p[1]}</p><div><button type="button" data-i="${i}" data-d="-1" aria-label="Remove a coin from ${p[0]}">−</button><output id="c${i}"></output><button type="button" data-i="${i}" data-d="1" aria-label="Add a coin to ${p[0]}">+</button></div></div>`).join('');
const sim = () => {
  const used = coins.reduce((a, b) => a + b, 0), left = 10 - used;
  const [a, b] = [[28, 2], [64, 3]].map(([base, k]) => Math.round(P.reduce((r, p, i) => r * Math.pow(1 - p[k], Math.pow(coins[i], .85)), base)));
  $('purse').innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < left ? 'y' : ''}"></i>`).join('');
  $('left').textContent = left === 1 ? '1 coin left' : `${left} coins left`;
  coins.forEach((c, i) => { $('c' + i).textContent = c; });
  document.querySelectorAll('#progs button').forEach(x => { x.disabled = x.dataset.d === '1' ? !left : !coins[x.dataset.i]; });
  [['ta', a, 'ra'], ['tb', b, 'rb']].forEach(([s, n, r]) => { $(r).textContent = n; $(s).querySelectorAll('use').forEach((e, i) => e.classList.toggle('d', order[i][1] < n)); });
  const saved = 92 - a - b, gap = b - a;
  $('verdict').textContent = !used ? 'Before you spend anything, the gap between the towns is 36 children. Add a coin to begin.'
    : `${saved} fewer children with decay, and the gap has ${gap < 36 ? 'narrowed' : gap > 36 ? 'widened' : 'stayed'} ${gap === 36 ? 'at' : 'from 36 to'} ${gap}. ` + (left ? '' : gap > 30 ? 'Overall health improved while the inequality barely moved. That is a common trap in health promotion.' : gap <= 8 ? 'You put more where the need was greater. Public health calls that proportionate universalism.' : 'A balanced plan. Could you close the gap further?');
};
$('progs').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; coins[b.dataset.i] += +b.dataset.d; sim(); };
$('p-even').onclick = () => { coins = [3, 3, 2, 2]; sim(); }; $('p-gap').onclick = () => { coins = [2, 4, 0, 4]; sim(); }; $('p-reset').onclick = () => { coins = [0, 0, 0, 0]; sim(); };
coins = [0, 0, 6, 0]; sim();

/* ---- worlds ---- */
const mol = (x, y, s, f = '#fff', sh = '#bfe3e0') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${T}" fill="${f}"/><path d="M14 1.6C17 2 17.500 5 17 8 16 12 15 18 13 18 14 13 15.500 7 14 1.600Z" fill="${sh}"/></g>`;
const cube = (x, y, s, a, b, c) => `<path d="M${x} ${y}l${s} ${-s / 2} ${s} ${s / 2} ${-s} ${s / 2}z" fill="${a}"/><path d="M${x} ${y}v${s}l${s} ${s / 2}v${-s}z" fill="${b}"/><path d="M${x + 2 * s} ${y}v${s}l${-s} ${s / 2}v${-s}z" fill="${c}"/>`;
const art = {
  'Dentalox Universe': `<rect width="400" height="300" fill="#f0337c"/><circle cx="310" cy="80" r="46" fill="#ffd1e1"/><ellipse cx="310" cy="80" rx="84" ry="15" fill="none" stroke="#fff" stroke-width="7" transform="rotate(-18 310 80)"/><path d="M0 230Q110 170 220 220T400 200V300H0Z" fill="#b30f50"/>${mol(80, 60, 10)}<circle cx="162" cy="126" r="7" fill="#08292b"/><circle cx="200" cy="126" r="7" fill="#08292b"/><path d="M166 146q15 14 30 0" fill="none" stroke="#08292b" stroke-width="5" stroke-linecap="round"/><path d="M40 60l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM360 170l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fff"/>`,
  MetaCarioBlox: `<rect width="400" height="300" fill="#8edbd0"/>${cube(20, 210, 60, '#e9fffb', '#4fb3a7', '#2e8c82')}${cube(140, 210, 60, '#e9fffb', '#4fb3a7', '#2e8c82')}${cube(260, 210, 60, '#e9fffb', '#4fb3a7', '#2e8c82')}${cube(80, 180, 60, '#fff', '#c9e8e4', '#9fcdc8')}${cube(200, 180, 60, '#fff', '#c9e8e4', '#9fcdc8')}${cube(80, 120, 60, '#fff', '#c9e8e4', '#9fcdc8')}${cube(200, 120, 60, '#ffb0cb', '#f0337c', '#b30f50')}${cube(140, 90, 60, '#fff', '#c9e8e4', '#9fcdc8')}`,
  'Meta-OHE': `<rect width="400" height="300" fill="#ffd1e1"/><path d="M0 200H400V300H0Z" fill="#f79abb"/><path d="M70 130Q200 20 330 130" fill="none" stroke="#08292b" stroke-width="22"/><rect x="70" y="105" width="260" height="120" rx="48" fill="#0a4a4c"/><path d="M200 105H282a48 48 0 0 1 48 48v24a48 48 0 0 1-48 48H200Z" fill="#073638"/><rect x="92" y="124" width="216" height="80" rx="36" fill="#8edbd0"/>${mol(112, 130, 3.4)}${mol(166, 130, 3.4, '#f0337c', '#b30f50')}${mol(220, 130, 3.4)}`
};
$('worlds').innerHTML = CV.builds.map(b => { const a = b[5] ? `<a href="${esc(b[5])}" target="_blank" rel="noopener">${esc(b[6])}</a>` : '', g = b[4] ? `<p class="g">${esc(b[4])}</p>` : '';
  return `<article class="world${art[b[0]] ? '' : ' s'}">${art[b[0]] ? `<svg viewBox="0 0 400 300" aria-hidden="true">${art[b[0]]}</svg>` : ''}<h3>${esc(b[0])}</h3><p>${esc(b[3])}</p><p>${esc(b[2])}, ${b[1]}</p>${g}${a}</article>`; }).join('');

/* ---- papers ---- */
let topic = -1;
const papers = () => {
  const q = $('q').value.trim().toLowerCase();
  $('topics').innerHTML = ['All', ...CV.topics].map((t, i) => `<button type="button" aria-pressed="${i - 1 === topic}">${t} ${i ? CV.papers.filter(p => p[6].includes(i - 1)).length : 22}</button>`).join('');
  const r = CV.papers.filter(p => (topic < 0 || p[6].includes(topic)) && (!q || (p[1] + p[2] + p[0]).toLowerCase().includes(q)));
  $('count').textContent = r.length ? `Showing ${r.length} of 22. Highlighted papers are in top-quartile journals.` : 'No papers match. Try a shorter word or choose All.';
  $('list').innerHTML = r.map(p => `<li class="${/Q1/.test(p[4]) ? 'q1' : ''}"><span class="yr">${p[0]}</span><div><a href="https://doi.org/${esc(p[3])}" target="_blank" rel="noopener">${esc(p[1])}</a><i>${esc(p[2])}${p[5] ? ' (first author)' : ''}</i></div><span class="ix">${p[4]}</span></li>`).join('');
};
$('topics').onclick = e => { const i = [...$('topics').children].indexOf(e.target.closest('button')); if (i < 0) return; topic = i - 1; papers(); $('topics').children[i].focus(); };
$('q').oninput = papers; papers();

/* ---- record tabs ---- */
const keys = Object.keys(CV.record);
$('tabs').innerHTML = keys.map(k => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel">${k}</button>`).join('');
const tab = (i, focus) => {
  [...$('tabs').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; if (focus && k === i) b.focus(); });
  $('panel').setAttribute('aria-labelledby', 'tab-' + keys[i]);
  $('panel').innerHTML = CV.record[keys[i]].map(r => `<div class="ent"><span>${esc(r[0])}</span><b>${esc(r[1])}</b><p>${esc(r[2])}</p></div>`).join('');
};
$('tabs').onclick = e => { const i = [...$('tabs').children].indexOf(e.target.closest('button')); if (i >= 0) tab(i); };
$('tabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = keys.length; tab(([...$('tabs').children].indexOf(document.activeElement) + d + n) % n, true); } };
tab(0);

/* ---- contact ---- */
$('mail').href = 'mailto:' + CV.email; $('mail').textContent = CV.email;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(CV.email); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Select the address to copy'; } setTimeout(() => { $('copy').textContent = 'Copy address'; }, 2500); };
$('links').innerHTML = CV.links.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${l[0]}</a>`).join('');

/* ---- ask my CV: a small on-device keyword search ---- */
const docs = [
  ...CV.papers.map(p => ({ k: 'paper publication article journal research', t: p[1], s: `${p[2]}, ${p[0]}`, u: 'https://doi.org/' + p[3] })),
  ...CV.talks.map(p => ({ k: 'talk presentation conference speaker', t: p[1], s: `Talk, ${p[2]}, ${p[0]}${p[4] ? '. ' + p[4] : ''}` })),
  ...CV.builds.map(b => ({ k: 'innovation app game world platform built build product', t: b[0] + ': ' + b[3], s: `${b[2]}, ${b[1]}${b[4] ? '. ' + b[4] : ''}`, u: b[5] })),
  ...keys.flatMap(k => CV.record[k].map(r => ({ k: { Career: 'career education degree job work study qualification', Awards: 'award prize honour win won', Research: 'grant project funding research', Leadership: 'leadership role position member', Teaching: 'teach teaching course supervise supervision student' }[k], t: r[1], s: `${r[2]}, ${r[0]}` })))
];
const syn = { vr: 'virtual reality haptic immersive', metaverse: 'meta-ohe roblox', ai: 'artificial intelligence', smoking: 'tobacco cessation', smoke: 'tobacco smoking', vape: 'nicotine tobacco', elderly: 'geriatric older', old: 'geriatric', children: 'adolescents youth', kids: 'adolescents youth', teenagers: 'adolescents', japan: 'tokyo osaka niigata hokkaido', uk: 'london edinburgh', phd: 'doctor doctorate', equity: 'inequity equity' };
const stop = new Set('a an the of in on at to for and or is are was were do does did has have he his him you your i me my what which who where when how about with tell show any can work studied dr amirul faiz'.split(' '));
const answer = q => {
  const l = q.toLowerCase();
  if (/e-?mail|contact|reach|collaborat|hire/.test(l)) return { h: `Write to ${CV.email}.`, r: [] };
  if (/^(who|about|introduce)\b/.test(l)) return { h: 'Dr Amirul Faiz bin Luai is a dental public health specialist and lecturer at Universiti Kebangsaan Malaysia, working on AI, immersive technology and health policy.', r: [] };
  const w = (l.match(/[a-z0-9-]+/g) || []).filter(x => !stop.has(x)), words = [...w.map(x => [x, 3]), ...w.flatMap(x => (syn[x] || '').split(' ').filter(Boolean).map(y => [y, 2]))];
  const hit = (s, x) => new RegExp('(^|[^a-z0-9])' + x.replace(/s$/, '').replace(/[-]/g, '\\-') + (x.length < 4 ? '($|[^a-z0-9])' : '')).test(s);
  const r = docs.map(d => { const a = d.t.toLowerCase(), b = d.s.toLowerCase(); return [words.reduce((n, [x, v]) => n + (hit(a, x) ? v : 0) + (hit(b, x) ? v * .7 : 0) + (hit(d.k, x) ? 3 : 0), 0), d]; }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
  if (!r.length) return { h: 'I found nothing on that in the CV. Try a topic such as metaverse, tobacco, equity or teaching, or email me.', r: [] };
  return { h: r.length > 4 ? `The four closest entries:` : 'Here is what the CV says:', r: r.slice(0, 4).map(x => x[1]) };
};
const ask = q => {
  const a = answer(q);
  $('log').insertAdjacentHTML('beforeend', `<div class="you">${esc(q)}</div><div class="ans"><b>${esc(a.h)}</b>${a.r.map(d => `<div>${d.u ? `<a href="${esc(d.u)}" target="_blank" rel="noopener">${esc(d.t)}</a>` : esc(d.t)}<small>${esc(d.s)}</small></div>`).join('')}</div>`);
  $('log').scrollTop = $('log').lastElementChild.previousElementSibling.offsetTop - $('log').offsetTop;
};
const open = () => { if (!$('ask').open) { $('ask').showModal(); $('ask-q').focus(); } };
$('ask-open').onclick = open; $('ask-x').onclick = () => $('ask').close();
$('ask').onclick = e => { if (e.target === $('ask')) $('ask').close(); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
$('tips').innerHTML = ['Work on AI', 'Awards in 2026', 'Smoking cessation', 'What do you teach?'].map(t => `<button type="button">${t}</button>`).join('');
$('tips').onclick = e => { const b = e.target.closest('button'); if (b) ask(b.textContent); };
$('ask-f').onsubmit = e => { e.preventDefault(); const q = $('ask-q').value.trim(); if (q) { ask(q); $('ask-q').value = ''; } };
}
